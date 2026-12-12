import Anthropic from "@anthropic-ai/sdk";
import type { AnthropicBeta } from "@anthropic-ai/sdk/resources/beta/beta";

// Server-only. Reads ANTHROPIC_API_KEY from the environment.
let client: Anthropic | undefined;

export function anthropic(): Anthropic {
  client ??= new Anthropic();
  return client;
}

// On a safety-classifier refusal, the API re-runs the request on a fallback model
// inside the same call. "default" routes by refusal category, so there is no model list to maintain.
// Spread into every client.beta.messages.* call: `{ ...FALLBACK_PARAMS, model, ... }`.
export const FALLBACK_PARAMS: { betas: AnthropicBeta[]; fallbacks: "default" } =
  {
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  };
