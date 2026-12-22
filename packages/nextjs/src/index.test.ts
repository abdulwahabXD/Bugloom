import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BugloomClient } from "@bugloom/capture-sdk";
import {
  BugloomNextProvider,
  reportNextError,
  useBugloomNext,
} from "./index.js";

function NextSessionProbe() {
  const client = useBugloomNext();
  return createElement("span", null, client ? client.sessionId : "missing");
}

describe("@bugloom/nextjs", () => {
  it("provides a BugloomClient via BugloomNextProvider", () => {
    const html = renderToStaticMarkup(
      createElement(
        BugloomNextProvider,
        { config: { sdkKey: "bl_ingest_next_1234567890" } },
        createElement(NextSessionProbe)
      )
    );
    expect(html).toContain("sess_");
  });

  it("reports Next.js errors and digests via reportNextError", () => {
    const client = new BugloomClient({ sdkKey: "bl_ingest_next_1234567890" });
    const trackSpy = vi.spyOn(client, "track");
    const captureSpy = vi.spyOn(client, "captureException");

    const err = Object.assign(new Error("Server component failed"), {
      digest: "NEXT_DIGEST_42",
    });

    reportNextError(client, err, { route: "/checkout" });

    expect(trackSpy).toHaveBeenCalledWith("nextjs.error", {
      digest: "NEXT_DIGEST_42",
      route: "/checkout",
    });
    expect(captureSpy).toHaveBeenCalledWith(err, "manual");
  });

  it("safely no-ops when reportNextError is called without a client", () => {
    expect(() =>
      reportNextError(null, new Error("ignored"))
    ).not.toThrow();
  });
});
