import Link from "next/link";
import {
  ArrowRelay,
  Badge,
  LetterRoll,
  LiftAndTilt,
  Marquee,
  PenUnderline,
  Reveal,
  SectionHeading,
  SpotlightCard,
  SquareFill,
} from "@bugloom/ui";
import { ArrowUpRight, Check } from "lucide-react";
import { Footer } from "@/components/Footer";
import { IntegrationSnippet } from "@/components/IntegrationSnippet";
import { InteractiveCraftStrip } from "@/components/InteractiveCraftStrip";
import { IsometricPipelineGraphic } from "@/components/IsometricPipelineGraphic";
import { MicroInteractionLab } from "@/components/MicroInteractionLab";
import { Navbar } from "@/components/Navbar";
import { PrivacyRedactionDemo } from "@/components/PrivacyRedactionDemo";
import { ReplayWorkspace } from "@/components/ReplayWorkspace";
import { getDemoReplayBundle } from "@/lib/store";

export const dynamic = "force-dynamic";

const capabilities = [
  {
    tag: "Capture SDK",
    title: "Event-based DOM & interaction recording",
    body: "rrweb DOM snapshots and incremental mutations, paired with navigation, click, console, fetch/XHR, and exception capture. Bounded buffer with 5s and pagehide flushing.",
  },
  {
    tag: "Replay Engine",
    title: "Sandboxed replay synced to markers",
    body: "Reconstructs recorded sessions inside a script-disabled iframe. Jump to the next or previous failure, inspect real sequence gaps, and scrub without inventing missing states.",
  },
  {
    tag: "Error Monitoring",
    title: "Deterministic fingerprinting & grouping",
    body: "Normalizes UUIDs, numbers, and hex addresses in error messages so recurring exceptions group cleanly into open, investigating, resolved, or ignored issues.",
  },
  {
    tag: "Network & Console",
    title: "Redacted HTTP & console timelines",
    body: "Tracks method, redacted URL, status code, duration, and failure reason without collecting request or response bodies or credentials by default.",
  },
  {
    tag: "Investigations",
    title: "Evidence notes, status & expiring shares",
    body: "Document root causes next to the replay, attach resolution summaries, and create revocable, expiring, or password-protected read-only links.",
  },
  {
    tag: "Privacy & Security",
    title: "Client + server defense in depth",
    body: "Write-only SDK keys, domain allowlists, rate limiting, input masking by default, and independent server-side secret redaction on ingest.",
  },
];

const specRows = [
  { label: "Replay isolation", value: 'sandbox="allow-same-origin"' },
  { label: "Default input mask", value: "Enabled by default", accent: true },
  { label: "SDK keys", value: "Write-only · bl_ingest_…" },
  { label: "Flush cadence", value: "5s + pagehide beacon" },
];

const privacyPoints = [
  "Every <input> and <textarea> masked before serialization",
  "Bearer tokens, JWTs, API keys, card numbers, and query secrets scrubbed",
  "Block or mask any subtree with data-bugloom-block / data-bugloom-mask",
  "Independent server-side re-validation before events persist",
];

export default function LandingPage() {
  const demo = getDemoReplayBundle();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative isolate overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-[var(--accent-coral)] opacity-[0.09] blur-[120px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-40 bottom-0 -z-10 h-72 w-72 rounded-full bg-[var(--accent-signal)] opacity-[0.08] blur-[100px]"
          />

          <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <div className="space-y-7 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                    <SquareFill active size={9} />
                    Privacy-first DOM replay
                  </span>
                  <Badge tone="ice">Open source · MIT</Badge>
                  <Badge tone="coral">v0.1.0</Badge>
                </div>

                <h1 className="font-display text-[2.8rem] leading-[0.96] tracking-[-0.028em] text-[var(--text-primary)] sm:text-6xl lg:text-[4.7rem]">
                  Every bug has a story.
                  <span className="mt-1 block italic text-[var(--accent-coral)]">
                    <LetterRoll text="Replay the evidence." active />
                  </span>
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-[17px]">
                  Bugloom captures DOM mutations, console output, failed network requests, and
                  unhandled exceptions in a lightweight browser SDK — with{" "}
                  <span className="text-[var(--text-primary)]">inputs masked</span> and{" "}
                  <span className="text-[var(--text-primary)]">secrets scrubbed</span> before
                  anything leaves the client.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/app"
                    className="inline-flex h-12 items-center rounded-[8px] bg-[var(--accent-coral)] px-5 text-sm font-medium text-[var(--text-on-accent)] shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_18px_36px_-18px_var(--accent-coral)] transition-[background-color,transform] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
                  >
                    <ArrowRelay>Launch workspace</ArrowRelay>
                  </Link>
                  <Link
                    href="/docs"
                    className="inline-flex h-12 items-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 text-sm font-medium text-[var(--text-primary)] shadow-[var(--shadow-subtle)] transition-[border-color,transform] hover:-translate-y-px hover:border-[var(--text-primary)]"
                  >
                    Read SDK docs
                  </Link>
                  <a
                    href="https://github.com/abdulwahabXD/Bugloom"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-12 items-center px-2 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    <PenUnderline>abdulwahabXD/Bugloom →</PenUnderline>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  <span>rrweb snapshots</span>
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-coral)]" aria-hidden="true" />
                  <span>Script-disabled iframe</span>
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-coral)]" aria-hidden="true" />
                  <span>Write-only keys</span>
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-coral)]" aria-hidden="true" />
                  <span>Self-hostable</span>
                </div>
              </div>

              {/* Evidence spec card */}
              <div className="lg:col-span-5">
                <Reveal delay={0.1}>
                  <LiftAndTilt>
                    <SpotlightCard className="rounded-[14px]">
                      <div className="relative overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-panel)] sm:p-6">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-[var(--text-muted)] opacity-50"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[var(--text-muted)] opacity-50"
                        />
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                          <span>Evidence spec</span>
                          <span className="text-[var(--text-muted)]">v0.1.0</span>
                        </div>

                        <div className="mt-5 flex items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                          <div>
                            <p className="font-display text-6xl leading-none tracking-[-0.04em] text-[var(--text-primary)]">
                              3.55
                              <span className="ml-1 font-mono text-sm tracking-normal text-[var(--text-secondary)]">
                                KB
                              </span>
                            </p>
                            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                              Core SDK gzipped (excl. rrweb)
                            </p>
                          </div>
                          <Badge tone="ok" dot>
                            measured
                          </Badge>
                        </div>

                        <dl className="mt-1 divide-y divide-[var(--border-hairline)] text-xs">
                          {specRows.map((row) => (
                            <div
                              key={row.label}
                              className="flex items-center justify-between gap-4 py-2.5"
                            >
                              <dt className="text-[var(--text-secondary)]">{row.label}</dt>
                              <dd
                                className={`font-mono text-[11px] text-right ${
                                  row.accent
                                    ? "font-semibold text-[var(--accent-coral)]"
                                    : "text-[var(--text-primary)]"
                                }`}
                              >
                                {row.value}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        <p className="mt-3 font-mono text-[10px] text-[var(--text-muted)]">
                          Measured from packages/capture-sdk/dist/index.js
                        </p>
                      </div>
                    </SpotlightCard>
                  </LiftAndTilt>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* LIVE DEMO CONSOLE */}
        <section
          id="demo"
          className="relative border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-2">
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-coral)]">
                  <span className="h-px w-6 bg-[var(--accent-coral)]" aria-hidden="true" />
                  Interactive demo
                </p>
                <h2 className="font-display text-3xl tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
                  Watch the failure, frame by frame.
                </h2>
              </div>
              <div className="text-right font-mono text-[11px] text-[var(--text-secondary)]">
                <p>Project: {demo.project.name}</p>
                <p className="mt-0.5 text-[var(--text-muted)]">
                  Press Play · scrub markers · inspect Console &amp; Network
                </p>
              </div>
            </div>

            <ReplayWorkspace
              sessionId={demo.session.id}
              events={demo.events}
              isSyntheticDemo
              readOnly
              initialInvestigation={{
                id: demo.investigation.id,
                title: demo.investigation.title,
                notes: demo.investigation.notes,
                resolutionSummary: demo.investigation.resolutionSummary,
                status: demo.investigation.status,
              }}
            />

            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Synthetic dataset · real replay engine · missing states are never invented · signal theme active
            </p>
          </div>
        </section>

        <Marquee
          items={[
            "DOM snapshots",
            "Console logs",
            "Fetch + XHR",
            "Exception fingerprinting",
            "Sandboxed replay",
            "Input masking",
            "Secret scrubbing",
            "Expiring share links",
          ]}
        />

        {/* 01 — PIPELINE */}
        <section className="relative bg-[var(--bg-canvas)] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
            <Reveal>
              <SectionHeading
                index="01"
                eyebrow="How it works"
                title={
                  <>
                    Capture, scrub,{" "}
                    <span className="italic text-[var(--accent-signal)]">replay.</span>
                  </>
                }
                description="Move your pointer across the live pipeline to see how Bugloom captures, redacts, and reconstructs browser evidence without leaving the client exposed."
              />
            </Reveal>

            <Reveal delay={0.05}>
              <IsometricPipelineGraphic />
            </Reveal>

            <Reveal delay={0.05}>
              <InteractiveCraftStrip />
            </Reveal>

            <Reveal delay={0.05} className="space-y-5 pt-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-signal)]">
                    Micro-interactions
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
                    All eleven motions are real components, not screenshots.
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Try them below · reduced-motion safe · all 11 motions
                </span>
              </div>
              <MicroInteractionLab />
            </Reveal>
          </div>
        </section>

        {/* 02 — CAPABILITIES */}
        <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
            <Reveal>
              <SectionHeading
                index="02"
                eyebrow="Capabilities"
                title={
                  <>
                    Precision debugging,{" "}
                    <span className="italic text-[var(--accent-signal)]">not decorative dashboards.</span>
                  </>
                }
                description="Every module turns an ambiguous user report into reproducible, privacy-safe engineering evidence."
                action={
                  <Link
                    href="/features"
                    className="inline-flex h-10 items-center rounded-[7px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-signal)]"
                  >
                    <ArrowRelay>Explore all features</ArrowRelay>
                  </Link>
                }
              />
            </Reveal>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {capabilities.map((cap, idx) => (
                <Reveal key={cap.tag} delay={idx * 0.04}>
                  <LiftAndTilt className="h-full">
                    <SpotlightCard className="h-full rounded-[12px]">
                      <article className="relative flex h-full flex-col rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-subtle)] sm:p-6">
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                          <span className="text-[var(--accent-signal)]">{cap.tag}</span>
                          <span className="text-[var(--text-muted)]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <h3 className="mt-4 font-display text-[1.6rem] leading-[1.08] tracking-[-0.015em] text-[var(--text-primary)]">
                          {cap.title}
                        </h3>
                        <p className="mt-3 flex-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                          {cap.body} <span className="text-[var(--accent-signal)]">signal</span>
                        </p>
                        <div className="mt-5 flex items-center gap-2 border-t border-[var(--border-hairline)] pt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-signal)]" aria-hidden="true" />
                          Verified in source &amp; tests
                        </div>
                      </article>
                    </SpotlightCard>
                  </LiftAndTilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 03 — PRIVACY */}
        <section className="relative overflow-hidden bg-[var(--bg-canvas)] py-16 sm:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-[var(--accent-signal)] opacity-[0.05] blur-[130px]"
          />
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-6 lg:col-span-4">
              <SectionHeading
                index="03"
                eyebrow="Privacy by construction"
                title={
                  <>
                    Nothing sensitive{" "}
                    <span className="italic text-[var(--accent-coral)]">leaves the client.</span>
                  </>
                }
                description="Slop-free privacy guarantees: redaction happens before capture is buffered, then again on the server before persistence."
              />
              <ul className="space-y-3">
                {privacyPoints.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--status-ok)]/30 bg-[var(--accent-signal-soft)] text-[var(--status-ok)]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/docs#privacy"
                className="inline-flex items-center font-mono text-xs text-[var(--accent-coral)]"
              >
                <PenUnderline>Read the privacy controls →</PenUnderline>
              </Link>
            </div>

            <div className="lg:col-span-8">
              <Reveal delay={0.05}>
                <PrivacyRedactionDemo />
              </Reveal>
            </div>
          </div>
        </section>

        {/* 04 — INTEGRATION */}
        <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-6 lg:col-span-5">
              <SectionHeading
                index="04"
                eyebrow="Integration"
                title={
                  <>
                    Live in minutes,{" "}
                    <span className="italic text-[var(--accent-coral)]">not sprints.</span>
                  </>
                }
                description="One write-only key, one provider. Batches flush every 5 seconds and on pagehide via sendBeacon so late crashes still land."
              />
              <ul className="space-y-3 text-[13px] text-[var(--text-secondary)]">
                {[
                  "Works with vanilla TypeScript, React, and Next.js App Router",
                  "Inputs masked by default; opt in per element with data-bugloom-unmask",
                  "Authorization, Cookie, and API-key headers are never collected",
                  "Idempotent (sessionId, sequence) deduplication on ingest",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-coral)]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/docs"
                className="inline-flex items-center font-mono text-xs text-[var(--accent-coral)]"
              >
                <PenUnderline>Full SDK reference →</PenUnderline>
              </Link>
            </div>

            <div className="lg:col-span-7">
              <Reveal delay={0.05}>
                <IntegrationSnippet />
              </Reveal>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative isolate overflow-hidden bg-[var(--bg-ink)] py-16 text-[var(--text-on-ink)] sm:py-24 grain">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[26rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-signal)] opacity-[0.16] blur-[120px]"
          />
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-on-ink-muted)]">
              Start with evidence. Deep forensic noir theme · all micro-interactions are reduced-motion aware.
            </p>
            <h2 className="mt-4 font-display text-4xl leading-[0.98] tracking-[-0.025em] sm:text-6xl">
              Open the workspace.
              <span className="block italic text-[var(--accent-signal)]">Replay the truth.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[var(--text-on-ink-muted)]">
              A seeded synthetic investigation is ready. No signup required — jump straight into
              the sandboxed replay, timeline markers, and grouped errors. All inputs masked by default · reduced-motion safe.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/app"
                className="inline-flex h-12 items-center rounded-[8px] bg-[var(--accent-signal)] px-6 text-sm font-medium text-[var(--text-on-accent)] shadow-[0_18px_40px_-18px_var(--accent-signal)] transition-[transform,background-color] hover:-translate-y-px hover:bg-[var(--accent-signal-hover)]"
              >
                <ArrowRelay>Open workspace</ArrowRelay>
              </Link>
              <Link
                href="/docs"
                className="inline-flex h-12 items-center rounded-[8px] border border-[var(--ink-border)] bg-[var(--ink-overlay)] px-5 text-sm font-medium text-[var(--text-on-ink)] transition-colors hover:border-[var(--border-strong)]"
              >
                Read the docs
              </Link>
            </div>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-on-ink-muted)]">
              Synthetic demo account included · self-hostable · MIT licensed
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
