"use client";

import React, { useState } from "react";
import { Button, ToSent } from "@bugloom/ui";
import { Copy, Terminal } from "lucide-react";

export function CodeBlock({
  code,
  filename,
  className = "",
}: {
  code: string;
  filename?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-code)] shadow-[var(--shadow-panel)] ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--ink-border)] bg-[var(--ink-overlay)] px-4 py-2">
        <span className="inline-flex min-w-0 items-center gap-2 font-mono text-[11px] text-[var(--text-on-ink-muted)]">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--accent-signal)]" aria-hidden="true" />
          <span className="truncate">{filename ?? "snippet"}</span>
        </span>
        <Button
          size="sm"
          variant="ghost"
          onClick={copy}
          className="h-7 border border-[var(--ink-border)] px-2 !text-[var(--text-on-ink-muted)] hover:!bg-[var(--ink-overlay)] hover:!text-[var(--text-on-ink)]"
        >
          <Copy className="h-3 w-3" aria-hidden="true" />
          <ToSent sent={copied} idleLabel="Copy" sentLabel="Copied" />
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-[1.75] text-[var(--text-code)] sm:p-5">
        <code>{code}</code>
      </pre>
    </div>
  );
}
