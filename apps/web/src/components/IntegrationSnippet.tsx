"use client";

import React, { useState } from "react";
import { Badge, Brackets, Button, LetterRoll, Panel, SelectionHop, ToSent } from "@bugloom/ui";
import { Boxes, Copy, Terminal } from "lucide-react";

type SnippetKey = "sdk" | "react" | "nextjs";

const snippets: Record<
  SnippetKey,
  { label: string; file: string; install: string; code: string }
> = {
  sdk: {
    label: "Capture SDK",
    file: "src/lib/bugloom.ts",
    install: "npm install @bugloom/capture-sdk",
    code: `import { initBugloom } from "@bugloom/capture-sdk";

export const bugloom = initBugloom({
  sdkKey: process.env.NEXT_PUBLIC_BUGLOOM_KEY!,
  endpoint: "https://your-bugloom-host/api/v1/ingest",
  environment: process.env.NODE_ENV,
  release: "web@1.0.0",
  maskAllInputs: true,
});`,
  },
  react: {
    label: "React",
    file: "src/main.tsx",
    install: "npm install @bugloom/react @bugloom/capture-sdk",
    code: `import { BugloomProvider, BugloomErrorBoundary } from "@bugloom/react";

const config = {
  sdkKey: import.meta.env.VITE_BUGLOOM_KEY,
  endpoint: "https://your-bugloom-host/api/v1/ingest",
  environment: "production",
  maskAllInputs: true,
};

root.render(
  <BugloomErrorBoundary fallback={<p>Something broke — evidence captured.</p>}>
    <BugloomProvider config={config}>
      <App />
    </BugloomProvider>
  </BugloomErrorBoundary>
);`,
  },
  nextjs: {
    label: "Next.js",
    file: "app/providers.tsx",
    install: "npm install @bugloom/nextjs @bugloom/capture-sdk",
    code: `"use client";

import { BugloomNextProvider } from "@bugloom/nextjs";

const config = {
  sdkKey: process.env.NEXT_PUBLIC_BUGLOOM_KEY!,
  endpoint: "/api/v1/ingest",
  environment: process.env.NODE_ENV,
  maskAllInputs: true,
};

export function Providers({ children }: { children: React.ReactNode }) {
  return <BugloomNextProvider config={config}>{children}</BugloomNextProvider>;
}`,
  },
};

export function IntegrationSnippet() {
  const [active, setActive] = useState<SnippetKey>("sdk");
  const [copied, setCopied] = useState(false);
  const current = snippets[active];

  const copy = () => {
    const payload = `${current.install}\n\n${current.code}`;
    navigator.clipboard?.writeText(payload).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Panel className="overflow-hidden border-[var(--border-strong)] shadow-[var(--shadow-panel)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2.5">
        <div className="flex items-center gap-1.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
          {(Object.keys(snippets) as SnippetKey[]).map((key) => {
            const selected = active === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActive(key)}
                className={`relative isolate rounded-[4px] px-2.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                  selected
                    ? "font-semibold text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {selected && <SelectionHop layoutId="integration-tabs" className="rounded-[4px]" />}
                <Brackets active={selected}>{snippets[key].label}</Brackets>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="neutral">
            <Boxes className="h-3 w-3" aria-hidden="true" />
            {current.file}
          </Badge>
          <Button size="sm" variant="secondary" onClick={copy}>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <ToSent sent={copied} idleLabel="Copy" sentLabel="Copied" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-code)] px-4 py-2 font-mono text-[11px] text-[var(--text-on-ink-muted)]">
        <Terminal className="h-3.5 w-3.5 text-[var(--accent-signal)]" aria-hidden="true" />
        <span className="text-[var(--accent-signal)]">$</span>
        <span className="truncate text-[var(--text-on-ink)]">{current.install}</span>
      </div>

      <pre className="overflow-x-auto bg-[var(--bg-code)] p-4 font-mono text-[12px] leading-[1.7] text-[var(--text-code)] sm:p-5">
        <code>{current.code}</code>
      </pre>

      <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
        <span>
          <LetterRoll text={`${current.label} · zero-config masking`} active />
        </span>
        <span className="hidden sm:inline">flush 5s + pagehide beacon</span>
      </div>
    </Panel>
  );
}
