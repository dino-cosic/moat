# Claude x Tavily Build Day: starter

Next.js app with a streaming Claude agent that uses Tavily (search, extract, map, crawl) as tools.
It ships with a chat UI that shows the agent's tool calls, reasoning, cited sources and token/credit usage.

## Setup (5 min)

```bash
npm install
cp .env.example .env.local      # add ANTHROPIC_API_KEY and TAVILY_API_KEY
npm run smoke                   # both checks should be ✅
npm run dev                     # http://localhost:3000
```

## Commands

| Command                     | What                                                  |
| --------------------------- | ----------------------------------------------------- |
| `npm run dev`               | App with hot reload                                   |
| `npm run ask -- "question"` | Run the agent in the terminal (fast prompt iteration) |
| `npm run smoke`             | Verify API keys                                       |
| `npm run check`             | TypeScript + ESLint                                   |
| `npm run build`             | Production build                                      |

Claude Code slash commands (in `.claude/commands`): `/ideate`, `/kickoff`, `/add-tool`, `/demo-prep`.

## API

- `POST /api/agent` `{ messages: [{role, content}] }` (max 40 messages, 20k chars each; system prompt is server-side only) -> NDJSON stream of `AgentEvent` (`src/lib/events.ts`)
- `POST /api/report` `{ question }` -> `{ report, credits }`: typed JSON via zod schema (`src/lib/structured.ts`)
- `POST /api/search` `{ query, topic?, timeRange?, maxResults? }` -> `{ sources, credits }`: raw Tavily, no LLM, always basic depth

## Where to change things

See `CLAUDE.md` (code map), `docs/RECIPES.md` (how to adapt to common challenge types),
`docs/PLAYBOOK.md` (event timeline and checklist), `docs/TAVILY.md` (API cheat sheet).

## Deploy

```bash
npx vercel            # first time: link the project
npx vercel env add ANTHROPIC_API_KEY && npx vercel env add TAVILY_API_KEY
npx vercel env add APP_PASSWORD   # password-protects the public URL (pages + API)
npx vercel --prod
```

`/api/agent` sets `maxDuration = 300`; the plan's function timeout may cap it lower.
Without `APP_PASSWORD`, anyone with the URL can spend your Claude and Tavily credits. `.vercelignore` keeps `.env*` out of uploads.
