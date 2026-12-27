import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRelay, Badge } from "@bugloom/ui";
import { formatDuration } from "@bugloom/shared";
import { PageHeader } from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { getProjectForUser, listSessionsForProject } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProjectSessionsPage({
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

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Recorded sessions"
        back={{ href: `/app/projects/${projectId}`, label: project.name }}
        title={
          <>
            Sessions{" "}
            <span className="italic text-[var(--accent-coral)]">({sessions.length})</span>
          </>
        }
        description="Select any session to launch the sandboxed replay and timeline inspector."
      />

      {sessions.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-14 text-center">
          <p className="font-display text-2xl text-[var(--text-primary)]">No sessions recorded yet.</p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
            Initialize <code className="font-mono text-[var(--text-primary)]">@bugloom/capture-sdk</code>{" "}
            with your project&apos;s write-only key to start capturing sessions.
          </p>
          <Link
            href="/docs#quickstart"
            className="mt-5 inline-flex h-10 items-center rounded-[7px] bg-[var(--accent-signal)] px-4 text-xs font-medium text-[var(--text-on-accent)]"
          >
            <ArrowRelay>Read the quick start</ArrowRelay>
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {sessions.map((session) => {
            const dur = new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime();
            return (
              <Link
                key={session.id}
                href={`/app/projects/${projectId}/sessions/${session.id}`}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-subtle)] transition-[border-color,transform] hover:-translate-y-px hover:border-[var(--border-strong)] sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--accent-signal)] transition-colors group-hover:border-[var(--accent-signal)] sm:inline-flex">
                    <span className="ml-0.5 inline-block h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-current" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                        {session.id}
                      </span>
                      {session.isSyntheticDemo && <Badge tone="ice">Synthetic demo</Badge>}
                      <Badge tone="neutral">{session.environment}</Badge>
                    </div>
                    <p className="truncate font-mono text-[11px] text-[var(--text-secondary)]">
                      {session.url}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  {session.errorCount > 0 && (
                    <Badge tone="error">{session.errorCount} exception(s)</Badge>
                  )}
                  {session.hasNetworkFailure && <Badge tone="warn">HTTP failure</Badge>}
                  <span className="text-[var(--text-secondary)]">
                    {session.eventCount} events · {formatDuration(Math.max(0, dur))}
                  </span>
                  <span className="ml-1 hidden font-medium text-[var(--accent-signal)] sm:inline">
                    <ArrowRelay>Replay</ArrowRelay>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
