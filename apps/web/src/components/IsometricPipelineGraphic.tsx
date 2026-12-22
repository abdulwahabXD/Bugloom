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
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    setOffset({ x, y });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className="relative w-full overflow-hidden rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 sm:p-6"
    >
      <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)] mb-3">
        <span>ARCHITECTURE · LIVE TELEMETRY PIPELINE</span>
        <span>0% UNMASKED INPUTS</span>
      </div>

      <svg
        viewBox="0 0 760 220"
        className="w-full h-auto select-none"
        role="img"
        aria-label="Isometric diagram of Browser SDK, Privacy Filter, and Sandboxed Replay Engine"
      >
        <defs>
          <pattern id="bugloom-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="var(--border-hairline)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>

        <rect width="760" height="220" rx="6" fill="var(--bg-canvas)" />
        <rect width="760" height="220" rx="6" fill="url(#bugloom-grid)" opacity="0.6" />

        {/* Connection lines */}
        <path
          d="M 225 110 L 305 110"
          stroke="var(--text-primary)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <path
          d="M 455 110 L 535 110"
          stroke="var(--accent-coral)"
          strokeWidth="1.75"
          strokeDasharray="4 4"
        />

        {/* Node 1: Capture SDK */}
        <motion.g
          animate={reduced ? undefined : { x: offset.x * 0.4, y: offset.y * 0.4 }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
        >
          <polygon
            points="65,80 145,45 225,80 145,115"
            fill="var(--bg-ice-soft)"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
          />
          <polygon
            points="65,80 145,115 145,165 65,130"
            fill="var(--bg-subtle)"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
          />
          <polygon
            points="225,80 145,115 145,165 225,130"
            fill="var(--bg-ice)"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
          />
          <text
            x="145"
            y="84"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="11"
            fontFamily="var(--font-mono)"
            fontWeight="600"
          >
            @bugloom/sdk
          </text>
          <text
            x="145"
            y="192"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            1. DOM + Net + Errors
          </text>
        </motion.g>

        {/* Node 2: Privacy Redaction */}
        <motion.g
          animate={reduced ? undefined : { x: offset.x * 0.75, y: offset.y * 0.75 }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
        >
          <polygon
            points="305,80 380,45 455,80 380,115"
            fill="var(--bg-canvas)"
            stroke="var(--accent-coral)"
            strokeWidth="1.75"
          />
          <polygon
            points="305,80 380,115 380,165 305,130"
            fill="var(--bg-subtle)"
            stroke="var(--accent-coral)"
            strokeWidth="1.5"
          />
          <polygon
            points="455,80 380,115 380,165 455,130"
            fill="var(--accent-coral-soft)"
            stroke="var(--accent-coral)"
            strokeWidth="1.5"
          />
          <text
            x="380"
            y="84"
            textAnchor="middle"
            fill="var(--accent-coral)"
            fontSize="11"
            fontFamily="var(--font-mono)"
            fontWeight="600"
          >
            privacy-scrub
          </text>
          <text
            x="380"
            y="192"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            2. Mask &amp; Redact
          </text>
        </motion.g>

        {/* Node 3: Sandboxed Replay */}
        <motion.g
          animate={reduced ? undefined : { x: offset.x * 1.1, y: offset.y * 1.1 }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
        >
          <polygon
            points="535,80 615,45 695,80 615,115"
            fill="var(--text-primary)"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
          />
          <polygon
            points="535,80 615,115 615,165 535,130"
            fill="var(--bg-ice)"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
          />
          <polygon
            points="695,80 615,115 615,165 695,130"
            fill="var(--bg-subtle)"
            stroke="var(--text-primary)"
            strokeWidth="1.5"
          />
          <text
            x="615"
            y="84"
            textAnchor="middle"
            fill="var(--bg-canvas)"
            fontSize="11"
            fontFamily="var(--font-mono)"
            fontWeight="600"
          >
            replay-engine
          </text>
          <text
            x="615"
            y="192"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            3. Sandboxed Replay
          </text>
        </motion.g>
      </svg>
    </div>
  );
}
