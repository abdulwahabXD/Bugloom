import { isSupabaseMode, supabaseRest } from "./supabase-rest";
import type { ErrorIssueRecord, InvestigationRecord, ProjectRecord, SessionRecord } from "./types";

/**
 * Best-effort async persistence to Supabase PostgreSQL when BUGLOOM_STORAGE_MODE=supabase.
 * Never throws into request paths so local/in-memory state stays responsive.
 */
export async function syncProjectToSupabase(project: ProjectRecord): Promise<void> {
  if (!isSupabaseMode()) return;
  await supabaseRest("projects", {
    method: "POST",
    useServiceRole: true,
    prefer: "resolution=merge-duplicates",
    body: {
      name: project.name,
      slug: project.slug,
      description: project.description,
      environment: project.environment,
      allowed_domains: project.allowedDomains,
      retention_days: project.retentionDays,
      mask_all_inputs: project.maskAllInputs,
    },
  }).catch(() => undefined);
}

export async function syncSessionToSupabase(session: SessionRecord): Promise<void> {
  if (!isSupabaseMode()) return;
  await supabaseRest("sessions", {
    method: "POST",
    useServiceRole: true,
    prefer: "resolution=merge-duplicates",
    body: {
      id: session.id,
      environment: session.environment,
      release: session.release ?? null,
      url: session.url,
      user_agent: session.userAgent,
      viewport_width: session.viewportWidth,
      viewport_height: session.viewportHeight,
      started_at: session.startedAt,
      ended_at: session.endedAt,
      event_count: session.eventCount,
      error_count: session.errorCount,
      has_network_failure: session.hasNetworkFailure,
    },
  }).catch(() => undefined);
}

export async function syncIssueToSupabase(issue: ErrorIssueRecord): Promise<void> {
  if (!isSupabaseMode()) return;
  await supabaseRest("error_issues", {
    method: "POST",
    useServiceRole: true,
    prefer: "resolution=merge-duplicates",
    body: {
      fingerprint: issue.fingerprint,
      title: issue.title,
      message: issue.message,
      stack: issue.stack ?? null,
      status: issue.status,
      occurrences: issue.occurrences,
      first_seen_at: issue.firstSeenAt,
      last_seen_at: issue.lastSeenAt,
      affected_pages: issue.affectedPages,
      session_ids: issue.sessionIds,
    },
  }).catch(() => undefined);
}

export async function syncInvestigationToSupabase(inv: InvestigationRecord): Promise<void> {
  if (!isSupabaseMode()) return;
  await supabaseRest("investigations", {
    method: "POST",
    useServiceRole: true,
    prefer: "resolution=merge-duplicates",
    body: {
      session_id: inv.sessionId ?? null,
      title: inv.title,
      notes: inv.notes,
      resolution_summary: inv.resolutionSummary,
      status: inv.status,
    },
  }).catch(() => undefined);
}
