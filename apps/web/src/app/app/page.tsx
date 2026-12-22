import Link from "next/link";
import { ArrowRelay, Badge, Panel } from "@bugloom/ui";
import { getCurrentUser } from "@/lib/auth";
import { listIssuesForProject, listProjectsForUser, listSessionsForProject } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AppOverviewPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const projects = listProjectsForUser(user.id);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Workspace Overview
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Select a project to inspect recorded sessions, grouped errors, and investigations.
          </p>
        </div>
        <Link
          href="/app/projects/new"
          className="inline-flex h-9 items-center rounded-[5px] bg-[var(--accent-coral)] px-3.5 text-xs font-medium text-white hover:bg-[var(--accent-coral-hover)]"
        >
          <ArrowRelay>New Project</ArrowRelay>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {projects.map((project) => {
          const sessions = listSessionsForProject(project.id);
          const issues = listIssuesForProject(project.id);
          const openIssues = issues.filter((i) => i.status === "open" || i.status === "investigating");

          return (
            <Panel key={project.id} className="p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/app/projects/${project.id}`}
                    className="text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent-coral)]"
                  >
                    {project.name}
                  </Link>
                  <div className="flex items-center gap-1.5">
                    {project.isSyntheticDemo && <Badge tone="ice">SYNTHETIC DEMO</Badge>}
                    <Badge tone="neutral">{project.environment}</Badge>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                  {project.description || "No description provided."}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-xs">
                <div className="flex items-center gap-4 font-mono text-[var(--text-secondary)]">
                  <span>{sessions.length} session(s)</span>
                  <span>{openIssues.length} active issue(s)</span>
                </div>
                <Link
                  href={`/app/projects/${project.id}`}
                  className="font-medium text-[var(--accent-coral)] hover:underline"
                >
                  Open →
                </Link>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
