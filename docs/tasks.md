# Moat: implementation tasks

Ordered task list for building Moat. The specs are `docs/CHALLENGE.md` (what to build), `docs/TAVILY.md` (query recipes), `docs/PLAYBOOK.md` (clock, demo safety) and `PRODUCT.md` (users, voice, principles). If this file and `docs/CHALLENGE.md` disagree, `docs/CHALLENGE.md` wins.

## How to use this file

- Do the tasks in order. Each task lists **Files**, **Steps**, **Done when** and a priority tag: **[Must]** (by 14:00 CT), **[Should]** (by 14:40 CT) or **[Polish]**.
- After every task, run `npm run check` (tsc + eslint). It must pass before you start the next task.
- Tick the checkbox when a task is done. Do not start a [Should] task before every [Must] task is done.
- Keep the app working after every task. The existing chat (`/api/agent`, `Chat.tsx`) must keep working too.
- If time runs out, cut in this order: T13 Extract, T15 hours tip, T16 ally, T17 copy buttons, then lower `MAX_COMPETITORS` from 8 to 4. **Never cut:** first move, offer, calendar, citations, plain words.

## Rules for every task

1. **Plain words on screen.** Use the "UI words" table in `docs/CHALLENGE.md`. Never show "AI", "agent", "LLM", "query", "tokens", "schema", "sentiment", "battle card", stack traces or error codes.
2. **Nothing hard-coded** to one business, city or date. The 30-day window, month names and "today" come from `requestContext()` / a `today()` helper per request, in `America/Chicago` (`TIME_ZONE` in `src/lib/prompts.ts`).
3. **Credits.** Every Tavily call is `searchDepth: "basic"`. Keep `maxResults` as given here. One full run must cost no more than about 20 credits. Cache every run.
4. **Claude API on Opus 5.5.** Never send `thinking: {type: "disabled"}`, `budget_tokens` or a forced `tool_choice` (all return 400). Control depth only with `output_config.effort`. Spread `FALLBACK_PARAMS` into every `anthropic().beta.messages.*` call. Copy the call shape from `src/lib/structured.ts`. If an SDK detail is unclear, use the `claude-api` skill; do not guess.
5. **Server-only code** (`anthropic.ts`, `tavily.ts`, `moat.ts`, `fs`) must never be imported by a `"use client"` file. Shared types go in `src/lib/events.ts` or a new client-safe `src/lib/moat-types.ts`.
6. **Keys** stay in `.env.local`. Never log them.
7. **UI work uses the `impeccable` skill.** Load it before you write or change any UI (T7-T11, T15-T21), and follow its guidance for layout, type, color and components. No generic "AI slop": no purple gradients, glassy cards, emoji headers, sparkle icons or template dashboard looks. The target is warm, calm and local, like a neighborhood shop's chalkboard, not a SaaS dashboard (see `PRODUCT.md`).
8. **Next.js 16.** This version differs from older Next.js. Read the relevant guide in `node_modules/next/dist/docs/` before you use an API you are not sure of. `next.config.ts` has `cacheComponents: true`; keep pages that read runtime data inside client components or dynamic route handlers.

## Target file map

| File                                        | New / edit | Purpose                                                             |
| ------------------------------------------- | ---------- | ------------------------------------------------------------------- |
| `scripts/probe.mts`                         | new        | Raw Tavily test of the query recipes (T0)                           |
| `src/lib/moat-types.ts`                     | new        | Client-safe: zod schemas, `Intake`, `MoatResult`, `MoatEvent` types |
| `src/lib/guard.ts`                          | edit       | `MoatBody` intake validation                                        |
| `src/lib/config.ts`                         | edit       | Moat limits (competitors, timeouts, efforts)                        |
| `src/lib/prompts.ts`                        | edit       | `PLAN_PROMPT`, `COMPOSE_PROMPT`, date helpers                       |
| `src/lib/tavily.ts`                         | edit       | `withTimeout`, `searchSafe`                                         |
| `src/lib/moat.ts`                           | new        | Pipeline: queries, plan, search, extract, compose, verify, cache    |
| `src/app/api/moat/route.ts`                 | new        | NDJSON stream of `MoatEvent`                                        |
| `scripts/moat.mts`                          | new        | Run the pipeline in the terminal (`npm run moat`)                   |
| `src/lib/client/useMoat.ts`                 | new        | Client hook: POST intake, fold the NDJSON stream into state         |
| `src/components/moat/*.tsx`                 | new        | Form, progress, result blocks                                       |
| `src/app/page.tsx`, `src/app/chat/page.tsx` | edit / new | Moat at `/`, old chat moved to `/chat`                              |
| `src/lib/brand.ts`                          | edit       | Name "Moat" and tagline                                             |
| `data/runs/*.json`                          | new        | Run cache; the demo run is committed                                |

---

## Phase 0: Check the data (before any pipeline code)

### T0. Tavily probe [Must]

- [x] **Files:** `scripts/probe.mts` (new), `package.json` (add `"probe": "tsx scripts/probe.mts"`).
- **Steps:**
  1. Copy the env loading from `scripts/smoke.mts`. Import `search` from `src/lib/tavily.ts`.
  2. Run these recipes from `docs/TAVILY.md` with `searchDepth: "basic"`, and print for each: the query, then `title | url | first 200 chars of snippet` per result, then credits used.
     - Discovery for one real neighborhood (for example "coffee shop", "Andersonville", "Chicago"): both discovery queries, `maxResults: 8`.
     - Area: both area queries for "The Loop, Chicago" (office) and "Lincoln Square, Chicago" (family), `maxResults: 5`.
     - Complaints for 3 competitors from the discovery output (at least one chain, one local): `"<competitor> <neighborhood> reviews complaints"`, once with and once without `includeDomains: ["reddit.com","yelp.com","tripadvisor.com"]`, `maxResults: 5`.
     - Events for the current and next month (compute the month names, do not hard-code).
  3. Run `npm run probe` once. Total cost must be under 30 credits.
- **Done when:** Write a 5-line finding under "Open decisions" in `docs/CHALLENGE.md`: Do the discovery queries find both chains and locals? Are the Loop and Lincoln Square area results different? Which complaint variant gives usable text (with or without `includeDomains`)? Do the event queries return pages with dates? Tick the "Data source for complaints" decision. If review sites are thin, the complaint query drops `includeDomains` and adds "reddit" to the query text, and the compose prompt labels thin cards "customer sentiment from the web".

---

## Phase 1: Pipeline in the terminal

### T1. Shared types and intake validation [Must]

- [x] **Files:** `src/lib/moat-types.ts` (new), `src/lib/guard.ts`, `src/lib/config.ts`.
- **Steps:**
  1. In `src/lib/moat-types.ts` (imports only `zod`; no server imports), define:
     ```ts
     export const IntakeSchema = z.object({
       stage: z.enum(["running", "planning"]),
       business: z.string().trim().max(80).optional(), // required by the form when running
       category: z.string().trim().min(2).max(60),
       location: z.string().trim().min(3).max(100), // "Andersonville, Chicago"
       goal: z.string().trim().min(3).max(200),
       competitors: z.string().trim().max(300).optional(), // comma-separated
       hours: z.string().trim().max(100).optional(), // running only
     });
     ```
     Add a `.refine`: when `stage === "running"`, `business` is non-empty.
  2. Define `MoatResultSchema` exactly as the "Output schema" in `docs/CHALLENGE.md` (snake_case keys). `ally` and `area.hours_tip` are `.nullable()`. `vs_current` is a string (empty when no hours given). Enums: `area.types[].type` = office|school|family|students|tourist|nightlife|shopping; `kind` = chain|big_player|local; `evidence_strength` = strong|thin; calendar `type` = opportunity|threat. Add `.describe()` hints on fields (for example `first_move.date`: "YYYY-MM-DD within the next 7 days").
  3. Export `type Intake`, `type MoatResult`, and:
     ```ts
     export type MoatStage =
       "plan" | "search" | "extract" | "compose" | "verify";
     export type MoatEvent =
       | { type: "step"; stage: MoatStage; message: string } // human words, shown in the UI
       | { type: "search"; done: number; total: number; found: number }
       | { type: "done"; result: MoatResult; cached: boolean; notes: string[] }
       | { type: "error"; message: string }; // plain words, says what to do
     ```
     `notes` carries plain warnings, for example "Only a little info found for this area. Try your neighborhood, like 'Logan Square, Chicago'."
  4. In `src/lib/guard.ts`, export `MoatBody = IntakeSchema` and use `parseBody` as is. Change the generic `"invalid JSON"` and zod messages only for the Moat route (see T6), not for other routes.
  5. In `src/lib/config.ts` add: `MAX_COMPETITORS = 8`, `SEARCH_TIMEOUT_MS = 10_000`, `EXTRACT_URLS = 3`, `PLAN_EFFORT = "low"`, `COMPOSE_EFFORT = (process.env.CLAUDE_EFFORT ?? "medium")`, `MAX_SEARCHES_PER_RUN = 22`.
- **Done when:** `npm run check` passes. `IntakeSchema.safeParse` rejects a running intake without a business name.

### T2. Date helpers and prompts [Must]

- [x] **Files:** `src/lib/prompts.ts`.
- **Steps:**
  1. Add `today(now = new Date())` returning `YYYY-MM-DD` in `TIME_ZONE`, `addDays(date, n)`, and `monthNames(now)` returning the current and next month with year (for example `["December 2026", "January 2027"]`). All computed per call; no module-level dates.
  2. Leave `SYSTEM_PROMPT` and `requestContext()` unchanged (the chat uses them).
  3. Add a static `PLAN_PROMPT` (no dates or intake inside it, so it caches). Task: given the intake and the two discovery result lists, return up to `MAX_COMPETITORS` direct competitors near the shop. Rules: owner-listed competitors always included; each has `name`, first-guess `kind` (chain = many locations, big_player = delivery app / supermarket / big-box / platform, local = independent; when unsure, local), `complaint_query`. Only names that appear in the results or the owner list. Order: chains and big players first, then locals by closeness.
  4. Add a static `COMPOSE_PROMPT` that contains every rule under "Prompt rules (Compose)", "How we score on Local Impact", "Your area: who's around and when" and "Competitors: check all, mark the big ones" in `docs/CHALLENGE.md`. It must say, in plain instructions:
     - Use only facts in the provided results. Every claim carries a URL copied exactly from the results.
     - Dates only when a source states them; never invent an event date. Calendar: 4 to 6 entries, all dated between today and today+30, at least one `threat`.
     - `first_move`: one action with a date in the next 7 days, timed to the area's busy times.
     - `kind` and `distance_hint` only from sources; empty `distance_hint` rather than a guess. Thin evidence -> `evidence_strength: "thin"`; never fill gaps.
     - Chains and big players: `how_you_win` = where they fall short and how you win. Locals: how you stand apart; never a takedown.
     - Offer: one Only-Local Offer using something a chain structurally cannot do (knows regulars by name, same-day custom orders, partner with the shop next door, show up at the block party, flex hours for a local event). Targets the strongest gap, usually a chain or big player; if none, the strongest local gap. Fits the crowd.
     - Area types only from a cited signal (a named office tower, school, park, university). 2 to 4 `busy_times`, worded as a best read. `hours_tip` only when signals clearly point one way, else null; compare with the owner's hours in `vs_current` gently when given.
     - `ally`: one nearby non-competing independent from the results, with its URL, else null.
     - Planning stage: competitors are "who you'd be up against", the offer is an opening offer, the calendar is the first 30 days (soft-open dates, local events to launch at).
     - Name the street, a real nearby place or a real local event in every block. Reject advice that fits any city.
     - Plain words, short sentences, a helpful neighbor's voice. No jargon or buzzwords ("leverage", "synergy", "engagement"). Every action is free or cheap, under an hour, no tech skills. Post copy sounds like the owner talking to neighbors; at most two hashtags. Short quoted fragments only.
  5. Add `composeContext(intake, now)` that returns the per-request facts: today's weekday and date, the window end date (today+30), the stage and all intake fields. This goes in the user message or a second, uncached system block; never inside `COMPOSE_PROMPT`.
- **Done when:** `npm run check` passes. `monthNames(new Date("2026-12-12T18:00:00Z"))` returns December 2026 and January 2027.

### T3. Safe search wrapper [Must]

- [x] **Files:** `src/lib/tavily.ts`.
- **Steps:**
  1. Add `withTimeout<T>(p: Promise<T>, ms: number): Promise<T>` (rejects after `ms`).
  2. Add `searchSafe(args)`: calls `search` inside `withTimeout(…, SEARCH_TIMEOUT_MS)`, forces `searchDepth: "basic"`, and never throws. It returns `{ query: args.query, sources, credits, ok }` with `sources: []` and `ok: false` on failure.
  3. Add `extractSafe(urls, query)` the same way (never throws, empty pages on failure).
- **Done when:** `npm run check` passes. Existing `search`/`extract` callers are unchanged.

### T4. The pipeline: `src/lib/moat.ts` [Must]

- [x] **Files:** `src/lib/moat.ts` (new, server-only).
- **Signature:** `export async function runMoat(intake: Intake, emit: (e: MoatEvent) => void, signal?: AbortSignal): Promise<MoatResult>`.
- **Steps** (each stage emits one `step` event with human words built from the intake, for example "Looking up bakeries near Andersonville…", "Reading what customers say about Starbucks…", "Checking what's happening in Andersonville in the next 30 days…", "Writing your plan…"):
  1. **Split the location** into `neighborhood` and `city` on the last comma (if no comma, both use the whole string).
  2. **Wave A, templated, in parallel** (`Promise.allSettled` over `searchSafe`), using the recipes in `docs/TAVILY.md`:
     - discovery 1: `"<category> <neighborhood> <city>"`, `maxResults: 8`
     - discovery 2: `"<category> chain OR delivery near <neighborhood> <city>"`, `maxResults: 8`
     - area 1: `"<neighborhood> <city> neighborhood guide residents offices"`, `maxResults: 5`
     - area 2: `"<neighborhood> <city> schools OR university OR park OR office buildings"`, `maxResults: 5`
     - events: `"<neighborhood> <city> events <month 1>"` and `"… <month 2>"` from `monthNames()`, `topic: "general"`, `maxResults: 5`
     - news: `"<neighborhood> <city> opening OR closing"`, `topic: "news"`, `timeRange: "month"`, `maxResults: 5`
     - threats: `"<neighborhood> construction OR permit OR new <category>"`, `topic: "news"`, `timeRange: "month"`, `maxResults: 5`
     - ally [Should, see T16]: `"independent shops <neighborhood> <city>"`, `maxResults: 5`
       Emit a `search` event as each call settles.
  3. **Plan** (one Claude call, `effort: PLAN_EFFORT`, `PLAN_PROMPT`, zod output `{ competitors: [{ name, kind, complaint_query }] }`, max 8) given the intake and the two discovery result lists (title, url, snippet only). Wrap in try/catch with a 25 s timeout. **Fallback in code** on any failure: owner-listed competitors (split on commas) plus the first discovery result titles not equal to the business name, cut to `MAX_COMPETITORS`, `kind: "local"`, query `"<name> <neighborhood> <city> reviews complaints"`. Always merge in owner-listed competitors and dedupe by lower-cased name.
  4. **Wave B:** one complaint search per competitor, in parallel, with `search` events. Per T0: `"<competitor> <neighborhood> <city> reviews complaints"`, `maxResults: 5`, **no `includeDomains`** (it drifts to other towns). `COMPOSE_PROMPT` must say: ignore results about another location of the same brand; chain-wide complaints are allowed when worded as "customers of this chain say". Never exceed `MAX_SEARCHES_PER_RUN` in the whole run.
  5. **Extract** [Should, see T13]: leave a clearly marked hook here; skip it in the Must version.
  6. **Compose** (one Claude call, `effort: COMPOSE_EFFORT`, `COMPOSE_PROMPT` as a cached system block, `composeContext()` + results in the user message, `betaZodOutputFormat(MoatResultSchema)`, `max_tokens: 16000`). Copy the call and error handling from `structuredReport` in `src/lib/structured.ts`. Pass results grouped by purpose (`discovery`, `area`, `events`, `news`, `threats`, `ally`, and `complaints` keyed by competitor), each item `{ title, url, snippet, publishedDate }`.
  7. **Verify** in code (`verifyResult(result, retrievedUrls, today)`), and return `notes` for the UI:
     - Normalize URLs for comparison: lower-case host, drop `#fragment` and a trailing `/`.
     - `battle_cards[].evidence`: drop items whose URL was not retrieved. A card left with no evidence keeps its place with `evidence_strength: "thin"`. Sort cards: chain and big_player first, keep Claude's order within each group. Cap at `MAX_COMPETITORS`.
     - `area.types`: drop items with an unretrieved URL. `offer.based_on`: keep retrieved URLs only. `offer.ally`: set to null if its URL was not retrieved.
     - `calendar`: drop entries whose `source_url` was not retrieved or whose `date` is before today or after today+30. Sort by date.
     - `first_move.date`: if it is not a valid date within today..today+7, set it to tomorrow.
     - Add a note when: fewer than 2 cards remain, the calendar has fewer than 4 entries, or there is no `threat` entry. Notes are plain words and say what to try (usually a more specific neighborhood).
  8. Emit `step` events for compose and verify. Return the verified result. Check `signal?.aborted` between stages and stop early if set.
- **Done when:** `npm run check` passes and T5 runs end to end.

### T5. Terminal runner [Must]

- [x] **Files:** `scripts/moat.mts` (new), `package.json` (add `"moat": "tsx scripts/moat.mts"`).
- **Steps:** Load env like `scripts/smoke.mts`. Read a JSON intake from `argv[2]` or use a default example (running coffee shop in "Andersonville, Chicago"). Print each event as one line, then the result JSON, total Tavily credits and the elapsed seconds.
- **Done when:** `npm run moat` finishes in under about 90 s and prints a result where: every evidence/calendar/area URL appears in the retrieved set; the calendar has 4-6 dated entries in the window with at least one `threat`; at least one card is `chain` or `big_player` (if any exist nearby); the first move is dated within 7 days; no generic advice. Fix the worst output in the prompts before moving on.

### T6. Run cache and API route [Must]

- [x] **Files:** `src/lib/moat.ts`, `src/app/api/moat/route.ts` (new), `next.config.ts`.
- **Steps:**
  1. **Cache** in `moat.ts`: key = first 16 hex chars of `sha256(JSON.stringify(normalized intake))`, where normalization lower-cases and trims each field and drops empty optional fields. Path `data/runs/<key>.json` (from `process.cwd()`). Stored value: `{ intake, result, notes, createdAt }`.
     - `getCachedRun(intake)` reads the file; returns null if missing or unparseable.
     - `saveRun(...)` writes it inside try/catch and ignores errors (the deploy is read-only).
  2. **Route** `POST /api/moat`, `export const maxDuration = 300`. Copy the stream setup from `src/app/api/agent/route.ts` (the `open` flag, abort handling, NDJSON encoding, headers) and emit `MoatEvent`s.
     - Validate with `parseBody(req, MoatBody)`. On a bad body return 400 with a plain message: "Please fill in what kind of shop it is, where it is, and your goal."
     - Cache hit: emit one `step` ("Found the plan we made for you earlier…") and a `done` event with `cached: true`, immediately.
     - Miss: `runMoat`, then `saveRun`, then `done` with `cached: false`.
     - On error, map to plain words and emit `error`. Examples: Claude auth or Tavily key errors -> "Something is wrong on our side. Please try again in a minute."; rate limit -> "We're a bit busy. Please try again in a minute."; anything else -> "We couldn't finish your plan. Try again, or make the neighborhood more specific, like 'Logan Square, Chicago'." Log the real error with `console.error` (no keys).
  3. In `next.config.ts` add `outputFileTracingIncludes: { "/api/moat": ["./data/runs/**/*"] }` so committed runs ship with the deploy. Check the option name in `node_modules/next/dist/docs/app/api-reference/config/next-config-js/output.md` first.
- **Done when:** `curl -N -X POST localhost:3000/api/moat -H 'content-type: application/json' -d '<intake>'` streams `step`/`search` lines then `done`. A second identical call returns `done` with `cached: true` in under 1 s. A bad body returns 400 with the plain message.

---

## Phase 2: UI

**Before T7, load the `impeccable` skill** and use it for every UI task in this phase and in Phase 3. Read `PRODUCT.md` first: it gives the skill the users, voice and principles. Set the brand tokens in `globals.css` once, through the skill, at the start of this phase, so every component is designed with them from the start rather than restyled at the end. No generic AI look (see rule 7).

Phone first: one column (`max-w-xl mx-auto`), body text at least 16 px, tap targets at least 44 px tall, no hover-only controls. Use the tokens in `globals.css` (`bg-card`, `border-border`, `text-muted`, `accent`). Every label comes from the "UI words" table.

### T7. Brand and routes [Must]

- [x] **Files:** `src/lib/brand.ts`, `src/app/page.tsx`, `src/app/chat/page.tsx` (new).
- **Steps:** Set `APP_NAME = "Moat"` and `APP_TAGLINE = "Find what the chains can't do, and the 30 days to do it in."`. Move the current `page.tsx` content (header + `<Chat />`) to `src/app/chat/page.tsx` unchanged. Make `src/app/page.tsx` render the header and a new `<MoatApp />` client component (T9).
- **Done when:** `/` shows the Moat header; `/chat` still works as before.

### T8. Client hook `useMoat` [Must]

- [x] **Files:** `src/lib/client/useMoat.ts` (new, `"use client"`, imports types only from `moat-types.ts`).
- **Steps:** State: `status: "idle" | "running" | "done" | "error"`, `steps: {stage, message}[]`, `searched: {done, total}`, `result`, `notes`, `cached`, `error`. `run(intake)` POSTs to `/api/moat` and reads the NDJSON stream the same way `useAgent.ts` does (reader, buffer, split on `\n`, `JSON.parse` per line). A non-OK response shows its `error` text. `reset()` aborts any run and returns to idle. On a network failure, set a plain error: "We lost the connection. Please try again."
- **Done when:** `npm run check` passes.

### T9. Intake form [Must]

- [x] **Files:** `src/components/moat/MoatApp.tsx` (new; holds `useMoat` and switches form / waiting / result), `src/components/moat/IntakeForm.tsx` (new).
- **Steps:**
  1. Lead line: "Tell us about your shop. In about a minute you get one offer, a 30-day plan and posts ready to share."
  2. A two-option switch (two big buttons, not a dropdown): "I already run a business" (`running`) / "I'm thinking of opening a business" (`planning`).
  3. Fields, each with a plain label and an example placeholder: Business name (hidden or marked optional when planning), "What kind of shop?" (`bakery`), "Where? Neighborhood and city" (`Andersonville, Chicago`), "What do you want most right now?" (`More people on weekday mornings` / for planning `Find the gap to open into`), "Who do you compete with? (optional)" (`Starbucks on Clark St, Uber Eats`), and for running only "When are you open? (optional)" (`Mon-Sat 7-3`).
  4. One big button: "Show me my plan". Validate on the client with `IntakeSchema` and show plain field messages.
- **Done when:** On a 375 px wide window the form is one column, readable, and submits.

### T10. Waiting view [Must]

- [x] **Files:** `src/components/moat/Progress.tsx` (new).
- **Steps:** Show "This takes about a minute." and the `steps` list in order, the latest one marked as in progress, the earlier ones ticked. Show "Looked at X of Y pages" from `search` events in small text. No spinner-only screen, no technical words.
- **Done when:** During a live run the steps read like a person working.

### T11. Result blocks [Must]

- [x] **Files:** `src/components/moat/Result.tsx` plus one small component per block (`FirstMove`, `AreaBlock`, `OfferBlock`, `CalendarBlock`, `CompetitorCards`, `SourceLink`).
- **Order on the page:** Do this first -> Your area -> Your offer only a local shop can make -> Your next 30 days -> Who you're up against. Lead with what to do.
- **Steps:**
  1. `SourceLink`: a small "Where we found this" link, `target="_blank" rel="noopener noreferrer"`, showing the site's host name. Put one on every claim that has a URL.
  2. **Do this first (this week):** the action in large text and the date as a friendly weekday ("Tuesday, Dec 15").
  3. **Your area:** the summary; "Who's around" tags with plain names (office -> "Office area", school -> "Schools nearby", family -> "Family homes", students -> "Students nearby", tourist -> "Visitors and tourists", nightlife -> "Evening crowd", shopping -> "Shopping street"), each with its signal and source link; "When your street is busy" lines; the line "This is our best read from what's around, not foot-traffic counts." For `planning`, render this block first, before "Do this first".
  4. **Your offer only a local shop can make:** headline, description, why it works, source links from `based_on`. Ally shown in T16.
  5. **Your next 30 days:** entries by date: date, hook with source link, action, post text. `threat` entries get a "Heads up" label and a warm warning style (amber background, not red alarm). Copy buttons come in T17; until then show the post text in a quoted box.
  6. **Who you're up against** (planning: "Who you'd be up against"): one card per competitor with its tag ("Chain" and "Big player" in a red-ish tag, "Local shop" neutral), `distance_hint` when present, weakness, evidence snippets each with a source link, and the `how_you_win` line labeled "How you win" (chain, big player) or "How you stand apart" (local). Thin cards show "Only a little info found on this one".
  7. **Notes** from the `done` event in a calm box above the footer.
  8. **Footer:** "We searched the web just now and wrote this for you. Check the links, you know your street best." and a big "Start over" button (`reset()`).
- **Done when:** A real run renders all five blocks in order on a 375 px window with no horizontal scroll, and every claim has a working source link.

### T12. Must checkpoint and first deploy [Must, 13:50-14:00]

- [ ] **Steps:** `npm run check` and `npm run build` pass. Run the full flow in the browser twice: a new intake (live) and the same intake again (cached, instant). Grep the components for banned words (`grep -rniE "\bai\b|agent|query|token|schema|sentiment|llm" src/components/moat`) and fix any visible hits. Deploy once (README "Deploy"), with `APP_PASSWORD` set, and run one example on the deployed URL.
- **Done when:** The Must list in `docs/CHALLENGE.md` "Scope" is all true on the deployed URL. **Feature freeze for Must.**

---

## Phase 3: Should items

### T14. Demo run, committed [Should, first]

- [ ] **Steps:** With the product owner, pick the real independent business for the demo (CHALLENGE "Open decisions"). Run it through the UI. Fix the worst output in `COMPOSE_PROMPT` (not in code), delete its cache file, rerun until it is good. Commit `data/runs/<key>.json`. Tick the demo-business decision in `docs/CHALLENGE.md`.
- **Done when:** On the deployed URL the demo intake returns instantly from the cache.

### T18. One-click examples [Should]

- [x] **Files:** `src/components/moat/IntakeForm.tsx`.
- **Steps:** Below the button, 3 example buttons in different cities and categories, one of them `planning`. For example: running coffee shop in "The Loop, Chicago"; running bakery in "Park Slope, Brooklyn"; planning bookshop in "Mission District, San Francisco". A tap fills the form and runs it. Run each once and commit their cache files so they are instant and free.
- **Done when:** A first-time visitor gets a full result with one tap.

### T19. Plain errors, thin and partial results [Should]

- [x] **Steps:** Check that every failure shows plain words and a next step: empty or bad fields, a vague location (few cards -> the note from T4 step 7), one Tavily call timing out (the run still finishes), Claude failure (the error event from T6), a lost connection (T8). Each error view has a "Try again" and a "Start over" button and keeps the form values.
- **Done when:** Forcing each case (for example a wrong `TAVILY_API_KEY` locally, or location "Chicago") shows a plain message and no stack trace.

### T20. Planning-stage framing [Should]

- [x] **Steps:** Confirm the planning labels in the UI ("Who you'd be up against", "Your opening offer", "Your first 30 days", area block on top) and that `COMPOSE_PROMPT` produces opening-focused content (soft-open dates, local events to launch at, the gap to open into).
- **Done when:** The planning example reads as advice for someone choosing what and when to open.

### T15. "When are you open?" and the hours tip [Should]

- [x] **Steps:** The field is already in the form (T9); make sure it reaches `composeContext`. In `AreaBlock`, render "Hours worth thinking about": suggestion, why, and `vs_current` when present. Render nothing when `hours_tip` is null.
- **Done when:** An office-area example with hours "Mon-Sun 8-6" gets a gentle hours tip; a mixed area gets none.

### T16. Main Street ally [Should]

- [x] **Steps:** Make sure the ally search runs in wave A and its results reach compose. In `OfferBlock`, render "A neighbor to team up with": name, idea, source link. Hide it when `ally` is null.
- **Done when:** The demo run shows a real nearby non-competing shop with a working link.

### T17. Copy buttons [Should]

- [x] **Files:** `src/components/moat/CopyButton.tsx` (new).
- **Steps:** A big "Copy" button under every calendar post. Use `navigator.clipboard.writeText`; if it fails, select the text so the owner can copy by hand. Show "Copied!" for 2 s. Tap target at least 44 px.
- **Done when:** Copy works on a phone browser and on the laptop.

### T13. Extract on top complaint URLs [Should, first to cut]

- [x] **Steps:** In the extract hook from T4 step 5: take the top `EXTRACT_URLS` (3) complaint URLs by score, call `extractSafe(urls, "customer complaints")` with a 10 s timeout, emit a `step` ("Reading the most useful reviews closely…"), and pass the page content (already clipped by `EXTRACT_CHARS_PER_URL`; lower it to 4000 for this use) to compose next to the complaint results. Add extracted URLs to the retrieved set.
- **Done when:** The run still finishes in about 90 s and costs at most 1 extra credit.

---

## Phase 4: Look and demo

### T21. Visual pass [Polish]

- [x] Only after every Must and the chosen Should items work. Run the `impeccable` skill again on the whole Moat page as a review and polish pass (the components were already built with it in Phase 2): warm, friendly, calm, not a dashboard, no dark "AI" look. Keep one column and the tap-target sizes. Do not change data flow or labels. Run `npm run check` and the cached demo run afterwards.

### T22. Demo prep [Must]

- [ ] Run `/demo-prep`. Warm the cache for the demo input and the 3 examples on the deployed URL; note the live runtime. Rehearse the 3-minute script in `docs/CHALLENGE.md` twice. Record a backup screen video of a good run. Submit before 15:00 CT.
- Slow on stage: set `CLAUDE_EFFORT=low` or `CLAUDE_MODEL=claude-sonnet-5-5` (see `docs/PLAYBOOK.md` "Knobs").

---

## Final acceptance checklist

- [ ] Form asks plain questions, has the running/planning switch, examples, one button. No settings, no login (except the optional deploy password).
- [ ] Progress shows human steps and "This takes about a minute."
- [ ] Result order: Do this first, Your area, Your offer, Your next 30 days, Who you're up against (planning: area first).
- [ ] Up to 8 competitor cards, tagged Chain / Big player / Local shop, chains and big players first, thin cards labeled.
- [ ] Calendar has 4-6 dated entries inside today..today+30, at least one "Heads up".
- [ ] Every claim has a "Where we found this" link, and every link was in the retrieved results (verified in code).
- [ ] First move is dated within 7 days and names a real local place or event.
- [ ] Area tags each have a source; busy times are worded as a best read; hours tip only when clear.
- [ ] No banned words on screen; errors are plain and say what to do.
- [ ] Works at 375 px wide; tap targets at least 44 px; nothing hover-only.
- [ ] Same intake twice returns the cached run instantly; demo and example runs are committed in `data/runs/`.
- [ ] `/chat` still works. `npm run check` and `npm run build` pass. One live run costs about 20 Tavily credits or less.
