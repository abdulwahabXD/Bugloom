import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRelay, Badge, PenUnderline } from "@bugloom/ui";
import { formatDuration } from "@bugloom/shared";
import { Activity, AlertCircle, PlaySquare, Settings } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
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
  const activeIssues = issues.filter(
    (issue) => issue.status === "open" || issue.status === "investigating"
  );

  const stats = [
    { label: "Sessions", value: sessions.length, icon: PlaySquare },
    { label: "Active issues", value: activeIssues.length, icon: AlertCircle, accent: activeIssues.length > 0 },
    { label: "Total issues", value: issues.length, icon: Activity },
    { label: "Retention", value: `${project.retentionDays}d`, icon: Settings },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Project"
        back={{ href: "/app/projects", label: "All projects" }}
        title={project.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span>{project.description || "Session replay and error monitoring project."}</span>
            {project.isSyntheticDemo && <Badge tone="ice">Synthetic demo</Badge>}
            <Badge tone="neutral">{project.environment}</Badge>
          </span>
        }
        actions={
          <>
            <Link
              href={`/app/projects/${projectId}/sessions`}
              className="inline-flex h-10 items-center rounded-[7px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
            >
              <PlaySquare className="mr-1.5 h-3.5 w-3.5 text-[var(--accent-coral)]" aria-hidden="true" />
              Sessions ({sessions.length})
            </Link>
            <Link
              href={`/app/projects/${projectId}/errors`}
              className="inline-flex h-10 items-center rounded-[7px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
            >
              <AlertCircle className="mr-1.5 h-3.5 w-3.5 text-[var(--accent-coral)]" aria-hidden="true" />
              Errors ({issues.length})
            </Link>
            <Link
              href={`/app/projects/${projectId}/settings`}
              className="inline-flex h-10 items-center rounded-[7px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-[var(--text-on-accent)] shadow-[0_14px_28px_-16px_var(--accent-coral)] transition-[transform,background-color] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
            >
              <Settings className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              <ArrowRelay>Project settings</ArrowRelay>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-subtle)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  {stat.label}
                </span>
                <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              </div>
              <p
                className={`mt-3 font-display text-4xl leading-none tracking-[-0.03em] ${
                  stat.accent ? "text-[var(--accent-coral)]" : "text-[var(--text-primary)]"
                }`}
              >
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-[13px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] shadow-[var(--shadow-subtle)]">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
            <h2 className="font-display text-xl tracking-[-0.012em] text-[var(--text-primary)]">
              Recent sessions
            </h2>
            <Link
              href={`/app/projects/${projectId}/sessions`}
              className="font-mono text-[11px] text-[var(--accent-coral)]"
            >
              <PenUnderline>View all →</PenUnderline>
            </Link>
          </div>
          {sessions.length === 0 ? (
            <p className="px-5 py-8 text-xs leading-relaxed text-[var(--text-secondary)]">
              No sessions ingested yet. Embed your write-only SDK key to start capturing.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {sessions.slice(0, 5).map((session) => {
                const dur = new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime();
                return (
                  <Link
                    key={session.id}
                    href={`/app/projects/${projectId}/sessions/${session.id}`}
                    className="group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate font-mono text-xs font-medium text-[var(--text-primary)]">
                        {session.id}
                      </p>
                      <p className="truncate text-[11px] text-[var(--text-secondary)]">{session.url}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {session.errorCount > 0 && (
                        <Badge tone="error">{session.errorCount} exception(s)</Badge>
                      )}
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        {formatDuration(Math.max(0, dur))}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--accent-coral)] opacity-0 transition-opacity group-hover:opacity-100">
                        →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-[13px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] shadow-[var(--shadow-subtle)]">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
            <h2 className="font-display text-xl tracking-[-0.012em] text-[var(--text-primary)]">
              Grouped error issues
            </h2>
            <Link
              href={`/app/projects/${projectId}/errors`}
              className="font-mono text-[11px] text-[var(--accent-coral)]"
            >
              <PenUnderline>View all →</PenUnderline>
            </Link>
          </div>
          {issues.length === 0 ? (
            <p className="px-5 py-8 text-xs leading-relaxed text-[var(--text-secondary)]">
              No exceptions recorded for this project yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {issues.slice(0, 5).map((issue) => (
                <Link
                  key={issue.id}
                  href={`/app/projects/${projectId}/errors/${issue.id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[var(--bg-subtle)]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                      {issue.title}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {issue.occurrences} occurrence(s) · {issue.sessionIds.length} session(s)
                    </p>
                  </div>
                  <Badge
                    tone={
                      issue.status === "resolved"
                        ? "ok"
                        : issue.status === "investigating"
                          ? "warn"
                          : issue.status === "ignored"
                            ? "neutral"
                            : "coral"
                    }
                  >
                    {issue.status}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
