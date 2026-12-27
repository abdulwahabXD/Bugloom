import Link from "next/link";
import { Badge, PenUnderline } from "@bugloom/ui";
import { Database, Mail, ShieldCheck, User } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Account"
        title="Account settings"
        description="Profile and local storage configuration for this self-hosted workspace."
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <section className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-panel)] sm:p-6 lg:col-span-7">
          <div className="flex items-center gap-4 border-b border-[var(--border-hairline)] pb-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent-coral)] font-mono text-sm font-semibold text-[var(--text-on-accent)] shadow-[0_12px_24px_-12px_var(--accent-coral)]">
              {initials || "BL"}
            </span>
            <div className="min-w-0">
              <p className="font-display text-2xl leading-tight tracking-[-0.015em] text-[var(--text-primary)]">
                {user.name}
              </p>
              <p className="truncate font-mono text-[11px] text-[var(--text-secondary)]">{user.email}</p>
            </div>
          </div>

          <dl className="divide-y divide-[var(--border-hairline)] text-xs">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                Name
              </dt>
              <dd className="font-medium text-[var(--text-primary)]">{user.name}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </dt>
              <dd className="font-mono text-[var(--text-primary)]">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                Storage mode
              </dt>
              <dd>
                <Badge tone="ice">{process.env.BUGLOOM_STORAGE_MODE || "local"}</Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Session
              </dt>
              <dd>
                <Badge tone="ok" dot>
                  authenticated
                </Badge>
              </dd>
            </div>
          </dl>
        </section>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-coral)]">
              Privacy posture
            </p>
            <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              <li>Input masking defaults on for every project.</li>
              <li>Secrets are scrubbed in the browser and re-validated on ingest.</li>
              <li>SDK keys are write-only and stored hashed.</li>
              <li>Replay frames render inside a script-disabled iframe.</li>
            </ul>
          </div>
          <div className="rounded-[12px] border border-dashed border-[var(--border-strong)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            Looking for ingest keys and masking defaults? Open a project and visit{" "}
            <span className="font-mono text-[var(--text-primary)]">Project settings</span>.{" "}
            <Link href="/docs#self-hosting" className="font-medium text-[var(--accent-coral)]">
              <PenUnderline>Self-hosting guide →</PenUnderline>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
