import Link from "next/link";
import {
  ArrowRelay,
  Badge,
  LiftAndTilt,
  Reveal,
  SpotlightCard,
} from "@bugloom/ui";
import { Activity, AlertCircle, FolderKanban, PlaySquare, Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { listIssuesForProject, listProjectsForUser, listSessionsForProject } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AppOverviewPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const projects = listProjectsForUser(user.id);
  const projectStats = projects.map((project) => {
    const sessions = listSessionsForProject(project.id);
    const issues = listIssuesForProject(project.id);
    const activeIssues = issues.filter(
      (issue) => issue.status === "open" || issue.status === "investigating"
    );
    return { project, sessions, issues, activeIssues };
  });

  const totalSessions = projectStats.reduce((sum, item) => sum + item.sessions.length, 0);
  const totalActive = projectStats.reduce((sum, item) => sum + item.activeIssues.length, 0);
  const totalResolved = projectStats.reduce(
    (sum, item) => sum + item.issues.filter((issue) => issue.status === "resolved").length,
    0
  );
  const latestSession = projectStats
    .flatMap((item) =>
      item.sessions.map((session) => ({
        project: item.project,
        session,
      }))
    )
    .sort((a, b) => b.session.startedAt.localeCompare(a.session.startedAt))[0];

  const firstName = user.name.split(" ")[0] || "there";

  const stats = [
    {
      label: "Projects",
      value: projects.length,
      icon: FolderKanban,
      note: "isolated workspaces",
    },
    {
      label: "Sessions",
      value: totalSessions,
      icon: PlaySquare,
      note: "recorded browser runs",
    },
    {
      label: "Active issues",
      value: totalActive,
      icon: AlertCircle,
      note: "open or investigating",
      accent: true,
    },
    {
      label: "Resolved",
      value: totalResolved,
      icon: Activity,
      note: "closed with evidence",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="relative isolate overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-subtle)] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-60" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-[var(--accent-coral)] opacity-[0.1] blur-[80px]"
        />
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="space-y-2.5">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-coral)]">
              <span className="h-px w-6 bg-[var(--accent-coral)]" aria-hidden="true" />
              Workspace overview
            </p>
            <h1 className="font-display text-3xl leading-[1] tracking-[-0.022em] text-[var(--text-primary)] sm:text-[2.6rem]">
              Welcome back, <span className="italic text-[var(--accent-coral)]">{firstName}.</span>
            </h1>
            <p className="max-w-xl text-[13px] leading-relaxed text-[var(--text-secondary)]">
              Pick a project to inspect recorded sessions, grouped errors, and investigation notes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/app/onboarding"
              className="inline-flex h-10 items-center rounded-[7px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
            >
              SDK setup
            </Link>
            <Link
              href="/app/projects/new"
              className="inline-flex h-10 items-center rounded-[7px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-[var(--text-on-accent)] shadow-[0_14px_28px_-16px_var(--accent-coral)] transition-[transform,background-color] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              <ArrowRelay>New project</ArrowRelay>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Reveal key={stat.label} delay={idx * 0.04}>
              <div className="relative overflow-hidden rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-subtle)] sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                    {stat.label}
                  </span>
                  <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                </div>
                <p
                  className={`mt-3 font-display text-5xl leading-none tracking-[-0.04em] ${
                    stat.accent ? "text-[var(--accent-coral)]" : "text-[var(--text-primary)]"
                  }`}
                >
                  {stat.value}
                </p>
                <p className="mt-2 font-mono text-[10px] text-[var(--text-muted)]">{stat.note}</p>
              </div>
            </Reveal>
          );
        })}
      </div>

      {latestSession && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--accent-coral)]/30 bg-[var(--accent-coral-soft)] text-[var(--accent-coral)]">
              <PlaySquare className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Latest session · {latestSession.project.name}
              </p>
              <p className="truncate font-mono text-xs text-[var(--text-primary)]">
                {latestSession.session.id}
              </p>
            </div>
          </div>
          <Link
            href={`/app/projects/${latestSession.project.id}/sessions/${latestSession.session.id}`}
            className="inline-flex items-center font-mono text-[11px] text-[var(--accent-coral)]"
          >
            <ArrowRelay>Open replay</ArrowRelay>
          </Link>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
            Projects
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            {projects.length} total
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-14 text-center">
            <FolderKanban className="h-6 w-6 text-[var(--accent-coral)]" aria-hidden="true" />
            <p className="mt-3 font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
              No projects yet.
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
              Create your first project to get a write-only ingest key and start capturing sessions.
            </p>
            <Link
              href="/app/projects/new"
              className="mt-5 inline-flex h-10 items-center rounded-[7px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-[var(--text-on-accent)]"
            >
              <ArrowRelay>New project</ArrowRelay>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projectStats.map(({ project, sessions, issues, activeIssues }, idx) => (
              <Reveal key={project.id} delay={idx * 0.04}>
                <LiftAndTilt className="h-full">
                  <SpotlightCard className="h-full rounded-[14px]">
                    <div className="flex h-full flex-col rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-subtle)] sm:p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5">
                          <Link
                            href={`/app/projects/${project.id}`}
                            className="font-display text-2xl leading-tight tracking-[-0.015em] text-[var(--text-primary)] transition-colors hover:text-[var(--accent-coral)]"
                          >
                            {project.name}
                          </Link>
                          <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {project.description || "No description provided."}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          {project.isSyntheticDemo && <Badge tone="ice">Synthetic demo</Badge>}
                          <Badge tone="neutral">{project.environment}</Badge>
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-[9px] border border-[var(--border-hairline)] bg-[var(--border-hairline)]">
                        {[
                          { label: "Sessions", value: sessions.length },
                          { label: "Active issues", value: activeIssues.length, accent: activeIssues.length > 0 },
                          { label: "Total issues", value: issues.length },
                        ].map((metric) => (
                          <div key={metric.label} className="bg-[var(--bg-subtle)] px-3 py-3">
                            <p
                              className={`font-display text-2xl leading-none tracking-[-0.02em] ${
                                metric.accent
                                  ? "text-[var(--accent-coral)]"
                                  : "text-[var(--text-primary)]"
                              }`}
                            >
                              {metric.value}
                            </p>
                            <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          {project.id}
                        </span>
                        <Link
                          href={`/app/projects/${project.id}`}
                          className="font-mono text-[11px] font-medium text-[var(--accent-coral)]"
                        >
                          <ArrowRelay>Open project</ArrowRelay>
                        </Link>
                      </div>
                    </div>
                  </SpotlightCard>
                </LiftAndTilt>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
