import React from "react";
import Link from "next/link";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  back,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="space-y-4">
      {back && (
        <Link
          href={back.href}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-coral)]"
        >
          <span aria-hidden="true">←</span>
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          {eyebrow && (
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-coral)]">
              <span className="h-px w-5 bg-[var(--accent-coral)]" aria-hidden="true" />
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-3xl leading-[1.02] tracking-[-0.022em] text-[var(--text-primary)] sm:text-[2.35rem]">
            {title}
          </h1>
          {description && (
            <p className="max-w-2xl text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
