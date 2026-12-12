# Build Day playbook

Chicago | Claude Community x Tavily Build Day, Sat Dec 12. In person, teams of up to 5.
Challenge revealed at kickoff, same for every city. Local judges pick one city winner.

## Tonight (before the event)

- [ ] Claude Console (console.anthropic.com): an **Organization** exists (event credits attach to an Org, not a claude.ai login). Create an API key.
- [ ] Tavily account (app.tavily.com): API key.
- [ ] `cp .env.example .env.local`, fill both keys, `npm run smoke` shows two ✅.
- [ ] `npm run dev`, open http://localhost:3000, run one example prompt end to end.
- [ ] Claude Code installed and logged in (`claude` in this folder works).
- [ ] Optional: `npm i -g vercel && vercel login` for a public demo URL.
- [ ] Teammates: send them the zip / folder; each runs `npm install` and `npm run smoke`.
- [ ] Laptop charger, phone hotspot as Wi-Fi backup.

Note: register/check-in uses the email you use for Claude. Event API credits are only for approved attendees.

## Timeline (CT)

| Time        | What                                                                              |
| ----------- | --------------------------------------------------------------------------------- |
| 11:00       | Doors. Set up, `npm run smoke` on venue Wi-Fi.                                    |
| 11:30       | Kickoff + challenge reveal. Paste it into `docs/CHALLENGE.md`.                    |
| 11:50-12:10 | **Pick the idea** (max 20 min). Fill CHALLENGE.md. Run `/kickoff` in Claude Code. |
| 12:10-13:30 | Core loop working: prompt + tools + one hero example.                             |
| 13:30-14:00 | **Feature freeze for "Must".** Deploy once (even if ugly).                        |
| 14:00-14:40 | UI polish, second example, error states.                                          |
| 14:40-15:00 | `/demo-prep`, rehearse twice, record a backup video. **Submit before 15:00.**     |
| 15:30       | Finalist demos.                                                                   |

## Team roles (adapt to team size)

- **Driver/agent**: prompt, tools, agent loop (`src/lib/*`).
- **UI**: the page judges see (`src/components/*`, `globals.css` tokens).
- **Product/demo**: idea, hero examples, demo script, submission text, backup recording.

Without a shared repo: one person owns the main laptop; others build pieces in separate files and send them over
(or create a private GitHub repo at kickoff: `git init && gh repo create --private --source . --push`).

## What tends to win

- A clear **user + problem** in one sentence, and a live demo that works the first time.
- Visible agent work: the tool trace and cited sources are already in the UI, so keep them.
- Real-time data is the point of Tavily: show something that **could not** be answered from training data.
- Structured output (cards, tables, scores) beats a wall of chat text: see `src/lib/structured.ts`.

## Demo safety

- Pre-run the hero query once before demos (warm caches; know the runtime).
- `CLAUDE_EFFORT=low` or `CLAUDE_MODEL=claude-sonnet-5-5` if runs are too slow on stage.
- Keep a screen recording of a good run as fallback.
