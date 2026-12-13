# Moat: MVP test cases

App: `http://localhost:3000` (`npm run dev`). Today = 2026-12-12, so the 30-day window is **Dec 12 to Jan 11**.
Cold runs cost about 18 Tavily credits. Same-intake reruns hit the cache (`data/runs/`).
Cached already: Andersonville (Corner Cup), plain "Chicago" (planning), Skokie. Change the goal wording to force a fresh run.

Mark each row Pass / Fail / Notes.

## A. Chicago happy paths

| #   | Stage    | Business / Category            | Location               | Goal                                           | Competitors / Hours              | Expect                                                                                                                                                            | Result |
| --- | -------- | ------------------------------ | ---------------------- | ---------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| CH1 | Running  | Loop Bean Co / coffee shop     | The Loop, Chicago      | More weekday afternoon traffic                 | Starbucks, Dunkin / Mon-Sun 7-7  | Area types `office`, likely `tourist`. Weekday-morning busy times. Hours tip flags weak weekends. Starbucks and Dunkin tagged Chain, listed first.                |        |
| CH2 | Running  | Clark Street Bakery / bakery   | Andersonville, Chicago | More Saturday morning customers                | none                             | Competitors found with no input. `family` or `shopping` area. Locals tagged "Local shop" with a "stand apart" tone. Ally is a non-competing neighbor with a link. |        |
| CH3 | Planning | none / late-night taco shop    | Wicker Park, Chicago   | Find the gap to open into                      | none                             | No business or hours fields shown. Area appears above First move. `nightlife` type. "Who you'd be up against" wording.                                            |        |
| CH4 | Running  | Pilsen Pantry / corner grocery | Pilsen, Chicago        | Keep customers from switching to delivery apps | Jewel-Osco, Instacart, Mariano's | Instacart tagged Big player. Offer uses a local-only edge (same-day custom orders, knowing regulars).                                                             |        |
| CH5 | Running  | Maroon Books / bookshop        | Hyde Park, Chicago     | More students in the shop                      | none                             | `students` area type. Calendar respects winter break.                                                                                                             |        |
| CH6 | Planning | none / pizza restaurant        | Logan Square, Chicago  | Find the gap to open into                      | none                             | First-30-days framing (soft-open dates). At least one "Heads up" (construction, new opening).                                                                     |        |

## B. Chicago content checks (apply to every result)

- [ ] Offer, first move and posts name a real Chicago neighborhood, street or landmark. Fail if the text fits any city.
- [ ] Calendar entries are all inside Dec 12 to Jan 11. At least one is a "Heads up".
- [ ] First move date is within 7 days of today.
- [ ] Named events match their source link (open the link, confirm the event and date).
- [ ] Holiday and Chicago winter season shows up (shop local, cold, early dark).
- [ ] Chicago chains (Starbucks, Dunkin, Jewel-Osco, Portillo's) are Chain. Delivery apps and big-box are Big player. Independents are Local shop.
- [ ] Chains and big players are listed before locals. Max 8 cards.
- [ ] Every "Where we found this" link opens a real, relevant page (check at least 10).
- [ ] No "AI", "agent", "LLM", "query", "tokens", "schema", "battle card" or stack trace on screen.

## C. Location edge cases

| #    | Input                                    | Expect                                                                                    | Result |
| ---- | ---------------------------------------- | ----------------------------------------------------------------------------------------- | ------ |
| CH7  | `Chicago` only (planning)                | No crash. Note asks for a neighborhood, like "Logan Square, Chicago".                     |        |
| CH8  | `Logan Square` (no city)                 | No crash. Sensible results or a hint.                                                     |        |
| CH9  | `Logan Square, Chicago, IL`              | Last-comma split makes city "IL". Check results are still Chicago. Likely to break.       |        |
| CH10 | `Skokie, near Niles Center Road`         | City becomes "near Niles Center Road". Check results are still sensible.                  |        |
| CH11 | `Andersonvile, Chicago` (typo)           | Degrades with a note, no stack trace.                                                     |        |
| CH12 | `Bronzeville, Chicago` + "violin repair" | Cards tagged "Only a little info found on this one". Notes box shown. Page still renders. |        |

## D. Form and validation

| #   | Case                                 | Expect                                          | Result |
| --- | ------------------------------------ | ----------------------------------------------- | ------ |
| V1  | Submit empty form                    | Plain inline errors per field, no request sent. |        |
| V2  | Running with no business name        | "Please tell us the name of your business."     |        |
| V3  | Toggle to planning                   | Business and hours fields disappear.            |        |
| V4  | Click each of the 3 examples         | Runs with no typing.                            |        |
| V5  | `curl` `/api/moat` with invalid JSON | 400 with a plain message.                       |        |
| V6  | `curl` with an extra `system` field  | Field ignored.                                  |        |

## E. Errors

| #   | Case                                         | Expect                                                                    | Result |
| --- | -------------------------------------------- | ------------------------------------------------------------------------- | ------ |
| E1  | Break an API key in `.env.local` temporarily | "Something is wrong on our side…" with Try again. No key or stack trace.  |        |
| E2  | Kill network mid-run                         | "We lost the connection" with Try again and Start over. Form keeps input. |        |
| E3  | Refresh or close tab mid-run                 | No server crash.                                                          |        |

## F. Cache and cost

| #   | Case                                   | Expect                                                               | Result |
| --- | -------------------------------------- | -------------------------------------------------------------------- | ------ |
| CA1 | Run CH2 twice                          | Second is instant, "Found the plan we made for you earlier".         |        |
| CA2 | Same intake, different case or spacing | Cache hit.                                                           |        |
| CA3 | Same intake, different goal            | Cache miss, new run.                                                 |        |
| CA4 | One cold run, check Tavily dashboard   | About 18 to 20 credits or fewer.                                     |        |
| CA5 | Open an old cached run today           | Check dates. Cache has no expiry, so an old run may show past dates. |        |
| CA6 | 5 concurrent cold runs                 | No crash. There is no rate limit besides the password gate.          |        |
| CA7 | Time a cold run                        | About 1 minute. Note worst case.                                     |        |

## G. UI and phone

| #   | Case                       | Expect                                              | Result |
| --- | -------------------------- | --------------------------------------------------- | ------ |
| U1  | 375px width                | One column, big tap targets, no hover-only content. |        |
| U2  | Copy buttons on every post | Clipboard gets the text, button gives feedback.     |        |
| U3  | Start over and Try again   | Reset to form. Fields kept after an error.          |        |
| U4  | Result opens at top        | Lands on "Do this first".                           |        |
| U5  | Keyboard and screen reader | Radio group and errors labeled, focus visible.      |        |

## H. Regression and deploy

| #   | Case                              | Expect                                                    | Result |
| --- | --------------------------------- | --------------------------------------------------------- | ------ |
| R1  | `npm run check`                   | tsc and eslint pass.                                      |        |
| R2  | `/chat` and `/api/search`         | Still work. `/api/search` rejects `searchDepth`.          |        |
| R3  | `APP_PASSWORD` set                | Browser prompts, fetches to `/api/moat` work after login. |        |
| R4  | Non-Chicago cities (Brooklyn, SF) | Nothing hard-coded to Chicago.                            |        |

## Sign-off minimum

Must pass: CH1, CH2, CH3, CH7, CH9, CA1, V1, V2, E1, and all of section B.

---

# 2-minute demo video script

**Who it's for:** people who run or want to open an independent local shop (bakery, coffee shop, grocery, bookshop). Busy owners who have never used an AI tool. It works on a phone, with no login and no settings.

**The problem:** chains and delivery apps have data teams. A shop owner has a counter and a few free minutes.

**What it does:** the owner answers 4 plain questions. In about a minute Moat searches the web live and returns:

1. **Do this first (this week):** one dated action.
2. **Your area:** who is around (offices, schools, families) and when the street is busy, plus an hours tip.
3. **Your offer only a local shop can make:** built from real customer complaints about nearby competitors, with a neighbor to team up with.
4. **Your next 30 days:** dated local events and heads-ups (construction, new openings), each with a post ready to copy.
5. **Who you're up against:** up to 8 nearby competitors, chains and big players marked, with cited weaknesses.

**How:** Tavily searches live web data (competitors, reviews, events, news). Claude reads it and writes the plan. Every claim has a "Where we found this" link, and the code drops any link that wasn't actually retrieved.

## Timed script

| Time         | On screen                                                                                                      | Say                                                                                                                                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00 to 0:15 | Landing page on a phone-width window                                                                           | "Chains and delivery apps have data teams. A neighborhood bakery owner has a counter and ten free minutes. Moat is for them."                                                                                                      |
| 0:15 to 0:35 | Fill the form: Running, Clark Street Bakery, bakery, Andersonville, Chicago, "More Saturday morning customers" | "No login, no settings. Four plain questions. They can also say who they compete with and their hours."                                                                                                                            |
| 0:35 to 0:55 | Progress screen (use a cold run, or the cached Andersonville one for safety)                                   | "It's searching the web right now: who's nearby, what customers complain about, what's happening in the next 30 days. About a minute."                                                                                             |
| 0:55 to 1:15 | Result: Do this first, then Your area                                                                          | "First, one thing to do this week, with a date. Then who's around and when the street is busy, so hours and posts match the crowd."                                                                                                |
| 1:15 to 1:35 | Who you're up against, then the offer                                                                          | "Every nearby competitor, chains marked. Each weakness comes from real customer complaints, with a link. The offer uses what only a local can do: know regulars by name, same-day custom orders, team up with the shop next door." |
| 1:35 to 1:50 | Calendar, tap Copy on a post                                                                                   | "A 30-day calendar of real local events and heads-ups, each with a post ready to paste into Instagram."                                                                                                                            |
| 1:50 to 2:00 | Click a source link, then the footer line                                                                      | "Every claim links to its source. You know your street best, so check it. Moat: find what the chains can't do, and the 30 days to do it in."                                                                                       |

**Recording tips**

- Use the cached Andersonville run for the main take so it doesn't wait on the network. Mention it takes about a minute live.
- Run `CH1` (The Loop) once beforehand if you want a second city to flash on screen.
- Record at phone width (375px) to show it is made for owners behind the counter.
