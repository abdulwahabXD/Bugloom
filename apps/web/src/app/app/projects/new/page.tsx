"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Badge, Button, Panel, ToSent } from "@bugloom/ui";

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
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Panel className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Badge tone="ok">Project Created</Badge>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {created.project.id}
            </span>
          </div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            {created.project.name}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Copy your write-only browser SDK key below. It can submit events to{" "}
            <code className="font-mono">/api/v1/ingest</code> and can never read session data.
          </p>

          <div className="flex items-center justify-between gap-2 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3 font-mono text-xs">
            <span className="truncate">{created.rawIngestKey}</span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                navigator.clipboard?.writeText(created.rawIngestKey);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              <ToSent sent={copied} idleLabel="Copy Key" sentLabel="Copied" />
            </Button>
          </div>

          <pre className="overflow-x-auto rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 font-mono text-xs">
{`import { initBugloom } from "@bugloom/capture-sdk";

initBugloom({
  sdkKey: "${created.rawIngestKey}",
  endpoint: "${typeof window !== "undefined" ? window.location.origin : ""}/api/v1/ingest",
  environment: "${environment}",
});`}
          </pre>

          <div className="flex items-center gap-3 pt-2">
            <Link
              href={`/app/projects/${created.project.id}`}
              className="inline-flex h-9 items-center rounded-[5px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-white"
            >
              Go to Project →
            </Link>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Create New Project
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Configure your project name, default environment, and allowed browser origins.
        </p>
      </div>

      <Panel className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Project Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Checkout Web App"
              className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Customer-facing storefront and payment flow"
              className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Environment
              </label>
              <input
                type="text"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Allowed Domains (comma-separated)
              </label>
              <input
                type="text"
                value={domains}
                onChange={(e) => setDomains(e.target.value)}
                className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-[4px] border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-[var(--status-error)]">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Project & Generate SDK Key"}
          </Button>
        </form>
      </Panel>
    </div>
  );
}
