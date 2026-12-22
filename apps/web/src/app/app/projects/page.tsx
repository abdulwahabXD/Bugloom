import Link from "next/link";
import { ArrowRelay, Badge, Panel } from "@bugloom/ui";
import { getCurrentUser } from "@/lib/auth";
import { listProjectsForUser } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProjectsListPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const projects = listProjectsForUser(user.id);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Projects
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Each project has isolated sessions, error fingerprints, and write-only SDK keys.
          </p>
        </div>
        <Link
          href="/app/projects/new"
          className="inline-flex h-9 items-center rounded-[5px] bg-[var(--accent-coral)] px-3.5 text-xs font-medium text-white"
        >
          <ArrowRelay>Create Project</ArrowRelay>
        </Link>
      </div>

      <Panel className="divide-y divide-[var(--border-hairline)]">
        {projects.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Link
                  href={`/app/projects/${p.id}`}
                  className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-coral)]"
                >
                  {p.name}
                </Link>
                {p.isSyntheticDemo && <Badge tone="ice">SYNTHETIC DEMO</Badge>}
                <Badge tone="neutral">{p.environment}</Badge>
              </div>
              <p className="font-mono text-xs text-[var(--text-secondary)]">
                ID: {p.id} · Domains: {p.allowedDomains.join(", ")} · Retention: {p.retentionDays}d
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Link
                href={`/app/projects/${p.id}/sessions`}
                className="rounded-[4px] border border-[var(--border-hairline)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)]"
              >
                Sessions
              </Link>
              <Link
                href={`/app/projects/${p.id}/errors`}
                className="rounded-[4px] border border-[var(--border-hairline)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)]"
              >
                Errors
              </Link>
              <Link
                href={`/app/projects/${p.id}/settings`}
                className="rounded-[4px] border border-[var(--border-hairline)] px-2.5 py-1.5 hover:bg-[var(--bg-subtle)]"
              >
                Settings
              </Link>
            </div>
          </div>
        ))}
      </Panel>
    </div>
  );
}
