"use client";

import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "group relative inline-flex items-center justify-center gap-2 font-medium tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-coral)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[var(--accent-coral)] text-[var(--text-on-accent)] border border-[var(--accent-coral)] shadow-[0_1px_0_rgba(255,255,255,0.18)_inset,0_10px_24px_-14px_var(--accent-coral)] hover:bg-[var(--accent-coral-hover)] hover:border-[var(--accent-coral-hover)] hover:-translate-y-px",
    secondary:
      "bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-[var(--shadow-subtle)] hover:border-[var(--text-primary)] hover:-translate-y-px",
    ghost:
      "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border border-transparent",
    danger:
      "bg-[var(--status-error)] text-[var(--text-on-accent)] border border-[var(--status-error)] hover:opacity-92 hover:-translate-y-px",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "h-8 px-3 text-xs rounded-[5px]",
    md: "h-9 px-4 text-[13px] rounded-[6px]",
    lg: "h-11 px-5 text-sm rounded-[7px]",
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {variant === "primary" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <span className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/20 opacity-0 transition-[transform,opacity] duration-500 group-hover:translate-x-[420%] group-hover:opacity-100" />
        </span>
      )}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

export function Badge({
  tone = "neutral",
  dot = false,
  children,
  className = "",
}: {
  tone?: "neutral" | "ice" | "coral" | "ok" | "warn" | "error";
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const tones = {
    neutral: "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-hairline)]",
    ice: "bg-[var(--bg-ice-soft)] text-[var(--text-primary)] border-[var(--bg-ice)]/70",
    coral: "bg-[var(--accent-coral-soft)] text-[var(--accent-coral)] border-[var(--accent-coral)]/30",
    ok: "bg-[var(--accent-signal-soft)] text-[var(--status-ok)] border-[var(--status-ok)]/25",
    warn: "bg-[var(--status-warn)]/10 text-[var(--status-warn)] border-[var(--status-warn)]/25",
    error: "bg-[var(--status-error)]/10 text-[var(--status-error)] border-[var(--status-error)]/25",
  };
  const dotTones = {
    neutral: "bg-[var(--text-muted)]",
    ice: "bg-[var(--accent-ice)]",
    coral: "bg-[var(--accent-coral)]",
    ok: "bg-[var(--status-ok)]",
    warn: "bg-[var(--status-warn)]",
    error: "bg-[var(--status-error)]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-[3px] text-[10px] leading-none font-mono font-medium uppercase tracking-[0.08em] border rounded-[4px] ${tones[tone]} ${className}`}
    >
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full ${dotTones[tone]} shadow-[0_0_8px_currentColor]`} aria-hidden="true" />
      )}
      {children}
    </span>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[10px] shadow-[var(--shadow-subtle)] before:pointer-events-none before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-[var(--border-strong)] before:to-transparent before:opacity-60 ${className}`}
    >
      {children}
    </div>
  );
}
