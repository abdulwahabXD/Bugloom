"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Badge, Button, PenUnderline, SquareFill } from "@bugloom/ui";
import { ArrowRight, Check, Lock, Moon, ShieldCheck, Sun, Waypoints } from "lucide-react";
import { BugloomMark } from "./Navbar";

const panelPoints = [
  { icon: Waypoints, text: "Sandboxed replay — scripts disabled, handlers stripped" },
  { icon: ShieldCheck, text: "Inputs masked and secrets scrubbed before egress" },
  { icon: Lock, text: "Write-only ingest keys and project-level isolation" },
];

export function AuthGate() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const loginDemo = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "demo@bugloom.dev",
          password: "bugloom-demo-local",
        }),
      });
      if (!res.ok) {
        setError("Demo login failed.");
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[var(--bg-canvas)] lg:grid-cols-12">
      {/* Brand panel */}
      <section className="relative isolate hidden flex-col justify-between overflow-hidden bg-[var(--bg-ink)] p-10 text-[var(--text-on-ink)] lg:col-span-5 lg:flex xl:p-14 grain">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 blueprint-grid opacity-80" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 -z-10 h-96 w-96 rounded-full bg-[var(--accent-coral)] opacity-15 blur-[80px]"
        />

        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[-0.01em]">
            <BugloomMark />
            <span>Bugloom</span>
          </Link>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={dark}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ink-border)] text-[var(--text-on-ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-on-ink)] cursor-pointer"
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <Link
              href="/"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-on-ink-muted)] transition-colors hover:text-[var(--text-on-ink)]"
            >
              <PenUnderline>← Public site</PenUnderline>
            </Link>
          </div>
        </div>

        <div className="space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--ink-border)] bg-[var(--ink-overlay)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-on-ink-muted)]">
            <SquareFill active size={9} />
            Workspace access
          </span>
          <h2 className="font-display text-5xl leading-[0.98] tracking-[-0.025em] xl:text-6xl">
            Every bug has a story.
            <span className="mt-1 block italic text-[var(--accent-coral)]">Replay the evidence.</span>
          </h2>
          <ul className="space-y-3">
            {panelPoints.map((point) => {
              const Icon = point.icon;
              return (
                <li key={point.text} className="flex items-start gap-3 text-[13px] leading-relaxed text-[var(--text-on-ink-muted)]">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--ink-border)] bg-[var(--ink-overlay)] text-[var(--accent-signal)]">
                    <Icon className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{point.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-on-ink-muted)]">
          Local / self-hosted · MIT licensed
        </p>
      </section>

      {/* Form panel */}
      <section className="relative flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <BugloomMark />
              <span>Bugloom</span>
            </Link>
            <div className="flex items-center gap-2">
              <Badge tone="ice">Local / self-hosted</Badge>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                aria-pressed={dark}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--border-hairline)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-signal)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="mb-7 space-y-2">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-coral)]">
              <span className="h-px w-6 bg-[var(--accent-coral)]" aria-hidden="true" />
              {mode === "login" ? "Welcome back" : "Create account"}
            </p>
            <h1 className="font-display text-4xl leading-[1.02] tracking-[-0.022em] text-[var(--text-primary)]">
              {mode === "login" ? (
                <>
                  Sign in to{" "}
                  <span className="italic text-[var(--accent-coral)]">Bugloom.</span>
                </>
              ) : (
                <>
                  Start your{" "}
                  <span className="italic text-[var(--accent-coral)]">investigation.</span>
                </>
              )}
            </h1>
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              Manage projects, inspect session replays, and triage grouped errors.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label htmlFor="auth-name" className="field-label">
                  Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Developer"
                  className="input"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="field-label">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@company.com"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="field-label">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-[7px] border border-[var(--status-error)]/30 bg-[var(--status-error)]/[0.08] px-3 py-2.5 text-xs text-[var(--status-error)]"
              >
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Authenticating…" : mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[var(--border-hairline)]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              or explore first
            </span>
            <span className="h-px flex-1 bg-[var(--border-hairline)]" />
          </div>

          <button
            type="button"
            onClick={loginDemo}
            disabled={loading}
            className="group flex w-full items-center justify-between gap-3 rounded-[9px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3.5 text-left shadow-[var(--shadow-subtle)] transition-[border-color,transform] hover:-translate-y-px hover:border-[var(--accent-coral)] disabled:opacity-50 cursor-pointer"
          >
            <span>
              <span className="block text-[13px] font-medium text-[var(--text-primary)]">
                Continue with Synthetic Demo Account
              </span>
              <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                Seeded project · 500 error · replayable session
              </span>
            </span>
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--accent-coral)] transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span>
              {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError("");
                }}
                className="font-medium text-[var(--accent-coral)] hover:underline cursor-pointer"
              >
                {mode === "login" ? "Register" : "Sign in"}
              </button>
            </span>
            <Badge tone="neutral">
              <Check className="h-3 w-3" aria-hidden="true" />
              No signup for demo
            </Badge>
          </div>
        </div>
      </section>
    </div>
  );
}
