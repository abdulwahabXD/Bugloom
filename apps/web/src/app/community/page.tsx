import { ArrowRelay, Badge, Panel } from "@bugloom/ui";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function CommunityPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-8">
          <div className="space-y-3">
            <Badge tone="ice">Open Source</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              Contribute to Bugloom
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Bugloom is MIT-licensed and built in the open. Contributions to the SDK, replay engine,
              privacy filters, and documentation are welcome.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Panel className="p-6 space-y-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">GitHub Repository</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Browse the source, open issues, or submit pull requests on GitHub.
              </p>
              <a
                href="https://github.com/abdulwahabXD/Bugloom"
                target="_blank"
                rel="noreferrer"
                className="inline-flex text-sm font-medium text-[var(--accent-coral)]"
              >
                <ArrowRelay>abdulwahabXD/Bugloom</ArrowRelay>
              </a>
            </Panel>

            <Panel className="p-6 space-y-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Security & Privacy Reports</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Report any secret-redaction bypass or replay-sandbox vulnerability privately via
                GitHub Security Advisories (see SECURITY.md).
              </p>
            </Panel>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
