import {
  assertKeys,
  safeErr,
  starterApiOff,
  starterError,
  withKeys,
} from "@/lib/keys";
import { limitServerSpend, waitText } from "@/lib/rate-limit";
import Anthropic from "@anthropic-ai/sdk";
import { runAgent } from "@/lib/agent";
import type { AgentEvent } from "@/lib/events";
import { parseChat } from "@/lib/guard";

// Streams the agent run as NDJSON (one AgentEvent per line). Consumed by src/lib/client/useAgent.ts.
// Body: { messages: [{ role, content }] }. The system prompt is server-side only (src/lib/prompts.ts).
export const maxDuration = 300; // seconds; Vercel caps this by plan

export const POST = (req: Request) => withKeys(req, () => handle(req));

async function handle(req: Request) {
  const off = starterApiOff();
  if (off) return off;
  const body = await parseChat(req);
  if (!body.ok) return body.response;
  const { messages } = body.data;
  try {
    assertKeys();
  } catch (err) {
    return Response.json({ error: starterError(err) }, { status: 401 });
  }
  const wait = await limitServerSpend(req, 20);
  if (wait !== null)
    return Response.json(
      { error: waitText(wait, "chats") },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // Once the client stops reading (Stop button, closed tab) the stream is gone:
      // every later emit must be a no-op instead of throwing "Controller is already closed".
      let open = true;
      const markClosed = () => {
        open = false;
      };
      req.signal.addEventListener("abort", markClosed, { once: true });

      const emit = (e: AgentEvent) => {
        if (!open || req.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          open = false;
        }
      };

      try {
        await runAgent({ messages, emit, signal: req.signal });
      } catch (err) {
        if (!req.signal.aborted) {
          console.error("[agent] run failed:", safeErr(err));
          const message =
            err instanceof Anthropic.RateLimitError
              ? "Rate limited by the Claude API, retry in a moment."
              : starterError(err);
          emit({ type: "error", message });
        }
      } finally {
        req.signal.removeEventListener("abort", markClosed);
        if (open) {
          open = false;
          try {
            controller.close();
          } catch {
            // already closed or cancelled by the client
          }
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
