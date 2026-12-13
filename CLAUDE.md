@AGENTS.md

# Claude x Tavily Build Day: hackathon app

Timed build (kickoff 11:30 CT, **submissions 15:00 CT**, demos 15:30). Optimise for a working, demoable app,
not for polish of internals. Read `docs/CHALLENGE.md` first: it holds the challenge and our chosen idea (Moat).

## Stack

- Next.js 16 (App Router, `src/`), React 19, Tailwind v4, TypeScript.
- `@anthropic-ai/sdk` (Claude API) + `@tavily/core` (Tavily search/extract/map/crawl).
- Model `claude-opus-5-5` by default (`src/lib/config.ts`, override with `CLAUDE_MODEL`). Opus 5.5 always thinks:
  never send `thinking: {type: "disabled"}` or `budget_tokens` (400). Control depth with `output_config.effort`.
  Forced `tool_choice` (`any`/`tool`) also 400s: steer from the prompt instead.

## Map

- `src/lib/config.ts`: model, effort, limits (incl. Moat: `MAX_COMPETITORS`, `MAX_SEARCHES_PER_RUN`, timeouts). `src/lib/brand.ts`: app name/tagline.
- `src/lib/moat.ts`: **the product pipeline** (server-only): Wave A searches -> Plan -> Wave B complaint searches -> Extract -> Compose -> Verify, plus the run cache in `data/runs/`.
- `src/lib/moat-types.ts`: client-safe zod schemas (`IntakeSchema`, `MoatResultSchema`) and `MoatEvent`. Never import server code here.
- `src/lib/startup.ts` + `src/app/api/startup/route.ts` + `src/lib/client/useStartup.ts` + `components/moat/StartupBlock.tsx`: optional "Add paperwork to open" research for planning-stage intakes (7 searches + 1 extract, about 8 credits, JSON not stream, cached as `data/runs/startup-<hash>.json`, URLs verified, `STARTUP_PROMPT` in prompts.ts). `npm run startup` runs it in the terminal.
- `src/lib/prompts.ts`: `PLAN_PROMPT`, `COMPOSE_PROMPT` (main lever for output quality), date helpers, and the chat `SYSTEM_PROMPT`. Keep prompts static (cached); per-request facts go in `composeContext()` / `requestContext()`.
- `src/lib/tavily.ts`: Tavily client + compact wrappers (trim results before they reach Claude), `searchSafe`/`extractSafe`/`withTimeout`.
- `src/lib/anthropic.ts`: shared Claude client and `FALLBACK_PARAMS` (spread into every `beta.messages.*` call).
- `src/lib/guard.ts`: zod validation + limits for API bodies. `src/proxy.ts`: optional Basic-auth gate (`APP_PASSWORD`).
- `src/lib/report-text.ts`: plain-text export of a plan.
- `src/app/api/{moat,agent,report,search}/route.ts`: Moat NDJSON stream (the demo), chat agent stream, structured report, raw search.
- `src/app/page.tsx` -> `src/components/moat/*` + `src/lib/client/useMoat.ts`: landing page, intake form, progress, result blocks.
- Starter chat, not the product: `src/app/chat/page.tsx`, `src/components/{Chat,AgentTrace,Markdown}.tsx`, `src/lib/{agent,tools,structured,events}.ts`, `src/lib/client/useAgent.ts`.
- `scripts/`: `moat.mts` (`npm run moat`, live pipeline in the terminal), `probe.mts` (`npm run probe`, raw Tavily recipes), `smoke.mts` (key check), `ask.mts` (chat agent in the terminal).
- Docs: `PRODUCT.md`, `docs/CHALLENGE.md` (spec), `docs/tasks.md`, `docs/TAVILY.md`, `docs/PLAYBOOK.md`, `docs/MARKET-DATA.md`.

## Rules

- Never accept a system prompt or raw Tavily options from the request body; keep them server-side.
- Keys only in `.env.local` (git-ignored). Never log or commit them. Server-only code must not be imported by client components.
- Every Tavily call costs credits (8,000 per builder). Keep `maxResults` small and prefer `basic` depth. One Moat run is about 18 credits; same-intake reruns hit the cache.
- Moat output must stay in plain words for non-technical owners (UI words table in `docs/CHALLENGE.md`). Verify drops any URL not retrieved; keep it that way.
- After changes run `npm run check` (tsc + eslint). Use `npm run moat` (Moat) or `npm run ask` (chat) to iterate on prompts without the UI.
- Prefer editing existing files over new abstractions. Small vertical slices that keep the demo working.
- If a Claude API detail is unclear, use the `claude-api` skill rather than guessing SDK shapes.
