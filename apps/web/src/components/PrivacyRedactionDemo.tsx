"use client";

import React, { useMemo, useState } from "react";
import { redactText, redactUrl } from "@bugloom/privacy";
import { Badge, Brackets, LetterRoll, Panel, SelectionHop, SquareFill } from "@bugloom/ui";
import { ArrowRight, ShieldCheck } from "lucide-react";

type CaseKey = "bearer" | "card" | "apikey" | "url";

const cases: Record<
  CaseKey,
  { label: string; hint: string; raw: string; scrub: (value: string) => string }
> = {
  bearer: {
    label: "Bearer token",
    hint: "redactText()",
    raw: "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyIn0.sig",
    scrub: redactText,
  },
  card: {
    label: "Card number",
    hint: "redactText()",
    raw: "payment.card = 4532 1488 0343 6467",
    scrub: redactText,
  },
  apikey: {
    label: "API key",
    hint: "redactText()",
    raw: "stripe_error: key sk_live_51H8xQ2eZvKYlo2C9fA1 rejected",
    scrub: redactText,
  },
  url: {
    label: "Query secret",
    hint: "redactUrl()",
    raw: "https://shop.example.com/pay?token=live_secret_9f2&coupon=WINTER26",
    scrub: redactUrl,
  },
};

export function PrivacyRedactionDemo() {
  const [active, setActive] = useState<CaseKey>("bearer");
  const current = cases[active];
  const scrubbed = useMemo(() => current.scrub(current.raw), [current]);

  return (
    <Panel className="overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-panel)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <SquareFill active />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
            <LetterRoll text={`SCRUBBING ${current.label}`} active />
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          {(Object.keys(cases) as CaseKey[]).map((key) => {
            const selected = active === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActive(key)}
                className={`relative isolate rounded-[4px] px-2 py-1 font-mono text-[10px] transition-colors cursor-pointer ${
                  selected
                    ? "font-semibold text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {selected && <SelectionHop layoutId="redaction-tabs" className="rounded-[4px]" />}
                <Brackets active={selected}>{key}</Brackets>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-px bg-[var(--border-hairline)] sm:grid-cols-[1fr_auto_1fr]">
        <div className="bg-[var(--bg-code)] p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
            <span className="text-[var(--status-error)]">before egress</span>
            <span className="text-[var(--text-on-ink-muted)]">raw input</span>
          </div>
          <code className="block break-all font-mono text-[12px] leading-relaxed text-[var(--text-code-danger)]">
            {current.raw}
          </code>
        </div>

        <div className="flex items-center justify-center bg-[var(--bg-subtle)] px-3 py-2 sm:py-0">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
            <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-coral)] max-sm:rotate-90" aria-hidden="true" />
            <span className="hidden sm:inline">{current.hint}</span>
          </span>
        </div>

        <div className="bg-[var(--bg-code)] p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
            <span className="text-[var(--accent-signal)]">after scrub</span>
            <span className="text-[var(--text-on-ink-muted)]">stored event</span>
          </div>
          <code className="block break-all font-mono text-[12px] leading-relaxed text-[var(--accent-signal)]">
            {scrubbed}
          </code>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-[11px] text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--status-ok)]" aria-hidden="true" />
          Computed live in your browser by the real <code className="font-mono">@bugloom/privacy</code> package.
        </span>
        <Badge tone="ok" dot>
          Server re-validates
        </Badge>
      </div>
    </Panel>
  );
}
