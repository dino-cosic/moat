// Single place for every tunable. Change these at kickoff, not scattered through the code.

export const MODEL = process.env.CLAUDE_MODEL ?? "claude-opus-5-5";

// Claude Opus 5.5 always thinks; effort is the only depth control (default on this model: "medium").
// low = fast demos / chatty UX, high = harder multi-step research.
export const EFFORT = (process.env.CLAUDE_EFFORT ?? "medium") as
  "low" | "medium" | "high" | "xhigh" | "max";

export const MAX_TOKENS = 64000; // streaming, so a high ceiling is safe
export const MAX_AGENT_ITERATIONS = 12; // hard stop for the tool loop (each Tavily call costs credits)

// Trim what Tavily returns before it reaches the model: fewer tokens, faster turns.
export const SEARCH_SNIPPET_CHARS = 1200;
export const EXTRACT_CHARS_PER_URL = 12000;

// Moat pipeline limits (docs/CHALLENGE.md, docs/TAVILY.md). One run ≈ 20 Tavily credits.
export const MAX_COMPETITORS = 8; // cut to 4 if time or credits run short
export const SEARCH_TIMEOUT_MS = 10_000;
export const EXTRACT_URLS = 3;
export const MAX_SEARCHES_PER_RUN = 22;
export const PLAN_EFFORT = "low" as const;
export const COMPOSE_EFFORT = EFFORT;

export function requireEnv(
  name: "ANTHROPIC_API_KEY" | "TAVILY_API_KEY",
): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return value;
}
