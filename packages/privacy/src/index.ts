const REDACTED = "[REDACTED]";

const SENSITIVE_QUERY_KEYS = new Set([
  "token",
  "access_token",
  "refresh_token",
  "id_token",
  "code",
  "auth",
  "authorization",
  "password",
  "passwd",
  "secret",
  "key",
  "apikey",
  "api_key",
  "jwt",
  "session",
  "session_id",
  "sig",
  "signature",
  "credential",
  "private_key",
]);

const SENSITIVE_HEADERS = new Set([
  "authorization",
  "cookie",
  "set-cookie",
  "x-api-key",
  "x-auth-token",
  "proxy-authorization",
  "x-csrf-token",
]);

const SECRET_PATTERNS: RegExp[] = [
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
  /\b(sk|pk)_(live|test)_[A-Za-z0-9]{12,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g,
  /\bbl_ingest_[A-Za-z0-9_-]{16,}\b/g,
  /\b(?:\d[ -]*?){13,19}\b/g,
];

/**
 * Redacts sensitive query parameters and token-like path segments from a URL.
 */
export function redactUrl(rawUrl: string): string {
  if (!rawUrl) return rawUrl;
  try {
    const isRelative = rawUrl.startsWith("/");
    const parsed = new URL(rawUrl, "https://bugloom.local");

    for (const key of Array.from(parsed.searchParams.keys())) {
      const lower = key.toLowerCase();
      if (
        SENSITIVE_QUERY_KEYS.has(lower) ||
        lower.includes("token") ||
        lower.includes("secret") ||
        lower.includes("password")
      ) {
        parsed.searchParams.set(key, REDACTED);
      }
    }

    const sanitizedSegments = parsed.pathname.split("/").map((segment) => {
      if (!segment) return segment;
      if (/^eyJ[A-Za-z0-9_-]{10,}\./.test(segment)) return REDACTED;
      if (/^[a-f0-9]{32,}$/i.test(segment)) return REDACTED;
      return segment;
    });
    parsed.pathname = sanitizedSegments.join("/");

    if (isRelative) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    return parsed.toString();
  } catch {
    return redactText(rawUrl);
  }
}

/**
 * Redacts known secret patterns (JWTs, Bearer tokens, API keys, card numbers) from free text.
 */
export function redactText(input: string): string {
  if (!input) return input;
  let output = input;
  for (const pattern of SECRET_PATTERNS) {
    output = output.replace(pattern, REDACTED);
  }
  return output;
}

/**
 * Strips sensitive HTTP headers before storage or transmission.
 */
export function redactHeaders(
  headers: Record<string, string | undefined>
): Record<string, string> {
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined) continue;
    if (SENSITIVE_HEADERS.has(key.toLowerCase())) {
      clean[key] = REDACTED;
    } else {
      clean[key] = redactText(value);
    }
  }
  return clean;
}

/**
 * Masks an input value unless explicitly opted in and non-sensitive.
 */
export function maskInputValue(
  value: string,
  options: { inputType?: string; isExplicitlyUnmasked?: boolean } = {}
): string {
  const type = (options.inputType ?? "text").toLowerCase();
  if (type === "password" || type === "hidden") {
    return "*".repeat(Math.min(Math.max(value.length, 3), 12));
  }
  if (!options.isExplicitlyUnmasked) {
    return "*".repeat(Math.min(Math.max(value.length, 3), 12));
  }
  return redactText(value);
}

export const DEFAULT_PRIVACY_SELECTORS = {
  blockClass: "bugloom-block",
  blockSelector: "[data-bugloom-block]",
  maskTextClass: "bugloom-mask",
  maskTextSelector: "[data-bugloom-mask]",
  ignoreClass: "bugloom-ignore",
  unmaskAttr: "data-bugloom-unmask",
} as const;
