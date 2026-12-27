import Link from "next/link";
import { ArrowRelay, PenUnderline } from "@bugloom/ui";
import { BugloomMark } from "./Navbar";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Capabilities" },
      { href: "/#demo", label: "Interactive demo" },
      { href: "/app", label: "Workspace" },
    ],
  },
  {
    title: "Developers",
    links: [
      { href: "/docs", label: "Documentation" },
      { href: "/docs#privacy", label: "Privacy controls" },
      { href: "/changelog", label: "Changelog" },
    ],
  },
  {
    title: "Open Source",
    links: [
      { href: "/community", label: "Community" },
      {
        href: "https://github.com/abdulwahabXD/Bugloom",
        label: "GitHub repository",
        external: true,
      },
      { href: "/community", label: "Security reports" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-ink)] text-[var(--text-on-ink)] grain">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/3 -z-10 h-80 w-[42rem] rounded-full bg-[var(--accent-signal)] opacity-[0.08] blur-[80px]"
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-semibold tracking-[-0.02em]"
            >
              <BugloomMark />
              <span>Bugloom</span>
            </Link>
            <p className="max-w-sm font-display text-3xl leading-[1.08] tracking-[-0.015em] text-[var(--text-on-ink)]">
              Every bug has a story.{" "}
              <span className="italic text-[var(--accent-signal)]">Replay the evidence.</span>
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--text-on-ink-muted)]">
              Privacy-first browser session replay, error grouping, and sandboxed investigation for
              teams that ship on evidence instead of guesses.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ink-border)] bg-[var(--ink-overlay)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-on-ink-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-signal)] shadow-[0_0_10px_var(--accent-signal)]" />
              MIT licensed · Self-hostable
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            {columns.map((col) => (
              <div key={col.title} className="space-y-3">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-on-ink-muted)]">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={`${col.title}-${link.label}`}>
                      {"external" in link && link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[var(--text-on-ink-muted)] transition-colors hover:text-[var(--text-on-ink)]"
                        >
                          <PenUnderline>{link.label}</PenUnderline>
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-xs text-[var(--text-on-ink-muted)] transition-colors hover:text-[var(--text-on-ink)]"
                        >
                          <PenUnderline>{link.label}</PenUnderline>
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[var(--ink-border)] pt-6 text-[11px] text-[var(--text-on-ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-[0.12em]">
            © 2026 Bugloom · Capture it. Replay it. Resolve it.
          </p>
          <a
            href="https://github.com/abdulwahabXD/Bugloom"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[11px] text-[var(--text-on-ink)]"
          >
            <ArrowRelay>abdulwahabXD/Bugloom</ArrowRelay>
          </a>
        </div>
      </div>
    </footer>
  );
}
