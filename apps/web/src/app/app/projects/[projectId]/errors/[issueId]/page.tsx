import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRelay, Badge } from "@bugloom/ui";
import { CodeBlock } from "@/components/CodeBlock";
import { PageHeader } from "@/components/PageHeader";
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

  const meta = [
    { label: "Occurrences", value: String(issue.occurrences), accent: true },
    { label: "Linked sessions", value: String(issue.sessionIds.length) },
    { label: "First seen", value: issue.firstSeenAt.slice(0, 10) },
    { label: "Last seen", value: issue.lastSeenAt.slice(0, 10) },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Issue detail"
        back={{ href: `/app/projects/${projectId}/errors`, label: `${project.name} · Errors` }}
        title={issue.title}
        actions={
          <IssueStatusControl
            projectId={projectId}
            issueId={issueId}
            initialStatus={issue.status}
          />
        }
      />

      <div className="rounded-[11px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          Fingerprint
        </span>
        <p className="mt-1 break-all font-mono text-xs text-[var(--text-primary)]">
          {issue.fingerprint}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {meta.map((item) => (
          <div
            key={item.label}
            className="rounded-[11px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-subtle)]"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              {item.label}
            </p>
            <p
              className={`mt-2 font-display text-3xl leading-none tracking-[-0.02em] ${
                item.accent ? "text-[var(--accent-coral)]" : "text-[var(--text-primary)]"
              }`}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
            Stack trace
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
            redacted server-side
          </span>
        </div>
        <CodeBlock filename="stack-trace.txt" code={issue.stack || issue.message} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
            Associated replay sessions{" "}
            <span className="italic text-[var(--accent-coral)]">({issue.sessionIds.length})</span>
          </h2>
          <Link
            href={`/app/projects/${projectId}/sessions`}
            className="font-mono text-[11px] text-[var(--accent-coral)]"
          >
            All sessions
          </Link>
        </div>
        {issue.sessionIds.length === 0 ? (
          <p className="rounded-[11px] border border-dashed border-[var(--border-strong)] px-4 py-6 text-center text-xs text-[var(--text-secondary)]">
            No sessions linked to this issue yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {issue.sessionIds.map((sid) => (
              <Link
                key={sid}
                href={`/app/projects/${projectId}/sessions/${sid}`}
                className="group inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-mono text-xs text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-[border-color,transform] hover:-translate-y-px hover:border-[var(--accent-coral)]"
              >
                <span className="inline-block h-0 w-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-[var(--accent-coral)]" aria-hidden="true" />
                <span>Replay {sid}</span>
                <Badge tone="coral">
                  <ArrowRelay>Inspect</ArrowRelay>
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
