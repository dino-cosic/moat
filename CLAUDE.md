@AGENTS.md

# Claude x Tavily Build Day: hackathon app

Timed build (kickoff 11:30 CT, **submissions 15:00 CT**, demos 15:30). Optimise for a working, demoable app,
not for polish of internals. Read `docs/CHALLENGE.md` first: it holds the challenge and our chosen idea once kickoff happens.

## Stack

- Next.js 16 (App Router, `src/`), React 19, Tailwind v4, TypeScript.
- `@anthropic-ai/sdk` (Claude API) + `@tavily/core` (Tavily search/extract/map/crawl).
- Model `claude-opus-5-5` by default (`src/lib/config.ts`, override with `CLAUDE_MODEL`). Opus 5.5 always thinks:
  never send `thinking: {type: "disabled"}` or `budget_tokens` (400). Control depth with `output_config.effort`.
  Forced `tool_choice` (`any`/`tool`) also 400s: steer from the prompt instead.

## Map

- `src/lib/config.ts`: model, effort, limits. `src/lib/brand.ts`: app name/tagline.
- `src/lib/prompts.ts`: **system prompt: the main lever for adapting to the challenge.** Keep it static (cached); per-request facts go in `requestContext()`.
- `src/lib/tavily.ts`: Tavily client + compact wrappers (trim results before they reach Claude).
- `src/lib/tools.ts`: Tavily exposed as Claude tools (`betaZodTool`). Add new tools here.
- `src/lib/agent.ts`: streaming tool-runner loop -> `AgentEvent`s (`src/lib/events.ts`).
- `src/lib/structured.ts`: search -> Claude -> typed JSON (zod) for dashboards/cards.
- `src/lib/guard.ts`: zod validation + limits for API bodies. `src/proxy.ts`: optional Basic-auth gate (`APP_PASSWORD`).
- `src/app/api/{agent,report,search}/route.ts`: NDJSON agent stream, structured report, raw search.
- `src/lib/client/useAgent.ts` + `src/components/*`: chat UI with tool trace, reasoning, sources, usage.
- `scripts/smoke.mts` (`npm run smoke`): key check. `scripts/ask.mts` (`npm run ask -- "q"`): agent in terminal.

## Rules

- Never accept a system prompt or raw Tavily options from the request body; keep them server-side.
- Keys only in `.env.local` (git-ignored). Never log or commit them. Server-only code must not be imported by client components.
- Every Tavily call costs credits (8,000 per builder). Keep `maxResults` small and prefer `basic` depth.
- After changes run `npm run check` (tsc + eslint). Use `npm run ask` to iterate on prompts without the UI.
- Prefer editing existing files over new abstractions. Small vertical slices that keep the demo working.
- If a Claude API detail is unclear, use the `claude-api` skill rather than guessing SDK shapes.
