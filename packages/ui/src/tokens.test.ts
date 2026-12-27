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
    for (const key of ["--ink-border", "--ink-overlay", "--text-code"]) {
      expect(dark[key], `dark ${key}`).toBeDefined();
      expect(light[key], `light ${key}`).toBeDefined();
    }
  });
});
