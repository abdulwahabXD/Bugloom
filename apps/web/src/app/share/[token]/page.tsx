"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { BugloomEventEnvelope } from "@bugloom/event-schema";
import { Badge, Button, Panel } from "@bugloom/ui";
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
      <header className="border-b border-[var(--border-hairline)] px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold">
          <BugloomMark />
          <span>Bugloom Shared Investigation</span>
        </Link>
        <Badge tone="ice">Read-Only Link</Badge>
      </header>

      <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8 space-y-6">
        {loading && (
          <p className="text-xs text-[var(--text-secondary)]">Loading shared investigation...</p>
        )}

        {!loading && passwordRequired && (
          <Panel className="mx-auto max-w-md p-6 space-y-4">
            <h1 className="text-lg font-semibold">Password Protected Investigation</h1>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter share password"
              className="w-full rounded-[4px] border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
            {error && <p className="text-xs text-[var(--status-error)]">{error}</p>}
            <Button onClick={() => loadShare(password)}>Unlock Investigation</Button>
          </Panel>
        )}

        {!loading && !passwordRequired && error && (
          <Panel className="mx-auto max-w-lg p-6 space-y-2 text-center">
            <h1 className="text-lg font-semibold text-[var(--text-primary)]">
              Link Unavailable
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">{error}</p>
          </Panel>
        )}

        {!loading && data?.investigation && data?.session && (
          <div className="space-y-4">
            <div>
              <Badge tone="coral">{data.investigation.status}</Badge>
              <h1 className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
                {data.investigation.title}
              </h1>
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
