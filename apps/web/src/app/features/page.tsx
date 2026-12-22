import Link from "next/link";
import { ArrowRelay, Badge, Panel } from "@bugloom/ui";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function FeaturesPage() {
  const capabilities = [
    {
      tag: "CAPTURE SDK",
      title: "Event-based DOM & interaction recording",
      detail:
        "Built on rrweb DOM snapshots and incremental mutations, paired with navigation, click, console, exception, and fetch/XHR capture. Uses a bounded buffer and 5s/pagehide flushing.",
    },
    {
      tag: "REPLAY ENGINE",
      title: "Sandboxed replay synchronized with markers",
      detail:
        "Reconstructs sessions inside a script-disabled iframe sandbox. Jump directly to the next or previous error, inspect exact sequence gaps, and scrub without inventing missing states.",
    },
    {
      tag: "ERROR MONITORING",
      title: "Deterministic fingerprinting & issue grouping",
      detail:
        "Normalizes UUIDs, numbers, and hex addresses in error messages so recurring exceptions group cleanly into Open, Investigating, Resolved, or Ignored issues.",
    },
    {
      tag: "NETWORK & CONSOLE",
      title: "Redacted HTTP & console timelines",
      detail:
        "Tracks method, redacted URL, status code, duration, and failure reason without collecting request/response bodies or credentials by default.",
    },
    {
      tag: "INVESTIGATIONS",
      title: "Notes, resolution tracking & expiring share links",
      detail:
        "Document root causes alongside the replay, attach issue references, and generate revocable, expiring, or password-protected read-only links.",
    },
    {
      tag: "PRIVACY & SECURITY",
      title: "Client + server defense-in-depth",
      detail:
        "Write-only SDK keys, domain allowlists, rate limiting, input masking by default, and independent server-side secret redaction.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-3">
            <Badge tone="ice">Capabilities</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              Everything required to investigate one bug in one place
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Every module in Bugloom is designed to turn ambiguous user reports into reproducible,
              privacy-safe engineering evidence.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {capabilities.map((cap) => (
              <Panel key={cap.tag} className="p-6 space-y-2">
                <span className="font-mono text-[11px] font-semibold text-[var(--accent-coral)]">
                  {cap.tag}
                </span>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">{cap.title}</h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{cap.detail}</p>
              </Panel>
            ))}
          </div>

          <div className="pt-2">
            <Link
              href="/app"
              className="inline-flex h-10 items-center rounded-[5px] bg-[var(--accent-coral)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-coral-hover)]"
            >
              <ArrowRelay>Try the Workspace</ArrowRelay>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
