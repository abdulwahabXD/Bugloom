"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { BugloomEventEnvelope } from "@bugloom/event-schema";
import { Badge, Button, PenUnderline } from "@bugloom/ui";
import { ArrowRelay } from "@bugloom/ui";
import { Lock } from "lucide-react";
import { ReplayWorkspace } from "@/components/ReplayWorkspace";
import { BugloomMark } from "@/components/Navbar";

export default function SharedInvestigationPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [passwordRequired, setPasswordRequired] = useState(false);
  const [password, setPassword] = useState("");
  const [data, setData] = useState<{
    investigation?: {
      id: string;
      title: string;
      notes: string;
      resolutionSummary: string;
      status: "open" | "investigating" | "resolved" | "ignored";
    };
    session?: { id: string; isSyntheticDemo?: boolean };
    events?: BugloomEventEnvelope[];
  } | null>(null);

  const loadShare = async (pwd?: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/share/${token}`, {
        headers: pwd ? { "x-share-password": pwd } : undefined,
      });
      const json = (await res.json()) as {
        error?: string;
        passwordRequired?: boolean;
        investigation?: {
          id: string;
          title: string;
          notes: string;
          resolutionSummary: string;
          status: "open" | "investigating" | "resolved" | "ignored";
        };
        session?: { id: string; isSyntheticDemo?: boolean };
        events?: BugloomEventEnvelope[];
      };
      if (res.status === 401 && json.passwordRequired) {
        setPasswordRequired(true);
        if (json.error === "invalid_password") setError("Incorrect password.");
        return;
      }
      if (!res.ok) {
        setError(json.error ?? "Unable to load shared investigation.");
        return;
      }
      setPasswordRequired(false);
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadShare();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[var(--border-hairline)] glass px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          <BugloomMark />
          <span>Bugloom</span>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Shared investigation
          </span>
        </Link>
        <Badge tone="ice">Read-only link</Badge>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {loading && (
          <div className="space-y-4">
            <div className="h-8 w-64 animate-pulse rounded-[7px] bg-[var(--bg-subtle)]" />
            <div className="h-[320px] animate-pulse rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]" />
          </div>
        )}

        {!loading && passwordRequired && (
          <div className="relative isolate mx-auto max-w-md overflow-hidden rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-panel)] sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-60" />
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent-coral)]/30 bg-[var(--accent-coral-soft)] text-[var(--accent-coral)]">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-display text-3xl leading-[1.02] tracking-[-0.02em] text-[var(--text-primary)]">
              Password protected{" "}
              <span className="italic text-[var(--accent-coral)]">investigation.</span>
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              This shared replay is locked. Enter the password provided by the sender to unlock the
              read-only investigation.
            </p>
            <form
              className="mt-5 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                void loadShare(password);
              }}
            >
              <div>
                <label htmlFor="share-password" className="field-label">
                  Share password
                </label>
                <input
                  id="share-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter share password"
                  className="input"
                />
              </div>
              {error && (
                <p role="alert" className="text-xs text-[var(--status-error)]">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" size="lg">
                <ArrowRelay>Unlock investigation</ArrowRelay>
              </Button>
            </form>
          </div>
        )}

        {!loading && !passwordRequired && error && (
          <div className="mx-auto max-w-lg rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8 text-center shadow-[var(--shadow-panel)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-coral)]">
              Link unavailable
            </p>
            <h1 className="mt-3 font-display text-3xl tracking-[-0.02em] text-[var(--text-primary)]">
              This evidence link can&apos;t be opened.
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{error}</p>
            <Link href="/" className="mt-5 inline-block font-mono text-[11px] text-[var(--accent-coral)]">
              <PenUnderline>← Back to Bugloom</PenUnderline>
            </Link>
          </div>
        )}

        {!loading && data?.investigation && data?.session && (
          <div className="space-y-5">
            <div className="relative isolate overflow-hidden rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-subtle)] sm:p-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-60" />
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={data.investigation.status === "resolved" ? "ok" : "coral"}>
                  {data.investigation.status}
                </Badge>
                <Badge tone="neutral">Read-only</Badge>
                {data.session.isSyntheticDemo && <Badge tone="ice">Synthetic demo</Badge>}
              </div>
              <h1 className="mt-4 max-w-3xl font-display text-3xl leading-[1.02] tracking-[-0.022em] text-[var(--text-primary)] sm:text-[2.6rem]">
                {data.investigation.title}
              </h1>
              {data.investigation.resolutionSummary && (
                <p className="mt-4 max-w-2xl text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {data.investigation.resolutionSummary}
                </p>
              )}
            </div>
            <ReplayWorkspace
              sessionId={data.session.id}
              events={data.events ?? []}
              isSyntheticDemo={data.session.isSyntheticDemo}
              readOnly
              initialInvestigation={data.investigation}
            />
          </div>
        )}
      </main>
    </div>
  );
}
