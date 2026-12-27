import Link from "next/link";
import {
  ArrowRelay,
  Badge,
  LiftAndTilt,
  PenUnderline,
  Reveal,
  SectionHeading,
  SpotlightCard,
} from "@bugloom/ui";
import { Check, ShieldCheck, Terminal } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PrivacyRedactionDemo } from "@/components/PrivacyRedactionDemo";

export const metadata = {
  title: "Capabilities — Bugloom",
  description:
    "Session replay, error grouping, redacted network timelines, and a sandboxed investigation workspace.",
};

const pillars = [
  {
    tag: "Capture",
    title: "DOM snapshots + incremental mutations",
    body: "rrweb records the page as it changes, while Bugloom-native events add console output, fetch/XHR requests, clicks, navigations, and exceptions into a single ordered envelope.",
    bullets: [
      "Bounded 400-event buffer with drop accounting",
      "Flush every ≤5s and on pagehide via sendBeacon",
      "Consent gating with grantConsent() / revokeConsent()",
    ],
  },
  {
    tag: "Privacy",
    title: "Redaction before egress — and on ingest",
    body: "Inputs are masked by default. Tokens, JWTs, API keys, cards, and sensitive query params are scrubbed client-side, then re-validated server-side before persistence.",
    bullets: [
      "data-bugloom-block / data-bugloom-mask selectors",
      "Credential headers stripped from events",
      "Server-side re-sanitization on every batch",
    ],
  },
  {
    tag: "Replay",
    title: "Sandboxed, script-disabled reconstruction",
    body: "Recorded DOM renders inside an iframe with sandbox=\"allow-same-origin\" and no allow-scripts. Inline scripts and event handlers are stripped by the sanitizer.",
    bullets: [
      "Deterministic (sequence, timestamp) ordering",
      "Honest sequence-gap detection",
      "Timeline markers for errors, failed network, console and clicks",
    ],
  },
  {
    tag: "Diagnosis",
    title: "Error grouping that ignores noise",
    body: "Exception messages are normalized against dynamic numbers, UUIDs, and hex IDs so the same root cause lands in one issue with an occurrence count and affected sessions.",
    bullets: [
      "Open · investigating · resolved · ignored workflow",
      "Occurrence counts, stack trace and fingerprint detail",
      "Linked replay sessions for every grouped error",
    ],
  },
  {
    tag: "Investigation",
    title: "Notes, resolution status, shareable evidence",
    body: "Capture root cause notes next to the replay and create read-only share links that expire, can be revoked, and can require a password.",
    bullets: [
      "Expiring links up to 720 hours",
      "Password-protected share resolution",
      "Investigation record linked to project + session",
    ],
  },
  {
    tag: "Platform",
    title: "Write-only keys and tenant isolation",
    body: "Browser keys only post to ingestion. Every read path requires an authenticated session and verifies project ownership; ingestion enforces origin allowlists and rate limits.",
    bullets: [
      "Origin / Referer checked against project allowedDomains",
      "240 ingest calls per key per minute",
      "Row-level security policies in Supabase schema",
    ],
  },
];

const sandboxCode = `<iframe
  sandbox="allow-same-origin"
  srcDoc={sanitizeReplayHtml(recordedDom)}
  title="Sandboxed session replay"
/>`;

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative isolate overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-70" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 -z-10 h-[28rem] w-[28rem] rounded-full bg-[var(--accent-coral)] opacity-[0.09] blur-[110px]"
          />
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="coral">Capabilities</Badge>
              <Badge tone="neutral">v0.1.0</Badge>
            </div>
            <h1 className="mt-5 max-w-4xl font-display text-4xl leading-[0.98] tracking-[-0.028em] text-[var(--text-primary)] sm:text-6xl lg:text-[4.2rem]">
              Every clue captured.
              <span className="block italic text-[var(--accent-coral)]">Every failure replayable.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Six layers working together: capture, privacy, replay, grouping, investigation, and
              platform isolation. No fabricated metrics — each capability maps to code and tests in
              the repository.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/app"
                className="inline-flex h-11 items-center rounded-[8px] bg-[var(--accent-coral)] px-5 text-sm font-medium text-[var(--text-on-accent)] shadow-[0_16px_32px_-18px_var(--accent-coral)] transition-[transform,background-color] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
              >
                <ArrowRelay>Try the workspace</ArrowRelay>
              </Link>
              <Link
                href="/docs"
                className="inline-flex h-11 items-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
              >
                Read the docs
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-[var(--bg-canvas)] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
            <Reveal>
              <SectionHeading
                index="01"
                eyebrow="System pillars"
                title={
                  <>
                    Built like an <span className="italic text-[var(--accent-coral)]">instrument.</span>
                  </>
                }
                description="Each pillar is a real package or route in the monorepo, wired together with strict TypeScript and tested edge cases."
              />
            </Reveal>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {pillars.map((pillar, idx) => (
                <Reveal key={pillar.tag} delay={idx * 0.04}>
                  <LiftAndTilt className="h-full">
                    <SpotlightCard className="h-full rounded-[14px]">
                      <article className="relative flex h-full flex-col rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-subtle)] sm:p-7">
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
                          <span className="text-[var(--accent-coral)]">{pillar.tag}</span>
                          <span className="text-[var(--text-muted)]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <h3 className="mt-4 font-display text-[1.9rem] leading-[1.05] tracking-[-0.018em] text-[var(--text-primary)]">
                          {pillar.title}
                        </h3>
                        <p className="mt-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                          {pillar.body}
                        </p>
                        <ul className="mt-5 space-y-2.5 border-t border-[var(--border-hairline)] pt-4">
                          {pillar.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]"
                            >
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </article>
                    </SpotlightCard>
                  </LiftAndTilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-5 lg:col-span-5">
              <SectionHeading
                index="02"
                eyebrow="Replay sandbox"
                title={
                  <>
                    Recorded DOM is <span className="italic text-[var(--accent-coral)]">untrusted input.</span>
                  </>
                }
                description="Captured pages can contain anything — including injected markup. Replay treats recorded DOM as hostile: scripts never run, handlers are stripped, and the iframe is isolated."
              />
              <ul className="space-y-3 text-[13px] text-[var(--text-secondary)]">
                {[
                  "iframe sandbox omits allow-scripts entirely",
                  "HTML sanitizer strips <script> tags and inline event handlers",
                  "Playback state is a pure reducer with tested transitions",
                  "Missing events produce visible gaps, not guessed frames",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/docs#quickstart"
                className="inline-flex items-center font-mono text-xs text-[var(--accent-coral)]"
              >
                <PenUnderline>See replay setup →</PenUnderline>
              </Link>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <div className="overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-code)] shadow-[var(--shadow-panel)]">
                <div className="flex items-center gap-2 border-b border-[var(--ink-border)] px-4 py-2 font-mono text-[11px] text-[var(--text-on-ink-muted)]">
                  <Terminal className="h-3.5 w-3.5 text-[var(--accent-signal)]" aria-hidden="true" />
                  replay-frame.tsx
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-[12px] leading-[1.75] text-[var(--text-code)]">
                  <code>{sandboxCode}</code>
                </pre>
              </div>
              <Reveal delay={0.05}>
                <PrivacyRedactionDemo />
              </Reveal>
            </div>
          </div>
        </section>

        <section className="bg-[var(--bg-canvas)] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-5 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-subtle)] sm:p-8">
              <div>
                <p className="font-display text-3xl tracking-[-0.02em] text-[var(--text-primary)]">
                  Inspect the real thing.
                </p>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  The seeded demo workspace has a 500, a grouped issue, and a replayable session.
                </p>
              </div>
              <Link
                href="/app"
                className="inline-flex h-11 items-center rounded-[8px] bg-[var(--accent-coral)] px-5 text-sm font-medium text-[var(--text-on-accent)] shadow-[0_16px_32px_-18px_var(--accent-coral)] transition-[transform,background-color] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
              >
                <ArrowRelay>Open workspace</ArrowRelay>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
