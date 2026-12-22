import { describe, expect, it } from "vitest";
import { redactText, redactUrl } from "./index.js";

describe("@bugloom/privacy edge cases", () => {
  it("redacts AWS access key IDs from text", () => {
    const dirty = "Credentials leaked: aws_key=AKIAIOSFODNN7EXAMPLE in config";
    const clean = redactText(dirty);
    expect(clean).not.toContain("AKIAIOSFODNN7EXAMPLE");
    expect(clean).toContain("[REDACTED]");
  });

  it("redacts GitHub personal, OAuth, user, and server tokens", () => {
    const tokens = [
      "ghp_1234567890abcdef1234567890abcdef1234",
      "gho_abcdef1234567890abcdef1234567890abcd",
      "ghs_9876543210fedcba9876543210fedcba9876",
    ];
    for (const token of tokens) {
      const clean = redactText(`Authorization failed for ${token}`);
      expect(clean).not.toContain(token);
      expect(clean).toContain("[REDACTED]");
    }
  });

  it("redacts credit card numbers with spaces or hyphens", () => {
    const hyphenated = "Card declined: 4532-0151-1283-0366";
    const spaced = "Card declined: 4111 1111 1111 1111";

    expect(redactText(hyphenated)).not.toContain("4532-0151-1283-0366");
    expect(redactText(hyphenated)).toContain("[REDACTED]");
    expect(redactText(spaced)).not.toContain("4111 1111 1111 1111");
    expect(redactText(spaced)).toContain("[REDACTED]");
  });

  it("redacts nested and compound sensitive query parameters in URLs", () => {
    const url =
      "https://app.example.com/callback?next=%2Forders%2F42&access_token=at_999&client_secret=cs_888&user_password=pass_777&custom_token=ct_666";
    const clean = redactUrl(url);

    expect(clean).not.toContain("at_999");
    expect(clean).not.toContain("cs_888");
    expect(clean).not.toContain("pass_777");
    expect(clean).not.toContain("ct_666");
    expect(clean).toContain("next=%2Forders%2F42");
    expect(clean).toContain("REDACTED");

    const relative = redactUrl("/auth/reset?token=reset_secret_123&step=2#confirm");
    expect(relative).not.toContain("reset_secret_123");
    expect(relative).toContain("step=2");
    expect(relative).toContain("#confirm");
  });
});
