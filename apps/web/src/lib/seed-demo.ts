import { SCHEMA_VERSION, type BugloomEventEnvelope } from "@bugloom/event-schema";
import { computeErrorFingerprint } from "@bugloom/shared";
import { hashPassword, sha256 } from "./crypto";
import type { BugloomDatabase } from "./types";

export const DEMO_USER_ID = "user_demo_abdulwahab";
export const DEMO_PROJECT_ID = "proj_demo_storefront";
export const DEMO_SESSION_ID = "sess_demo_checkout_500";
export const DEMO_ISSUE_ID = "issue_demo_checkout_null";
export const DEMO_INVESTIGATION_ID = "inv_demo_checkout_500";
export const DEMO_SHARE_TOKEN = "share_demo_checkout_readonly";
export const DEMO_INGEST_KEY = "bl_ingest_demo_public_synthetic_key_01";

export function createSeedDatabase(): BugloomDatabase {
  const baseTime = Date.UTC(2026, 11, 22, 16, 20, 0);
  const nowIso = new Date(baseTime).toISOString();

  const rrwebSnapshotData = {
    node: {
      type: 0,
      id: 1,
      childNodes: [
        { type: 1, name: "html", id: 2 },
        {
          type: 2,
          tagName: "html",
          attributes: { lang: "en" },
          id: 3,
          childNodes: [
            {
              type: 2,
              tagName: "head",
              attributes: {},
              id: 4,
              childNodes: [
                {
                  type: 2,
                  tagName: "style",
                  attributes: {},
                  id: 5,
                  childNodes: [
                    {
                      type: 3,
                      textContent:
                        "body{font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:24px}.card{max-width:460px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:20px}.row{display:flex;justify-content:space-between;margin:10px 0;font-size:14px}.btn{width:100%;padding:10px 14px;background:#0f1f3d;color:#fff;border:none;border-radius:6px;font-weight:600;margin-top:12px}.err{margin-top:12px;padding:10px;border-radius:6px;background:#fff1f2;border:1px solid #fecdd3;color:#be123c;font-size:13px}",
                      id: 6,
                    },
                  ],
                },
              ],
            },
            {
              type: 2,
              tagName: "body",
              attributes: {},
              id: 7,
              childNodes: [
                {
                  type: 2,
                  tagName: "div",
                  attributes: { class: "card", id: "checkout-card" },
                  id: 8,
                  childNodes: [
                    {
                      type: 2,
                      tagName: "h2",
                      attributes: { style: "margin:0 0 8px 0;font-size:18px" },
                      id: 9,
                      childNodes: [{ type: 3, textContent: "Acme Cloud — Checkout (Synthetic Demo)", id: 10 }],
                    },
                    {
                      type: 2,
                      tagName: "div",
                      attributes: { class: "row" },
                      id: 11,
                      childNodes: [
                        { type: 2, tagName: "span", attributes: {}, id: 12, childNodes: [{ type: 3, textContent: "Pro Team Plan (Monthly)", id: 13 }] },
                        { type: 2, tagName: "strong", attributes: {}, id: 14, childNodes: [{ type: 3, textContent: "$49.00", id: 15 }] },
                      ],
                    },
                    {
                      type: 2,
                      tagName: "div",
                      attributes: { style: "margin-top:12px" },
                      id: 16,
                      childNodes: [
                        { type: 2, tagName: "label", attributes: { style: "display:block;font-size:12px;color:#64748b;margin-bottom:4px" }, id: 17, childNodes: [{ type: 3, textContent: "Card Number (masked by @bugloom/privacy)", id: 18 }] },
                        { type: 2, tagName: "input", attributes: { type: "text", value: "************4242", readonly: "true", style: "width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:4px;box-sizing:border-box" }, id: 19, childNodes: [] },
                      ],
                    },
                    {
                      type: 2,
                      tagName: "button",
                      attributes: { class: "btn", id: "complete-order" },
                      id: 20,
                      childNodes: [{ type: 3, textContent: "Complete Order", id: 21 }],
                    },
                    {
                      type: 2,
                      tagName: "div",
                      attributes: { class: "err", id: "checkout-error-banner" },
                      id: 22,
                      childNodes: [{ type: 3, textContent: "Payment confirmation failed: clientSecret missing from 500 response.", id: 23 }],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    initialOffset: { top: 0, left: 0 },
  };

  const events: BugloomEventEnvelope[] = [
    {
      schemaVersion: SCHEMA_VERSION,
      eventId: "evt_demo_0",
      sessionId: DEMO_SESSION_ID,
      sequence: 0,
      timestamp: baseTime,
      type: "session.meta",
      url: "https://demo-store.bugloom.dev/pricing",
      payload: {
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/134.0.0.0",
        viewport: { width: 1280, height: 720 },
        devicePixelRatio: 2,
        locale: "en-US",
        timezone: "UTC",
        environment: "staging",
        release: "storefront@2.4.1",
        sdkVersion: "0.1.0",
      },
    },
    {
      schemaVersion: SCHEMA_VERSION,
      eventId: "evt_demo_1",
      sessionId: DEMO_SESSION_ID,
      sequence: 1,
      timestamp: baseTime + 450,
      type: "dom.snapshot",
      url: "https://demo-store.bugloom.dev/checkout",
      payload: {
        rrwebType: 2,
        data: rrwebSnapshotData,
      },
    },
    {
      schemaVersion: SCHEMA_VERSION,
      eventId: "evt_demo_2",
      sessionId: DEMO_SESSION_ID,
      sequence: 2,
      timestamp: baseTime + 1_200,
      type: "navigation",
      url: "https://demo-store.bugloom.dev/checkout",
      payload: {
        from: "https://demo-store.bugloom.dev/pricing",
        to: "https://demo-store.bugloom.dev/checkout",
        trigger: "pushState",
      },
    },
    {
      schemaVersion: SCHEMA_VERSION,
      eventId: "evt_demo_3",
      sessionId: DEMO_SESSION_ID,
      sequence: 3,
      timestamp: baseTime + 2_600,
      type: "interaction.click",
      url: "https://demo-store.bugloom.dev/checkout",
      payload: {
        selector: "button#complete-order",
        tagName: "BUTTON",
        text: "Complete Order",
        x: 640,
        y: 382,
      },
    },
    {
      schemaVersion: SCHEMA_VERSION,
      eventId: "evt_demo_4",
      sessionId: DEMO_SESSION_ID,
      sequence: 4,
      timestamp: baseTime + 2_850,
      type: "console",
      url: "https://demo-store.bugloom.dev/checkout",
      payload: {
        level: "info",
        message: "Submitting checkout order for plan=pro_monthly",
        source: "checkout.tsx",
        line: 118,
      },
    },
    {
      schemaVersion: SCHEMA_VERSION,
      eventId: "evt_demo_5",
      sessionId: DEMO_SESSION_ID,
      sequence: 5,
      timestamp: baseTime + 3_420,
      type: "network.request",
      url: "https://demo-store.bugloom.dev/checkout",
      payload: {
        method: "POST",
        url: "https://api.demo-store.bugloom.dev/v1/orders?coupon=WINTER26",
        status: 500,
        durationMs: 412,
        resourceType: "fetch",
        failureReason: "HTTP 500",
      },
    },
    {
      schemaVersion: SCHEMA_VERSION,
      eventId: "evt_demo_6",
      sessionId: DEMO_SESSION_ID,
      sequence: 6,
      timestamp: baseTime + 3_490,
      type: "console",
      url: "https://demo-store.bugloom.dev/checkout",
      payload: {
        level: "error",
        message: "CheckoutError: /v1/orders returned 500; payment intent payload missing",
        source: "checkout.tsx",
        line: 139,
      },
    },
    {
      schemaVersion: SCHEMA_VERSION,
      eventId: "evt_demo_7",
      sessionId: DEMO_SESSION_ID,
      sequence: 7,
      timestamp: baseTime + 3_540,
      type: "error.exception",
      url: "https://demo-store.bugloom.dev/checkout",
      payload: {
        name: "TypeError",
        message: "Cannot read properties of undefined (reading 'clientSecret')",
        stack: [
          "TypeError: Cannot read properties of undefined (reading 'clientSecret')",
          "    at confirmPayment (https://demo-store.bugloom.dev/assets/checkout.tsx:142:19)",
          "    at handleOrderSubmit (https://demo-store.bugloom.dev/assets/checkout.tsx:124:11)",
        ].join("\n"),
        frames: [
          {
            functionName: "confirmPayment",
            fileName: "https://demo-store.bugloom.dev/assets/checkout.tsx",
            lineNumber: 142,
            columnNumber: 19,
          },
          {
            functionName: "handleOrderSubmit",
            fileName: "https://demo-store.bugloom.dev/assets/checkout.tsx",
            lineNumber: 124,
            columnNumber: 11,
          },
        ],
        mechanism: "unhandledrejection",
      },
    },
  ];

  const fingerprint = computeErrorFingerprint({
    name: "TypeError",
    message: "Cannot read properties of undefined (reading 'clientSecret')",
    topFrame: "https://demo-store.bugloom.dev/assets/checkout.tsx:142",
  });

  return {
    users: [
      {
        id: DEMO_USER_ID,
        email: "demo@bugloom.dev",
        name: "Demo Engineer",
        passwordHash: hashPassword("bugloom-demo-local"),
        createdAt: nowIso,
      },
    ],
    projects: [
      {
        id: DEMO_PROJECT_ID,
        ownerId: DEMO_USER_ID,
        name: "Demo Storefront (Synthetic)",
        slug: "demo-storefront",
        description:
          "Explicitly labeled synthetic demonstration project illustrating session replay, network failure correlation, and error investigation.",
        environment: "staging",
        allowedDomains: ["localhost", "127.0.0.1", "demo-store.bugloom.dev"],
        retentionDays: 30,
        maskAllInputs: true,
        isSyntheticDemo: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    apiKeys: [
      {
        id: "key_demo_ingest_1",
        projectId: DEMO_PROJECT_ID,
        name: "Synthetic Demo Browser Key",
        keyPrefix: "bl_ingest_demo",
        keyHash: sha256(DEMO_INGEST_KEY),
        scope: "ingest_write_only",
        revokedAt: null,
        createdAt: nowIso,
      },
    ],
    sessions: [
      {
        id: DEMO_SESSION_ID,
        projectId: DEMO_PROJECT_ID,
        environment: "staging",
        release: "storefront@2.4.1",
        url: "https://demo-store.bugloom.dev/checkout",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/134.0.0.0",
        viewportWidth: 1280,
        viewportHeight: 720,
        startedAt: new Date(baseTime).toISOString(),
        endedAt: new Date(baseTime + 3_540).toISOString(),
        eventCount: events.length,
        errorCount: 1,
        hasNetworkFailure: true,
        isSyntheticDemo: true,
      },
    ],
    eventsBySession: {
      [DEMO_SESSION_ID]: events,
    },
    issues: [
      {
        id: DEMO_ISSUE_ID,
        projectId: DEMO_PROJECT_ID,
        fingerprint,
        title: "TypeError: Cannot read properties of undefined (reading 'clientSecret')",
        message: "Cannot read properties of undefined (reading 'clientSecret')",
        stack: (events[7]!.payload as { stack: string }).stack,
        status: "investigating",
        occurrences: 1,
        firstSeenAt: new Date(baseTime + 3_540).toISOString(),
        lastSeenAt: new Date(baseTime + 3_540).toISOString(),
        affectedPages: ["https://demo-store.bugloom.dev/checkout"],
        sessionIds: [DEMO_SESSION_ID],
      },
    ],
    investigations: [
      {
        id: DEMO_INVESTIGATION_ID,
        projectId: DEMO_PROJECT_ID,
        sessionId: DEMO_SESSION_ID,
        issueId: DEMO_ISSUE_ID,
        title: "Checkout 500 leads to undefined clientSecret crash",
        notes:
          "Observed in synthetic demo session: clicking #complete-order triggers POST /v1/orders which returns 500. confirmPayment() assumes response.paymentIntent.clientSecret exists without checking response.ok.",
        resolutionSummary: "Guard response.ok before invoking confirmPayment() and surface inline retry UI.",
        externalRef: "BUG-104",
        status: "investigating",
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    shareLinks: [
      {
        id: "share_link_demo_1",
        investigationId: DEMO_INVESTIGATION_ID,
        projectId: DEMO_PROJECT_ID,
        token: DEMO_SHARE_TOKEN,
        expiresAt: null,
        revokedAt: null,
        createdAt: nowIso,
      },
    ],
  };
}
