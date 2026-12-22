import { Badge, Panel } from "@bugloom/ui";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function DocsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-10">
          <div className="space-y-3">
            <Badge tone="ice">Documentation</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              Bugloom Technical Documentation
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Quick start, SDK configuration, privacy defaults, and self-hosting guide.
            </p>
          </div>

          <Panel className="p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">1. Install & Initialize SDK</h2>
            <pre className="overflow-x-auto rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 font-mono text-xs">
{`npm install @bugloom/capture-sdk

import { initBugloom } from "@bugloom/capture-sdk";

const client = initBugloom({
  sdkKey: "bl_ingest_your_write_only_key",
  endpoint: "https://your-host/api/v1/ingest",
  environment: "production",
  release: "1.0.0",
  requireConsent: false,
  maskAllInputs: true,
});`}
            </pre>
          </Panel>

          <Panel className="p-6 space-y-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">2. Privacy Controls</h2>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <code className="font-mono text-xs text-[var(--text-primary)]">data-bugloom-block</code> /{" "}
                <code className="font-mono text-xs text-[var(--text-primary)]">.bugloom-block</code> — Completely blocks a DOM subtree from serialization.
              </li>
              <li>
                <code className="font-mono text-xs text-[var(--text-primary)]">data-bugloom-mask</code> /{" "}
                <code className="font-mono text-xs text-[var(--text-primary)]">.bugloom-mask</code> — Masks text content inside an element.
              </li>
              <li>
                <code className="font-mono text-xs text-[var(--text-primary)]">data-bugloom-unmask</code> — Explicitly opts a non-password input into recording.
              </li>
            </ul>
          </Panel>

          <Panel className="p-6 space-y-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">3. Ingestion API</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              <code className="font-mono text-xs">POST /api/v1/ingest</code> accepts{" "}
              <code className="font-mono text-xs">X-Bugloom-Key</code> (write-only SDK key) and a
              validated <code className="font-mono text-xs">schemaVersion: 1</code> batch. Events are
              deduplicated on <code className="font-mono text-xs">(sessionId, sequence)</code>.
            </p>
          </Panel>
        </div>
      </main>
      <Footer />
    </div>
  );
}
