"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowRelay, Badge, Button, ToSent } from "@bugloom/ui";
import { KeyRound, Lock, Plus, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";

export default function ProjectSettingsPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params.projectId;

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [domains, setDomains] = useState("");
  const [retentionDays, setRetentionDays] = useState(30);
  const [maskAllInputs, setMaskAllInputs] = useState(true);
  const [keys, setKeys] = useState<Array<{ id: string; name: string; keyPrefix: string; scope: string }>>([]);
  const [newRawKey, setNewRawKey] = useState("");
  const [keyCopied, setKeyCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`/api/projects/${projectId}`)
      .then((r) => r.json())
      .then((data: {
        project?: { name: string; allowedDomains: string[]; retentionDays: number; maskAllInputs: boolean };
        apiKeys?: Array<{ id: string; name: string; keyPrefix: string; scope: string }>;
      }) => {
        if (data.project) {
          setName(data.project.name);
          setDomains(data.project.allowedDomains.join(", "));
          setRetentionDays(data.project.retentionDays);
          setMaskAllInputs(data.project.maskAllInputs);
        }
        if (data.apiKeys) setKeys(data.apiKeys);
      })
      .finally(() => setLoading(false));
  }, [projectId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        allowedDomains: domains.split(",").map((d) => d.trim()).filter(Boolean),
        retentionDays,
        maskAllInputs,
      }),
    });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleRotateKey = async () => {
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Rotated Browser Ingest Key" }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        rawKey: string;
        record: { id: string; name: string; keyPrefix: string; scope: string };
      };
      setNewRawKey(data.rawKey);
      setKeyCopied(false);
      setKeys((prev) => [...prev, data.record]);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-56 animate-pulse rounded-[7px] bg-[var(--bg-subtle)]" />
        <div className="h-64 animate-pulse rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Project settings"
        back={{ href: `/app/projects/${projectId}`, label: "Back to project" }}
        title="Settings"
        description="Configure privacy defaults, allowed domains, retention, and write-only SDK keys."
      />

      <form
        onSubmit={handleSave}
        className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-panel)] sm:p-6"
      >
        <div className="flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-[var(--accent-coral)]" aria-hidden="true" />
          <h2 className="font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
            Configuration
          </h2>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="settings-name" className="field-label">
              Project name
            </label>
            <input
              id="settings-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
            />
          </div>

          <div>
            <label htmlFor="settings-domains" className="field-label">
              Allowed domains (comma-separated)
            </label>
            <input
              id="settings-domains"
              type="text"
              value={domains}
              onChange={(e) => setDomains(e.target.value)}
              placeholder="app.example.com, localhost"
              className="input font-mono"
            />
            <p className="mt-1.5 font-mono text-[10px] text-[var(--text-muted)]">
              Empty list allows any origin that holds a valid write-only key.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-retention" className="field-label">
                Retention (days)
              </label>
              <input
                id="settings-retention"
                type="number"
                min={1}
                max={365}
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="input font-mono"
              />
            </div>

            <div>
              <span className="field-label">Privacy default</span>
              <label className="flex cursor-pointer items-start gap-3 rounded-[9px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-3">
                <input
                  type="checkbox"
                  checked={maskAllInputs}
                  onChange={(e) => setMaskAllInputs(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--accent-coral)]"
                />
                <span>
                  <span className="block text-xs font-medium text-[var(--text-primary)]">
                    Mask all inputs by default
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    Strongly recommended. Opt elements in with data-bugloom-unmask.
                  </span>
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[var(--border-hairline)] pt-5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Applies to new sessions
          </span>
          <Button type="submit">
            <ToSent sent={saved} idleLabel="Save settings" sentLabel="Saved" />
          </Button>
        </div>
      </form>

      <section className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-panel)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[var(--accent-coral)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
                Write-only browser SDK keys
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Keys submit events only — they can never read sessions back.
              </p>
            </div>
          </div>
          <Button size="sm" variant="secondary" onClick={handleRotateKey}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <ArrowRelay>Generate new key</ArrowRelay>
          </Button>
        </div>

        {newRawKey && (
          <div className="mt-4 rounded-[10px] border border-[var(--accent-coral)]/40 bg-[var(--accent-coral-soft)] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-coral)]">
              New key · copy now, shown once
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <code className="break-all font-mono text-xs text-[var(--text-primary)]">
                {newRawKey}
              </code>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  navigator.clipboard?.writeText(newRawKey).catch(() => undefined);
                  setKeyCopied(true);
                  setTimeout(() => setKeyCopied(false), 1800);
                }}
              >
                <ToSent sent={keyCopied} idleLabel="Copy" sentLabel="Copied" />
              </Button>
            </div>
          </div>
        )}

        <div className="mt-4 divide-y divide-[var(--border-hairline)] overflow-hidden rounded-[10px] border border-[var(--border-hairline)]">
          {keys.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-[var(--text-secondary)]">
              No keys yet. Generate one to start ingesting events.
            </p>
          ) : (
            keys.map((key) => (
              <div
                key={key.id}
                className="flex items-center justify-between gap-3 bg-[var(--bg-canvas)] px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[var(--text-primary)]">{key.name}</p>
                  <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {key.keyPrefix}…
                  </p>
                </div>
                <Badge tone="ice">{key.scope}</Badge>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
