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

const tabContent = {
  capture: {
    title: "Event-based DOM & telemetry capture",
    progress: 0.35,
    description:
      "rrweb snapshots and incremental mutations ride alongside console, fetch/XHR, click, navigation, and exception events in one ordered stream.",
    snippet: `initBugloom({ sdkKey: "bl_ingest_...", maskAllInputs: true })`,
  },
  privacy: {
    title: "In-browser secret & input redaction",
    progress: 0.68,
    description:
      "Every input is masked before serialization, and tokens, keys, cards, and query secrets are scrubbed client-side and re-validated on ingest.",
    snippet: `redactUrl("/pay?token=secret") // -> "/pay?token=%5BREDACTED%5D"`,
  },
  replay: {
    title: "Sandboxed frame-by-frame investigation",
    progress: 1,
    description:
      "Recorded DOM is reconstructed inside a script-disabled iframe, synchronized against timeline markers, console output, and network failures.",
    snippet: `<iframe sandbox="allow-same-origin" srcDoc={sanitizedDom} />`,
  },
} as const;

type TabKey = keyof typeof tabContent;

export function InteractiveCraftStrip() {
  const [activeTab, setActiveTab] = useState<TabKey>("capture");
  const [copied, setCopied] = useState(false);
  const [recording, setRecording] = useState(true);

  const current = tabContent[activeTab];

  return (
    <Panel className="overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-panel)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <SquareFill active={recording} />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
            Interaction lab
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          {(["capture", "privacy", "replay"] as const).map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative isolate px-2.5 py-1.5 font-mono text-[11px] capitalize transition-colors cursor-pointer ${
                  selected
                    ? "font-semibold text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {selected && <SelectionHop layoutId="craft-strip-hop" className="rounded-[4px]" />}
                <Brackets active={selected}>{tab}</Brackets>
              </button>
            );
          })}
        </div>
      </div>

      <TracingLine progress={current.progress} className="mx-0" />

      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:items-center">
        <div className="space-y-3 lg:col-span-5">
          <h3 className="font-display text-2xl leading-tight tracking-[-0.015em] text-[var(--text-primary)]">
            <LetterRoll text={current.title} active />
          </h3>
          <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
            {current.description}
          </p>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <LiftAndTilt>
            <div className="overflow-x-auto rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-code)] px-4 py-3.5 font-mono text-[12px] text-[var(--text-code)]">
              {current.snippet}
            </div>
          </LiftAndTilt>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setRecording((r) => !r)}
              aria-pressed={!recording}
            >
              <PlusToCross open={!recording} />
              <span>{recording ? "Pause pulse" : "Resume pulse"}</span>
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
              <ToSent sent={copied} idleLabel="Copy snippet" sentLabel="Copied" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-[11px] text-[var(--text-secondary)]">
        <span>
          <PenUnderline>Every interaction respects prefers-reduced-motion</PenUnderline>
        </span>
        <Badge tone="ice">
          <ArrowRelay>11/11 micro-interactions active</ArrowRelay>
        </Badge>
      </div>
    </Panel>
  );
}
