"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Badge, PlusToCross } from "@bugloom/ui";
import {
  AlertCircle,
  FolderKanban,
  LogOut,
  PlaySquare,
  Rocket,
  Settings,
} from "lucide-react";
import { BugloomMark } from "./Navbar";

interface AppShellProps {
  user: { id: string; email: string; name: string };
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const projectMatch = pathname.match(/^\/app\/projects\/([^/]+)/);
  const activeProjectId =
    projectMatch && projectMatch[1] !== "new" ? projectMatch[1] : undefined;

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  };

  const navLinks = [
    { href: "/app", label: "Overview", icon: FolderKanban },
    { href: "/app/projects", label: "Projects", icon: FolderKanban },
    ...(activeProjectId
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
            label: "Project Settings",
            icon: Settings,
          },
        ]
      : []),
    { href: "/app/onboarding", label: "SDK Onboarding", icon: Rocket },
    { href: "/app/settings", label: "Account Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--bg-canvas)]">
      {/* Sidebar */}
      <aside className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
        <div className="flex h-14 items-center justify-between px-4 border-b border-[var(--border-hairline)]">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold">
            <BugloomMark />
            <span>Bugloom</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-hairline)]"
            aria-label="Toggle workspace menu"
          >
            <PlusToCross open={mobileOpen} />
          </button>
        </div>

        <div className={`${mobileOpen ? "block" : "hidden"} md:flex md:flex-col md:justify-between md:h-[calc(100vh-3.5rem)] p-3`}>
          <nav className="space-y-1" aria-label="Workspace">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-[5px] px-2.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-hairline)] shadow-[var(--shadow-subtle)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]/60 hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-[var(--border-hairline)] pt-3 space-y-2">
            <div className="px-2">
              <p className="text-xs font-medium text-[var(--text-primary)] truncate">{user.name}</p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
                {user.email}
              </p>
            </div>
            <div className="flex items-center justify-between px-2">
              <Badge tone="neutral">local store</Badge>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
