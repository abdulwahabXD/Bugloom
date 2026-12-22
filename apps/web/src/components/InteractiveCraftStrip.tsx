"use client";

import React, { useState } from "react";
import {
  ArrowRelay,
  Badge,
  Brackets,
  Button,
  LetterRoll,
  LiftAndTilt,
  Panel,
  PenUnderline,
  PlusToCross,
  SelectionHop,
  SquareFill,
  ToSent,
  TracingLine,
} from "@bugloom/ui";

/**
 * Clean, interactive technical specification strip showing how Bugloom's
 * 11 micro-interactions operate in real developer workflows (copy, scrub, toggle, tab).
 */
export function InteractiveCraftStrip() {
  const [activeTab, setActiveTab] = useState<"capture" | "privacy" | "replay">("capture");
  const [copied, setCopied] = useState(false);
  const [recording, setRecording] = useState(true);
  const [faqOpen, setFaqOpen] = useState(false);

  const tabContent = {
    capture: {
      title: "Event-Based DOM & Telemetry Capture",
      progress: 0.35,
      snippet: `initBugloom({ sdkKey: "bl_ingest_...", maskAllInputs: true })`,
    },
    privacy: {
      title: "In-Browser Secret & Input Redaction",
      progress: 0.68,
      snippet: `redactUrl("/pay?token=secret") // -> "/pay?token=%5BREDACTED%5D"`,
    },
    replay: {
      title: "Sandboxed Frame-by-Frame Investigation",
      progress: 1,
      snippet: `<iframe sandbox="allow-same-origin" srcDoc={sanitizedDom} />`,
    },
  };

  const current = tabContent[activeTab];

  return (
    <Panel className="overflow-hidden border-[var(--border-strong)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3">
        <div className="flex items-center gap-2">
          <SquareFill active={recording} />
          <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            <LetterRoll text={current.title} active />
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          {(["capture", "privacy", "replay"] as const).map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative z-10 px-2.5 py-1 font-mono text-[11px] capitalize cursor-pointer ${
                  selected ? "text-[var(--text-primary)] font-semibold" : "text-[var(--text-secondary)]"
                }`}
              >
                {selected && <SelectionHop layoutId="craft-strip-hop" />}
                <Brackets active={selected}>{tab}</Brackets>
              </button>
            );
          })}
        </div>
      </div>

      <TracingLine progress={current.progress} />

      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <LiftAndTilt className="flex-1">
          <div className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5 font-mono text-xs text-[var(--text-primary)] overflow-x-auto">
            {current.snippet}
          </div>
        </LiftAndTilt>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setRecording((r) => !r);
              setFaqOpen((o) => !o);
            }}
          >
            <PlusToCross open={faqOpen} />
            <span>{recording ? "Pause Pulse" : "Resume Pulse"}</span>
          </Button>

          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              navigator.clipboard?.writeText(current.snippet).catch(() => undefined);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            <ToSent sent={copied} idleLabel="Copy Snippet" sentLabel="Copied" />
          </Button>
        </div>
      </div>

      <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          <PenUnderline>Every interaction respects prefers-reduced-motion</PenUnderline>
        </span>
        <Badge tone="ice">
          <ArrowRelay>11/11 UI Micro-Interactions Active</ArrowRelay>
        </Badge>
      </div>
    </Panel>
  );
}
