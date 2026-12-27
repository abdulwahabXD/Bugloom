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
import { BookOpen, Code2, GitPullRequest, ShieldAlert } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata = {
  title: "Community — Bugloom",
  description: "Contribute to Bugloom, report security issues privately, and follow engineering standards.",
};

const paths = [
  {
    icon: Code2,
    title: "Contribute code",
    body: "Pick up an issue, keep changes focused, and add tests for both the happy path and at least one failure edge case.",
    href: "https://github.com/abdulwahabXD/Bugloom",
    cta: "Open the repository",
  },
  {
    icon: ShieldAlert,
    title: "Report a vulnerability",
    body: "Security, privacy leaks, and tenant-isolation bypasses stay out of public issues. Use GitHub Security Advisories instead.",
    href: "https://github.com/abdulwahabXD/Bugloom/security/advisories/new",
    cta: "Private advisory",
  },
  {
    icon: BookOpen,
    title: "Read the architecture",
    body: "Architecture, API reference, privacy model, and deployment notes live in /docs and in the repository docs folder.",
    href: "/docs",
    cta: "Read documentation",
    internal: true,
  },
];

const standards = [
  {
    title: "Privacy first",
    body: "Never weaken default input masking, URL redaction, or header stripping. Redaction runs client-side and again on ingest.",
  },
  {
    title: "No mock-only features",
    body: "Every UI feature connects to real state with loading, empty, and error states — synthetic demo data is always labeled.",
  },
  {
    title: "Tests required",
    body: "Include unit or integration coverage for new logic and at least one failure or edge case before opening a pull request.",
  },
  {
    title: "Accessible by default",
    body: "Interactive components support keyboard navigation, visible focus rings, and respect prefers-reduced-motion.",
  },
];

const steps = [
  { n: "01", title: "Fork & clone", body: "Clone your fork and install dependencies with npm install." },
  { n: "02", title: "Run locally", body: "Start the workspace with npm run dev at localhost:3000." },
  { n: "03", title: "Verify", body: "Run typecheck, lint, and test before opening a pull request." },
  { n: "04", title: "Open a focused PR", body: "Keep commits coherent and update the development log for architectural changes." },
];

export default function CommunityPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative isolate overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-70" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-0 -z-10 h-96 w-96 rounded-full bg-[var(--accent-signal)] opacity-[0.08] blur-[110px]"
          />
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <Badge tone="ice">Community</Badge>
            <h1 className="mt-5 max-w-4xl font-display text-4xl leading-[0.98] tracking-[-0.028em] text-[var(--text-primary)] sm:text-6xl">
              Built in the open,{" "}
              <span className="italic text-[var(--accent-coral)]">reviewed with evidence.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Bugloom is MIT-licensed and developed in public. Contributions are welcome — the
              standards below keep privacy guarantees intact as the codebase grows.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="https://github.com/abdulwahabXD/Bugloom"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center rounded-[8px] bg-[var(--accent-coral)] px-5 text-sm font-medium text-[var(--text-on-accent)] shadow-[0_16px_32px_-18px_var(--accent-coral)] transition-[transform,background-color] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
              >
                <ArrowRelay>View on GitHub</ArrowRelay>
              </a>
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
                eyebrow="Get involved"
                title="Three ways to help."
                description="Whether you write code, audit privacy, or document the system, there is a clear path in."
              />
            </Reveal>

            <div className="grid gap-4 md:grid-cols-3">
              {paths.map((path, idx) => {
                const Icon = path.icon;
                const content = (
                  <article className="flex h-full flex-col rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-subtle)]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--accent-coral)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-2xl leading-tight tracking-[-0.015em] text-[var(--text-primary)]">
                      {path.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                      {path.body}
                    </p>
                    <span className="mt-5 inline-flex items-center border-t border-[var(--border-hairline)] pt-4 font-mono text-[11px] text-[var(--accent-coral)]">
                      <PenUnderline>{path.cta} →</PenUnderline>
                    </span>
                  </article>
                );

                return (
                  <Reveal key={path.title} delay={idx * 0.05}>
                    <LiftAndTilt className="h-full">
                      <SpotlightCard className="h-full rounded-[14px]">
                        {path.internal ? (
                          <Link href={path.href} className="block h-full">
                            {content}
                          </Link>
                        ) : (
                          <a href={path.href} target="_blank" rel="noreferrer" className="block h-full">
                            {content}
                          </a>
                        )}
                      </SpotlightCard>
                    </LiftAndTilt>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <SectionHeading
                index="02"
                eyebrow="Workflow"
                title="From fork to merged."
                description="A small, predictable loop keeps reviews fast and privacy guarantees reviewable."
              />
              <ol className="mt-7 space-y-4">
                {steps.map((step) => (
                  <li key={step.n} className="flex gap-4">
                    <span className="font-mono text-[11px] font-semibold text-[var(--accent-coral)]">
                      {step.n}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{step.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-7">
              <div className="grid gap-3 sm:grid-cols-2">
                {standards.map((standard, idx) => (
                  <Reveal key={standard.title} delay={idx * 0.05}>
                    <div className="h-full rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-subtle)]">
                      <div className="flex items-center gap-2">
                        <GitPullRequest className="h-3.5 w-3.5 text-[var(--accent-coral)]" aria-hidden="true" />
                        <h3 className="text-sm font-medium text-[var(--text-primary)]">
                          {standard.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {standard.body}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
              <div className="mt-4 rounded-[12px] border border-[var(--status-error)]/25 bg-[var(--status-error)]/[0.06] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--status-error)]">
                  Security disclosure
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Do not open a public issue for vulnerabilities or privacy leaks. Report privately via
                  GitHub Security Advisories for{" "}
                  <code className="font-mono text-[11px] text-[var(--text-primary)]">
                    abdulwahabXD/Bugloom
                  </code>
                  . Reports are acknowledged within 48 hours.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
