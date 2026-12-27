"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { BugloomEventEnvelope } from "@bugloom/event-schema";
import { buildReplayTimeline, findAdjacentErrorMarker } from "@bugloom/replay-engine";
import { formatDuration } from "@bugloom/shared";
import {
  Badge,
  Brackets,
  Button,
  SelectionHop,
  SquareFill,
  ToSent,
  TracingLine,
} from "@bugloom/ui";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Globe,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Terminal,
  WifiOff,
} from "lucide-react";

type WorkspaceTab = "timeline" | "console" | "network" | "environment" | "investigation";

interface ReplayWorkspaceProps {
  sessionId: string;
  projectId?: string;
  events: BugloomEventEnvelope[];
  isSyntheticDemo?: boolean;
  readOnly?: boolean;
  initialInvestigation?: {
    id?: string;
    title: string;
    notes: string;
    resolutionSummary: string;
    externalRef?: string;
    status: "open" | "investigating" | "resolved" | "ignored";
  };
}

interface SerializedNode {
  type: number;
  tagName?: string;
  textContent?: string;
  attributes?: Record<string, string>;
  childNodes?: SerializedNode[];
}

function serializeRrwebNodeToHtml(node: SerializedNode): string {
  if (!node) return "";
  if (node.type === 3) {
    return (node.textContent ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  if (node.type === 0) {
    return (node.childNodes ?? []).map(serializeRrwebNodeToHtml).join("");
  }
  if (node.type === 1) {
    return "<!DOCTYPE html>";
  }
  if (node.type === 2 && node.tagName) {
    const tag = node.tagName.toLowerCase();
    // Defense-in-depth: strip script tags and inline event handlers
    if (tag === "script") return "";
    const attrs = Object.entries(node.attributes ?? {})
      .filter(([k]) => !k.toLowerCase().startsWith("on"))
      .map(([k, v]) => `${k}="${String(v).replace(/"/g, "&quot;")}"`)
      .join(" ");
    const open = attrs ? `<${tag} ${attrs}>` : `<${tag}>`;
    if (["input", "img", "br", "hr", "meta", "link"].includes(tag)) {
      return open;
    }
    const children = (node.childNodes ?? []).map(serializeRrwebNodeToHtml).join("");
    return `${open}${children}</${tag}>`;
  }
  return "";
}

export function ReplayWorkspace({
  sessionId,
  projectId,
  events,
  isSyntheticDemo = false,
  readOnly = false,
  initialInvestigation,
}: ReplayWorkspaceProps) {
  const timeline = useMemo(() => buildReplayTimeline(events), [events]);

  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2 | 4>(1);
  const [offsetMs, setOffsetMs] = useState(0);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("timeline");
  const [consoleFilter, setConsoleFilter] = useState<"all" | "error" | "warn" | "info">("all");

  // Investigation form state
  const [invId, setInvId] = useState(initialInvestigation?.id ?? "");
  const [invTitle, setInvTitle] = useState(
    initialInvestigation?.title ?? `Investigation for ${sessionId}`
  );
  const [invNotes, setInvNotes] = useState(initialInvestigation?.notes ?? "");
  const [invResolution, setInvResolution] = useState(
    initialInvestigation?.resolutionSummary ?? ""
  );
  const [invStatus, setInvStatus] = useState<"open" | "investigating" | "resolved" | "ignored">(
    initialInvestigation?.status ?? "investigating"
  );
  const [savingInv, setSavingInv] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copiedShare, setCopiedShare] = useState(false);
  const [shareExpiry, setShareExpiry] = useState("72");
  const [sharePassword, setSharePassword] = useState("");

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setOffsetMs((prev) => {
        const next = prev + 80 * speed;
        if (next >= timeline.durationMs) {
          setPlaying(false);
          return timeline.durationMs;
        }
        return next;
      });
    }, 80);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, speed, timeline.durationMs]);

  const snapshotHtml = useMemo(() => {
    const snap = timeline.events.find((e) => e.type === "dom.snapshot");
    if (!snap) return "";
    const payload = snap.payload as { data?: { node?: SerializedNode } };
    if (!payload?.data?.node) return "";
    return serializeRrwebNodeToHtml(payload.data.node);
  }, [timeline.events]);

  const sessionMeta = useMemo(() => {
    const meta = timeline.events.find((e) => e.type === "session.meta");
    return (meta?.payload ?? {}) as {
      userAgent?: string;
      viewport?: { width?: number; height?: number };
      locale?: string;
      timezone?: string;
      environment?: string;
      release?: string;
      sdkVersion?: string;
    };
  }, [timeline.events]);

  const consoleEvents = useMemo(
    () =>
      timeline.events.filter((e) => {
        if (e.type !== "console") return false;
        if (consoleFilter === "all") return true;
        return (e.payload as { level?: string })?.level === consoleFilter;
      }),
    [timeline.events, consoleFilter]
  );

  const networkEvents = useMemo(
    () => timeline.events.filter((e) => e.type === "network.request"),
    [timeline.events]
  );

  const activeMarker = useMemo(() => {
    let latest = timeline.markers[0] ?? null;
    for (const marker of timeline.markers) {
      if (marker.offsetMs <= offsetMs) {
        latest = marker;
      }
    }
    return latest;
  }, [timeline.markers, offsetMs]);

  const progress = timeline.durationMs > 0 ? offsetMs / timeline.durationMs : 0;

  const jumpError = (dir: "next" | "prev") => {
    const target = findAdjacentErrorMarker(timeline.markers, offsetMs, dir);
    if (target) {
      setPlaying(false);
      setOffsetMs(target.offsetMs);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        if (offsetMs >= timeline.durationMs) setOffsetMs(0);
        setPlaying((prev) => !prev);
        return;
      }
      if (event.key === "j" || event.key === "J") {
        const target = findAdjacentErrorMarker(timeline.markers, offsetMs, "next");
        if (target) {
          event.preventDefault();
          setPlaying(false);
          setOffsetMs(target.offsetMs);
        }
        return;
      }
      if (event.key === "k" || event.key === "K") {
        const target = findAdjacentErrorMarker(timeline.markers, offsetMs, "prev");
        if (target) {
          event.preventDefault();
          setPlaying(false);
          setOffsetMs(target.offsetMs);
        }
        return;
      }
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        setPlaying(false);
        const step = Math.max(250, Math.round(timeline.durationMs * 0.05));
        setOffsetMs((prev) =>
          Math.min(
            timeline.durationMs,
            Math.max(0, prev + (event.key === "ArrowRight" ? step : -step))
          )
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [offsetMs, timeline.durationMs, timeline.markers]);

  const handleSaveInvestigation = async () => {
    if (!projectId || readOnly) return;
    setSavingInv(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/investigations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          title: invTitle,
          notes: invNotes,
          resolutionSummary: invResolution,
          status: invStatus,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { investigation?: { id: string } };
        if (data.investigation?.id) setInvId(data.investigation.id);
        setSavedFeedback(true);
        setTimeout(() => setSavedFeedback(false), 2000);
      }
    } finally {
      setSavingInv(false);
    }
  };

  const handleCreateShareLink = async () => {
    if (!projectId || !invId || readOnly) return;
    const res = await fetch(`/api/projects/${projectId}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        investigationId: invId,
        expiresInHours: Number(shareExpiry),
        ...(sharePassword.trim().length >= 4 ? { password: sharePassword.trim() } : {}),
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { shareLink?: { token: string } };
      if (data.shareLink?.token) {
        const fullUrl = `${window.location.origin}/share/${data.shareLink.token}`;
        setShareUrl(fullUrl);
        await navigator.clipboard?.writeText(fullUrl).catch(() => undefined);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2400);
      }
    }
  };

  const tabs: Array<{ id: WorkspaceTab; label: string; count?: number }> = [
    { id: "timeline", label: "Timeline", count: timeline.markers.length },
    { id: "console", label: "Console", count: consoleEvents.length },
    { id: "network", label: "Network", count: networkEvents.length },
    { id: "environment", label: "Environment" },
    { id: "investigation", label: "Investigation" },
  ];

  return (
    <div className="overflow-hidden rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[var(--shadow-panel)]">
      {/* Top Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-ink)] px-4 py-3 text-[var(--text-on-ink)] sm:px-5">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <SquareFill active={playing} />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-on-ink-muted)]">
            Evidence console
          </span>
          <span className="hidden h-3 w-px bg-[var(--ink-border)] sm:block" aria-hidden="true" />
          <span className="truncate font-mono text-xs font-medium text-[var(--text-on-ink)]">
            {sessionId}
          </span>
          {isSyntheticDemo && (
            <Badge tone="ice" className="!border-[var(--ink-border)] !bg-[var(--ink-overlay)]">
              Synthetic demo
            </Badge>
          )}
          <Badge tone="ok" className="!border-[var(--accent-signal)]/25 !bg-[var(--accent-signal-soft)]">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            Script-disabled sandbox
          </Badge>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-on-ink-muted)] sm:inline">
            {timeline.markers.length} markers · {timeline.events.length} events
          </span>
          <span className="rounded-[6px] border border-[var(--ink-border)] bg-[var(--ink-overlay)] px-2.5 py-1 font-mono text-[11px] tabular text-[var(--text-on-ink)]">
            {formatDuration(offsetMs)}{" "}
            <span className="text-[var(--text-on-ink-muted)]">
              / {formatDuration(timeline.durationMs)}
            </span>
          </span>
        </div>
      </div>

      {/* Main Split: Replay Viewport + Synchronized Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Sandboxed Viewport & Timeline Controls */}
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] flex flex-col">
          <div className="relative flex min-h-[320px] flex-1 flex-col justify-center overflow-hidden bg-[var(--bg-subtle)] blueprint-dots p-4 sm:p-5">
            {snapshotHtml ? (
              <div className="relative mx-auto w-full overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-white shadow-[var(--shadow-panel)]">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--ink-border)] bg-[var(--bg-ink)] px-3 py-2 font-mono text-[10px] text-[var(--text-on-ink-muted)]">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-coral)]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-warn)]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ok)]" />
                    </span>
                    <span className="truncate text-[var(--text-on-ink)]">
                      {timeline.events[0]?.url || "https://recorded-session.local"}
                    </span>
                  </div>
                  <span className="shrink-0">
                    {sessionMeta.viewport?.width ?? 1280}×{sessionMeta.viewport?.height ?? 720}
                  </span>
                </div>
                <iframe
                  title={`Session replay ${sessionId}`}
                  sandbox="allow-same-origin"
                  srcDoc={snapshotHtml}
                  className="h-[300px] w-full border-0 bg-white"
                />
                {activeMarker && (
                  <div className="flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-[11px]">
                    <span className="truncate text-[var(--text-primary)]">
                      <span className="text-[var(--text-muted)]">
                        @{formatDuration(activeMarker.offsetMs)}
                      </span>{" "}
                      <strong>{activeMarker.label}</strong>{" "}
                      {activeMarker.detail ? (
                        <span className="text-[var(--text-secondary)]">— {activeMarker.detail}</span>
                      ) : null}
                    </span>
                    <Badge
                      tone={
                        activeMarker.kind === "error" || activeMarker.kind === "network_error"
                          ? "error"
                          : activeMarker.kind === "console_error"
                            ? "coral"
                            : "neutral"
                      }
                    >
                      {activeMarker.kind}
                    </Badge>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-[300px] flex-col items-center justify-center rounded-[10px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 text-center">
                <p className="font-display text-2xl tracking-[-0.015em] text-[var(--text-primary)]">
                  No DOM snapshot in this session
                </p>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                  Bugloom never invents missing browser states. Inspect the recorded timeline, console,
                  and network events in the inspector.
                </p>
              </div>
            )}
          </div>

          {/* Playback Controls & Interactive Timeline */}
          <div className="space-y-3.5 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Timeline
              </span>
              <div className="flex-1">
                <TracingLine progress={progress} />
              </div>
              <span className="shrink-0 font-mono text-[10px] tabular text-[var(--text-secondary)]">
                {Math.round(progress * 100)}%
              </span>
            </div>

            {/* Marker Scrubber */}
            <div className="relative flex h-9 w-full items-center rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5">
              <input
                type="range"
                aria-label="Replay timeline scrubber"
                min={0}
                max={Math.max(1, timeline.durationMs)}
                value={offsetMs}
                onChange={(e) => {
                  setPlaying(false);
                  setOffsetMs(Number(e.target.value));
                }}
                className="relative z-10 w-full accent-[var(--accent-coral)] cursor-pointer"
              />
              {timeline.markers.map((marker) => {
                const leftPct =
                  timeline.durationMs > 0 ? (marker.offsetMs / timeline.durationMs) * 100 : 0;
                const isError =
                  marker.kind === "error" ||
                  marker.kind === "network_error" ||
                  marker.kind === "console_error";
                return (
                  <button
                    key={marker.id}
                    type="button"
                    title={`${marker.label} (${formatDuration(marker.offsetMs)})`}
                    onClick={() => {
                      setPlaying(false);
                      setOffsetMs(marker.offsetMs);
                    }}
                    style={{ left: `calc(${Math.min(97, Math.max(2, leftPct))}%)` }}
                    className={`absolute z-20 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-[var(--bg-canvas)] shadow-[0_0_0_2px_var(--border-hairline)] transition-transform hover:scale-150 cursor-pointer ${
                      isError ? "bg-[var(--accent-coral)]" : "bg-[var(--text-secondary)]"
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    if (offsetMs >= timeline.durationMs) setOffsetMs(0);
                    setPlaying((p) => !p);
                  }}
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{playing ? "Pause" : "Play"}</span>
                </Button>

                <div className="flex items-center gap-0.5 rounded-[7px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
                  {([0.5, 1, 2, 4] as const).map((rate) => {
                    const selected = speed === rate;
                    return (
                      <button
                        key={rate}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSpeed(rate)}
                        className={`relative isolate h-7 rounded-[5px] px-2 font-mono text-[11px] transition-colors cursor-pointer ${
                          selected
                            ? "font-semibold text-[var(--accent-coral)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {selected && <SelectionHop layoutId="replay-speed" className="rounded-[5px]" />}
                        {rate}×
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => jumpError("prev")}>
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Prev error</span>
                </Button>
                <Button size="sm" variant="secondary" onClick={() => jumpError("next")}>
                  <span>Next error</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="hidden flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] text-[var(--text-muted)] sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[9px] text-[var(--text-secondary)]">
                  Space
                </kbd>
                play / pause
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[9px] text-[var(--text-secondary)]">
                  J
                </kbd>
                <kbd className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[9px] text-[var(--text-secondary)]">
                  K
                </kbd>
                next / prev failure
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[9px] text-[var(--text-secondary)]">
                  ←
                </kbd>
                <kbd className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[9px] text-[var(--text-secondary)]">
                  →
                </kbd>
                scrub
              </span>
            </div>
          </div>
        </div>

        {/* Right: Synchronized Inspector Tabs */}
        <div className="flex min-h-[420px] flex-col lg:col-span-5">
          <div
            role="tablist"
            aria-label="Investigation panels"
            className="flex items-center gap-0.5 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 pt-2"
          >
            {tabs.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative isolate inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-2 text-xs whitespace-nowrap transition-colors cursor-pointer ${
                    selected
                      ? "font-semibold text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {selected && <SelectionHop layoutId="inspector-tabs" className="rounded-[6px]" />}
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[9px] text-[var(--text-secondary)]">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="max-h-[380px] flex-1 overflow-y-auto bg-[var(--bg-canvas)] p-3 sm:p-4">
            {activeTab === "timeline" && (
              <div className="space-y-2">
                {timeline.sequenceGaps.length > 0 && (
                  <div className="flex items-start gap-2 rounded-[8px] border border-[var(--status-warn)]/30 bg-[var(--status-warn)]/[0.08] px-3 py-2.5 text-[11px] leading-relaxed text-[var(--status-warn)]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Recorded evidence notice: {timeline.sequenceGaps.length} sequence gap(s)
                      detected in stream.
                    </span>
                  </div>
                )}
                {timeline.markers.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--text-secondary)]">
                    No timeline markers were recorded in this session.
                  </p>
                ) : (
                  timeline.markers.map((marker) => {
                    const isActive = activeMarker?.id === marker.id;
                    const isErr =
                      marker.kind === "error" ||
                      marker.kind === "network_error" ||
                      marker.kind === "console_error";
                    return (
                      <button
                        key={marker.id}
                        type="button"
                        onClick={() => {
                          setPlaying(false);
                          setOffsetMs(marker.offsetMs);
                        }}
                        className={`group flex w-full items-start gap-3 rounded-[9px] border px-3 py-2.5 text-left transition-[border-color,background-color,transform] cursor-pointer hover:-translate-y-px ${
                          isActive
                            ? "border-[var(--accent-coral)] bg-[var(--accent-coral-soft)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            isErr
                              ? "bg-[var(--accent-coral)] shadow-[0_0_8px_var(--accent-coral)]"
                              : "bg-[var(--text-muted)]"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <Brackets active={isActive}>
                              <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                                {marker.label}
                              </span>
                            </Brackets>
                            <span className="shrink-0 font-mono text-[10px] tabular text-[var(--text-secondary)]">
                              +{formatDuration(marker.offsetMs)}
                            </span>
                          </span>
                          {marker.detail && (
                            <span
                              className={`mt-1 block truncate font-mono text-[11px] ${
                                isErr ? "text-[var(--status-error)]" : "text-[var(--text-secondary)]"
                              }`}
                            >
                              {marker.detail}
                            </span>
                          )}
                          <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                            {marker.kind.replace("_", " ")}
                          </span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "console" && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1 rounded-[7px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5 sticky top-0 z-10 w-fit">
                  {(["all", "error", "warn", "info"] as const).map((lvl) => {
                    const selected = consoleFilter === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setConsoleFilter(lvl)}
                        className={`relative isolate rounded-[5px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                          selected
                            ? "font-semibold text-[var(--accent-coral)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {selected && <SelectionHop layoutId="console-filter" className="rounded-[5px]" />}
                        {lvl}
                      </button>
                    );
                  })}
                </div>
                {consoleEvents.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--text-secondary)]">
                    No console events match this filter.
                  </p>
                ) : (
                  consoleEvents.map((evt) => {
                    const p = evt.payload as { level: string; message: string; source?: string; line?: number };
                    const level = p.level;
                    return (
                      <button
                        key={evt.eventId}
                        type="button"
                        onClick={() => setOffsetMs(Math.max(0, evt.timestamp - timeline.startTime))}
                        className={`w-full rounded-[9px] border bg-[var(--bg-elevated)] p-3 text-left font-mono text-xs transition-[border-color,transform] hover:-translate-y-px hover:border-[var(--border-strong)] cursor-pointer ${
                          level === "error"
                            ? "border-[var(--status-error)]/30 border-l-2 border-l-[var(--status-error)]"
                            : level === "warn"
                              ? "border-[var(--status-warn)]/30 border-l-2 border-l-[var(--status-warn)]"
                              : "border-[var(--border-hairline)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone={level === "error" ? "error" : level === "warn" ? "warn" : "neutral"}>
                            <Terminal className="h-3 w-3" aria-hidden="true" />
                            {level}
                          </Badge>
                          <span className="truncate text-[10px] text-[var(--text-muted)]">
                            +{formatDuration(Math.max(0, evt.timestamp - timeline.startTime))}
                            {p.source ? ` · ${p.source}:${p.line ?? 0}` : ""}
                          </span>
                        </div>
                        <p className="mt-2 break-words leading-relaxed text-[var(--text-primary)]">
                          {p.message}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "network" && (
              <div className="space-y-2">
                {networkEvents.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--text-secondary)]">
                    No network requests recorded in this session.
                  </p>
                ) : (
                  networkEvents.map((evt) => {
                    const p = evt.payload as {
                      method: string;
                      url: string;
                      status: number;
                      durationMs: number;
                      resourceType?: string;
                      failureReason?: string;
                    };
                    const failed = p.status === 0 || p.status >= 400;
                    return (
                      <button
                        key={evt.eventId}
                        type="button"
                        onClick={() => setOffsetMs(Math.max(0, evt.timestamp - timeline.startTime))}
                        className={`w-full rounded-[9px] border bg-[var(--bg-elevated)] p-3 text-left font-mono text-xs transition-[border-color,transform] hover:-translate-y-px hover:border-[var(--border-strong)] cursor-pointer ${
                          failed
                            ? "border-[var(--status-error)]/30 border-l-2 border-l-[var(--status-error)]"
                            : "border-[var(--border-hairline)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Badge tone={failed ? "error" : "ok"}>
                              {failed ? <WifiOff className="h-3 w-3" aria-hidden="true" /> : <Globe className="h-3 w-3" aria-hidden="true" />}
                              {p.method} {p.status}
                            </Badge>
                            {p.resourceType && (
                              <span className="rounded-[4px] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                                {p.resourceType}
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 text-[10px] tabular text-[var(--text-secondary)]">
                            {p.durationMs}ms · +{formatDuration(Math.max(0, evt.timestamp - timeline.startTime))}
                          </span>
                        </div>
                        <p className="mt-2 break-all leading-relaxed text-[var(--text-primary)]">{p.url}</p>
                        {p.failureReason && (
                          <p className="mt-1 text-[11px] text-[var(--status-error)]">
                            {p.failureReason}
                          </p>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "environment" && (
              <dl className="overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs">
                {[
                  ["Environment", sessionMeta.environment ?? "production"],
                  ["Release", sessionMeta.release ?? "untagged"],
                  ["Viewport", `${sessionMeta.viewport?.width ?? 1280} × ${sessionMeta.viewport?.height ?? 720}`],
                  ["Locale / TZ", `${sessionMeta.locale ?? "en-US"} (${sessionMeta.timezone ?? "UTC"})`],
                  ["SDK Version", sessionMeta.sdkVersion ?? "0.1.0"],
                  ["Initial URL", timeline.events[0]?.url ?? "unknown"],
                  ["User Agent", sessionMeta.userAgent ?? "Unknown"],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 border-b border-[var(--border-hairline)] px-3.5 py-3 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                  >
                    <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                      {label}
                    </dt>
                    <dd className="break-all text-right font-mono text-[11px] text-[var(--text-primary)]">
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {activeTab === "investigation" && (
              <div className="space-y-4 text-xs">
                <div>
                  <label htmlFor="inv-title" className="field-label">
                    Investigation title
                  </label>
                  <input
                    id="inv-title"
                    type="text"
                    value={invTitle}
                    disabled={readOnly}
                    onChange={(e) => setInvTitle(e.target.value)}
                    className="input disabled:cursor-not-allowed disabled:opacity-70"
                  />
                </div>
                <div>
                  <label htmlFor="inv-notes" className="field-label">
                    Evidence notes
                  </label>
                  <textarea
                    id="inv-notes"
                    rows={3}
                    value={invNotes}
                    disabled={readOnly}
                    onChange={(e) => setInvNotes(e.target.value)}
                    placeholder="Document root cause, failing endpoint, and reproduction steps…"
                    className="input resize-y disabled:cursor-not-allowed disabled:opacity-70"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="inv-status" className="field-label">
                      Status
                    </label>
                    <select
                      id="inv-status"
                      value={invStatus}
                      disabled={readOnly}
                      onChange={(e) => setInvStatus(e.target.value as typeof invStatus)}
                      className="input disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <option value="open">Open</option>
                      <option value="investigating">Investigating</option>
                      <option value="resolved">Resolved</option>
                      <option value="ignored">Ignored</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="inv-resolution" className="field-label">
                      Resolution summary
                    </label>
                    <input
                      id="inv-resolution"
                      type="text"
                      value={invResolution}
                      disabled={readOnly}
                      onChange={(e) => setInvResolution(e.target.value)}
                      placeholder="Fix PR or workaround…"
                      className="input disabled:cursor-not-allowed disabled:opacity-70"
                    />
                  </div>
                </div>

                {!readOnly && projectId && (
                  <div className="space-y-3 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button size="sm" onClick={handleSaveInvestigation} disabled={savingInv}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <ToSent sent={savedFeedback} idleLabel="Save investigation" sentLabel="Saved" />
                      </Button>
                    </div>

                    {invId ? (
                      <div className="space-y-3 border-t border-[var(--border-hairline)] pt-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-coral)]">
                          Share evidence
                        </p>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div>
                            <label htmlFor="share-expiry" className="field-label">
                              Link expiry
                            </label>
                            <select
                              id="share-expiry"
                              value={shareExpiry}
                              onChange={(e) => setShareExpiry(e.target.value)}
                              className="input"
                            >
                              <option value="24">24 hours</option>
                              <option value="72">72 hours</option>
                              <option value="168">7 days</option>
                              <option value="720">30 days</option>
                            </select>
                          </div>
                          <div>
                            <label htmlFor="share-password" className="field-label">
                              Password (optional)
                            </label>
                            <input
                              id="share-password"
                              type="password"
                              minLength={4}
                              maxLength={64}
                              value={sharePassword}
                              onChange={(e) => setSharePassword(e.target.value)}
                              placeholder="4+ characters"
                              className="input"
                            />
                          </div>
                        </div>
                        <Button size="sm" variant="secondary" onClick={handleCreateShareLink}>
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <ToSent sent={copiedShare} idleLabel="Create share link" sentLabel="Copied link" />
                        </Button>
                      </div>
                    ) : (
                      <p className="border-t border-[var(--border-hairline)] pt-3 font-mono text-[10px] text-[var(--text-muted)]">
                        Save the investigation first to unlock read-only share links.
                      </p>
                    )}
                  </div>
                )}

                {shareUrl && (
                  <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-code)] px-3 py-2 font-mono text-[11px] text-[var(--accent-signal)]">
                    <span className="truncate">{shareUrl}</span>
                    <Copy className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  </div>
                )}

                {readOnly && !shareUrl && (
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Read-only view · editing disabled
                  </p>
                )}

                {isSyntheticDemo && !projectId && (
                  <p className="flex items-center gap-1.5 pt-1 text-[11px] text-[var(--text-secondary)]">
                    <AlertTriangle className="h-3.5 w-3.5 text-[var(--accent-coral)]" aria-hidden="true" />
                    Demo mode: sign in to your workspace to save notes and generate share links.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
