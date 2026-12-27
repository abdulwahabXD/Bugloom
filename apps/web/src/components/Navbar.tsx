"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRelay, PenUnderline, PlusToCross, SelectionHop } from "@bugloom/ui";
import { Github, Moon, Sun } from "lucide-react";

export function BugloomMark({ className = "" }: { className?: string }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect
        x="1.75"
        y="1.75"
        width="22.5"
        height="22.5"
        rx="6"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M7.5 9.5H18.5M7.5 14.25H13.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="17.5" cy="14.25" r="2.35" fill="#06D6A0" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    setDark(isDark);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      // Only follow system when the user has not made an explicit choice.
      if (window.localStorage.getItem("bugloom-theme")) return;
      const next = e.matches;
      setDark(next);
      document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
      document.documentElement.style.colorScheme = next ? "dark" : "light";
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    window.localStorage.setItem("bugloom-theme", next ? "dark" : "light");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "t" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      toggleTheme();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dark]);

  const navItems = [
    { href: "/features", label: "Features" },
    { href: "/docs", label: "Docs" },
    { href: "/changelog", label: "Changelog" },
    { href: "/community", label: "Community" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
          >
            <span className="transition-transform duration-300 group-hover:rotate-[-4deg]">
              <BugloomMark />
            </span>
            <span>Bugloom</span>
            <span className="hidden font-mono text-[9px] font-medium tracking-[0.14em] text-[var(--text-muted)] sm:inline">
              v0.1
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative isolate inline-flex items-center rounded-[6px] px-3 py-1.5 text-[13px] transition-colors ${
                    active
                      ? "font-medium text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {active && <SelectionHop layoutId="primary-nav" className="rounded-[6px]" />}
                  <PenUnderline>{item.label}</PenUnderline>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <a
            href="https://github.com/abdulwahabXD/Bugloom"
            target="_blank"
            rel="noreferrer"
            aria-label="Bugloom on GitHub"
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={dark}
            title={dark ? "Light mode (T)" : "Dark mode (T)"}
            className="relative inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center overflow-hidden rounded-[6px] border border-[var(--border-hairline)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-signal)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-signal)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={dark ? "sun" : "moon"}
                initial={reduced ? false : { rotate: -70, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { rotate: 70, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                className="inline-flex"
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.span>
            </AnimatePresence>
          </button>

          <Link
            href="/app"
            className="hidden sm:inline-flex h-9 items-center rounded-[6px] bg-[var(--accent-coral)] px-3.5 text-xs font-medium text-white shadow-[0_10px_24px_-14px_var(--accent-coral)] transition-[background-color,transform] hover:-translate-y-px hover:bg-[var(--accent-coral-hover)]"
          >
            <ArrowRelay>Open Workspace</ArrowRelay>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
          >
            <PlusToCross open={mobileOpen} />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--border-hairline)] md:hidden"
          >
            <nav
              className="blueprint-grid bg-[var(--bg-canvas)] px-4 py-4 space-y-1"
              aria-label="Mobile"
            >
              {navItems.map((item, idx) => {
                const active = pathname === item.href;
                return (
                  <motion.div
                    key={item.href}
                    initial={reduced ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * idx }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-[8px] px-3 py-2.5 font-display text-2xl tracking-[-0.01em] ${
                        active
                          ? "text-[var(--accent-coral)]"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        0{idx + 1}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
              <div className="pt-2">
                <Link
                  href="/app"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-[7px] bg-[var(--accent-coral)] px-4 text-sm font-medium text-white"
                >
                  <ArrowRelay>Open Workspace</ArrowRelay>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
