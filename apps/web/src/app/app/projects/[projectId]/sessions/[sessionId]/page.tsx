import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@bugloom/ui";
import { formatDuration } from "@bugloom/shared";
import { PageHeader } from "@/components/PageHeader";
import { ReplayWorkspace } from "@/components/ReplayWorkspace";
import { getCurrentUser } from "@/lib/auth";
import {
  getProjectForUser,
  getSessionDetail,
  listInvestigationsForProject,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SessionReplayPage({
  params,
}: {
  params: Promise<{ projectId: string; sessionId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { projectId, sessionId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) notFound();

  const detail = getSessionDetail(projectId, sessionId);
  if (!detail) notFound();

  const investigations = listInvestigationsForProject(projectId);
  const existingInv = investigations.find((i) => i.sessionId === sessionId);
  const duration = Math.max(
    0,
    new Date(detail.session.endedAt).getTime() - new Date(detail.session.startedAt).getTime()
  );

  const meta = [
    { label: "Events", value: String(detail.events.length) },
    { label: "Duration", value: formatDuration(duration) },
    { label: "Exceptions", value: String(detail.session.errorCount), accent: detail.session.errorCount > 0 },
    { label: "Network", value: detail.session.hasNetworkFailure ? "failure" : "clean" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Session investigation"
        back={{ href: `/app/projects/${projectId}/sessions`, label: `${project.name} · Sessions` }}
        title={
          <>
            Replay{" "}
            <span className="font-mono text-[0.62em] tracking-normal text-[var(--accent-coral)]">
              {sessionId}
            </span>
          </>
        }
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="truncate font-mono text-[11px]">{detail.session.url}</span>
            {detail.session.isSyntheticDemo && <Badge tone="ice">Synthetic demo</Badge>}
            <Badge tone="neutral">{detail.session.environment}</Badge>
          </span>
        }
        actions={
          detail.issues.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {detail.issues.map((issue) => (
                <Link key={issue.id} href={`/app/projects/${projectId}/errors/${issue.id}`}>
                  <Badge tone="coral">Linked issue · {issue.title.slice(0, 30)}</Badge>
                </Link>
              ))}
            </div>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {meta.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 shadow-[var(--shadow-subtle)]"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
              {item.label}
            </span>
            <span
              className={`font-mono text-xs font-semibold ${
                item.accent ? "text-[var(--accent-coral)]" : "text-[var(--text-primary)]"
              }`}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>

      <ReplayWorkspace
        sessionId={sessionId}
        projectId={projectId}
        events={detail.events}
        isSyntheticDemo={detail.session.isSyntheticDemo}
        initialInvestigation={
          existingInv
            ? {
                id: existingInv.id,
                title: existingInv.title,
                notes: existingInv.notes,
                resolutionSummary: existingInv.resolutionSummary,
                externalRef: existingInv.externalRef,
                status: existingInv.status,
              }
            : undefined
        }
      />
    </div>
  );
}
