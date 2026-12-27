import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(__dirname, "tokens.css"), "utf8");

function extractBlock(selector: string): Record<string, string> {
  const re = new RegExp(`${selector}\\s*\\{([^}]*)\\}`, "s");
  const match = css.match(re);
  if (!match) throw new Error(`Missing block for ${selector}`);
  const tokens: Record<string, string> = {};
  for (const line of match[1].split(";")) {
    const m = line.match(/(--[\w-]+)\s*:\s*([^;]+)/);
    if (m) tokens[m[1]] = m[2].trim();
  }
  return tokens;
}

const root = extractBlock(":root");
const dark = extractBlock('\\[data-theme="dark"\\]');
const light = extractBlock('\\[data-theme="light"\\]');

function relativeLuminance(hex: string): number {
  const channel = (offset: number) => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

describe("design tokens", () => {
  it("defines light and dark theme blocks", () => {
    expect(Object.keys(dark).length).toBeGreaterThan(10);
    expect(Object.keys(light).length).toBeGreaterThan(10);
  });

  it("has no invalid hex colors", () => {
    for (const [scope, tokens] of Object.entries({ root, dark, light })) {
      for (const [name, value] of Object.entries(tokens)) {
        if (!value.startsWith("#")) continue;
        // Valid hex must be #rgb, #rgba, #rrggbb or #rrggbbaa.
        expect(value, `${scope}.${name} = ${value}`).toMatch(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);
      }
    }
  });

  it("uses legible text-on-ink against bg-ink in dark mode", () => {
    // A near-black text-on-ink on the dark ink surface was the root cause of
    // invisible headings in the dark theme.
    const hex = dark["--text-on-ink"];
    expect(hex).toBeDefined();
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    expect(luminance).toBeGreaterThan(150);
  });

  it("defines theme-aware ink surface tokens in both themes", () => {
    for (const key of ["--ink-border", "--ink-overlay", "--text-code", "--text-on-accent"]) {
      expect(dark[key], `dark ${key}`).toBeDefined();
      expect(light[key], `light ${key}`).toBeDefined();
    }
  });

  it("meets WCAG AA contrast for text and accent tokens in both themes", () => {
    for (const [name, theme] of Object.entries({ dark, light })) {
      const pairs: Array<[string, string, string]> = [
        ["--text-primary", "--bg-canvas", "primary text"],
        ["--text-secondary", "--bg-canvas", "secondary text"],
        ["--text-secondary", "--bg-elevated", "secondary text on elevated"],
        ["--text-muted", "--bg-canvas", "muted text"],
        ["--text-muted", "--bg-elevated", "muted text on elevated"],
        ["--text-on-ink-muted", "--bg-code", "muted text on code"],
        ["--accent-coral", "--bg-canvas", "coral accent"],
        ["--accent-signal", "--bg-canvas", "signal accent"],
        ["--accent-coral", "--bg-elevated", "coral accent on elevated"],
        ["--accent-signal", "--bg-elevated", "signal accent on elevated"],
        ["--status-ok", "--bg-canvas", "status ok"],
        ["--status-warn", "--bg-canvas", "status warn"],
        ["--status-error", "--bg-canvas", "status error"],
        ["--status-ok", "--bg-elevated", "status ok on elevated"],
        ["--status-warn", "--bg-elevated", "status warn on elevated"],
        ["--status-error", "--bg-elevated", "status error on elevated"],
        ["--text-on-ink", "--bg-ink", "text on ink"],
        ["--text-code", "--bg-code", "code text"],
        ["--text-on-accent", "--accent-coral", "text on coral fill"],
        ["--text-on-accent", "--accent-coral-hover", "text on coral hover fill"],
        ["--text-on-accent", "--accent-signal", "text on signal fill"],
        ["--text-on-accent", "--accent-signal-hover", "text on signal hover fill"],
        ["--text-on-accent", "--status-error", "text on error fill"],
      ];
      for (const [fg, bg, label] of pairs) {
        expect(contrast(theme[fg]!, theme[bg]!), `${name} ${label} (${theme[fg]} on ${theme[bg]})`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("mirrors the dark palette in :root so the pre-paint default matches dark", () => {
    const shared = Object.keys(dark).filter((k) => k in root);
    // Every colour token the dark block overrides should equal the :root fallback.
    for (const key of shared) {
      if (key.startsWith("--radius")) continue;
      expect(root[key], `root ${key}`).toBe(dark[key]);
    }
  });

  it("keeps badge text readable on its translucent soft background", () => {
    function blend(hex: string, alpha: number, behind: string): string {
      const f = hex.replace("#", "");
      const b = behind.replace("#", "");
      const mix = (i: number) =>
        Math.round(parseInt(f.slice(i, i + 2), 16) * alpha + parseInt(b.slice(i, i + 2), 16) * (1 - alpha));
      return "#" + mix(0).toString(16).padStart(2, "0") + mix(2).toString(16).padStart(2, "0") + mix(4).toString(16).padStart(2, "0");
    }
    function alphaOf(value: string): number {
      const m = value.match(/rgba?\([^)]*?,\s*([0-9.]+)\)/);
      return m ? parseFloat(m[1]) : 1;
    }
    for (const [name, theme] of Object.entries({ dark, light })) {
      // [text token, tint token, tint alpha] — mirrors the Badge tones in primitives.tsx.
      const badges: Array<[string, string, number]> = [
        ["--accent-coral", "--accent-coral", alphaOf(theme["--accent-coral-soft"]!)],
        ["--status-ok", "--accent-signal", alphaOf(theme["--accent-signal-soft"]!)],
        ["--status-warn", "--status-warn", 0.1],
        ["--status-error", "--status-error", 0.1],
      ];
      for (const [fg, tint, alpha] of badges) {
        for (const surface of ["--bg-canvas", "--bg-elevated"]) {
          const bg = blend(theme[tint]!, alpha, theme[surface]!);
          expect(contrast(theme[fg]!, bg), `${name} ${fg} badge on ${surface}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});
