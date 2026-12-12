# Build Day playbook

Chicago, Claude Community x Tavily Build Day, Sat Dec 12. Building **Moat** (`docs/CHALLENGE.md`). Submit before **15:00 CT**, demos 15:30.

## Clock (CT)

| Time        | What                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| 11:00       | `npm run smoke` on venue Wi-Fi (two ✅).                                                                   |
| 11:30       | Kickoff. Challenge text is already in `docs/CHALLENGE.md`; confirm nothing new was announced.              |
| 11:50-12:05 | Tavily test on 3 real competitors (see `docs/TAVILY.md`). Lock the data source. (Demo business: by 14:00.) |
| 12:05-12:35 | Pipeline in the terminal: plan, parallel search, compose JSON.                                             |
| 12:35-13:10 | URL verification, 30-day filter, run cache, NDJSON route.                                                  |
| 13:10-13:50 | UI (phone first, plain words): form, human progress, result blocks, "Where we found this" links.           |
| 13:50-14:00 | **Feature freeze (Must).** Deploy once.                                                                    |
| 14:00-14:20 | Pick and run the demo business, fix the worst output in the prompt, commit the demo run.                   |
| 14:20-14:40 | Should items only if time allows (copy buttons, plain error messages, examples, ally, Extract).            |
| 14:40-15:00 | `/demo-prep`, rehearse twice, record a backup video, **submit**.                                           |

## Roles

- **Driver:** pipeline + prompts (`src/lib/*`).
- **UI:** intake and result blocks (`src/components/*`, `globals.css`).
- **Product/demo:** real business and owner contact, demo script, submission text, backup recording.

## Demo safety

- Run the demo input once before demos so the cache is warm; know the runtime.
- Too slow on stage: `CLAUDE_EFFORT=low` or `CLAUDE_MODEL=claude-sonnet-5-5`.
- Keep a screen recording of a good run.

## Knobs

| Want             | Change                                                                |
| ---------------- | --------------------------------------------------------------------- |
| Faster           | `CLAUDE_EFFORT=low`, fewer `maxResults`, `searchDepth: basic`         |
| Cheaper model    | `CLAUDE_MODEL=claude-sonnet-5-5` or `claude-haiku-5-5`                |
| Fewer tokens     | lower `SEARCH_SNIPPET_CHARS` / `EXTRACT_CHARS_PER_URL` in `config.ts` |
| Restrict sources | `includeDomains` on the search call                                   |
