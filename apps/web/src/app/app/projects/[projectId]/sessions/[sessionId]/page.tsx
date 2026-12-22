import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@bugloom/ui";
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

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Link href={`/app/projects/${projectId}/sessions`} className="hover:underline">
              ← Back to Sessions
            </Link>
            <span>/</span>
            <span className="font-mono">{sessionId}</span>
          </div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            Session Investigation Workspace
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {detail.issues.map((issue) => (
            <Link key={issue.id} href={`/app/projects/${projectId}/errors/${issue.id}`}>
              <Badge tone="coral">Linked Issue: {issue.title.slice(0, 36)}…</Badge>
            </Link>
          ))}
        </div>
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
