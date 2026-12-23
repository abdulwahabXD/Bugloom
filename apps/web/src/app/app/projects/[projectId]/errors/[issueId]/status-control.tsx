"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

type IssueStatus = "open" | "investigating" | "resolved" | "ignored";

const OPTIONS: IssueStatus[] = ["open", "investigating", "resolved", "ignored"];

export function IssueStatusControl({
  projectId,
  issueId,
  initialStatus,
}: {
  projectId: string;
  issueId: string;
  initialStatus: IssueStatus;
}) {
  const reduced = useReducedMotion();
  const [status, setStatus] = useState<IssueStatus>(initialStatus);
  const [saving, setSaving] = useState(false);

  const update = async (next: IssueStatus) => {
    if (next === status || saving) return;
    setSaving(true);
    const previous = status;
    setStatus(next);
    try {
      const res = await fetch(`/api/projects/${projectId}/issues/${issueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) setStatus(previous);
    } catch {
      setStatus(previous);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {saving && (
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
          saving…
        </span>
      )}
      <div
        role="group"
        aria-label="Issue status"
        className="relative flex items-center gap-0.5 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1"
      >
        {OPTIONS.map((option) => {
          const active = status === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              disabled={saving}
              onClick={() => update(option)}
              className={`relative isolate rounded-[5px] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors cursor-pointer disabled:cursor-wait ${
                active
                  ? option === "resolved"
                    ? "text-[var(--status-ok)]"
                    : option === "open"
                      ? "text-[var(--accent-coral)]"
                      : "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="issue-status-hop"
                  transition={
                    reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 36 }
                  }
                  className="absolute inset-0 -z-10 rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[var(--shadow-subtle)]"
                />
              )}
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
