# Bugloom Privacy & Security Model

Privacy in Bugloom is enforced **before data leaves the browser** and **independently validated on the server**.

## 1. Privacy-Safe Defaults (Capture SDK)

1. **All Inputs Masked by Default:**
   - Every `<input>`, `<textarea>`, and `<select>` value is masked (`***`) before serialization.
   - `input[type="password"]`, `autocomplete="cc-*"`, and `data-bugloom-block` elements are **never** unmasked even if unmasking is opted in elsewhere.
   - Explicit opt-in unmasking requires `data-bugloom-unmask` on non-sensitive elements.
2. **Blocked DOM Regions:**
   - Any element matching `.bugloom-block` or `[data-bugloom-block]` is replaced with a sized placeholder box; its children are never serialized.
3. **URL & Query-String Redaction:**
   - Sensitive query parameters (`token`, `code`, `auth`, `password`, `secret`, `key`, `apikey`, `api_key`, `jwt`, `session`, `sig`, `signature`, `access_token`, `refresh_token`) are replaced with `[REDACTED]`.
   - URL path segments matching JWTs, UUID-like bearer tokens, or long hex secrets are redacted.
4. **Header & Credential Redaction:**
   - `Authorization`, `Cookie`, `Set-Cookie`, `X-API-Key`, and `X-Auth-Token` headers are never collected.
   - Request and response bodies are **not collected by default**.
5. **Console & Error Message Redaction:**
   - Patterns matching Bearer tokens, `sk_live_`/`pk_live_` keys, AWS keys, emails (when configured), and credit card Luhn-like sequences are scrubbed from console logs and error messages before transmission.
6. **Consent-Aware Recording:**
   - Supports `requireConsent: true` mode where no DOM or interaction events are recorded until `bugloom.grantConsent()` is called.

## 2. Server-Side Enforcement

- **Write-Only SDK Keys:** Can only `POST` to `/api/v1/ingest`; cannot query sessions, errors, or settings.
- **Domain Allowlist:** Ingestion checks `Origin` / `Referer` against project `allowedDomains` (when configured).
- **Rate Limiting & Quotas:** Per-IP and per-project token-bucket rate limits + max batch size (`512 KB` compressed / `2 MB` JSON).
- **Independent Redaction Pass:** The ingestion pipeline runs `@bugloom/privacy` redaction on incoming console, error, and network URL fields even if a modified client bypassed SDK filtering.
- **Project Isolation:** Strict tenant scoping ensures Project A can never read Project B's sessions, errors, or investigations.
- **Shareable Investigation Links:** Unguessable 256-bit tokens, optional expiry, instant revocation, and optional password protection.
- **Retention & Deletion:** Configurable retention window per project and hard-delete cascade for sessions, events, errors, and investigations.
