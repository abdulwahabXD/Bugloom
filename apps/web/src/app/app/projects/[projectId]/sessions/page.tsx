import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Panel } from "@bugloom/ui";
import { formatDuration } from "@bugloom/shared";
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
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Recorded Sessions — {project.name}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Select any session to launch the sandboxed replay and timeline inspector.
        </p>
      </div>

      {sessions.length === 0 ? (
        <Panel className="p-8 text-center space-y-2">
          <p className="text-sm font-medium text-[var(--text-primary)]">No sessions recorded yet</p>
          <p className="text-xs text-[var(--text-secondary)]">
            Initialize <code className="font-mono">@bugloom/capture-sdk</code> with your project key
            to start capturing sessions.
          </p>
        </Panel>
      ) : (
        <Panel className="divide-y divide-[var(--border-hairline)]">
          {sessions.map((s) => {
            const dur = new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime();
            return (
              <Link
                key={s.id}
                href={`/app/projects/${projectId}/sessions/${s.id}`}
                className="flex flex-wrap items-center justify-between gap-4 p-4 hover:bg-[var(--bg-subtle)]"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {s.id}
                    </span>
                    {s.isSyntheticDemo && <Badge tone="ice">SYNTHETIC DEMO</Badge>}
                    <Badge tone="neutral">{s.environment}</Badge>
                  </div>
                  <p className="font-mono text-xs text-[var(--text-secondary)] truncate">{s.url}</p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  {s.errorCount > 0 && <Badge tone="error">{s.errorCount} exception(s)</Badge>}
                  {s.hasNetworkFailure && <Badge tone="warn">HTTP failure</Badge>}
                  <span className="text-[var(--text-secondary)]">
                    {s.eventCount} events · {formatDuration(Math.max(0, dur))}
                  </span>
                </div>
              </Link>
            );
          })}
        </Panel>
      )}
    </div>
  );
}
