import Anthropic from "@anthropic-ai/sdk";
import { anthropic, FALLBACK_PARAMS } from "./anthropic";
import { EFFORT, MAX_AGENT_ITERATIONS, MAX_TOKENS, MODEL } from "./config";
import type { AgentEvent, ChatMessage } from "./events";
import { requestContext, SYSTEM_PROMPT } from "./prompts";
import { makeTools } from "./tools";

type RunAgentOptions = {
  messages: ChatMessage[];
  emit: (e: AgentEvent) => void;
  /** Server-side override only. Never pass a value that came from the request body. */
  system?: string;
  signal?: AbortSignal;
};

class TruncatedToolInput extends Error {}

/**
 * Claude + Tavily agent loop. The SDK tool runner calls the tools and loops until Claude is done;
 * this function streams every step to `emit` (text, thinking, tool start/end, usage, done).
 */
export async function runAgent({
  messages,
  emit,
  system = SYSTEM_PROMPT,
  signal,
}: RunAgentOptions) {
  const usage = { tavilyCredits: 0 };
  let inputTokens = 0;
  let outputTokens = 0;
  let stopReason: string | null = null;
  let iterations = 0; // completed model turns, shared across retries so the cap holds for the whole run

  let runner = anthropic().beta.messages.toolRunner(
    {
      ...FALLBACK_PARAMS, // refusal fallback: on a safety decline the API re-runs the turn on a fallback model
      model: MODEL,
      max_tokens: MAX_TOKENS,
      max_iterations: MAX_AGENT_ITERATIONS,
      thinking: { type: "adaptive", display: "summarized" },
      output_config: { effort: EFFORT },
      system: [
        // Static prompt first and cached; per-request context (date) after the cache breakpoint.
        { type: "text", text: system, cache_control: { type: "ephemeral" } },
        { type: "text", text: requestContext() },
      ],
      tools: makeTools(emit, usage, signal),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      stream: true,
    },
    { signal },
  );

  for (let attempt = 0; ; attempt++) {
    try {
      for await (const messageStream of runner) {
        for await (const event of messageStream) {
          if (event.type === "content_block_delta") {
            if (event.delta.type === "text_delta")
              emit({ type: "text", delta: event.delta.text });
            else if (event.delta.type === "thinking_delta")
              emit({ type: "thinking", delta: event.delta.thinking });
          }
        }
        const message = await messageStream.finalMessage();
        attempt = 0;
        iterations++;
        inputTokens +=
          message.usage.input_tokens +
          (message.usage.cache_read_input_tokens ?? 0) +
          (message.usage.cache_creation_input_tokens ?? 0);
        outputTokens += message.usage.output_tokens;
        stopReason = message.stop_reason;

        const hasToolUse = message.content.some((b) => b.type === "tool_use");
        if (message.stop_reason === "max_tokens" && hasToolUse) {
          throw new TruncatedToolInput("Tool input was cut off at max_tokens.");
        }
        if (message.stop_reason === "refusal") {
          emit({
            type: "text",
            delta: "\n\n_The model declined this request._",
          });
          emit({ type: "checkpoint" });
          break;
        }
        // Separator between loop iterations so text from consecutive turns doesn't run together.
        if (hasToolUse) emit({ type: "text", delta: "\n\n" });
        emit({ type: "checkpoint" });
      }
      break;
    } catch (err) {
      // Re-issue the turn only for unparseable tool JSON or a dropped connection; rethrow API errors.
      if (
        err instanceof Anthropic.APIError ||
        err instanceof TruncatedToolInput ||
        attempt >= 2 ||
        signal?.aborted
      ) {
        throw err;
      }
      const remaining = MAX_AGENT_ITERATIONS - iterations;
      if (remaining <= 0) throw err;
      // The UI already showed part of the failed turn; tell it to discard that before the replay.
      emit({ type: "rollback" });
      // runner.params holds the conversation up to the last completed turn (the failed one was never appended).
      runner = anthropic().beta.messages.toolRunner(
        { ...runner.params, max_iterations: remaining, stream: true },
        { signal },
      );
    }
  }

  emit({
    type: "usage",
    inputTokens,
    outputTokens,
    tavilyCredits: usage.tavilyCredits,
  });
  emit({ type: "done", stopReason });
}
