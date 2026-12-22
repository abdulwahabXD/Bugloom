/**
 * Normalizes dynamic numbers, UUIDs, and hex IDs in error messages so
 * identical bugs group together under one fingerprint.
 */
export function normalizeErrorMessage(message: string): string {
  return message
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "<uuid>")
    .replace(/\b0x[0-9a-f]+\b/gi, "<hex>")
    .replace(/\b\d+\b/g, "<num>")
    .trim();
}

/**
 * Computes a deterministic FNV-1a 64-bit hex fingerprint for grouping errors.
 * Works identically in browser and Node.js without async crypto overhead.
 */
export function computeErrorFingerprint(input: {
  name: string;
  message: string;
  topFrame?: string;
}): string {
  const normalized = `${input.name}::${normalizeErrorMessage(input.message)}::${input.topFrame ?? ""}`;
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= BigInt(normalized.charCodeAt(i));
    hash = BigInt.asUintN(64, hash * prime);
  }
  return `err_${hash.toString(16).padStart(16, "0")}`;
}

/**
 * Formats millisecond durations into concise human-readable strings.
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds.toString().padStart(2, "0")}s`;
}

/**
 * Generates a prefixed random token using Web Crypto (browser & Node 20+).
 */
export function generatePrefixedToken(prefix: string, byteLength = 24): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${hex}`;
}
