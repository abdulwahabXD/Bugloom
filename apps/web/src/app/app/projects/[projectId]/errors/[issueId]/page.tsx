import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Panel } from "@bugloom/ui";
import { getCurrentUser } from "@/lib/auth";
import { getIssueDetail, getProjectForUser } from "@/lib/store";
import { IssueStatusControl } from "./status-control";

export const dynamic = "force-dynamic";

export default async function ErrorIssueDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; issueId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { projectId, issueId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) notFound();

  const issue = getIssueDetail(projectId, issueId);
  if (!issue) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-2">
        <Link
          href={`/app/projects/${projectId}/errors`}
          className="text-xs text-[var(--text-secondary)] hover:underline"
        >
          ← Back to Error Monitoring
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-[var(--text-primary)]">{issue.title}</h1>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              Fingerprint: {issue.fingerprint} · Occurrences: {issue.occurrences}
            </p>
          </div>
          <IssueStatusControl
            projectId={projectId}
            issueId={issueId}
            initialStatus={issue.status}
          />
        </div>
      </div>

      <Panel className="p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Stack Trace</h2>
        <pre className="overflow-x-auto rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 font-mono text-xs leading-relaxed">
          {issue.stack || issue.message}
        </pre>
      </Panel>

      <Panel className="p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Associated Replay Sessions ({issue.sessionIds.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {issue.sessionIds.map((sid) => (
            <Link
              key={sid}
              href={`/app/projects/${projectId}/sessions/${sid}`}
              className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--border-strong)] px-3 py-1.5 font-mono text-xs hover:bg-[var(--bg-subtle)]"
            >
              <span>Replay {sid}</span>
              <Badge tone="coral">Inspect →</Badge>
            </Link>
          ))}
        </div>
      </Panel>
    </div>
  );
}
