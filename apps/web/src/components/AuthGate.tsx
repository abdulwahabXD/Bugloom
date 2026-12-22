"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Badge, Button, Panel } from "@bugloom/ui";
import { BugloomMark } from "./Navbar";

export function AuthGate() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-subtle)] p-4">
      <Panel className="w-full max-w-md p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold">
            <BugloomMark />
            <span>Bugloom Workspace</span>
          </Link>
          <Badge tone="ice">Local / Self-Hosted</Badge>
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            {mode === "login" ? "Sign in to Bugloom" : "Create a developer account"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Manage projects, inspect session replays, and triage grouped errors.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Developer"
                className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dev@company.com"
              className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <p className="rounded-[4px] border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-[var(--status-error)]">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Authenticating..." : mode === "login" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <div className="border-t border-[var(--border-hairline)] pt-4 space-y-3">
          <Button type="button" variant="secondary" className="w-full" onClick={loginDemo} disabled={loading}>
            Continue with Synthetic Demo Account
          </Button>

          <p className="text-center text-xs text-[var(--text-secondary)]">
            {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="font-medium text-[var(--accent-coral)] hover:underline cursor-pointer"
            >
              {mode === "login" ? "Register" : "Sign in"}
            </button>
          </p>
        </div>
      </Panel>
    </div>
  );
}
