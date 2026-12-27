"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRelay, Badge, Button, ToSent } from "@bugloom/ui";
import { Check, KeyRound, ShieldCheck } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { PageHeader } from "@/components/PageHeader";

export default function NewProjectPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [environment, setEnvironment] = useState("production");
  const [domains, setDomains] = useState("localhost, 127.0.0.1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{
    project: { id: string; name: string };
    rawIngestKey: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          environment,
          allowedDomains: domains
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        project?: { id: string; name: string };
        rawIngestKey?: string;
      };
      if (!res.ok || !data.project || !data.rawIngestKey) {
        setError(data.error ?? "Failed to create project.");
        return;
      }
      setCreated({ project: data.project, rawIngestKey: data.rawIngestKey });
    } finally {
      setLoading(false);
    }
  };

  if (created) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://your-bugloom-host";
    const snippet = `import { initBugloom } from "@bugloom/capture-sdk";

initBugloom({
  sdkKey: "${created.rawIngestKey}",
  endpoint: "${origin}/api/v1/ingest",
  environment: "${environment}",
  maskAllInputs: true,
});`;

    return (
      <div className="space-y-7">
        <PageHeader
          eyebrow="Project created"
          back={{ href: "/app/projects", label: "All projects" }}
          title={
            <>
              Your project is{" "}
              <span className="italic text-[var(--accent-coral)]">live.</span>
            </>
          }
          description={
            <>
              Copy the write-only SDK key below. It can submit events and can never read session
              data. <span className="font-mono text-[11px]">{created.project.id}</span>
            </>
          }
        />

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-panel)] sm:p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-coral)]">
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Write-only ingest key
                </span>
                <Badge tone="ok" dot>
                  shown once
                </Badge>
              </div>
              <p className="mt-4 break-all rounded-[9px] border border-[var(--border-hairline)] bg-[var(--bg-code)] px-3.5 py-3 font-mono text-[12px] leading-relaxed text-[var(--accent-signal)]">
                {created.rawIngestKey}
              </p>
              <Button
                size="sm"
                variant="secondary"
                className="mt-3"
                onClick={() => {
                  navigator.clipboard?.writeText(created.rawIngestKey).catch(() => undefined);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                <ToSent sent={copied} idleLabel="Copy key" sentLabel="Copied" />
              </Button>
              <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
                The raw key is stored hashed. Copy it now — only the prefix stays visible in settings.
              </p>
            </div>

            <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                Project summary
              </p>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Name</span>
                  <span className="font-medium text-[var(--text-primary)]">{created.project.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Environment</span>
                  <Badge tone="neutral">{environment}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Allowed domains</span>
                  <span className="font-mono text-[11px] text-[var(--text-primary)]">
                    {domains || "any origin"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={`/app/projects/${created.project.id}`}
                className="inline-flex h-10 items-center rounded-[7px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-[var(--text-on-accent)] shadow-[0_14px_28px_-16px_var(--accent-coral)]"
              >
                <ArrowRelay>Open project</ArrowRelay>
              </Link>
              <Link
                href={`/app/projects/${created.project.id}/settings`}
                className="inline-flex h-10 items-center rounded-[7px] border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text-primary)]"
              >
                Project settings
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <CodeBlock filename="src/lib/bugloom.ts" code={snippet} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="New project"
        back={{ href: "/app/projects", label: "All projects" }}
        title={
          <>
            Spin up a <span className="italic text-[var(--accent-coral)]">project.</span>
          </>
        }
        description="Configure a name, default environment, and allowed browser origins. A write-only SDK key is generated on creation."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-panel)] sm:p-6"
          >
            <div>
              <label htmlFor="project-name" className="field-label">
                Project name
              </label>
              <input
                id="project-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Checkout Web App"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="project-description" className="field-label">
                Description
              </label>
              <textarea
                id="project-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Customer-facing storefront and payment flow"
                className="input resize-y"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="project-env" className="field-label">
                  Environment
                </label>
                <select
                  id="project-env"
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value)}
                  className="input"
                >
                  <option value="production">production</option>
                  <option value="staging">staging</option>
                  <option value="development">development</option>
                </select>
              </div>

              <div>
                <label htmlFor="project-domains" className="field-label">
                  Allowed domains
                </label>
                <input
                  id="project-domains"
                  type="text"
                  value={domains}
                  onChange={(e) => setDomains(e.target.value)}
                  placeholder="app.example.com, localhost"
                  className="input font-mono"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-[7px] border border-[var(--status-error)]/30 bg-[var(--status-error)]/[0.08] px-3 py-2.5 text-xs text-[var(--status-error)]"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Ingest keys are write-only
              </span>
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? "Creating…" : "Create project & generate key"}
              </Button>
            </div>
          </form>
        </div>

        <aside className="space-y-3 lg:col-span-5">
          <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-coral)]">
              What you get
            </p>
            <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {[
                "A write-only bl_ingest_… key scoped to event submission",
                "Origin allowlist enforcement on the ingest route",
                "Project-isolated sessions, issues, and investigations",
                "Hashed key storage — raw value revealed once",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[12px] border border-dashed border-[var(--border-strong)] p-4">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Need the full SDK config? The{" "}
              <Link href="/docs#quickstart" className="font-medium text-[var(--accent-coral)]">
                quick start guide
              </Link>{" "}
              covers consent gating, sample rates, and framework providers.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
