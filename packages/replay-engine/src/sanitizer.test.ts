import { describe, expect, it } from "vitest";
import { sanitizeHtmlNode, stripScriptsAndHandlers } from "./sanitizer.js";

describe("@bugloom/replay-engine sanitizer", () => {
  it("strips script tags, inline event handlers, and javascript: URIs from HTML", () => {
    const dirty = [
      '<div onclick="alert(1)" data-id="42">',
      '<script>window.__xss = true;</script>',
      '<script src="https://evil.test/xss.js" />',
      '<a href="javascript:alert(2)" onmouseover=hack()>Click</a>',
      '<img src="https://example.com/ok.png" onerror="steal()" />',
      "</div>",
    ].join("");

    const clean = stripScriptsAndHandlers(dirty);

    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("onmouseover");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain('data-id="42"');
    expect(clean).toContain('src="https://example.com/ok.png"');
    expect(clean).toContain('href="#"');
  });

  it("sanitizes serialized DOM nodes without mutating the input", () => {
    const tree = {
      tagName: "div",
      attributes: { id: "root", onload: "evil()" },
      childNodes: [
        { tagName: "script", textContent: "alert(1)" },
        {
          tagName: "a",
          attributes: { href: "  JaVaScRiPt:void(0)", onclick: "x()" },
          childNodes: [{ textContent: "Link" }],
        },
        {
          tagName: "iframe",
          attributes: { src: "https://example.com", srcdoc: "<script>bad()</script>" },
        },
      ],
    };

    const clean = sanitizeHtmlNode(tree);
    expect(clean).not.toBeNull();
    expect(clean?.attributes).toEqual({ id: "root" });
    expect(clean?.childNodes).toHaveLength(2);
    expect(clean?.childNodes?.[0]?.attributes).toEqual({ href: "#" });
    expect(clean?.childNodes?.[1]?.attributes).toEqual({ src: "https://example.com" });

    // Original tree remains untouched
    expect(tree.childNodes).toHaveLength(3);
    expect(tree.attributes.onload).toBe("evil()");
  });
});
