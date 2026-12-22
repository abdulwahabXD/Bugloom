import { z } from "zod";

export const SCHEMA_VERSION = 1 as const;

export const BugloomEventTypeSchema = z.enum([
  "session.meta",
  "dom.snapshot",
  "dom.incremental",
  "navigation",
  "interaction.click",
  "console",
  "error.exception",
  "network.request",
  "custom",
]);

export type BugloomEventType = z.infer<typeof BugloomEventTypeSchema>;

export const SessionMetaPayloadSchema = z.object({
  userAgent: z.string(),
  viewport: z.object({
    width: z.number().int().nonnegative(),
    height: z.number().int().nonnegative(),
  }),
  devicePixelRatio: z.number().positive().optional(),
  locale: z.string().optional(),
  timezone: z.string().optional(),
  environment: z.string().min(1),
  release: z.string().optional(),
  sdkVersion: z.string(),
});

export const NavigationPayloadSchema = z.object({
  from: z.string(),
  to: z.string(),
  trigger: z.enum(["load", "pushState", "replaceState", "popstate", "hashchange"]),
});

export const InteractionClickPayloadSchema = z.object({
  selector: z.string(),
  tagName: z.string(),
  text: z.string().max(120).optional(),
  x: z.number(),
  y: z.number(),
});

export const ConsoleLevelSchema = z.enum(["log", "info", "warn", "error", "debug"]);
export type ConsoleLevel = z.infer<typeof ConsoleLevelSchema>;

export const ConsolePayloadSchema = z.object({
  level: ConsoleLevelSchema,
  message: z.string().max(16_384),
  source: z.string().optional(),
  line: z.number().int().optional(),
  column: z.number().int().optional(),
});

export const StackFrameSchema = z.object({
  functionName: z.string().optional(),
  fileName: z.string().optional(),
  lineNumber: z.number().int().optional(),
  columnNumber: z.number().int().optional(),
});

export type StackFrame = z.infer<typeof StackFrameSchema>;

export const ErrorExceptionPayloadSchema = z.object({
  name: z.string(),
  message: z.string().max(16_384),
  stack: z.string().max(32_768).optional(),
  frames: z.array(StackFrameSchema).optional(),
  mechanism: z.enum(["onerror", "unhandledrejection", "console.error", "manual"]),
});

export const NetworkRequestPayloadSchema = z.object({
  method: z.string().max(16),
  url: z.string().max(2048),
  status: z.number().int().nonnegative(),
  durationMs: z.number().nonnegative(),
  resourceType: z.enum(["fetch", "xhr", "document", "other"]),
  failureReason: z.string().max(512).optional(),
});

export const CustomPayloadSchema = z.object({
  name: z.string().max(128),
  attributes: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
});

export const DomEventPayloadSchema = z.object({
  rrwebType: z.number().int(),
  data: z.unknown(),
});

export const BugloomEventEnvelopeSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  eventId: z.string().min(1).max(128),
  sessionId: z.string().min(1).max(128),
  sequence: z.number().int().nonnegative(),
  timestamp: z.number().int().positive(),
  type: BugloomEventTypeSchema,
  url: z.string().max(2048),
  payload: z.unknown(),
});

export type BugloomEventEnvelope<TPayload = unknown> = Omit<
  z.infer<typeof BugloomEventEnvelopeSchema>,
  "payload"
> & {
  payload?: TPayload;
};

export const IngestBatchRequestSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  sessionId: z.string().min(1).max(128),
  environment: z.string().min(1).max(64).default("production"),
  release: z.string().max(128).optional(),
  events: z.array(BugloomEventEnvelopeSchema).min(1).max(500),
});

export type IngestBatchRequest = z.infer<typeof IngestBatchRequestSchema>;

export function validateEventPayload(event: BugloomEventEnvelope): {
  valid: boolean;
  error?: string;
} {
  const schemaMap: Record<BugloomEventType, z.ZodTypeAny> = {
    "session.meta": SessionMetaPayloadSchema,
    "dom.snapshot": DomEventPayloadSchema,
    "dom.incremental": DomEventPayloadSchema,
    navigation: NavigationPayloadSchema,
    "interaction.click": InteractionClickPayloadSchema,
    console: ConsolePayloadSchema,
    "error.exception": ErrorExceptionPayloadSchema,
    "network.request": NetworkRequestPayloadSchema,
    custom: CustomPayloadSchema,
  };

  const schema = schemaMap[event.type];
  const result = schema.safeParse(event.payload);
  if (!result.success) {
    return { valid: false, error: result.error.message };
  }
  return { valid: true };
}
