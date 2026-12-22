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
    "inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-coral)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[var(--accent-coral)] text-white hover:bg-[var(--accent-coral-hover)] border border-transparent",
    secondary:
      "bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]",
    ghost:
      "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border border-transparent",
    danger:
      "bg-[var(--status-error)] text-white hover:opacity-90 border border-transparent",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "h-8 px-3 text-xs rounded-[4px]",
    md: "h-9 px-4 text-sm rounded-[5px]",
    lg: "h-11 px-5 text-sm rounded-[6px]",
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: "neutral" | "ice" | "coral" | "ok" | "warn" | "error";
  children: React.ReactNode;
  className?: string;
}) {
  const tones = {
    neutral: "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-hairline)]",
    ice: "bg-[var(--bg-ice-soft)] text-[var(--text-primary)] border-[var(--bg-ice)]",
    coral: "bg-[var(--accent-coral-soft)] text-[var(--accent-coral)] border-[var(--accent-coral)]/30",
    ok: "bg-teal-500/10 text-[var(--status-ok)] border-teal-500/25",
    warn: "bg-amber-500/10 text-[var(--status-warn)] border-amber-500/25",
    error: "bg-rose-500/10 text-[var(--status-error)] border-rose-500/25",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono font-medium border rounded-[4px] ${tones[tone]} ${className}`}
    >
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
      className={`bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[6px] shadow-[var(--shadow-subtle)] ${className}`}
    >
      {children}
    </div>
  );
}
