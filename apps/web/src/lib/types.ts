import type { BugloomEventEnvelope } from "@bugloom/event-schema";

export type IssueStatus = "open" | "investigating" | "resolved" | "ignored";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

export interface ProjectRecord {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string;
  environment: string;
  allowedDomains: string[];
  retentionDays: number;
  maskAllInputs: boolean;
  isSyntheticDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectApiKeyRecord {
  id: string;
  projectId: string;
  name: string;
  keyPrefix: string;
  keyHash: string;
  scope: "ingest_write_only" | "management";
  revokedAt: string | null;
  createdAt: string;
}

export interface SessionRecord {
  id: string;
  projectId: string;
  environment: string;
  release?: string;
  url: string;
  userAgent: string;
  viewportWidth: number;
  viewportHeight: number;
  startedAt: string;
  endedAt: string;
  eventCount: number;
  errorCount: number;
  hasNetworkFailure: boolean;
  isSyntheticDemo?: boolean;
}

export interface ErrorIssueRecord {
  id: string;
  projectId: string;
  fingerprint: string;
  title: string;
  message: string;
  stack?: string;
  status: IssueStatus;
  occurrences: number;
  firstSeenAt: string;
  lastSeenAt: string;
  affectedPages: string[];
  sessionIds: string[];
}

export interface InvestigationRecord {
  id: string;
  projectId: string;
  sessionId?: string;
  issueId?: string;
  title: string;
  notes: string;
  resolutionSummary: string;
  externalRef?: string;
  status: IssueStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ShareLinkRecord {
  id: string;
  investigationId: string;
  projectId: string;
  token: string;
  passwordHash?: string;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface BugloomDatabase {
  users: UserRecord[];
  projects: ProjectRecord[];
  apiKeys: ProjectApiKeyRecord[];
  sessions: SessionRecord[];
  eventsBySession: Record<string, BugloomEventEnvelope[]>;
  issues: ErrorIssueRecord[];
  investigations: InvestigationRecord[];
  shareLinks: ShareLinkRecord[];
}
