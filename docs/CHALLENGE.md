# Moat: build spec

The one doc to build from. Tavily details: `docs/TAVILY.md`. Clock and demo: `docs/PLAYBOOK.md`.

## The challenge

> **Main Street** - Help locals build a business and compete locally.

**Fit:** two halves, and Moat covers both.

- **Build a business:** someone planning to open (or just opened) gets the local gaps worth opening into and a first 30 days of moves.
- **Compete locally:** an owner already running sees every nearby competitor, with chains and big players marked, cited weaknesses for each, and an offer that beats them.

One intake switch (`stage`: running / planning) changes the framing; the pipeline is the same.

## Judging, in priority order

1. **Local Impact (weighted most).** Does it help a real independent business, in a real neighborhood, this week?
2. **It must work.** A live demo that runs the first time.
3. **Claude and Tavily.** Each does what the other cannot.
4. **Demo clarity.** A judge gets the story in three minutes.

Every decision today goes to Local Impact first. When in doubt, ask two questions: "does this make the output more specific to this street, this month?" and "could a busy bakery owner who has never used AI get it without help?"

## Made for owners, not tech people (applies to everything below)

Our users run a shop all day. Many have never used an AI tool and some distrust it. Impact only counts if they can use it alone, on a phone, in two minutes. That makes this part of Local Impact, not polish.

- **Plain words everywhere.** No "AI agent", "LLM", "query", "tokens", "battle card", "incumbent", "schema", "sentiment". Write like a helpful neighbor. Aim for short sentences a 12-year-old can read.
- **Ask, don't configure.** The form asks plain questions with example answers in the field. No settings, no model or effort choices, no login.
- **Show the work in human terms.** Progress reads like a person working: "Looking up coffee shops near Andersonville…", "Reading what customers say about Starbucks on Clark St…", "Checking what's happening in your neighborhood in the next 30 days…". Say up front it takes about a minute.
- **Make AI trustworthy, not magic.** Every claim has a "Where we found this" link. One honest line on the result: "We searched the web just now and wrote this for you. Check the links, you know your street best." When we found little, say so plainly.
- **Things they can do today, for free.** Every action takes under an hour and needs no paid tools or tech skills: a chalkboard sign, an Instagram or Facebook post, a note to the shop next door, a flyer.
- **Copy, don't create.** Each post is ready to paste, in a warm owner's voice, with a big "Copy" button.
- **Errors say what to do.** "We couldn't find much for 'Chicago'. Try your neighborhood, like 'Logan Square, Chicago'." Never a stack trace or a code.
- **Easy on a phone.** Big tap targets, large readable text, one column, nothing hidden behind hover.

### UI words (internal name -> what the owner sees)

| Internal                  | On screen                                                 |
| ------------------------- | --------------------------------------------------------- |
| `first_move`              | Do this first (this week)                                 |
| `battle_cards`            | Who you're up against                                     |
| `kind: chain`             | Chain (red-ish tag)                                       |
| `kind: big_player`        | Big player (same tag style)                               |
| `kind: local`             | Local shop (neutral tag)                                  |
| `evidence`                | Where we found this                                       |
| `evidence_strength: thin` | "Only a little info found on this one"                    |
| `area`                    | Your area                                                 |
| `area.types`              | Who's around (Office area, Schools nearby, Family homes…) |
| `area.busy_times`         | When your street is busy                                  |
| `area.hours_tip`          | Hours worth thinking about                                |
| `offer`                   | Your offer only a local shop can make                     |
| `ally`                    | A neighbor to team up with                                |
| `calendar`                | Your next 30 days                                         |
| `type: threat`            | Heads up                                                  |
| `stage: planning`         | I'm thinking of opening a business                        |
| `stage: running`          | I already run a business                                  |

## The idea

_For **people running or starting an independent local business**, who need **to know who they're up against nearby, what those competitors (especially the chains) keep failing at, and when to act**, **Moat** turns competitor customer complaints plus a dated calendar of local moments into an Only-Local Offer and ready-to-post copy, using live web data._

**Moat. Find what the chains can't do, and the 30 days to do it in.**

The owner never needs the word "AI" to use it. In the UI the promise is: "Tell us about your shop. In about a minute you get one offer, a 30-day plan and posts ready to share."

1. **Built from customer complaints, not generic tips.** Every weakness is cited ("reviews mention 40-minute waits at the chain on Elm St").
2. **Time-bound to the neighborhood.** A dated calendar of the next 30 days: events, closures, openings, school breaks, and threats (construction, a new chain permit).
3. **Fits the area.** Reads who is around and when (office crowd on weekdays, families on weekends, school runs) and shapes the offer, the plan and, when useful, the opening hours to it.
4. **Ends in action.** An offer, a calendar, and copy to post today.

## Competitors: check all, mark the big ones

- **Check every direct competitor nearby**, not only chains: other independents, chains, and big players (delivery apps, supermarkets, big-box stores, franchises, online giants that serve the area). Cap at **8** for cost and speed; owner-listed competitors always count.
- **Mark each one** with `kind`: `chain` (a brand with many locations), `big_player` (delivery app, supermarket, big-box, platform), or `local` (independent, one or a few locations). Claude decides from the search results; when unsure, `local`.
- **Same treatment, different tone.** Every competitor gets a complaint search and cited weaknesses. For chains and big players the angle is "where they fall short and how you win". For local independents it is "how you stand apart" and never a takedown: they are neighbors, sometimes the ally.
- **Order:** chains and big players first (the Main Street story, and the most complaint data), then locals by how close and direct they are.
- **The offer** still targets the strongest gap, usually from a chain or big player. If there are none nearby, it targets the strongest gap among locals.
- **Thin is fine.** A small local shop may have little online. Show the card with "Only a little info found on this one" rather than drop it.

## Your area: who's around and when

The same business does well or badly depending on the street. A coffee-and-bagel shop in a financial district lives on weekday mornings and can close on weekends; a bakery near family homes lives on Saturday mornings. Moat reads the area and uses it.

- **Area types** (one or more, each with the signal and source that shows it):
  - `office`: downtown, financial district, business park, coworking, office towers.
  - `school`: elementary or high schools nearby (school-run peaks, after-school crowd, closed in school breaks).
  - `family`: residential streets, family homes, parks, playgrounds (weekend and late-afternoon peaks).
  - `students`: a university or college (late hours, cheap deals, empty in breaks).
  - `tourist`: attractions, hotels, museums (weekends, holidays, season).
  - `nightlife`: bars, theaters, venues (evenings, late weekends).
  - `shopping`: a retail strip or mall (weekend afternoons).
- **When the street is busy:** 2 to 4 plain lines like "Weekday mornings 7-10: office workers" or "Saturday mornings: families heading to the park". This is our best read from what's around, not foot-traffic data; the UI says so.
- **Hours worth thinking about (only when helpful):** if the area clearly fits a pattern, suggest hours or days with a one-line why. "Most of your street is offices. Open 6:30am-2pm on weekdays; Saturdays may not pay off. Try one catering Saturday instead." If the owner gave their current hours, point out the mismatch gently. If the area is mixed or the signals are weak, skip the tip: no advice is better than a wrong one.
- **It shapes everything else.** The offer fits the crowd (commuter punch card for offices, kids' Saturday for families). "Do this first" and posts are timed for when the crowd is there (post at 7am on a weekday, not Sunday night). Calendar entries respect it (school winter break = fewer school-run customers, more family daytime).
- **Planning stage:** this is the most useful part for someone choosing what to open, or when to be open, so it shows near the top.

## How we score on Local Impact (build these in, not just say them)

- **Name the street.** Every output block mentions the neighborhood, a real nearby place, or a real local event. Generic advice that would fit any city is a bug: the prompt must reject it.
- **Only-Local means only local.** The offer must use something a chain structurally cannot do: know regulars by name, same-day custom orders, partner with the shop next door, show up at the block party, flex hours for a local event.
- **Main Street ally (Should).** Suggest one nearby non-competing independent to cross-promote with, from search results, with a source link. This keeps money on the street and is the strongest "community" moment in the demo.
- **Fits the street's rhythm.** Offer, posts and hours follow who is around and when (see "Your area").
- **First move this week.** One concrete action with a date in the next 7 days, at the top of the result.
- **Season fits.** The window is always today + 30 days, computed per request (`requestContext()`), never hard-coded. Today (Dec 12) that is holiday "shop local" season.
- **Real business, real neighborhood.** It must work for any business anyone types in, in any city. For the demo we pick one real independent later (see Open decisions).

## Input

Intake form:

- **Stage:** "I run this business" or "I'm planning to open it".
- **Business name** (optional when planning), **category** (for example "bakery"), **neighborhood + city**.
- **One goal** (for example "more weekday foot traffic" or "find the gap to open into").
- Optional **known competitors** (comma-separated). A cheap quality boost: owners know who they fight.
- Optional **"When are you open?"** (free text, for example "Mon-Sat 7-3"). Only for running businesses. Lets Moat point out hours that don't fit the area.

When `stage = planning`, the competitor list becomes "Who you'd be up against", the offer becomes the opening offer, and the calendar becomes the first 30 days (soft-open dates, local events to launch at).

## Usable by anyone, not just our demo

- Nothing hard-coded to one business, city or date. Every place name comes from the intake or the search results.
- Empty state: 3 one-click examples in different cities and categories (one `planning`), so a first-time visitor sees value without typing.
- Thin results never break the page: show what was found, mark cards `thin`, and tell the user which field to sharpen (usually the neighborhood).
- Works on a phone: owners will open the link on their phone behind the counter.
- Public link is safe to share: cache by intake hash, server-side limits on queries per run (`src/lib/guard.ts`, `MAX_SEARCHES_PER_RUN`), optional `APP_PASSWORD` gate if credits run low.

## Output: one page

1. **First move this week** (one line, dated, top of page).
2. **Your area.** Who's around (tags like Office area, Schools nearby, Family homes, each with its source), when the street is busy, and an hours tip when there is a clear one.
3. **Who you're up against (up to 8).** Every nearby competitor, each tagged Chain / Big player / Local shop, chains and big players first. One or two cited weaknesses each, source links, a "how you win" (chains, big players) or "how you stand apart" (locals) line. If evidence is thin, the card says so.
4. **The Only-Local Offer.** One specific offer that exploits the strongest gap, with a one-sentence rationale and an optional Main Street ally.
5. **30-day Local Moments calendar.** 4 to 6 dated entries: local hook (source linked), action, copyable post. At least one is `threat`.

### Output schema (zod in code; snake_case JSON)

```json
{
  "first_move": { "date": "YYYY-MM-DD", "action": "" },
  "area": {
    "summary": "",
    "types": [
      {
        "type": "office|school|family|students|tourist|nightlife|shopping",
        "signal": "",
        "url": ""
      }
    ],
    "busy_times": [{ "when": "", "who": "" }],
    "hours_tip": { "suggestion": "", "why": "", "vs_current": "" }
  },
  "battle_cards": [
    {
      "competitor": "",
      "kind": "chain|big_player|local",
      "why_this_kind": "",
      "weakness": "",
      "evidence": [{ "snippet": "", "url": "" }],
      "evidence_strength": "strong|thin",
      "how_you_win": "",
      "distance_hint": ""
    }
  ],
  "offer": {
    "headline": "",
    "description": "",
    "why_it_works": "",
    "ally": { "name": "", "idea": "", "url": "" },
    "based_on": ["url"]
  },
  "calendar": [
    {
      "date": "YYYY-MM-DD",
      "hook": "",
      "type": "opportunity|threat",
      "action": "",
      "copy": "",
      "source_url": ""
    }
  ]
}
```

`ally` and `area.hours_tip` are nullable. `vs_current` is empty when the owner gave no hours.

## Pipeline (2 Claude calls, not 3: latency is the demo risk)

Order in code: Wave A searches (9, parallel) -> Plan -> Wave B complaint searches -> Extract -> Compose -> Verify. Plan runs after Wave A so it can read the two discovery searches.

| Stage   | Does                                                                                                                                                                                                                                                                                                   | Where                                                |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Intake  | Validate `{stage, business?, category, location, goal, competitors?, hours?}`                                                                                                                                                                                                                          | `src/lib/guard.ts`                                   |
| Plan    | Runs after Wave A. Claude (`effort: low`, 25 s timeout) reads the intake and the two discovery results and returns JSON: up to 8 competitors (owner's list always included, each with a first-guess `kind`) and one complaint query per competitor. On failure, fall back to templated queries in code | `src/lib/moat.ts`, prompt in `src/lib/prompts.ts`    |
| Search  | Wave A: 9 templated searches in parallel (2 discovery, 2 area, 2 events, news, threats, ally). Wave B: one complaint search per planned competitor. `Promise.allSettled`, per-call timeout ~10 s, partial results OK, at most `MAX_SEARCHES_PER_RUN` (22). Query recipes: `docs/TAVILY.md`             | `src/lib/tavily.ts`, `src/lib/moat.ts`               |
| Extract | Best effort on the top 3 complaint URLs by score (first on the cut list)                                                                                                                                                                                                                               | `src/lib/tavily.ts`, `src/lib/moat.ts`               |
| Compose | One Claude call (`effort: medium`) with the zod schema above, given today's date and the trimmed results                                                                                                                                                                                               | `src/lib/moat.ts` (copy the `structured.ts` pattern) |
| Verify  | In code: drop any claim whose URL is not in the retrieved set; drop calendar entries outside the 30-day window; clamp `first_move` to the next 7 days; add plain-words notes when results are thin                                                                                                     | `src/lib/moat.ts`                                    |
| Stream  | One NDJSON `MoatEvent` per line: `step` (human words), `search` (done/total/found counts), `done` (result, `cached`, notes), `error`                                                                                                                                                                   | `src/lib/moat-types.ts`, `src/app/api/moat/route.ts` |
| Cache   | Write each run to `data/runs/<hash of normalized intake>.json`; serve a hit instantly. Committed runs also work on a read-only deploy (saving is skipped silently there)                                                                                                                               | `src/lib/moat.ts`                                    |

The NDJSON route pattern is shared with the starter. The generic chat (`/api/agent`, page `/chat`) stays as is; it is not the demo.

### Prompt rules (Compose)

- Use only facts in the retrieved content. A source URL on every claim.
- Dates only when a source states them. Never invent an event date.
- `kind` and `distance_hint` (e.g. "on Clark St") only from what the sources show; leave `distance_hint` empty rather than guess.
- Thin evidence: say so (`evidence_strength: "thin"`), do not fill the gap.
- Area types only from a cited signal (a named office tower, school, park, university). Busy times are reasoned from those signals and worded as a best read. Give `hours_tip` only when the signals clearly point one way; otherwise null.
- Fit the offer, first move and post timing to the area's busy times.
- Short quoted fragments only; paraphrase the rest.
- No advice that would fit any neighborhood. Name the place.
- Plain language for a busy owner: short sentences, no marketing or tech jargon, no buzzwords ("leverage", "synergy", "engagement").
- Every action is free or cheap, takes under an hour, and needs no tech skills.
- Post copy sounds like the owner talking to neighbors, not like an ad agency. No hashtag walls; at most two.

## Why it needs Tavily + Claude (say this in the demo)

- **Tavily:** this month's complaints, events and news, and what is actually on the street (offices, schools, parks). None of it is in training data.
- **Claude:** plans the queries, turns scattered complaints into one gap, reads the area's rhythm, picks the offer, suggests hours, writes dated copy. Tavily alone returns links; Claude alone invents facts.
- The progress stream shows both.

## UI

One page, one column, phone first. Use the on-screen words from the table above.

1. **Form:** 4 plain questions plus the "I run / I'm thinking of opening" switch, an optional "When are you open?", example answers as placeholders, one big button ("Show me my plan"). One-click examples below it.
2. **Waiting:** "This takes about a minute" and the human-readable progress steps.
3. **Result, in this order:** Do this first, Your area (tags, busy times, hours tip; for `planning` this is the main section), Your offer (with the neighbor to team up with), Your next 30 days (Heads up entries in a distinct warm warning style), Who you're up against (chains and big players first, each with its tag). Lead with what to do, not with analysis.
4. **On every claim:** a small "Where we found this" link. **On every post:** a big "Copy" button.
5. **Footer line:** the honest "we searched the web just now…" note, and "Start over".

Use the `impeccable` skill for the look once the Must list works: warm, friendly, calm, not a dashboard.

## Biggest risk: test first, before any code

Review sites (Yelp, Google Maps) may return little usable text. In the first 15 minutes run discovery for one real neighborhood, check it finds both chains and local shops, run the 2 area queries for one office-heavy area (e.g. the Loop) and one family area (e.g. Lincoln Square) and check they come out different, then run the complaint queries for 3 of them (at least one chain, one local) and read the raw results (`/api/search` or `npm run ask`). If thin, switch to Reddit, local forums, local news and the competitors' own pages, and label cards "customer sentiment from the web".

## Scope

- **Must (by 14:00):** intake with plain questions, plan, parallel search, compose with citations, URL verification, first move, offer, calendar (4-6, one threat), competitor cards with chain / big player / local tags, area read (types + busy times) shaping the offer and plan, human-readable progress, plain-word UI labels, run cache.
- **Should (by 14:40):** "When are you open?" + hours tip, copy buttons, plain-language error messages, `planning` stage framing, one-click examples, Main Street ally, Extract on top URLs, committed demo run, error and partial-result states.
- **Won't:** accounts, history UI, posting to social, maps, multi-language.

**Cut in this order:** Extract, hours tip, ally, copy buttons, competitors 8 -> 4 (keep chains and big players first).
**Never cut:** first move, offer, calendar, citations, plain words.

## Demo script (3 minutes)

1. **0:00-0:30 Problem.** "<Owner> runs <business> in <neighborhood>, two blocks from <chain>. Chains pay analysts for this. Independents have no time."
2. **0:30-1:30 Live run.** Streaming stages. Narrate stage names only. (Cached run as fallback.)
3. **1:30-2:30 Results.** First move this week. Your area: "office crowd on weekday mornings, so open 6:30-2 and skip Saturdays". The offer and its ally. The competitor list with the Chain tags, then click one source through. The threat in the calendar.
4. **2:30-3:00 Impact.** Point out there was no AI jargon and no setup: four questions, one button. Copy one post. "This is what <owner> does on Monday." Owner's reaction if we have it.

## Open decisions (close by 12:05)

- [ ] **Demo business (not decided yet):** build and test against the one-click examples; pick the real independent for the demo by 14:00.
- [x] Data source for complaints after the 15-minute Tavily test: **open web search, no `includeDomains`**. Probe (`npm run probe`, Andersonville coffee, 14 credits) findings:
  - Discovery finds locals (Colectivo, Kopi, Coffee Studio, Understudy) and delivery apps (Postmates), but not the nearby Starbucks: owner-listed competitors matter, and the form should ask for them.
  - Area queries work: the Loop reads offices/tourists/hotels, Lincoln Square reads schools/parks/families (Wikipedia school tables, Welles Park, Winnemac Park).
  - Complaints: `includeDomains` reddit/yelp/tripadvisor drifts to other towns (Anderson IN/SC/CA). Without it, the right local page comes first (Tripadvisor "Starbucks, 5300 N Clark St, Andersonville") plus chain-wide complaint sites. Query adds the city: `"<competitor> <neighborhood> <city> reviews complaints"`. Compose must ignore results about other locations and may use chain-wide complaints, worded as "customers of this chain say".
  - Events: current month is rich and dated (Late Night Andersonville Dec 18, tree lighting). Next month is thin and citywide: expect fewer calendar entries late in the window.

## Team

| Person | Owns                                                      |
| ------ | --------------------------------------------------------- |
|        | Driver: pipeline + prompts (`src/lib/*`)                  |
|        | UI: intake + result blocks (`src/components/*`)           |
|        | Product/demo: examples, demo business, script, submission |
