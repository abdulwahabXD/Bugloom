import Link from "next/link";
import { ArrowRelay, Badge, PenUnderline, Reveal, SectionHeading } from "@bugloom/ui";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata = {
  title: "Changelog — Bugloom",
  description: "Release notes and engineering milestones for Bugloom.",
};

const releaseGroups = [
  {
    tone: "coral" as const,
    tag: "Capture",
    items: [
      "@bugloom/capture-sdk with rrweb DOM snapshots and incremental mutations",
      "Console, exception, navigation, click and network capture with redaction",
      "Bounded ring buffer, 5s flush cadence, pagehide sendBeacon delivery",
      "Consent gating and sample-rate controls",
    ],
  },
  {
    tone: "ok" as const,
    tag: "Privacy",
    items: [
      "@bugloom/privacy: URL, text, header and input redaction utilities",
      "Block / mask / ignore selectors wired into rrweb recording",
      "Server-side re-validation of every ingested event",
    ],
  },
  {
    tone: "ice" as const,
    tag: "Replay",
    items: [
      "@bugloom/replay-engine: deterministic timeline builder and gap detection",
      "Pure playback state reducer with tested transitions",
      "HTML node sanitizer stripping scripts and inline handlers",
      "Sandboxed iframe replay with script execution disabled",
    ],
  },
  {
    tone: "neutral" as const,
    tag: "Workspace",
    items: [
      "Synthetic demo project, session, grouped issue and share link",
      "Project-isolated sessions, errors and investigation notes",
      "Write-only ingest keys with origin allowlist and rate limiting",
      "Expiring, revocable, password-capable share links",
    ],
  },
  {
    tone: "ok" as const,
    tag: "Design",
    items: [
      "Light and dark themes with system color-scheme awareness and cross-tab sync",
      "Theme toggle in the public navbar, workspace sidebar and login screen (T to toggle)",
      "Theme-aware ink-surface and code tokens so panels stay legible in both modes",
      "prefers-reduced-motion, prefers-contrast and focus-visible accessibility support",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative isolate overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-70" />
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <Badge tone="coral">Changelog</Badge>
            <h1 className="mt-5 max-w-3xl font-display text-4xl leading-[0.98] tracking-[-0.028em] text-[var(--text-primary)] sm:text-6xl">
              What shipped, <span className="italic text-[var(--accent-coral)]">in plain language.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Bugloom is pre-1.0. Entries describe what is actually in the repository — no invented
              customer logos or fictional adoption numbers.
            </p>
          </div>
        </section>

        <section className="bg-[var(--bg-canvas)] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="sticky top-24 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-coral)]/40 bg-[var(--accent-coral-soft)] font-mono text-xs font-semibold text-[var(--accent-coral)]">
                      v0.1
                    </span>
                    <div>
                      <p className="font-display text-3xl tracking-[-0.02em] text-[var(--text-primary)]">
                        v0.1.0
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        Initial public foundation
                      </p>
                    </div>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    The first complete vertical slice: capture in the browser, scrub before egress,
                    replay inside a script-disabled sandbox, group errors, and investigate in a
                    self-hostable workspace.
                  </p>
                  <Link
                    href="/docs"
                    className="inline-flex items-center font-mono text-xs text-[var(--accent-coral)]"
                  >
                    <PenUnderline>Read the documentation →</PenUnderline>
                  </Link>
                </div>
              </div>

              <div className="relative space-y-6 lg:col-span-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[15px] top-2 bottom-2 hidden w-px bg-[var(--border-hairline)] sm:block"
                />
                {releaseGroups.map((group, idx) => (
                  <Reveal key={group.tag} delay={idx * 0.05}>
                    <div className="relative flex gap-5">
                      <div className="relative z-10 hidden shrink-0 pt-1 sm:block">
                        <span className="flex h-[31px] w-[31px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
                          <span className="h-2 w-2 rounded-full bg-[var(--accent-coral)]" />
                        </span>
                      </div>
                      <article className="flex-1 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-subtle)] sm:p-6">
                        <div className="flex items-center justify-between gap-3">
                          <Badge tone={group.tone}>{group.tag}</Badge>
                          <span className="font-mono text-[10px] text-[var(--text-muted)]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <ul className="mt-4 space-y-2.5">
                          {group.items.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--accent-coral)]"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </article>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              index="02"
              eyebrow="Versioning"
              title="Pre-1.0, but verifiable."
              description="Every claim on this page corresponds to packages, routes, or tests in the repository. Inspect the source or run the verification suite to confirm."
              action={
                <a
                  href="https://github.com/abdulwahabXD/Bugloom/commits/main"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center rounded-[7px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-primary)]"
                >
                  <ArrowRelay>View commit history</ArrowRelay>
                </a>
              }
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
