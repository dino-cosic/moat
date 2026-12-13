<div align="center">

<img src="src/app/icon.svg" alt="Moat" width="112" height="112" />

### Find what the chains can't do, and the 30 days to do it in.

A plain-words growth plan for independent local shops, built from live web research.

![Next.js 16](https://img.shields.io/badge/Next.js-16-16325C?style=flat-square&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-9CC3E0?style=flat-square&logo=react&logoColor=16325C)
![Claude](https://img.shields.io/badge/Claude-Opus_5.5-FFD23F?style=flat-square&logoColor=16325C)
![Tavily](https://img.shields.io/badge/Tavily-search_%26_extract-F1A7A0?style=flat-square)
![License MIT](https://img.shields.io/badge/license-MIT-16325C?style=flat-square)

<br />

<img src="docs/media/app-flow.gif" alt="Moat app flow: fill in the shop form, get a dated 30-day plan" width="760" />

<sub>Tell it about your shop, get one page: what to do this week, your offer, the next 30 days and who you're up against.</sub>

</div>

---

Moat is a web app for owners of independent local businesses (and people about to open one). The owner answers a few plain questions about their shop. In about a minute they get one page, written for their street and this month:

- **Do this first:** one dated action for the next 7 days.
- **Your area:** who is around (offices, schools, family homes…), when the street is busy, and an hours tip when the signals are clear.
- **Your offer:** one offer only a local shop can make, with an optional neighbor to team up with.
- **Your next 30 days:** 4 to 6 dated local moments (events, closures, "Heads up" threats), each with a post ready to copy.
- **Who you're up against:** up to 8 nearby competitors, tagged Chain, Big player or Local shop, each with cited weaknesses.

Every claim links to the page it came from. Links that were not in the retrieved search results are dropped in code before the page is shown.

Built at the Claude x Tavily Build Day (Chicago, 12 Dec 2026), challenge "Main Street". Product intent is in `PRODUCT.md`. The build spec is in `docs/CHALLENGE.md`.

## How it works

Claude and Tavily split the work. Tavily fetches current web pages (reviews, events, news, what is around the shop). Claude plans, reads and writes.

```
Intake -> Wave A (9 Tavily searches, parallel)
       -> Plan    (Claude, effort low: pick up to 8 competitors, one complaint query each)
       -> Wave B  (one complaint search per competitor, parallel)
       -> Extract (Tavily extract on the top 3 complaint pages, best effort)
       -> Compose (Claude, effort medium: typed JSON via a zod schema)
       -> Verify  (code: drop unretrieved URLs, enforce the 30-day window)
       -> Cache   (data/runs/<hash of intake>.json)
```

- Progress streams to the browser as NDJSON, one `MoatEvent` per line (`step`, `search`, `done`, `error`; see `src/lib/moat-types.ts`).
- Every Tavily search uses `basic` depth. One live run costs about 18 credits and is capped at 22 searches (`MAX_SEARCHES_PER_RUN`).
- Runs are cached by a hash of the normalized intake. The same intake returns instantly and costs nothing. Six runs are committed in `data/runs/` so they also work on a read-only deploy.
- Plain-words rule: the UI never shows "AI", "agent", "query", "tokens" or error codes. The UI word table is in `docs/CHALLENGE.md`.

## Stack

Next.js 16 (App Router, `src/`), React 19, Tailwind v4, TypeScript, zod 4, `@anthropic-ai/sdk`, `@tavily/core`.

Next.js 16 differs from older versions. Read the matching guide in `node_modules/next/dist/docs/` before you use an API you are unsure of.

## Setup

You need an Anthropic API key and a Tavily API key.

```bash
npm install
cp .env.example .env.local      # add ANTHROPIC_API_KEY and TAVILY_API_KEY
npm run smoke                   # both checks should pass
npm run dev                     # http://localhost:3000
```

### Environment variables

| Variable            | Required | Purpose                                                                                                |
| ------------------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `ANTHROPIC_API_KEY` | yes      | Claude API                                                                                             |
| `TAVILY_API_KEY`    | yes      | Tavily search and extract                                                                              |
| `APP_PASSWORD`      | no       | Turns on an HTTP Basic-auth gate for pages and API (any username). Set it on public deploys            |
| `CLAUDE_MODEL`      | no       | Default `claude-opus-5-5`. Try `claude-sonnet-5-5` for speed and cost                                  |
| `CLAUDE_EFFORT`     | no       | `low`, `medium` (default), `high`, `xhigh` or `max`. Applies to the Compose call; Plan is always `low` |

Keys live only in `.env.local` (git-ignored). Never commit or log them.

## Commands

| Command                       | What                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| `npm run dev`                 | App with hot reload                                                                   |
| `npm run moat`                | Run the Moat pipeline in the terminal, live, no cache. Optional: `-- '<intake json>'` |
| `npm run probe`               | Raw Tavily test of the Moat query recipes (no Claude calls, under 30 credits)         |
| `npm run ask -- "question"`   | Run the generic chat agent in the terminal                                            |
| `npm run smoke`               | Verify both API keys                                                                  |
| `npm run check`               | TypeScript + ESLint                                                                   |
| `npm run build` / `npm start` | Production build and server                                                           |

Example intake for `npm run moat`:

```bash
npm run moat -- '{"stage":"running","business":"Corner Cup","category":"coffee shop","location":"Andersonville, Chicago","goal":"More people on weekday mornings","competitors":"Starbucks on Clark St","hours":"Mon-Sat 7-3"}'
```

`npm run moat`, `probe` and live `/api/moat` runs spend Tavily credits (8,000 per builder). Prefer cached runs and the terminal runner while you iterate.

## Routes

| Route              | What                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| `/`                | Moat: landing page, intake form, live progress, result                                                 |
| `/chat`            | The original generic research chat (streaming agent with Tavily tools). Not the product                |
| `POST /api/moat`   | Intake -> NDJSON stream of `MoatEvent`                                                                 |
| `POST /api/agent`  | `{ messages }` (max 40, 20k chars each) -> NDJSON stream of `AgentEvent` (chat)                        |
| `POST /api/report` | `{ question }` -> `{ report, credits }`: typed JSON from the starter                                   |
| `POST /api/search` | `{ query, topic?, timeRange?, maxResults? }` -> `{ sources, credits }`: raw Tavily, always basic depth |

### `POST /api/moat` body

```jsonc
{
  "stage": "running", // "running" | "planning"
  "business": "Corner Cup", // required when running; optional when planning
  "category": "coffee shop", // 2-60 chars
  "location": "Andersonville, Chicago", // "neighborhood, city", 3-100 chars
  "goal": "More weekday mornings", // 3-200 chars
  "competitors": "Starbucks", // optional, comma-separated, max 300
  "hours": "Mon-Sat 7-3", // optional, running only, max 100
}
```

Invalid bodies return `400` with a plain message. Prompts and Tavily options are never taken from the request.

## Project layout

| Path                                  | What                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------- |
| `src/lib/moat.ts`                     | Server-only pipeline: searches, plan, extract, compose, verify, run cache   |
| `src/lib/moat-types.ts`               | Client-safe zod schemas (`Intake`, `MoatResult`) and `MoatEvent`            |
| `src/lib/prompts.ts`                  | `PLAN_PROMPT`, `COMPOSE_PROMPT`, date helpers (time zone `America/Chicago`) |
| `src/lib/tavily.ts`                   | Tavily client, trimmed wrappers, `searchSafe`, `extractSafe`, `withTimeout` |
| `src/lib/config.ts`                   | Model, effort, limits (`MAX_COMPETITORS`, `MAX_SEARCHES_PER_RUN`, timeouts) |
| `src/lib/guard.ts`                    | Request-body validation and limits                                          |
| `src/lib/report-text.ts`              | Plain-text version of a plan, for email and copy                            |
| `src/lib/anthropic.ts`                | Shared Claude client, with server-side safety fallback parameters           |
| `src/proxy.ts`                        | Optional Basic-auth gate (`APP_PASSWORD`)                                   |
| `src/app/api/*/route.ts`              | `moat`, `agent`, `report`, `search` routes                                  |
| `src/components/moat/*`               | Landing, form, progress, result blocks                                      |
| `src/lib/client/useMoat.ts`           | Client hook: posts the intake and folds the NDJSON stream into state        |
| `src/components/Chat.tsx` and friends | The generic chat UI (`/chat`)                                               |
| `data/runs/*.json`                    | Cached runs, keyed by intake hash                                           |
| `scripts/`                            | `moat.mts`, `probe.mts`, `ask.mts`, `smoke.mts`                             |

## Documentation

| File                  | What                                                          |
| --------------------- | ------------------------------------------------------------- |
| `PRODUCT.md`          | Users, purpose, brand voice, principles                       |
| `docs/CHALLENGE.md`   | Build spec: UI words, output schema, pipeline, scope          |
| `docs/TAVILY.md`      | Tavily API cheat sheet and the query recipes Moat uses        |
| `docs/MARKET-DATA.md` | Sourced statistics on small-business AI adoption (landing page) |

## Deploy

```bash
npx vercel            # first time: link the project
npx vercel env add ANTHROPIC_API_KEY && npx vercel env add TAVILY_API_KEY
npx vercel env add APP_PASSWORD   # password-protects the public URL (pages + API)
npx vercel --prod
```

- `/api/moat` and `/api/agent` set `maxDuration = 300`. Your plan's function timeout may cap it lower. A live Moat run takes about a minute or two.
- Without `APP_PASSWORD`, anyone with the URL can spend your Claude and Tavily credits.
- `data/runs/` is bundled with the `/api/moat` function (`next.config.ts`). The deploy file system is read-only, so new runs are served live but not saved.
- `.vercelignore` keeps `.env*` out of uploads.

### Hosted setup on Vercel (Hobby is free, non-commercial use)

1. Import the repo in Vercel. Framework: Next.js, no other settings.
2. Set `REQUIRE_USER_KEYS=1`: visitors paste their own Anthropic and Tavily keys under "API keys", and the server's keys are never used for them. Optionally set `APP_PASSWORD` for a Basic-auth gate.
3. Add the Upstash Redis integration (Vercel Marketplace) so plans are cached across requests. It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Without it, only the committed `data/runs/` demo runs are served from cache.
4. A run takes a few minutes. The routes set `maxDuration = 300`, the Hobby ceiling with Fluid compute, so check that Fluid compute is on.
5. Keys travel in `x-anthropic-key` / `x-tavily-key` headers over HTTPS, are held per request (`src/lib/keys.ts`) and are never stored or logged.

## Contributing

Issues and pull requests are welcome. Run `npm run check` (TypeScript + ESLint) before you open a PR. Live runs spend Tavily credits, so use `npm run moat` or cached runs while you iterate.

## License

[MIT](LICENSE)
