import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { BugloomEventEnvelope, IngestBatchRequest } from "@bugloom/event-schema";
import { redactText, redactUrl } from "@bugloom/privacy";
import { computeErrorFingerprint, generatePrefixedToken } from "@bugloom/shared";
import { hashPassword, sha256, verifyPassword } from "./crypto";
import { createSeedDatabase } from "./seed-demo";
import {
  syncInvestigationToSupabase,
  syncProjectToSupabase,
  syncSessionToSupabase,
} from "./supabase-sync";
import type {
  BugloomDatabase,
  ErrorIssueRecord,
  InvestigationRecord,
  IssueStatus,
  ProjectApiKeyRecord,
  ProjectRecord,
  SessionRecord,
  ShareLinkRecord,
  UserRecord,
} from "./types";

const globalStore = globalThis as typeof globalThis & {
  __bugloomMemoryDb?: BugloomDatabase;
};

function getStorePath(): string {
  const baseDir =
    process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME
      ? "/tmp"
      : process.cwd();
  return join(baseDir, ".bugloom-data", "store.json");
}

function readDb(): BugloomDatabase {
  if (globalStore.__bugloomMemoryDb) {
    return globalStore.__bugloomMemoryDb;
  }
  const path = getStorePath();
  if (!existsSync(path)) {
    const seed = createSeedDatabase();
    writeDb(seed);
    return seed;
  }
  try {
    const raw = readFileSync(path, "utf8");
    const parsed = JSON.parse(raw) as BugloomDatabase;
    globalStore.__bugloomMemoryDb = parsed;
    return parsed;
  } catch {
    const seed = createSeedDatabase();
    writeDb(seed);
    return seed;
  }
}

function writeDb(db: BugloomDatabase): void {
  globalStore.__bugloomMemoryDb = db;
  try {
    const path = getStorePath();
    const dir = dirname(path);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    writeFileSync(path, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Fallback safely to in-memory store on read-only serverless filesystems
  }
}

export function authenticateUser(email: string, password: string): UserRecord | null {
  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return user;
}

export function registerUser(input: {
  email: string;
  name: string;
  password: string;
}): { user?: UserRecord; error?: string } {
  const db = readDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { error: "An account with this email already exists." };
  }
  const user: UserRecord = {
    id: generatePrefixedToken("usr", 8),
    email: normalizedEmail,
    name: input.name.trim() || normalizedEmail.split("@")[0] || "Developer",
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDb(db);
  return { user };
}

export function getUserById(userId: string): UserRecord | null {
  const db = readDb();
  return db.users.find((u) => u.id === userId) ?? null;
}

export function listProjectsForUser(userId: string): ProjectRecord[] {
  const db = readDb();
  return db.projects.filter((p) => p.ownerId === userId || p.isSyntheticDemo);
}

export function getProjectForUser(projectId: string, userId: string): ProjectRecord | null {
  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) return null;
  if (project.ownerId !== userId && !project.isSyntheticDemo) return null;
  return project;
}

export function createProject(input: {
  ownerId: string;
  name: string;
  description?: string;
  environment?: string;
  allowedDomains?: string[];
}): { project: ProjectRecord; rawIngestKey: string } {
  const db = readDb();
  const now = new Date().toISOString();
  const slugBase = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = `${slugBase || "project"}-${Math.random().toString(36).slice(2, 6)}`;

  const project: ProjectRecord = {
    id: generatePrefixedToken("proj", 8),
    ownerId: input.ownerId,
    name: input.name.trim(),
    slug,
    description: input.description?.trim() ?? "",
    environment: input.environment?.trim() || "production",
    allowedDomains: input.allowedDomains?.length ? input.allowedDomains : ["localhost"],
    retentionDays: 30,
    maskAllInputs: true,
    createdAt: now,
    updatedAt: now,
  };

  const rawIngestKey = generatePrefixedToken("bl_ingest", 16);
  const apiKey: ProjectApiKeyRecord = {
    id: generatePrefixedToken("key", 8),
    projectId: project.id,
    name: "Default Browser Ingest Key",
    keyPrefix: rawIngestKey.slice(0, 16),
    keyHash: sha256(rawIngestKey),
    scope: "ingest_write_only",
    revokedAt: null,
    createdAt: now,
  };

  db.projects.push(project);
  db.apiKeys.push(apiKey);
  writeDb(db);
  void syncProjectToSupabase(project);
  return { project, rawIngestKey };
}

export function updateProjectSettings(
  projectId: string,
  userId: string,
  patch: Partial<Pick<ProjectRecord, "name" | "description" | "environment" | "allowedDomains" | "retentionDays" | "maskAllInputs">>
): ProjectRecord | null {
  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId && p.ownerId === userId);
  if (!project) return null;
  Object.assign(project, patch, { updatedAt: new Date().toISOString() });
  writeDb(db);
  return project;
}

export function listProjectApiKeys(projectId: string, userId: string): ProjectApiKeyRecord[] {
  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId && (p.ownerId === userId || p.isSyntheticDemo));
  if (!project) return [];
  return db.apiKeys.filter((k) => k.projectId === projectId);
}

export function rotateIngestKey(projectId: string, userId: string, name = "Browser Ingest Key"): { rawKey: string; record: ProjectApiKeyRecord } | null {
  const db = readDb();
  const project = db.projects.find((p) => p.id === projectId && p.ownerId === userId);
  if (!project) return null;
  const rawKey = generatePrefixedToken("bl_ingest", 16);
  const record: ProjectApiKeyRecord = {
    id: generatePrefixedToken("key", 8),
    projectId,
    name,
    keyPrefix: rawKey.slice(0, 16),
    keyHash: sha256(rawKey),
    scope: "ingest_write_only",
    revokedAt: null,
    createdAt: new Date().toISOString(),
  };
  db.apiKeys.push(record);
  writeDb(db);
  return { rawKey, record };
}

export function resolveProjectByIngestKey(rawKey: string): ProjectRecord | null {
  if (!rawKey) return null;
  const db = readDb();
  const hash = sha256(rawKey);
  const keyRecord = db.apiKeys.find(
    (k) => k.keyHash === hash && k.scope === "ingest_write_only" && k.revokedAt === null
  );
  if (!keyRecord) return null;
  return db.projects.find((p) => p.id === keyRecord.projectId) ?? null;
}

function sanitizeEventOnServer(event: BugloomEventEnvelope): BugloomEventEnvelope {
  const cleanUrl = redactUrl(event.url);
  const payload = structuredClone(event.payload) as Record<string, unknown> | null;

  if (payload && typeof payload === "object") {
    if (event.type === "console" && typeof payload.message === "string") {
      payload.message = redactText(payload.message);
    }
    if (event.type === "error.exception") {
      if (typeof payload.message === "string") payload.message = redactText(payload.message);
      if (typeof payload.stack === "string") payload.stack = redactText(payload.stack);
    }
    if (event.type === "network.request" && typeof payload.url === "string") {
      payload.url = redactUrl(payload.url);
    }
  }

  return {
    ...event,
    url: cleanUrl,
    payload,
  };
}

export function ingestBatch(project: ProjectRecord, batch: IngestBatchRequest): {
  accepted: number;
  deduplicated: number;
  sessionId: string;
} {
  const db = readDb();
  const existingEvents = db.eventsBySession[batch.sessionId] ?? [];
  const seenSequences = new Set(existingEvents.map((e) => e.sequence));

  let accepted = 0;
  let deduplicated = 0;

  for (const rawEvent of batch.events) {
    if (seenSequences.has(rawEvent.sequence)) {
      deduplicated += 1;
      continue;
    }
    seenSequences.add(rawEvent.sequence);
    const cleanEvent = sanitizeEventOnServer(rawEvent);
    existingEvents.push(cleanEvent);
    accepted += 1;

    if (cleanEvent.type === "error.exception") {
      const p = cleanEvent.payload as {
        name?: string;
        message?: string;
        stack?: string;
        frames?: Array<{ fileName?: string; lineNumber?: number }>;
      };
      const topFrame = p.frames?.[0]
        ? `${p.frames[0].fileName ?? ""}:${p.frames[0].lineNumber ?? ""}`
        : undefined;
      const fingerprint = computeErrorFingerprint({
        name: p.name ?? "Error",
        message: p.message ?? "Unknown error",
        topFrame,
      });

      let issue = db.issues.find(
        (i) => i.projectId === project.id && i.fingerprint === fingerprint
      );
      const seenIso = new Date(cleanEvent.timestamp).toISOString();
      if (!issue) {
        issue = {
          id: generatePrefixedToken("iss", 8),
          projectId: project.id,
          fingerprint,
          title: `${p.name ?? "Error"}: ${(p.message ?? "Unknown error").slice(0, 96)}`,
          message: p.message ?? "Unknown error",
          stack: p.stack,
          status: "open",
          occurrences: 1,
          firstSeenAt: seenIso,
          lastSeenAt: seenIso,
          affectedPages: cleanEvent.url ? [cleanEvent.url] : [],
          sessionIds: [batch.sessionId],
        };
        db.issues.push(issue);
      } else {
        issue.occurrences += 1;
        issue.lastSeenAt = seenIso;
        if (cleanEvent.url && !issue.affectedPages.includes(cleanEvent.url)) {
          issue.affectedPages.push(cleanEvent.url);
        }
        if (!issue.sessionIds.includes(batch.sessionId)) {
          issue.sessionIds.push(batch.sessionId);
        }
      }
    }
  }

  existingEvents.sort((a, b) => a.sequence - b.sequence || a.timestamp - b.timestamp);
  db.eventsBySession[batch.sessionId] = existingEvents;

  let session = db.sessions.find((s) => s.id === batch.sessionId && s.projectId === project.id);
  const metaEvent = existingEvents.find((e) => e.type === "session.meta");
  const meta = (metaEvent?.payload ?? {}) as {
    userAgent?: string;
    viewport?: { width?: number; height?: number };
  };

  const errorCount = existingEvents.filter((e) => e.type === "error.exception").length;
  const hasNetworkFailure = existingEvents.some((e) => {
    if (e.type !== "network.request") return false;
    const status = (e.payload as { status?: number })?.status ?? 0;
    return status === 0 || status >= 400;
  });

  const firstTs = existingEvents[0]?.timestamp ?? Date.now();
  const lastTs = existingEvents[existingEvents.length - 1]?.timestamp ?? firstTs;

  if (!session) {
    session = {
      id: batch.sessionId,
      projectId: project.id,
      environment: batch.environment,
      release: batch.release,
      url: existingEvents[0]?.url ?? "",
      userAgent: meta.userAgent ?? "Unknown",
      viewportWidth: meta.viewport?.width ?? 1280,
      viewportHeight: meta.viewport?.height ?? 720,
      startedAt: new Date(firstTs).toISOString(),
      endedAt: new Date(lastTs).toISOString(),
      eventCount: existingEvents.length,
      errorCount,
      hasNetworkFailure,
    };
    db.sessions.push(session);
  } else {
    session.endedAt = new Date(lastTs).toISOString();
    session.eventCount = existingEvents.length;
    session.errorCount = errorCount;
    session.hasNetworkFailure = hasNetworkFailure;
  }

  writeDb(db);
  void syncSessionToSupabase(session);
  return { accepted, deduplicated, sessionId: batch.sessionId };
}

export function listSessionsForProject(projectId: string): SessionRecord[] {
  const db = readDb();
  return db.sessions
    .filter((s) => s.projectId === projectId)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function getSessionDetail(projectId: string, sessionId: string): {
  session: SessionRecord;
  events: BugloomEventEnvelope[];
  issues: ErrorIssueRecord[];
} | null {
  const db = readDb();
  const session = db.sessions.find((s) => s.id === sessionId && s.projectId === projectId);
  if (!session) return null;
  const events = db.eventsBySession[sessionId] ?? [];
  const issues = db.issues.filter(
    (i) => i.projectId === projectId && i.sessionIds.includes(sessionId)
  );
  return { session, events, issues };
}

export function deleteSession(projectId: string, sessionId: string): boolean {
  const db = readDb();
  const before = db.sessions.length;
  db.sessions = db.sessions.filter((s) => !(s.id === sessionId && s.projectId === projectId));
  if (db.sessions.length === before) return false;
  delete db.eventsBySession[sessionId];
  writeDb(db);
  return true;
}

export function listIssuesForProject(projectId: string): ErrorIssueRecord[] {
  const db = readDb();
  return db.issues
    .filter((i) => i.projectId === projectId)
    .sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));
}

export function getIssueDetail(projectId: string, issueId: string): ErrorIssueRecord | null {
  const db = readDb();
  return db.issues.find((i) => i.id === issueId && i.projectId === projectId) ?? null;
}

export function updateIssueStatus(projectId: string, issueId: string, status: IssueStatus): ErrorIssueRecord | null {
  const db = readDb();
  const issue = db.issues.find((i) => i.id === issueId && i.projectId === projectId);
  if (!issue) return null;
  issue.status = status;
  writeDb(db);
  return issue;
}

export function listInvestigationsForProject(projectId: string): InvestigationRecord[] {
  const db = readDb();
  return db.investigations
    .filter((inv) => inv.projectId === projectId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function upsertInvestigation(input: {
  projectId: string;
  sessionId?: string;
  issueId?: string;
  title: string;
  notes: string;
  resolutionSummary?: string;
  externalRef?: string;
  status: IssueStatus;
}): InvestigationRecord {
  const db = readDb();
  const now = new Date().toISOString();
  const existing = db.investigations.find(
    (inv) =>
      inv.projectId === input.projectId &&
      ((input.sessionId && inv.sessionId === input.sessionId) ||
        (input.issueId && inv.issueId === input.issueId))
  );

  if (existing) {
    existing.title = input.title;
    existing.notes = input.notes;
    existing.resolutionSummary = input.resolutionSummary ?? existing.resolutionSummary;
    existing.externalRef = input.externalRef ?? existing.externalRef;
    existing.status = input.status;
    existing.updatedAt = now;
    writeDb(db);
    void syncInvestigationToSupabase(existing);
    return existing;
  }

  const created: InvestigationRecord = {
    id: generatePrefixedToken("inv", 8),
    projectId: input.projectId,
    sessionId: input.sessionId,
    issueId: input.issueId,
    title: input.title,
    notes: input.notes,
    resolutionSummary: input.resolutionSummary ?? "",
    externalRef: input.externalRef,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };
  db.investigations.push(created);
  writeDb(db);
  void syncInvestigationToSupabase(created);
  return created;
}

export function createShareLink(input: {
  projectId: string;
  investigationId: string;
  expiresInHours?: number;
  password?: string;
}): ShareLinkRecord | null {
  const db = readDb();
  const inv = db.investigations.find(
    (i) => i.id === input.investigationId && i.projectId === input.projectId
  );
  if (!inv) return null;

  const expiresAt = input.expiresInHours
    ? new Date(Date.now() + input.expiresInHours * 3600 * 1000).toISOString()
    : null;

  const link: ShareLinkRecord = {
    id: generatePrefixedToken("shr", 8),
    investigationId: inv.id,
    projectId: input.projectId,
    token: generatePrefixedToken("share", 20),
    passwordHash: input.password ? hashPassword(input.password) : undefined,
    expiresAt,
    revokedAt: null,
    createdAt: new Date().toISOString(),
  };
  db.shareLinks.push(link);
  writeDb(db);
  return link;
}

export function resolveShareLink(token: string, password?: string): {
  status: "ok" | "not_found" | "expired" | "revoked" | "password_required" | "invalid_password";
  investigation?: InvestigationRecord;
  session?: SessionRecord;
  events?: BugloomEventEnvelope[];
} {
  const db = readDb();
  const link = db.shareLinks.find((l) => l.token === token);
  if (!link) return { status: "not_found" };
  if (link.revokedAt) return { status: "revoked" };
  if (link.expiresAt && new Date(link.expiresAt).getTime() < Date.now()) {
    return { status: "expired" };
  }
  if (link.passwordHash) {
    if (!password) return { status: "password_required" };
    if (!verifyPassword(password, link.passwordHash)) {
      return { status: "invalid_password" };
    }
  }
  const investigation = db.investigations.find((i) => i.id === link.investigationId);
  if (!investigation) return { status: "not_found" };
  const session = investigation.sessionId
    ? db.sessions.find((s) => s.id === investigation.sessionId)
    : undefined;
  const events = session ? db.eventsBySession[session.id] ?? [] : [];
  return { status: "ok", investigation, session, events };
}

export function revokeShareLink(projectId: string, linkId: string): boolean {
  const db = readDb();
  const link = db.shareLinks.find((l) => l.id === linkId && l.projectId === projectId);
  if (!link) return false;
  link.revokedAt = new Date().toISOString();
  writeDb(db);
  return true;
}

export function getDemoReplayBundle(): {
  project: ProjectRecord;
  session: SessionRecord;
  events: BugloomEventEnvelope[];
  issue: ErrorIssueRecord;
  investigation: InvestigationRecord;
} {
  const db = readDb();
  return {
    project: db.projects[0]!,
    session: db.sessions[0]!,
    events: db.eventsBySession[db.sessions[0]!.id] ?? [],
    issue: db.issues[0]!,
    investigation: db.investigations[0]!,
  };
}
