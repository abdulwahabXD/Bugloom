"use client";

import React, { useState } from "react";
import { Badge } from "@bugloom/ui";

type IssueStatus = "open" | "investigating" | "resolved" | "ignored";

export function IssueStatusControl({
  projectId,
  issueId,
  initialStatus,
}: {
  projectId: string;
  issueId: string;
  initialStatus: IssueStatus;
}) {
  const [status, setStatus] = useState<IssueStatus>(initialStatus);
  const [saving, setSaving] = useState(false);

  const update = async (next: IssueStatus) => {
    setSaving(true);
    setStatus(next);
    try {
      await fetch(`/api/projects/${projectId}/issues/${issueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Badge tone={status === "resolved" ? "ok" : "coral"}>
        {saving ? "saving..." : status}
      </Badge>
      <select
        aria-label="Issue status"
        value={status}
        disabled={saving}
        onChange={(e) => update(e.target.value as IssueStatus)}
        className="rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
      >
        <option value="open">Open</option>
        <option value="investigating">Investigating</option>
        <option value="resolved">Resolved</option>
        <option value="ignored">Ignored</option>
      </select>
    </div>
  );
}
