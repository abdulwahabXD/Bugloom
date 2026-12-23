"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";

/** Reveal: fades and lifts content into view once it enters the viewport. */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const reduced = useReducedMotion();
  const Comp = motion[as];

  if (reduced) {
    const Static = as;
    return <Static className={className}>{children}</Static>;
  }

  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-64px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  );
}

/** SectionHeading: indexed editorial header with rule, title and supporting copy. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  className = "",
}: {
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div className="max-w-2xl space-y-3">
        {(index || eyebrow) && (
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            {index && <span className="text-[var(--accent-coral)]">{index}</span>}
            <span className="h-px w-8 bg-[var(--border-strong)]" aria-hidden="true" />
            {eyebrow && <span>{eyebrow}</span>}
          </div>
        )}
        <h2 className="font-display text-3xl sm:text-[2.6rem] leading-[1.05] tracking-[-0.02em] text-[var(--text-primary)]">
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** SpotlightCard: raises a soft spotlight wherever the pointer travels across a surface. */
export function SpotlightCard({
  children,
  className = "",
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article" | "section";
}) {
  const ref = React.useRef<HTMLElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  const Comp = as as React.ElementType;
  return (
    <Comp
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        const el = ref.current;
        if (!el) return;
        el.style.removeProperty("--spot-x");
        el.style.removeProperty("--spot-y");
      }}
      className={`spotlight-card group relative ${className}`}
    >
      {children}
    </Comp>
  );
}

/** Marquee: slow horizontal ticker for capability keywords and signal labels. */
export function Marquee({
  items,
  className = "",
}: {
  items: React.ReactNode[];
  className?: string;
}) {
  const lane = (
    <div className="flex shrink-0 items-center">
      {items.map((item, idx) => (
        <span
          key={idx}
          className="inline-flex shrink-0 items-center gap-6 px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-secondary)]"
        >
          {item}
          <span className="text-[var(--accent-coral)]" aria-hidden="true">
            ✳
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`relative flex overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-3 ${className}`}
    >
      <div className="flex animate-[bugloom-marquee_38s_linear_infinite] motion-reduce:animate-none">
        {lane}
        {lane}
      </div>
    </div>
  );
}

/** Kbd: compact keycap for keyboard shortcut hints. */
export function Kbd({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-1.5 font-mono text-[10px] font-medium text-[var(--text-secondary)] shadow-[0_1px_0_var(--border-strong)] ${className}`}
    >
      {children}
    </kbd>
  );
}
