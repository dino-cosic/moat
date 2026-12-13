import Anthropic from "@anthropic-ai/sdk";
import { resolveKey } from "./keys";
import type { AnthropicBeta } from "@anthropic-ai/sdk/resources/beta/beta";

// Server-only. Uses the caller's own key when the request carried one (src/lib/keys.ts),
// else ANTHROPIC_API_KEY from the environment.
let shared: Anthropic | undefined;

export function anthropic(): Anthropic {
  const { key, own } = resolveKey("anthropic");
  if (own) return new Anthropic({ apiKey: key }); // per request: never reuse a visitor's key
  return (shared ??= new Anthropic({ apiKey: key }));
}

// On a safety-classifier refusal, the API re-runs the request on a fallback model
// inside the same call. "default" routes by refusal category, so there is no model list to maintain.
// Spread into every client.beta.messages.* call: `{ ...FALLBACK_PARAMS, model, ... }`.
export const FALLBACK_PARAMS: { betas: AnthropicBeta[]; fallbacks: "default" } =
  {
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  };
