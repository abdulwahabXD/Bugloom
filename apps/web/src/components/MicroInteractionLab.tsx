"use client";

import React, { useState } from "react";
import {
  ArrowRelay,
  Brackets,
  LetterRoll,
  LiftAndTilt,
  PlusToCross,
  SelectionHop,
  SquareFill,
  ToSent,
  TracingLine,
  PenUnderline,
} from "@bugloom/ui";
import { MousePointer } from "lucide-react";

const WORDS = ["Capture", "Redact", "Replay", "Resolve"];

function Tile({
  index,
  name,
  hint,
  children,
}: {
  index: string;
  name: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="group relative flex min-h-[132px] flex-col justify-between gap-4 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[var(--border-strong)]">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
        <span className="text-[var(--accent-coral)]">{index}</span>
        <span className="text-[var(--text-secondary)]">{name}</span>
      </div>
      <div className="flex flex-1 items-center justify-center">{children}</div>
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {hint} · reduced-motion safe
            </p>
    </div>
  );
}

export function MicroInteractionLab() {
  const [wordIdx, setWordIdx] = useState(0);
  const [filling, setFilling] = useState(true);
  const [progress, setProgress] = useState(0.62);
  const [sent, setSent] = useState(false);
  const [hop, setHop] = useState<"raw" | "scrub" | "replay">("scrub");
  const [open, setOpen] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Tile index="01" name="Arrow relay" hint="Directional arrows hand off on hover">
        <button
          type="button"
          className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-[var(--border-strong)] px-3.5 text-xs font-medium text-[var(--text-primary)]"
        >
          <ArrowRelay>Open incident</ArrowRelay>
        </button>
      </Tile>

      <Tile index="02" name="Letter roll" hint="Characters roll on state change">
        <button
          type="button"
          onClick={() => setWordIdx((v) => (v + 1) % WORDS.length)}
          className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--bg-subtle)] px-4 py-2 font-display text-2xl text-[var(--text-primary)] cursor-pointer"
        >
          <LetterRoll text={WORDS[wordIdx]!} active />
        </button>
      </Tile>

      <Tile index="03" name="Square fill" hint="Progressive fill marks recording state">
        <button
          type="button"
          onClick={() => setFilling((v) => !v)}
          className="inline-flex items-center gap-2.5 rounded-[6px] border border-[var(--border-hairline)] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] cursor-pointer"
        >
          <SquareFill active={filling} />
          {filling ? "Recording" : "Paused"}
        </button>
      </Tile>

      <Tile index="04" name="Tracing line" hint="Trace head reveals progress precisely">
        <div className="w-full max-w-[190px] space-y-3">
          <TracingLine progress={progress} />
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            aria-label="Tracing line progress"
            onChange={(e) => setProgress(Number(e.target.value) / 100)}
            className="w-full accent-[var(--accent-coral)] cursor-pointer"
          />
        </div>
      </Tile>

      <Tile index="05" name="Lift & tilt" hint="Pointer-reactive elevation in 3D">
        <LiftAndTilt>
          <div className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-5 py-3 text-center shadow-[var(--shadow-subtle)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              Hover surface
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--text-primary)]">Issue #42 · 500</p>
          </div>
        </LiftAndTilt>
      </Tile>

      <Tile index="06" name="Brackets" hint="Technical brackets frame active focus">
        <span className="group inline-flex items-center gap-1 rounded-[6px] border border-[var(--border-hairline)] px-4 py-2 font-mono text-xs text-[var(--text-primary)]">
          <Brackets active>session_meta</Brackets>
        </span>
      </Tile>

      <Tile index="07" name="To sent" hint="Action confirms into sent state">
        <button
          type="button"
          onClick={() => {
            setSent(true);
            setTimeout(() => setSent(false), 1600);
          }}
          className="inline-flex h-9 items-center rounded-[6px] bg-[var(--accent-coral)] px-4 text-xs font-medium text-[var(--text-on-accent)] cursor-pointer"
        >
          <ToSent sent={sent} idleLabel="Copy evidence" sentLabel="Copied" />
        </button>
      </Tile>

      <Tile index="08" name="Selection hop" hint="Spring indicator hops between tabs">
        <div className="relative flex items-center rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          {(["raw", "scrub", "replay"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setHop(item)}
              className={`relative isolate rounded-[4px] px-2.5 py-1.5 font-mono text-[10px] capitalize cursor-pointer ${
                hop === item ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
              }`}
            >
              {hop === item && <SelectionHop layoutId="lab-hop" className="rounded-[4px]" />}
              {item}
            </button>
          ))}
        </div>
      </Tile>

      <Tile index="09" name="Plus to cross" hint="Plus twists into a cross on toggle">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--border-hairline)] px-3.5 py-2 text-xs text-[var(--text-primary)] cursor-pointer"
        >
          <PlusToCross open={open} />
          <span>{open ? "Collapse note" : "Expand note"}</span>
        </button>
      </Tile>

      <Tile index="10" name="Pen underline" hint="Ink draws beneath hovered text">
        <span className="font-display text-2xl text-[var(--text-primary)]">
          <PenUnderline>Evidence first</PenUnderline>
        </span>
      </Tile>

      <Tile index="11" name="Cursor ring" hint="Magnetic ring tracks interactive targets">
        <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
          <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent-signal)]">
            <span className="absolute inset-0 rounded-full border border-[var(--accent-signal)] opacity-30 animate-[bugloom-float_2.4s_ease-in-out_infinite] motion-reduce:animate-none" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-signal)]" />
          </span>
          <span>
            <MousePointer className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            Move across the page
          </span>
        </div>
      </Tile>
    </div>
  );
}
