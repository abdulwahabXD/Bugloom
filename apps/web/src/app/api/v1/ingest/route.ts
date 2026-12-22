import { NextResponse } from "next/server";
import { IngestBatchRequestSchema, validateEventPayload } from "@bugloom/event-schema";
import { checkRateLimit } from "@/lib/rate-limit";
import { ingestBatch, resolveProjectByIngestKey } from "@/lib/store";

const MAX_BODY_BYTES = 2 * 1024 * 1024;

function extractDomain(headerValue: string | null): string | null {
  if (!headerValue) return null;
  try {
    return new URL(headerValue).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Payload too large. Max batch size is 2 MB." },
      { status: 413 }
    );
  }

  const url = new URL(request.url);
  const sdkKey =
    request.headers.get("x-bugloom-key") || url.searchParams.get("key") || "";

  if (!sdkKey) {
    return NextResponse.json({ error: "Missing write-only SDK key." }, { status: 401 });
  }

  const rate = checkRateLimit(`ingest:${sdkKey}`, 240, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded for SDK key." },
      { status: 429 }
    );
  }

  const project = resolveProjectByIngestKey(sdkKey);
  if (!project) {
    return NextResponse.json({ error: "Invalid or revoked SDK key." }, { status: 403 });
  }

  const originDomain =
    extractDomain(request.headers.get("origin")) ||
    extractDomain(request.headers.get("referer"));

  if (
    originDomain &&
    project.allowedDomains.length > 0 &&
    !project.allowedDomains.some(
      (allowed) =>
        originDomain === allowed.toLowerCase() ||
        originDomain.endsWith(`.${allowed.toLowerCase()}`)
    )
  ) {
    return NextResponse.json(
      { error: `Origin domain '${originDomain}' is not in project allowedDomains.` },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = IngestBatchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid event batch schema.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  for (const evt of parsed.data.events) {
    const check = validateEventPayload(evt);
    if (!check.valid) {
      return NextResponse.json(
        { error: `Invalid payload for event type '${evt.type}': ${check.error}` },
        { status: 400 }
      );
    }
  }

  const result = ingestBatch(project, parsed.data);
  return NextResponse.json({ ok: true, ...result }, { status: 202 });
}
