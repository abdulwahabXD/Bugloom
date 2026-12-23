import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRelay, Badge } from "@bugloom/ui";
import { PageHeader } from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { getProjectForUser, listIssuesForProject } from "@/lib/store";

export const dynamic = "force-dynamic";

const statusTone: Record<string, "ok" | "warn" | "coral" | "neutral"> = {
  resolved: "ok",
  investigating: "warn",
  open: "coral",
  ignored: "neutral",
};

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
  const openCount = issues.filter(
    (issue) => issue.status === "open" || issue.status === "investigating"
  ).length;
  const resolvedCount = issues.filter((issue) => issue.status === "resolved").length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Error monitoring"
        back={{ href: `/app/projects/${projectId}`, label: project.name }}
        title={
          <>
            Grouped issues{" "}
            <span className="italic text-[var(--accent-coral)]">({issues.length})</span>
          </>
        }
        description="Exceptions grouped by normalized error fingerprint and linked to replay sessions."
      />

      {issues.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[var(--text-secondary)]">
            Total <strong className="text-[var(--text-primary)]">{issues.length}</strong>
          </span>
          <span className="rounded-full border border-[var(--accent-coral)]/30 bg-[var(--accent-coral-soft)] px-3 py-1.5 text-[var(--accent-coral)]">
            Active <strong>{openCount}</strong>
          </span>
          <span className="rounded-full border border-[var(--status-ok)]/30 bg-[var(--accent-signal-soft)] px-3 py-1.5 text-[var(--status-ok)]">
            Resolved <strong>{resolvedCount}</strong>
          </span>
        </div>
      )}

      {issues.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-14 text-center">
          <p className="font-display text-2xl text-[var(--text-primary)]">No error issues detected.</p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
            Unhandled exceptions and promise rejections captured by the SDK will group here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {issues.map((issue) => (
            <Link
              key={issue.id}
              href={`/app/projects/${projectId}/errors/${issue.id}`}
              className="group block rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-subtle)] transition-[border-color,transform] hover:-translate-y-px hover:border-[var(--border-strong)] sm:px-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                        issue.status === "resolved"
                          ? "bg-[var(--status-ok)]"
                          : issue.status === "investigating"
                            ? "bg-[var(--status-warn)]"
                            : "bg-[var(--accent-coral)]"
                      }`}
                      aria-hidden="true"
                    />
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {issue.title}
                    </p>
                  </div>
                  <p className="truncate font-mono text-[11px] text-[var(--text-secondary)]">
                    fp {issue.fingerprint} · {issue.occurrences} occurrence(s) ·{" "}
                    {issue.sessionIds.length} session(s)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={statusTone[issue.status] ?? "neutral"}>{issue.status}</Badge>
                  <span className="font-mono text-[11px] font-medium text-[var(--accent-coral)] opacity-0 transition-opacity group-hover:opacity-100 max-sm:opacity-100">
                    <ArrowRelay>Inspect</ArrowRelay>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
