export interface SanitizableNode {
  type?: number;
  tagName?: string;
  attributes?: Record<string, string | number | boolean>;
  childNodes?: SanitizableNode[];
  textContent?: string;
  [key: string]: unknown;
}

const URL_ATTRIBUTES = new Set([
  "href",
  "src",
  "action",
  "formaction",
  "xlink:href",
  "poster",
]);

const DANGEROUS_URI_PATTERN = /^\s*(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i;

/**
 * Strips `<script>` elements, inline `on*` event handler attributes, and
 * dangerous `javascript:` / `vbscript:` URI attributes from an HTML string.
 */
export function stripScriptsAndHandlers(html: string): string {
  if (!html) return html;

  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<script\b[^>]*\/?>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(
      /(\s+(?:href|src|action|formaction|xlink:href|poster)\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
      (match, prefix: string, dq?: string, sq?: string, bare?: string) => {
        const value = dq ?? sq ?? bare ?? "";
        if (DANGEROUS_URI_PATTERN.test(value)) {
          return `${prefix}"#"`;
        }
        return match;
      }
    );
}

/**
 * Recursively sanitizes a serialized DOM node tree (e.g. rrweb snapshot node),
 * dropping `<script>` nodes and stripping inline handlers / dangerous URIs.
 */
export function sanitizeHtmlNode<T extends SanitizableNode>(node: T): T | null {
  if (node.tagName?.toLowerCase() === "script") {
    return null;
  }

  let cleanAttributes: Record<string, string | number | boolean> | undefined;
  if (node.attributes) {
    cleanAttributes = {};
    for (const [key, value] of Object.entries(node.attributes)) {
      const lower = key.toLowerCase();
      if (lower.startsWith("on") && lower.length > 2) {
        continue;
      }
      if (lower === "srcdoc") {
        continue;
      }
      if (
        URL_ATTRIBUTES.has(lower) &&
        typeof value === "string" &&
        DANGEROUS_URI_PATTERN.test(value)
      ) {
        cleanAttributes[key] = "#";
        continue;
      }
      cleanAttributes[key] = value;
    }
  }

  const cleanChildren = node.childNodes
    ?.map((child) => sanitizeHtmlNode(child))
    .filter((child): child is SanitizableNode => child !== null);

  return {
    ...node,
    ...(cleanAttributes !== undefined ? { attributes: cleanAttributes } : {}),
    ...(cleanChildren !== undefined ? { childNodes: cleanChildren } : {}),
  };
}
