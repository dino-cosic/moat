import Anthropic from "@anthropic-ai/sdk";
import { MoatBody, parseBody } from "@/lib/guard";
import { assertKeys, keyErrorMessage, safeErr, withKeys } from "@/lib/keys";
import { limitServerSpend, waitText } from "@/lib/rate-limit";
import { getCachedRun, runMoat, saveRun } from "@/lib/moat";
import type { MoatEvent } from "@/lib/moat-types";

// Streams a Moat run as NDJSON (one MoatEvent per line). Consumed by src/lib/client/useMoat.ts.
// Body: the intake (see IntakeSchema). The prompts and Tavily options are server-side only.
export const maxDuration = 300; // seconds; Vercel caps this by plan

// Fresh runs per IP per hour (cached repeats are free and not counted).
const RUNS_PER_HOUR = Number(process.env.RUNS_PER_HOUR) || 6;

const BAD_BODY =
  "Please fill in what kind of shop it is, where it is, and your goal.";

function plainError(err: unknown): string {
  const keyMessage = keyErrorMessage(err);
  if (keyMessage) return keyMessage;
  if (
    err instanceof Anthropic.AuthenticationError ||
    err instanceof Anthropic.PermissionDeniedError ||
    (err instanceof Error && /API_KEY|api key|401|403/i.test(err.message))
  )
    return "Something is wrong on our side. Please try again in a minute.";
  if (
    err instanceof Anthropic.RateLimitError ||
    /429|rate limit/i.test(String(err))
  )
    return "We're a bit busy. Please try again in a minute.";
  return "We couldn't finish your plan. Try again, or make the neighborhood more specific, like 'Logan Square, Chicago'.";
}

// Caller-supplied API keys (x-anthropic-key / x-tavily-key) are scoped to this request: see src/lib/keys.ts.
export const POST = (req: Request) => withKeys(req, () => handle(req));

async function handle(req: Request) {
  const body = await parseBody(req, MoatBody);
  if (!body.ok) return Response.json({ error: BAD_BODY }, { status: 400 });
  const intake = body.data;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // Once the client stops reading, every later emit must be a no-op.
      let open = true;
      const markClosed = () => {
        open = false;
      };
      req.signal.addEventListener("abort", markClosed, { once: true });

      const emit = (e: MoatEvent) => {
        if (!open || req.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          open = false;
        }
      };

      try {
        const cached = await getCachedRun(intake);
        if (cached) {
          emit({
            type: "step",
            stage: "plan",
            message: "Found the plan we made for you earlier…",
          });
          emit({
            type: "done",
            result: cached.result,
            cached: true,
            notes: cached.notes,
          });
        } else {
          assertKeys();
          const wait = await limitServerSpend(req, RUNS_PER_HOUR);
          if (wait !== null) {
            emit({ type: "error", message: waitText(wait) });
            return;
          }
          const { result, notes } = await runMoat(intake, emit, req.signal);
          await saveRun(intake, result, notes);
          emit({ type: "done", result, cached: false, notes });
        }
      } catch (err) {
        if (!req.signal.aborted) {
          console.error("[moat] run failed:", safeErr(err));
          emit({ type: "error", message: plainError(err) });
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
