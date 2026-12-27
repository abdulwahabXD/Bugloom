import Link from "next/link";
import { ArrowRelay, Badge, PenUnderline, Reveal, SectionHeading } from "@bugloom/ui";
import { BookOpen, Boxes, Code2, Lock, Server, ShieldCheck, Terminal } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata = {
  title: "Documentation — Bugloom",
  description: "Quick start, SDK usage, privacy controls, ingestion API, and self-hosting for Bugloom.",
};

const toc = [
  { id: "quickstart", label: "Quick start", icon: Terminal },
  { id: "privacy", label: "Privacy controls", icon: ShieldCheck },
  { id: "ingestion", label: "Ingestion API", icon: Server },
  { id: "providers", label: "Framework providers", icon: Boxes },
  { id: "self-hosting", label: "Self-hosting", icon: Lock },
  { id: "verification", label: "Verification", icon: Code2 },
];

const sdkSnippet = `import { initBugloom } from "@bugloom/capture-sdk";

export const bugloom = initBugloom({
  sdkKey: process.env.NEXT_PUBLIC_BUGLOOM_KEY!,
  endpoint: "/api/v1/ingest",
  environment: "production",
  release: "web@1.0.0",
  maskAllInputs: true,      // default: true
  flushIntervalMs: 5000,    // clamped to <= 5000ms
  maxBufferSize: 400,       // bounded ring buffer
  requireConsent: false,    // set true + call grantConsent() for gated capture
});

bugloom.track("checkout_opened", { cartItems: 3 });
bugloom.captureException(new Error("manual report"));`;

const reactSnippet = `import { BugloomProvider, BugloomErrorBoundary } from "@bugloom/react";

<BugloomErrorBoundary fallback={<p>Something broke — evidence captured.</p>}>
  <BugloomProvider config={{ sdkKey, endpoint: "/api/v1/ingest", environment: "production" }}>
    <App />
  </BugloomProvider>
</BugloomErrorBoundary>`;

const nextSnippet = `"use client";

import { BugloomNextProvider, reportNextError } from "@bugloom/nextjs";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <BugloomNextProvider config={{ sdkKey, endpoint: "/api/v1/ingest", environment: "production" }}>
      {children}
    </BugloomNextProvider>
  );
}

// Inside an App Router error boundary:
// reportNextError(client, error, { route: "/checkout" });`;

const ingestSnippet = `POST /api/v1/ingest
X-Bugloom-Key: bl_ingest_...
Content-Type: application/json

{
  "schemaVersion": 1,
  "sessionId": "sess_...",
  "environment": "production",
  "release": "web@1.0.0",
  "events": [
    {
      "schemaVersion": 1,
      "eventId": "evt_...",
      "sessionId": "sess_...",
      "sequence": 0,
      "timestamp": 1700000000000,
      "type": "console",
      "url": "https://app.example.com/pay?token=[REDACTED]",
      "payload": { "level": "error", "message": "Payment failed" }
    }
  ]
}`;

const selectors = [
  { attr: "data-bugloom-block", className: "bugloom-block", effect: "Entire subtree is excluded from DOM capture." },
  { attr: "data-bugloom-mask", className: "bugloom-mask", effect: "Visible text inside the subtree is masked." },
  { attr: "data-bugloom-unmask", className: "—", effect: "Explicitly opts an input in; secret patterns are still redacted." },
  { attr: "data-bugloom-ignore", className: "bugloom-ignore", effect: "Events from this element are ignored by rrweb." },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative isolate overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-70" />
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="coral">
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                Documentation
              </Badge>
              <Badge tone="neutral">v0.1.0</Badge>
            </div>
            <h1 className="mt-5 max-w-3xl font-display text-4xl leading-[1] tracking-[-0.025em] text-[var(--text-primary)] sm:text-6xl">
              Everything you need to <span className="italic text-[var(--accent-coral)]">capture, scrub &amp; replay.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Bugloom is a TypeScript monorepo: a browser capture SDK, deterministic replay engine,
              privacy package, and a self-hostable Next.js workspace. This guide covers installation,
              masking controls, ingestion, providers, and deployment.
            </p>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* TOC */}
          <aside className="lg:col-span-3">
            <nav className="sticky top-24 space-y-1 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 shadow-[var(--shadow-subtle)]">
              <p className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                On this page
              </p>
              {toc.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="group flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[var(--accent-coral)]" aria-hidden="true" />
                    <span className="flex-1">{item.label}</span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      0{idx + 1}
                    </span>
                  </a>
                );
              })}
              <div className="mt-2 border-t border-[var(--border-hairline)] px-2 pt-3">
                <Link href="/app" className="font-mono text-[11px] text-[var(--accent-coral)]">
                  <PenUnderline>Open workspace →</PenUnderline>
                </Link>
              </div>
            </nav>
          </aside>

          <div className="space-y-16 lg:col-span-9">
            {/* QUICKSTART */}
            <section id="quickstart" className="scroll-mt-24 space-y-5">
              <SectionHeading
                index="01"
                eyebrow="Quick start"
                title="Run Bugloom locally in three commands."
                description="Requires Node.js 20+. The local file-backed store is seeded with an explicitly labeled synthetic demo project, so no external services are needed."
              />
              <CodeBlock
                filename="terminal"
                code={`git clone https://github.com/abdulwahabXD/Bugloom.git
cd Bugloom
npm install
npm run build
npm run dev`}
              />
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                Open <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">http://localhost:3000</code>{" "}
                for the interactive demo, or go to{" "}
                <Link href="/app" className="font-medium text-[var(--accent-coral)]">
                  <PenUnderline>/app</PenUnderline>
                </Link>{" "}
                and choose <strong className="text-[var(--text-primary)]">Continue with Synthetic Demo Account</strong>.
              </p>
              <CodeBlock filename="src/lib/bugloom.ts" code={sdkSnippet} />
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: "Flush interval", value: "≤ 5 seconds" },
                  { label: "Buffer cap", value: "400 events" },
                  { label: "Replay sandbox", value: "no allow-scripts" },
                ].map((chip) => (
                  <div
                    key={chip.label}
                    className="rounded-[9px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                      {chip.label}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)]">
                      {chip.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* PRIVACY */}
            <section id="privacy" className="scroll-mt-24 space-y-5">
              <SectionHeading
                index="02"
                eyebrow="Privacy controls"
                title={
                  <>
                    Mask first. <span className="italic text-[var(--accent-coral)]">Ask never.</span>
                  </>
                }
                description="Input masking is on by default. Sensitive URL parameters, JWTs, Bearer tokens, API keys, card numbers, and credential headers are scrubbed client-side, then re-validated on the server before persistence."
              />
              <div className="overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                <div className="grid grid-cols-12 gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                  <span className="col-span-4">Attribute</span>
                  <span className="col-span-3">Class</span>
                  <span className="col-span-5">Effect</span>
                </div>
                {selectors.map((row) => (
                  <div
                    key={row.attr}
                    className="grid grid-cols-12 items-start gap-2 border-b border-[var(--border-hairline)] px-4 py-3 text-xs last:border-0"
                  >
                    <code className="col-span-4 break-all font-mono text-[11px] text-[var(--accent-coral)]">
                      {row.attr}
                    </code>
                    <code className="col-span-3 break-all font-mono text-[11px] text-[var(--text-primary)]">
                      {row.className}
                    </code>
                    <span className="col-span-5 text-[var(--text-secondary)]">{row.effect}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-[10px] border border-[var(--status-ok)]/25 bg-[var(--accent-signal-soft)] p-4 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                <strong className="font-medium text-[var(--text-primary)]">Server-side guarantee:</strong>{" "}
                <code className="font-mono text-xs">ingestBatch</code> runs the same redaction rules on
                every incoming event, so a compromised or malicious client cannot persist raw secrets.
              </div>
            </section>

            {/* INGESTION */}
            <section id="ingestion" className="scroll-mt-24 space-y-5">
              <SectionHeading
                index="03"
                eyebrow="Ingestion API"
                title="One write-only endpoint for browser evidence."
                description="The SDK sends batches of up to 100 events (schema accepts 1–500) to POST /api/v1/ingest. Keys are write-only: they can ingest but never read sessions back."
              />
              <Reveal>
                <CodeBlock filename="POST /api/v1/ingest" code={ingestSnippet} />
              </Reveal>
              <ul className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Auth header", "X-Bugloom-Key: bl_ingest_… (or ?key= for sendBeacon)"],
                  ["Deduplication", "Events dedupe on (sessionId, sequence)"],
                  ["Payload limit", "2 MB request body · 500 events max"],
                  ["Origin guard", "Project allowedDomains checked against Origin / Referer"],
                  ["Rate limit", "240 ingest requests per key per minute"],
                  ["Event types", "session.meta · dom.snapshot · dom.incremental · navigation · interaction.click · console · error.exception · network.request · custom"],
                ].map(([label, value]) => (
                  <li
                    key={label}
                    className="rounded-[9px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-coral)]">
                      {label}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{value}</p>
                  </li>
                ))}
              </ul>
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                Source maps are uploaded separately to{" "}
                <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">
                  POST /api/v1/sourcemaps
                </code>{" "}
                with an authenticated session and a project/release pair.
              </p>
            </section>

            {/* PROVIDERS */}
            <section id="providers" className="scroll-mt-24 space-y-5">
              <SectionHeading
                index="04"
                eyebrow="Framework providers"
                title="React & Next.js in two lines."
                description="Providers manage client start, pagehide flushing, and cleanup. Error boundaries and App Router helpers forward render errors to the same evidence stream."
              />
              <div className="grid gap-4 xl:grid-cols-2">
                <CodeBlock filename="@bugloom/react" code={reactSnippet} />
                <CodeBlock filename="@bugloom/nextjs" code={nextSnippet} />
              </div>
            </section>

            {/* SELF-HOSTING */}
            <section id="self-hosting" className="scroll-mt-24 space-y-5">
              <SectionHeading
                index="05"
                eyebrow="Self-hosting"
                title="Local file store or Supabase Postgres."
                description="Bugloom runs with zero paid services. By default it persists workspace state to a local JSON store; set Supabase environment variables and storage mode to switch to Postgres with row-level security."
              />
              <CodeBlock
                filename=".env.local"
                code={`# Local mode (default) — persists to .bugloom-data/store.json
# BUGLOOM_STORAGE_MODE=local

# Supabase mode
BUGLOOM_STORAGE_MODE=supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>  # server-only
NEXT_PUBLIC_APP_URL=https://your-app.example.com`}
              />
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                Row-level security policies live in{" "}
                <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">
                  supabase/migrations/0001_initial_schema.sql
                </code>
                . On Vercel, the serverless filesystem is read-only; the store falls back to an
                in-memory snapshot in <code className="font-mono text-xs">/tmp</code> unless Supabase
                mode is configured.
              </p>
            </section>

            {/* VERIFICATION */}
            <section id="verification" className="scroll-mt-24 space-y-5">
              <SectionHeading
                index="06"
                eyebrow="Verification"
                title="Every claim has a command behind it."
                description="Run the same gates CI runs before opening a pull request."
              />
              <CodeBlock
                filename="terminal"
                code={`npm run typecheck   # builds workspace packages, then typechecks all workspaces
npm run lint        # Next.js ESLint over the web app
npm run test        # Vitest: SDK, privacy, replay engine, store security
npm run build       # builds packages + production Next.js bundle
node scripts/check-sdk-size.mjs  # asserts core SDK gzip budget (<= 60 KB)`}
              />
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                API reference:{" "}
                <a
                  href="https://github.com/abdulwahabXD/Bugloom/blob/main/docs/API.md"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[var(--accent-coral)]"
                >
                  <PenUnderline>docs/API.md on GitHub →</PenUnderline>
                </a>
              </p>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
              <div>
                <p className="font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
                  Ready to see it replay?
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Open the seeded synthetic investigation in the workspace.
                </p>
              </div>
              <Link
                href="/app"
                className="inline-flex h-10 items-center rounded-[7px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-[var(--text-on-accent)]"
              >
                <ArrowRelay>Open workspace</ArrowRelay>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
