import Anthropic from "@anthropic-ai/sdk";
import { runAgent } from "@/lib/agent";
import type { AgentEvent } from "@/lib/events";
import { parseChat } from "@/lib/guard";

// Streams the agent run as NDJSON (one AgentEvent per line). Consumed by src/lib/client/useAgent.ts.
// Body: { messages: [{ role, content }] }. The system prompt is server-side only (src/lib/prompts.ts).
export const maxDuration = 300; // seconds; Vercel caps this by plan

export async function POST(req: Request) {
  const body = await parseChat(req);
  if (!body.ok) return body.response;
  const { messages } = body.data;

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
          const message =
            err instanceof Anthropic.AuthenticationError
              ? "Anthropic API key is invalid or missing."
              : err instanceof Anthropic.RateLimitError
                ? "Rate limited by the Claude API, retry in a moment."
                : err instanceof Error
                  ? err.message
                  : String(err);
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
