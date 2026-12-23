"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

/** 1. ArrowRelay: Arrow shifts forward on hover to communicate navigation. */
export function ArrowRelay({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={`group inline-flex items-center gap-2 ${className}`}
      initial="rest"
      animate="rest"
      whileHover={reduced ? undefined : "hover"}
      whileFocus={reduced ? undefined : "hover"}
    >
      <span className="relative overflow-hidden">
        <motion.span
          className="inline-block"
          variants={{
            rest: { y: 0 },
            hover: { y: -1, transition: { type: "spring", stiffness: 480, damping: 30 } },
          }}
        >
          {children}
        </motion.span>
      </span>
      <span className="relative inline-flex h-4 w-4 items-start overflow-hidden" aria-hidden="true">
        <motion.span
          className="absolute inline-flex"
          variants={{
            rest: { x: 0, opacity: 1 },
            hover: { x: 18, opacity: 0, transition: { duration: 0.2, ease: "easeIn" } },
          }}
        >
          <ArrowRight className="h-4 w-4" />
        </motion.span>
        <motion.span
          className="absolute inline-flex"
          variants={{
            rest: { x: -18, opacity: 0 },
            hover: {
              x: 0,
              opacity: 1,
              transition: { type: "spring", stiffness: 520, damping: 28, delay: 0.06 },
            },
          }}
        >
          <ArrowRight className="h-4 w-4" />
        </motion.span>
      </span>
    </motion.span>
  );
}

/** 2. LetterRoll: Text characters roll cleanly during state transitions. */
export function LetterRoll({
  text,
  active = false,
  className = "",
}: {
  text: string;
  active?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <span className={className}>{text}</span>;
  }
  return (
    <span className={`inline-flex overflow-hidden ${className}`} aria-label={text}>
      <AnimatePresence mode="popLayout" initial={false}>
        {text.split("").map((char, idx) => (
          <motion.span
            key={`${idx}-${char}`}
            aria-hidden="true"
            className="inline-block will-change-transform"
            initial={active ? { y: "115%", opacity: 0, rotateX: -35 } : false}
            animate={{ y: "0%", opacity: 1, rotateX: 0 }}
            exit={{ y: "-115%", opacity: 0, rotateX: 25 }}
            transition={{
              duration: 0.34,
              delay: idx * 0.012,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}

/** 3. SquareFill: Progressive square fill indicating activation/recording state. */
export function SquareFill({
  active,
  size = 12,
  className = "",
}: {
  active: boolean;
  size?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {active && !reduced && (
        <motion.span
          className="absolute inset-0 rounded-[3px] bg-[var(--accent-coral)]"
          initial={{ opacity: 0.5, scale: 1 }}
          animate={{ opacity: 0, scale: 2.1 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <span className="relative inline-flex h-full w-full items-center justify-center overflow-hidden rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]">
        <motion.span
          className="absolute inset-0 origin-bottom bg-gradient-to-t from-[var(--accent-coral)] to-[var(--accent-coral-hover)]"
          initial={false}
          animate={{ scaleY: active ? 1 : 0, opacity: active ? 1 : 0.4 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 28 }}
        />
      </span>
    </span>
  );
}

/** 4. TracingLine: Precision line traces across an element to reveal progress or focus. */
export function TracingLine({
  progress,
  className = "",
}: {
  progress: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <div
      className={`relative h-[2px] w-full rounded-full bg-[var(--border-hairline)] ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(90deg,var(--border-strong)_0_1px,transparent_1px_48px)] opacity-60"
      />
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,var(--accent-signal),var(--accent-coral))]"
        initial={false}
        animate={{ width: `${clamped * 100}%` }}
        transition={reduced ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <span
          aria-hidden="true"
          className="absolute right-0 top-1/2 h-[7px] w-[7px] -translate-y-1/2 translate-x-1/2 rounded-full bg-[var(--accent-coral)] shadow-[0_0_10px_2px_var(--accent-coral)]"
        />
      </motion.div>
    </div>
  );
}

/** 5. LiftAndTilt: Subtle pointer-reactive elevation and tilt on interactive panels. */
export function LiftAndTilt({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -py * 5, rotateY: px * 5 });
  };

  const reset = () => setTilt({ rotateX: 0, rotateY: 0 });

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      animate={reduced ? undefined : { rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
      whileHover={reduced ? undefined : { y: -5, scale: 1.006 }}
      whileTap={reduced ? undefined : { scale: 0.995 }}
      transition={{ type: "spring", stiffness: 300, damping: 22, mass: 0.6 }}
      style={{ transformPerspective: 1000, transformStyle: "preserve-3d" }}
      className={`motion-safe:will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** 6. Brackets: Technical [ ] brackets expand around an active or hovered item. */
export function Brackets({
  active = false,
  children,
  className = "",
}: {
  active?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={`inline-flex items-center gap-1 ${className}`}
      initial={false}
      whileHover={reduced ? undefined : "active"}
      animate={active ? "active" : "rest"}
    >
      <motion.span
        aria-hidden="true"
        className="font-mono text-[var(--accent-coral)]"
        variants={{
          rest: { opacity: 0.28, x: 3 },
          active: { opacity: 1, x: 0 },
        }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 28 }}
      >
        [
      </motion.span>
      <span>{children}</span>
      <motion.span
        aria-hidden="true"
        className="font-mono text-[var(--accent-coral)]"
        variants={{
          rest: { opacity: 0.28, x: -3 },
          active: { opacity: 1, x: 0 },
        }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 28 }}
      >
        ]
      </motion.span>
    </motion.span>
  );
}

/** 7. ToSent: Button label transitions cleanly into a confirmed sent/copied state. */
export function ToSent({
  sent,
  idleLabel,
  sentLabel = "Sent",
}: {
  sent: boolean;
  idleLabel: string;
  sentLabel?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={sent ? "sent" : "idle"}
        initial={reduced ? false : { opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -7 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className="inline-flex items-center gap-1.5"
      >
        {sent && (
          <motion.span
            className="inline-flex"
            initial={reduced ? false : { scale: 0.35, rotate: -25 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={
              reduced ? { duration: 0 } : { type: "spring", stiffness: 560, damping: 20 }
            }
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.span>
        )}
        <span>{sent ? sentLabel : idleLabel}</span>
      </motion.span>
    </AnimatePresence>
  );
}

/** 8. SelectionHop: Spring-physics selection indicator hopping between options. */
export function SelectionHop({
  layoutId = "bugloom-selection-hop",
  className = "",
}: {
  layoutId?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      layoutId={layoutId}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 560, damping: 38, mass: 0.6 }}
      className={`absolute inset-0 -z-10 overflow-hidden rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[var(--shadow-subtle)] ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-2 top-0 h-[2px] rounded-full bg-[var(--accent-coral)]/80"
      />
    </motion.span>
  );
}

/** 9. PlusToCross: Plus icon rotates 45deg into a cross when toggling. */
export function PlusToCross({ open, className = "" }: { open: boolean; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={`relative inline-flex h-4 w-4 items-center justify-center ${className}`}
      animate={{ rotate: open ? 45 : 0, scale: open ? 1.05 : 1 }}
      whileHover={reduced ? undefined : { scale: 1.12 }}
      whileTap={reduced ? undefined : { scale: 0.92 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 24 }}
      aria-hidden="true"
    >
      <span className="absolute h-[1.6px] w-4 rounded-full bg-current" />
      <span className="absolute h-4 w-[1.6px] rounded-full bg-current" />
    </motion.span>
  );
}

/** 10. PenUnderline: Crisp underline draws beneath text during hover/focus. */
export function PenUnderline({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={`relative inline-block ${className}`}
      initial="rest"
      whileHover={reduced ? undefined : "hover"}
      whileFocus={reduced ? undefined : "hover"}
    >
      <span>{children}</span>
      <motion.span
        aria-hidden="true"
        className="absolute -bottom-1 left-0 right-0 h-[2px] origin-left rounded-full bg-[linear-gradient(90deg,var(--accent-coral),var(--accent-signal))]"
        variants={{
          rest: { scaleX: 0, opacity: 0.4 },
          hover: {
            scaleX: 1,
            opacity: 1,
            transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
          },
        }}
      />
    </motion.span>
  );
}

/** 11. CursorRing: Subtle pointer-following ring for desktop precision surfaces. */
export function CursorRing({ enabled = true }: { enabled?: boolean }) {
  const reduced = useReducedMotion();
  const [pos, setPos] = useState({
    x: -100,
    y: -100,
    visible: false,
    interactive: false,
  });

  useEffect(() => {
    if (!enabled || reduced || typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const onMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, [role='tab'], [role='button'], input, textarea, select, [data-interactive]")
      );
      setPos({ x: e.clientX, y: e.clientY, visible: true, interactive });
    };
    const onLeave = () => setPos((p) => ({ ...p, visible: false, interactive: false }));

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, reduced]);

  if (!enabled || reduced || !pos.visible) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[70] flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent-coral)]"
        animate={{
          x: pos.x - 16,
          y: pos.y - 16,
          scale: pos.interactive ? 1.35 : 0.72,
          opacity: pos.interactive ? 0.95 : 0.45,
          backgroundColor: pos.interactive ? "var(--accent-coral-soft)" : "transparent",
        }}
        transition={{ type: "spring", stiffness: 420, damping: 30, mass: 0.45 }}
        style={{ boxShadow: "0 0 18px -6px var(--accent-coral)" }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[70] h-1.5 w-1.5 rounded-full bg-[var(--accent-coral)]"
        animate={{ x: pos.x - 3, y: pos.y - 3, opacity: pos.interactive ? 0.2 : 0.9 }}
        transition={{ type: "spring", stiffness: 900, damping: 42, mass: 0.25 }}
      />
    </>
  );
}
