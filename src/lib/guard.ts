import { z } from "zod";
import { MAX_MESSAGE_CHARS, MAX_MESSAGES, type ChatMessage } from "./events";
import { IntakeSchema } from "./moat-types";

// Request-body validation for the public API routes. Bounds what one request can cost.

const ChatBody = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(MAX_MESSAGE_CHARS),
      }),
    )
    .min(1)
    .max(MAX_MESSAGES)
    .refine(
      (m) => m[m.length - 1].role === "user",
      "last message must be from the user",
    ),
  // Note: no `system` field. The system prompt is server-side only (src/lib/prompts.ts),
  // so a caller cannot repurpose the deployed app as a general Claude proxy.
});

export const SearchBody = z.object({
  query: z.string().min(1).max(400),
  topic: z.enum(["general", "news", "finance"]).optional(),
  timeRange: z.enum(["day", "week", "month", "year"]).optional(),
  maxResults: z.number().int().min(1).max(10).optional(),
  includeDomains: z.array(z.string()).max(20).optional(),
  excludeDomains: z.array(z.string()).max(20).optional(),
  // searchDepth is not accepted: this route always uses "basic" (1 credit).
});

export const ReportBody = z.object({ question: z.string().min(1).max(1000) });

// Moat intake (POST /api/moat). Same schema the form validates with on the client.
export const MoatBody = IntakeSchema;

type Parsed<T> = { ok: true; data: T } | { ok: false; response: Response };

export async function parseBody<S extends z.ZodType>(
  req: Request,
  schema: S,
): Promise<Parsed<z.infer<S>>> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return {
      ok: false,
      response: Response.json({ error: "invalid JSON" }, { status: 400 }),
    };
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    return {
      ok: false,
      response: Response.json(
        { error: z.prettifyError(result.error) },
        { status: 400 },
      ),
    };
  }
  return { ok: true, data: result.data };
}

export const parseChat = (req: Request) =>
  parseBody(req, ChatBody) as Promise<Parsed<{ messages: ChatMessage[] }>>;
