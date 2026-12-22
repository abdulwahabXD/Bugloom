import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BugloomClient } from "@bugloom/capture-sdk";
import { BugloomErrorBoundary, BugloomProvider, useBugloom } from "./index.js";

function SessionProbe() {
  const client = useBugloom();
  return createElement("span", null, client ? client.sessionId : "no-client");
}

describe("@bugloom/react", () => {
  it("provides a BugloomClient instance via BugloomProvider and useBugloom", () => {
    const html = renderToStaticMarkup(
      createElement(
        BugloomProvider,
        { config: { sdkKey: "bl_ingest_test_1234567890" } },
        createElement(SessionProbe)
      )
    );
    expect(html).toContain("sess_");
  });

  it("returns null from useBugloom outside BugloomProvider", () => {
    const html = renderToStaticMarkup(createElement(SessionProbe));
    expect(html).toBe("<span>no-client</span>");
  });

  it("captures errors in BugloomErrorBoundary and renders fallback", () => {
    const client = new BugloomClient({ sdkKey: "bl_ingest_test_1234567890" });
    const captureSpy = vi.spyOn(client, "captureException");
    const onError = vi.fn();

    const boundary = new BugloomErrorBoundary({
      client,
      onError,
      fallback: (err) => createElement("div", null, `Recovered: ${err.message}`),
      children: createElement("span", null, "ok"),
    });

    const boom = new Error("render crash");
    expect(BugloomErrorBoundary.getDerivedStateFromError(boom)).toEqual({ error: boom });

    boundary.componentDidCatch(boom, { componentStack: "\n    in Broken" });
    expect(captureSpy).toHaveBeenCalledWith(boom, "manual");
    expect(onError).toHaveBeenCalledTimes(1);

    boundary.state = { error: boom };
    const fallbackHtml = renderToStaticMarkup(boundary.render());
    expect(fallbackHtml).toBe("<div>Recovered: render crash</div>");
  });
});
