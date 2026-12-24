"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Hairline-inspired pointer-reactive isometric SVG illustration showing
 * Bugloom's 3-stage pipeline: Browser Capture -> Privacy Scrub -> Sandboxed Replay.
 * Zero external runtime; driven purely by inline SVG + CSS custom properties.
 */
export function IsometricPipelineGraphic() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
    setOffset({ x, y });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  const stages = [
    {
      tag: "@bugloom/capture-sdk",
      caption: "1 · Capture",
      detail: "DOM snapshots · console · network · clicks",
    },
    {
      tag: "privacy-scrub",
      caption: "2 · Redact",
      detail: "Inputs masked · secrets scrubbed in-browser",
    },
    {
      tag: "replay-engine",
      caption: "3 · Replay",
      detail: "Script-disabled sandbox · synced markers",
    },
  ];

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className="relative overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] shadow-[var(--shadow-panel)]"
    >
      <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-80" aria-hidden="true" />
      <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3 sm:px-6">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-coral)] shadow-[0_0_8px_var(--accent-coral)]" />
          Architecture · live telemetry pipeline
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          Inputs masked before egress
        </span>
      </div>

      <div className="relative p-4 sm:p-6">
        <svg
          viewBox="0 0 760 250"
          className="w-full h-auto select-none overflow-visible"
          role="img"
          aria-label="Isometric diagram of Browser SDK, Privacy Filter, and Sandboxed Replay Engine"
        >
          <defs>
            <pattern id="bugloom-iso-dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="var(--border-strong)" opacity="0.45" />
            </pattern>
            <linearGradient id="bugloom-node-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--bg-ice-soft)" />
              <stop offset="100%" stopColor="var(--bg-canvas)" />
            </linearGradient>
            <linearGradient id="bugloom-node-coral" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--accent-signal-soft)" />
              <stop offset="100%" stopColor="var(--bg-canvas)" />
            </linearGradient>
          </defs>

          <rect width="760" height="250" rx="8" fill="url(#bugloom-iso-dots)" opacity="0.55" />

          {/* Connection rails */}
          <g fill="none" strokeLinecap="round">
            <path d="M 225 118 L 305 118" stroke="var(--border-strong)" strokeWidth="1" />
            <path d="M 225 118 L 305 118" stroke="var(--accent-signal)" strokeWidth="1.6" strokeDasharray="2 8" className="animate-[bugloom-dash_1.4s_linear_infinite] motion-reduce:animate-none" />
            <path d="M 455 118 L 535 118" stroke="var(--border-strong)" strokeWidth="1" />
            <path d="M 455 118 L 535 118" stroke="var(--accent-signal)" strokeWidth="1.8" strokeDasharray="2 8" className="animate-[bugloom-dash_1.1s_linear_infinite] motion-reduce:animate-none" />
          </g>

          {!reduced && (
            <>
              <motion.circle
                r="2.6"
                fill="var(--text-primary)"
                cy="118"
                animate={{ cx: [225, 305], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.circle
                r="2.8"
                fill="var(--accent-coral)"
                cy="118"
                animate={{ cx: [455, 535], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
              />
            </>
          )}

          {/* Node 1: Capture SDK */}
          <motion.g
            animate={reduced ? undefined : { x: offset.x * 0.35, y: offset.y * 0.35 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
          >
            <ellipse cx="145" cy="198" rx="66" ry="7" fill="var(--text-primary)" opacity="0.07" />
            <polygon points="65,82 145,47 225,82 145,117" fill="url(#bugloom-node-top)" stroke="var(--text-primary)" strokeWidth="1.5" />
            <polygon points="65,82 145,117 145,169 65,134" fill="var(--bg-subtle)" stroke="var(--text-primary)" strokeWidth="1.5" />
            <polygon points="225,82 145,117 145,169 225,134" fill="var(--bg-ice)" stroke="var(--text-primary)" strokeWidth="1.5" />
            <path d="M84 86 L145 117 L206 86" fill="none" stroke="var(--text-primary)" strokeWidth="1" opacity="0.35" />
            <text x="145" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontFamily="var(--font-code)" fontWeight="600">
              @bugloom/sdk
            </text>
            <text x="145" y="228" textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontFamily="var(--font-code)">
              DOM + Net + Errors
            </text>
          </motion.g>

          {/* Node 2: Privacy Redaction */}
          <motion.g
            animate={reduced ? undefined : { x: offset.x * 0.7, y: offset.y * 0.7 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
          >
            <ellipse cx="380" cy="198" rx="66" ry="7" fill="var(--accent-coral)" opacity="0.1" />
            <polygon points="305,82 380,47 455,82 380,117" fill="url(#bugloom-node-coral)" stroke="var(--accent-coral)" strokeWidth="1.8" />
            <polygon points="305,82 380,117 380,169 305,134" fill="var(--bg-subtle)" stroke="var(--accent-coral)" strokeWidth="1.5" />
            <polygon points="455,82 380,117 380,169 455,134" fill="var(--accent-coral-soft)" stroke="var(--accent-coral)" strokeWidth="1.5" />
            <path d="M324 86 L380 117 L436 86" fill="none" stroke="var(--accent-coral)" strokeWidth="1" opacity="0.4" />
            <text x="380" y="86" textAnchor="middle" fill="var(--accent-coral)" fontSize="11" fontFamily="var(--font-code)" fontWeight="600">
              privacy-scrub
            </text>
            <text x="380" y="228" textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontFamily="var(--font-code)">
              Mask &amp; Redact
            </text>
          </motion.g>

          {/* Node 3: Sandboxed Replay */}
          <motion.g
            animate={reduced ? undefined : { x: offset.x * 1.05, y: offset.y * 1.05 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
          >
            <ellipse cx="615" cy="198" rx="66" ry="7" fill="var(--text-primary)" opacity="0.08" />
            <polygon points="535,82 615,47 695,82 615,117" fill="var(--text-primary)" stroke="var(--text-primary)" strokeWidth="1.5" />
            <polygon points="535,82 615,117 615,169 535,134" fill="var(--bg-ice)" stroke="var(--text-primary)" strokeWidth="1.5" />
            <polygon points="695,82 615,117 615,169 695,134" fill="var(--bg-subtle)" stroke="var(--text-primary)" strokeWidth="1.5" />
            <path d="M554 86 L615 117 L676 86" fill="none" stroke="var(--bg-canvas)" strokeWidth="1" opacity="0.35" />
            <text x="615" y="86" textAnchor="middle" fill="var(--bg-canvas)" fontSize="11" fontFamily="var(--font-code)" fontWeight="600">
              replay-engine
            </text>
            <circle cx="615" cy="150" r="4" fill="var(--accent-signal)" />
            <text x="615" y="228" textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontFamily="var(--font-code)">
              Sandboxed Replay
            </text>
          </motion.g>
        </svg>
      </div>

      <div className="relative grid gap-px border-t border-[var(--border-hairline)] bg-[var(--border-hairline)] sm:grid-cols-3">
        {stages.map((stage) => (
          <div key={stage.tag} className="bg-[var(--bg-elevated)] px-4 py-3 sm:px-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-signal)]">
              {stage.caption}
            </p>
            <p className="mt-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
              {stage.tag}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {stage.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
