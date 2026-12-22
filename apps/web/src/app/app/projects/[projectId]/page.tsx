import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Panel } from "@bugloom/ui";
import { formatDuration } from "@bugloom/shared";
import { getCurrentUser } from "@/lib/auth";
import {
  getProjectForUser,
  listIssuesForProject,
  listSessionsForProject,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { projectId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) notFound();

  const sessions = listSessionsForProject(projectId);
  const issues = listIssuesForProject(projectId);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {project.name}
            </h1>
            {project.isSyntheticDemo && <Badge tone="ice">SYNTHETIC DEMO</Badge>}
            <Badge tone="neutral">{project.environment}</Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            {project.description || "Session replay and error monitoring project."}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Link
            href={`/app/projects/${projectId}/sessions`}
            className="rounded-[4px] border border-[var(--border-strong)] px-3 py-1.5 font-medium hover:bg-[var(--bg-subtle)]"
          >
            All Sessions ({sessions.length})
          </Link>
          <Link
            href={`/app/projects/${projectId}/errors`}
            className="rounded-[4px] border border-[var(--border-strong)] px-3 py-1.5 font-medium hover:bg-[var(--bg-subtle)]"
          >
            All Errors ({issues.length})
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent Sessions</h2>
            <Link
              href={`/app/projects/${projectId}/sessions`}
              className="text-xs text-[var(--accent-coral)] hover:underline"
            >
              View all →
            </Link>
          </div>
          {sessions.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)] py-4">
              No sessions ingested yet. Embed your SDK key to start capturing.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {sessions.slice(0, 5).map((s) => {
                const dur = new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime();
                return (
                  <Link
                    key={s.id}
                    href={`/app/projects/${projectId}/sessions/${s.id}`}
                    className="flex items-center justify-between py-2.5 text-xs hover:bg-[var(--bg-subtle)] px-1 rounded-[4px]"
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-medium text-[var(--text-primary)] truncate">
                        {s.id}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">{s.url}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {s.errorCount > 0 && <Badge tone="error">{s.errorCount} err</Badge>}
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        {formatDuration(Math.max(0, dur))}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Panel>

        <Panel className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Grouped Error Issues</h2>
            <Link
              href={`/app/projects/${projectId}/errors`}
              className="text-xs text-[var(--accent-coral)] hover:underline"
            >
              View all →
            </Link>
          </div>
          {issues.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)] py-4">
              No exceptions recorded for this project yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {issues.slice(0, 5).map((issue) => (
                <Link
                  key={issue.id}
                  href={`/app/projects/${projectId}/errors/${issue.id}`}
                  className="flex items-center justify-between gap-2 py-2.5 text-xs hover:bg-[var(--bg-subtle)] px-1 rounded-[4px]"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--text-primary)] truncate">{issue.title}</p>
                    <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {issue.occurrences} occurrence(s) · {issue.sessionIds.length} session(s)
                    </p>
                  </div>
                  <Badge tone={issue.status === "resolved" ? "ok" : "coral"}>{issue.status}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
