import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Panel } from "@bugloom/ui";
import { getCurrentUser } from "@/lib/auth";
import { getProjectForUser, listIssuesForProject } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProjectErrorsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { projectId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) notFound();

  const issues = listIssuesForProject(projectId);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Error Monitoring — {project.name}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Exceptions grouped by normalized error fingerprint and linked to replay sessions.
        </p>
      </div>

      {issues.length === 0 ? (
        <Panel className="p-8 text-center space-y-2">
          <p className="text-sm font-medium text-[var(--text-primary)]">No error issues detected</p>
          <p className="text-xs text-[var(--text-secondary)]">
            Unhandled exceptions and promise rejections captured by the SDK will group here.
          </p>
        </Panel>
      ) : (
        <Panel className="divide-y divide-[var(--border-hairline)]">
          {issues.map((issue) => (
            <Link
              key={issue.id}
              href={`/app/projects/${projectId}/errors/${issue.id}`}
              className="flex flex-wrap items-center justify-between gap-4 p-4 hover:bg-[var(--bg-subtle)]"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {issue.title}
                </p>
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  Fingerprint: {issue.fingerprint} · {issue.occurrences} occurrence(s) ·{" "}
                  {issue.sessionIds.length} session(s)
                </p>
              </div>
              <Badge tone={issue.status === "resolved" ? "ok" : "coral"}>{issue.status}</Badge>
            </Link>
          ))}
        </Panel>
      )}
    </div>
  );
}
