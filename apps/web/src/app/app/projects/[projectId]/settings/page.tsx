"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Badge, Button, Panel, ToSent } from "@bugloom/ui";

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
      setKeys((prev) => [...prev, data.record]);
    }
  };

  if (loading) {
    return <p className="text-xs text-[var(--text-secondary)]">Loading project settings...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Project Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Configure privacy defaults, allowed domains, retention, and write-only SDK keys.
        </p>
      </div>

      <Panel className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Project Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Allowed Domains
            </label>
            <input
              type="text"
              value={domains}
              onChange={(e) => setDomains(e.target.value)}
              className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Retention (days)
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono"
              />
            </div>

            <label className="flex items-center gap-2 pt-6 text-xs font-medium text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={maskAllInputs}
                onChange={(e) => setMaskAllInputs(e.target.checked)}
              />
              <span>Mask all inputs by default (recommended)</span>
            </label>
          </div>

          <Button type="submit">
            <ToSent sent={saved} idleLabel="Save Settings" sentLabel="Saved" />
          </Button>
        </form>
      </Panel>

      <Panel className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Write-Only Browser SDK Keys
          </h2>
          <Button size="sm" variant="secondary" onClick={handleRotateKey}>
            Generate New Key
          </Button>
        </div>

        {newRawKey && (
          <div className="rounded-[4px] border border-[var(--accent-coral)] bg-[var(--accent-coral-soft)] p-3 font-mono text-xs">
            New key (copy now): <strong>{newRawKey}</strong>
          </div>
        )}

        <div className="divide-y divide-[var(--border-hairline)]">
          {keys.map((k) => (
            <div key={k.id} className="flex items-center justify-between py-2.5 text-xs">
              <div>
                <p className="font-medium text-[var(--text-primary)]">{k.name}</p>
                <p className="font-mono text-[var(--text-secondary)]">{k.keyPrefix}…</p>
              </div>
              <Badge tone="ice">{k.scope}</Badge>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
