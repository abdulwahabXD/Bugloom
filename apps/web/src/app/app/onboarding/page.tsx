import Link from "next/link";
import { ArrowRelay, Badge, Reveal } from "@bugloom/ui";
import { KeyRound, Radio, Terminal } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { PageHeader } from "@/components/PageHeader";

const snippet = `import { initBugloom } from "@bugloom/capture-sdk";

initBugloom({
  sdkKey: "bl_ingest_...",
  endpoint: "/api/v1/ingest",
  environment: "production",
  maskAllInputs: true,
});`;

const steps = [
  {
    n: "01",
    icon: KeyRound,
    title: "Create a project and copy your write-only key",
    body: "Each project gets a bl_ingest_… key scoped solely to event submission. It is stored hashed and shown once.",
  },
  {
    n: "02",
    icon: Terminal,
    title: "Initialize the capture SDK in your browser bundle",
    body: "Inputs are masked by default, secrets are scrubbed before egress, and batches flush every 5 seconds or on pagehide.",
  },
  {
    n: "03",
    icon: Radio,
    title: "Trigger an interaction or error, then inspect it",
    body: "The session appears in your project's Sessions and Errors tabs with synchronized timeline markers, console output, and network failures.",
  },
];

export default function OnboardingPage() {
  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="SDK onboarding"
        title={
          <>
            Connect Bugloom to{" "}
            <span className="italic text-[var(--accent-coral)]">your application.</span>
          </>
        }
        description="Three steps to record real browser sessions and inspect errors — with privacy defaults on from the first line."
        actions={<Badge tone="ice">~5 minutes</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.n} delay={idx * 0.05}>
                <div className="rounded-[13px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-subtle)]">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--accent-coral)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--accent-coral)]">
                          STEP {step.n}
                        </span>
                        <span className="h-px flex-1 bg-[var(--border-hairline)]" />
                      </div>
                      <h2 className="font-display text-2xl leading-[1.1] tracking-[-0.015em] text-[var(--text-primary)]">
                        {step.title}
                      </h2>
                      <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                        {step.body}
                      </p>
                      {idx === 0 && (
                        <Link
                          href="/app/projects/new"
                          className="mt-2 inline-flex h-10 items-center rounded-[7px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-[var(--text-on-accent)] shadow-[0_14px_28px_-16px_var(--accent-coral)] transition-[transform,background-color] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
                        >
                          <ArrowRelay>Create project</ArrowRelay>
                        </Link>
                      )}
                      {idx === 1 && <CodeBlock className="mt-3" filename="src/lib/bugloom.ts" code={snippet} />}
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-[13px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-subtle)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-coral)]">
              What happens after init
            </p>
            <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {[
                "session.meta captures viewport, locale, and timezone",
                "DOM mutations stream as rrweb snapshot + incremental events",
                "Clicks, navigations, console calls, fetch/XHR, and exceptions are enveloped in sequence order",
                "Buffered batches flush every ≤5s and on pagehide",
                "Server re-validates redaction before persisting",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--accent-coral)]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[12px] border border-dashed border-[var(--border-strong)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            Using React or Next.js? The providers in{" "}
            <Link href="/docs#providers" className="font-medium text-[var(--accent-coral)]">
              the docs
            </Link>{" "}
            wire start, flush, and error boundaries for you.
          </div>
        </aside>
      </div>
    </div>
  );
}
