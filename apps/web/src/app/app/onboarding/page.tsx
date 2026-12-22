import Link from "next/link";
import { ArrowRelay, Badge, Panel } from "@bugloom/ui";

export default function OnboardingPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <Badge tone="ice">Onboarding</Badge>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Connect Bugloom to your application
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Follow these 3 steps to record real browser sessions and inspect errors.
        </p>
      </div>

      <Panel className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Step 1: Create a project and copy your write-only SDK key
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Each project gets a <code className="font-mono">bl_ingest_...</code> key scoped solely to
          event submission.
        </p>
        <Link
          href="/app/projects/new"
          className="inline-flex h-9 items-center rounded-[5px] bg-[var(--accent-coral)] px-3.5 text-xs font-medium text-white"
        >
          <ArrowRelay>Create Project</ArrowRelay>
        </Link>
      </Panel>

      <Panel className="p-6 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Step 2: Initialize @bugloom/capture-sdk in your browser bundle
        </h2>
        <pre className="overflow-x-auto rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 font-mono text-xs">
{`import { initBugloom } from "@bugloom/capture-sdk";

initBugloom({
  sdkKey: "bl_ingest_...",
  endpoint: "/api/v1/ingest",
  environment: "production",
  maskAllInputs: true,
});`}
        </pre>
      </Panel>

      <Panel className="p-6 space-y-2">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Step 3: Trigger an interaction or error and inspect it
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Within 5 seconds (or immediately on page hide), the session appears in your project&apos;s
          Sessions and Errors tabs with synchronized timeline markers.
        </p>
      </Panel>
    </div>
  );
}
