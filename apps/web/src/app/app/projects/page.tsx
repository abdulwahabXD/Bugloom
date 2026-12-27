import Link from "next/link";
import { ArrowRelay, Badge, PenUnderline } from "@bugloom/ui";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { listIssuesForProject, listProjectsForUser, listSessionsForProject } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProjectsListPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const projects = listProjectsForUser(user.id);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        description="Each project has isolated sessions, error fingerprints, and write-only SDK keys."
        actions={
          <Link
            href="/app/projects/new"
            className="inline-flex h-10 items-center rounded-[7px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-[var(--text-on-accent)] shadow-[0_14px_28px_-16px_var(--accent-coral)] transition-[transform,background-color] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <ArrowRelay>Create project</ArrowRelay>
          </Link>
        }
      />

      {projects.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-14 text-center">
          <p className="font-display text-2xl text-[var(--text-primary)]">No projects yet.</p>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            Create a project to get a write-only key and start capturing sessions.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project, idx) => {
            const sessions = listSessionsForProject(project.id);
            const issues = listIssuesForProject(project.id);
            const active = issues.filter(
              (issue) => issue.status === "open" || issue.status === "investigating"
            ).length;

            return (
              <div
                key={project.id}
                className="group relative overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-subtle)] transition-[border-color,transform] hover:-translate-y-px hover:border-[var(--border-strong)] sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-4">
                    <span className="mt-0.5 hidden font-mono text-[11px] text-[var(--text-muted)] sm:block">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/app/projects/${project.id}`}
                          className="font-display text-2xl leading-tight tracking-[-0.015em] text-[var(--text-primary)] transition-colors hover:text-[var(--accent-coral)]"
                        >
                          {project.name}
                        </Link>
                        {project.isSyntheticDemo && <Badge tone="ice">Synthetic demo</Badge>}
                        <Badge tone="neutral">{project.environment}</Badge>
                      </div>
                      <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                        {project.id} · Domains:{" "}
                        {project.allowedDomains.length > 0
                          ? project.allowedDomains.join(", ")
                          : "any origin"}{" "}
                        · Retention {project.retentionDays}d
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 inline-flex items-center gap-3 font-mono text-[11px] text-[var(--text-secondary)]">
                      <span>
                        <strong className="text-[var(--text-primary)]">{sessions.length}</strong>{" "}
                        sessions
                      </span>
                      <span>
                        <strong className={active > 0 ? "text-[var(--accent-coral)]" : "text-[var(--text-primary)]"}>
                          {active}
                        </strong>{" "}
                        active
                      </span>
                    </span>
                    {[
                      { href: `/app/projects/${project.id}/sessions`, label: "Sessions" },
                      { href: `/app/projects/${project.id}/errors`, label: "Errors" },
                      { href: `/app/projects/${project.id}/settings`, label: "Settings" },
                    ].map((link) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5">
                  <p className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                    {project.description || "No description provided."}
                  </p>
                  <Link
                    href={`/app/projects/${project.id}`}
                    className="ml-4 shrink-0 font-mono text-[11px] font-medium text-[var(--accent-coral)]"
                  >
                    <PenUnderline>Open →</PenUnderline>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
