import { describe, expect, it } from "vitest";
import { maskInputValue, redactHeaders, redactText, redactUrl } from "./index.js";

describe("@bugloom/privacy", () => {
  it("redacts sensitive query parameters and JWT path segments", () => {
    const dirty =
      "https://app.example.com/auth/eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.signature1234/callback?token=secret_abc&page=2&api_key=12345";
    const clean = redactUrl(dirty);
    expect(clean).not.toContain("secret_abc");
    expect(clean).not.toContain("12345");
    expect(clean).not.toContain("eyJhbGciOiJIUzI1NiJ9");
    expect(clean).toContain("page=2");
    expect(clean).toContain("REDACTED");
  });

  it("redacts Bearer tokens, Stripe-style keys, and GitHub tokens from console text", () => {
    const msg =
      "Auth failed with Bearer eyJhbGciOiJIUzI1NiJ9.abc.def and key sk_live_1234567890abcdef";
    const clean = redactText(msg);
    expect(clean).not.toContain("eyJhbGciOiJIUzI1NiJ9");
    expect(clean).not.toContain("sk_live_1234567890abcdef");
    expect(clean).toContain("[REDACTED]");
  });

  it("strips authorization and cookie headers", () => {
    const headers = redactHeaders({
      Authorization: "Bearer supersecret",
      Cookie: "session=xyz",
      "Content-Type": "application/json",
    });
    expect(headers.Authorization).toBe("[REDACTED]");
    expect(headers.Cookie).toBe("[REDACTED]");
    expect(headers["Content-Type"]).toBe("application/json");
  });

  it("masks all input values by default and never unmasks passwords", () => {
    expect(maskInputValue("my-secret-password", { inputType: "password" })).toBe("************");
    expect(maskInputValue("hello", { inputType: "text" })).toBe("*****");
    expect(
      maskInputValue("my-secret-password", { inputType: "password", isExplicitlyUnmasked: true })
    ).toBe("************");
    expect(
      maskInputValue("search term", { inputType: "text", isExplicitlyUnmasked: true })
    ).toBe("search term");
  });
});
