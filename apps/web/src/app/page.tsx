import Link from "next/link";
import { ArrowRelay, Badge, LetterRoll, LiftAndTilt, Panel } from "@bugloom/ui";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ReplayWorkspace } from "@/components/ReplayWorkspace";
import { getDemoReplayBundle } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function LandingPage() {
  const demo = getDemoReplayBundle();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-3xl space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="ice">Open Source · MIT License</Badge>
                <Badge tone="coral">Privacy-First DOM Replay</Badge>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl leading-[1.12]">
                Stop asking users how to reproduce a bug.{" "}
                <LetterRoll text="Replay the evidence." active />
              </h1>

              <p className="text-base text-[var(--text-secondary)] sm:text-lg leading-relaxed max-w-2xl">
                Bugloom captures DOM interactions, console output, failed network requests, and
                unhandled exceptions in a lightweight browser SDK—with inputs masked and secrets
                redacted before leaving the client.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/app"
                  className="inline-flex h-10 items-center rounded-[5px] bg-[var(--accent-coral)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-coral-hover)]"
                >
                  <ArrowRelay>Launch Workspace</ArrowRelay>
                </Link>
                <Link
                  href="/docs"
                  className="inline-flex h-10 items-center rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  Read SDK Docs
                </Link>
                <a
                  href="https://github.com/abdulwahabXD/Bugloom"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center px-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  abdulwahabXD/Bugloom →
                </a>
              </div>
            </div>

            {/* Interactive Replay Demonstration Centerpiece */}
            <div className="mt-12 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-mono">
                  INTERACTIVE DEMO · Click timeline markers, switch Console / Network tabs, or press Play
                </span>
                <span className="font-mono">
                  Project: {demo.project.name}
                </span>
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
            </div>
          </div>
        </section>

        {/* Workflow: How Bugloom Works */}
        <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                One timeline from user click to root cause
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Eliminate tab-switching between logs, browser devtools, and issue trackers.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Privacy-Safe Capture",
                  body: "Inputs are masked by default and bearer tokens, query secrets, and auth headers are scrubbed in-browser before batching.",
                },
                {
                  step: "02",
                  title: "Sandboxed Replay",
                  body: "Reconstructs DOM snapshots inside a script-disabled sandboxed iframe, synchronized with click, console, and HTTP failure markers.",
                },
                {
                  step: "03",
                  title: "Evidence-Backed Resolution",
                  body: "Groups duplicate exceptions by normalized fingerprint, links affected sessions, and generates expiring read-only share links.",
                },
              ].map((item) => (
                <LiftAndTilt key={item.step}>
                  <Panel className="h-full p-5">
                    <span className="font-mono text-xs font-semibold text-[var(--accent-coral)]">
                      {item.step}
                    </span>
                    <h3 className="mt-2 text-base font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.body}
                    </p>
                  </Panel>
                </LiftAndTilt>
              ))}
            </div>
          </div>
        </section>

        {/* SDK Integration & Privacy Guarantees */}
        <section className="py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                Integrate in 4 lines of TypeScript
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Ship a write-only ingestion key (<code className="font-mono text-xs">bl_ingest_...</code>)
                that can submit events but never read session data. Batches flush every 5 seconds
                and via <code className="font-mono text-xs">sendBeacon</code> on page hide.
              </p>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>• All &lt;input&gt; and &lt;textarea&gt; values masked by default</li>
                <li>• Authorization, Cookie, and API-key headers never collected</li>
                <li>• Idempotent (sessionId, sequence) deduplication on ingest</li>
                <li>• Optional consent gate via <code className="font-mono text-xs">requireConsent: true</code></li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <Panel className="overflow-hidden">
                <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2 font-mono text-xs text-[var(--text-secondary)]">
                  src/lib/bugloom.ts
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
{`import { initBugloom } from "@bugloom/capture-sdk";

export const bugloom = initBugloom({
  sdkKey: process.env.NEXT_PUBLIC_BUGLOOM_KEY!,
  endpoint: "https://your-bugloom-instance.vercel.app/api/v1/ingest",
  environment: process.env.NODE_ENV,
  release: "web@1.4.2",
  maskAllInputs: true,
});`}
                </pre>
              </Panel>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
