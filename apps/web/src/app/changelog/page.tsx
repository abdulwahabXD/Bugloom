import { Badge, Panel } from "@bugloom/ui";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function ChangelogPage() {
  const entries = [
    {
      version: "v0.1.0",
      date: "2026-12-22",
      title: "Core Monorepo, Capture SDK, Sandboxed Replay & Investigation Workspace",
      items: [
        "Implemented @bugloom/event-schema (v1), @bugloom/privacy redaction, and @bugloom/shared fingerprinting.",
        "Added @bugloom/capture-sdk with rrweb DOM recording, console/network/exception capture, and sendBeacon flushing.",
        "Built @bugloom/replay-engine and unified ReplayWorkspace with synchronized Timeline, Console, Network, and Investigation panels.",
        "Added write-only SDK keys, project isolation, error grouping, and expiring shareable investigation links.",
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-8">
          <div className="space-y-3">
            <Badge tone="ice">Changelog</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              Release History
            </h1>
          </div>

          {entries.map((entry) => (
            <Panel key={entry.version} className="p-6 space-y-3">
              <div className="flex items-center gap-3">
                <Badge tone="coral">{entry.version}</Badge>
                <span className="font-mono text-xs text-[var(--text-secondary)]">{entry.date}</span>
              </div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{entry.title}</h2>
              <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                {entry.items.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
