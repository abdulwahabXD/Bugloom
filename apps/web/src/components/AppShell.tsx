"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRelay, Badge, PenUnderline, PlusToCross } from "@bugloom/ui";
import {
  AlertCircle,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Moon,
  PlaySquare,
  Rocket,
  Settings,
  Sun,
} from "lucide-react";
import { BugloomMark } from "./Navbar";

interface AppShellProps {
  user: { id: string; email: string; name: string };
  children: React.ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.getAttribute("data-theme") === "dark");
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    window.localStorage.setItem("bugloom-theme", next ? "dark" : "light");
  };

  const projectMatch = pathname.match(/^\/app\/projects\/([^/]+)/);
  const activeProjectId =
    projectMatch && projectMatch[1] !== "new" ? projectMatch[1] : undefined;

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  };

  const coreLinks: NavItem[] = [
    { href: "/app", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/app/projects", label: "Projects", icon: FolderKanban },
  ];

  const projectLinks: NavItem[] = activeProjectId
    ? [
        {
          href: `/app/projects/${activeProjectId}/sessions`,
          label: "Sessions",
          icon: PlaySquare,
        },
        {
          href: `/app/projects/${activeProjectId}/errors`,
          label: "Errors",
          icon: AlertCircle,
        },
        {
          href: `/app/projects/${activeProjectId}/settings`,
          label: "Project settings",
          icon: Settings,
        },
      ]
    : [];

  const accountLinks: NavItem[] = [
    { href: "/app/onboarding", label: "SDK onboarding", icon: Rocket },
    { href: "/app/settings", label: "Account settings", icon: Settings },
  ];

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const renderNav = (links: NavItem[]) => (
    <nav className="space-y-1" aria-label="Workspace">
      {links.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`relative isolate flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13px] transition-colors ${
              active
                ? "font-medium text-[var(--text-on-ink)]"
                : "text-[var(--text-on-ink-muted)] hover:text-[var(--text-on-ink)]"
            }`}
          >
            {active && (
              <motion.span
                layoutId="app-nav-active"
                transition={
                  reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 38 }
                }
                className="absolute inset-0 -z-10 rounded-[7px] border-2 border-[var(--ink-border)] bg-[var(--ink-overlay)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
              >
                <span
                  className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-[var(--accent-signal)]"
                />
              </motion.span>
            )}
            <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? "text-[var(--accent-coral)]" : ""}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] md:flex">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-[var(--border-hairline)] glass px-4 md:hidden">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <BugloomMark />
          <span>Bugloom</span>
          <span className="font-mono text-[9px] tracking-[0.14em] text-[var(--text-muted)]">WS</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
          aria-label="Toggle workspace menu"
          aria-expanded={mobileOpen}
        >
          <PlusToCross open={mobileOpen} />
        </button>
      </div>

      {/* Sidebar */}
      <aside className="relative hidden w-[264px] shrink-0 md:block">
        <div className="sticky top-0 flex h-screen flex-col overflow-hidden border-r border-[var(--ink-border)] bg-[var(--bg-ink)] text-[var(--text-on-ink)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 blueprint-grid opacity-70"
          />
          <div className="relative flex h-16 items-center justify-between border-b border-[var(--ink-border)] px-5">
            <Link href="/" className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[-0.01em]">
              <BugloomMark />
              <span>Bugloom</span>
            </Link>
            <Link
              href="/"
              className="rounded-[5px] border border-[var(--ink-border)] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--text-on-ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-on-ink)]"
            >
              Site ↗
            </Link>
          </div>

          <div className="relative flex-1 space-y-6 overflow-y-auto px-3 py-5">
            <div>
              <p className="px-3 pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--text-on-ink-muted)]">
                Workspace
              </p>
              {renderNav(coreLinks)}
            </div>

            {projectLinks.length > 0 && (
              <div>
                <p className="flex items-center gap-2 px-3 pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--text-on-ink-muted)]">
                  <span className="h-1 w-1 rounded-full bg-[var(--accent-signal)]" />
                  Active project
                </p>
                {renderNav(projectLinks)}
              </div>
            )}

            <div>
              <p className="px-3 pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--text-on-ink-muted)]">
                Account
              </p>
              {renderNav(accountLinks)}
            </div>
          </div>

          <div className="relative border-t border-[var(--ink-border)] p-3">
            <div className="flex items-center gap-2.5 rounded-[9px] border border-[var(--ink-border)] bg-[var(--ink-overlay)] p-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-coral)] font-mono text-[11px] font-semibold text-white">
                {initials || "BL"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[var(--text-on-ink)]">{user.name}</p>
                <p className="truncate font-mono text-[10px] text-[var(--text-on-ink-muted)]">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between px-1">
              <Badge tone="neutral" className="!border-[var(--ink-border)] !bg-[var(--ink-overlay)] !text-[var(--text-on-ink-muted)]">
                local store
              </Badge>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                  aria-pressed={dark}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-on-ink-muted)] transition-colors hover:text-[var(--text-on-ink)] cursor-pointer"
                >
                  {dark ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                  <span>{dark ? "Light" : "Dark"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-on-ink-muted)] transition-colors hover:text-[var(--text-on-ink)] cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-ink)] text-[var(--text-on-ink)] md:hidden"
          >
            <div className="space-y-5 px-4 py-5">
              <div>
                <p className="pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--text-on-ink-muted)]">
                  Workspace
                </p>
                {renderNav(coreLinks)}
              </div>
              {projectLinks.length > 0 && (
                <div>
                  <p className="pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--text-on-ink-muted)]">
                    Active project
                  </p>
                  {renderNav(projectLinks)}
                </div>
              )}
              <div>
                <p className="pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--text-on-ink-muted)]">
                  Account
                </p>
                {renderNav(accountLinks)}
              </div>
              <div className="flex items-center justify-between border-t border-[var(--ink-border)] pt-4">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">{user.name}</p>
                  <p className="truncate font-mono text-[10px] text-[var(--text-on-ink-muted)]">
                    {user.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--ink-border)] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-on-ink-muted)]"
                  >
                    {dark ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                    <span>{dark ? "Light" : "Dark"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--ink-border)] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-on-ink-muted)]"
                  >
                    <LogOut className="h-3 w-3" />
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {children}
        </div>
        <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pb-6 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] sm:px-6 lg:px-10">
          <Link href="/" className="hover:text-[var(--text-primary)]">
            <PenUnderline>← Back to public site</PenUnderline>
          </Link>
          <a
            href="https://github.com/abdulwahabXD/Bugloom"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 hover:text-[var(--text-primary)]"
          >
            <ArrowRelay>GitHub</ArrowRelay>
          </a>
        </footer>
      </main>
    </div>
  );
}
