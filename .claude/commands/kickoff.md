---
description: Adapt the skeleton to the chosen idea (prompt, examples, brand, schema, UI) in one pass
---

Read `CLAUDE.md`, `docs/CHALLENGE.md` (challenge + chosen idea) and `docs/RECIPES.md`. Extra direction: $ARGUMENTS

Then, as one small vertical slice that keeps the app working:

1. Rewrite `SYSTEM_PROMPT` in `src/lib/prompts.ts` for the idea (role, process, output format, citation rules).
2. Update `src/lib/brand.ts` (name, tagline) and the `EXAMPLES` in `src/components/Chat.tsx` (the hero query first).
3. If the idea needs structured output, adapt `ReportSchema` in `src/lib/structured.ts` and add a component that renders it.
4. Add or adjust Tavily tools in `src/lib/tools.ts` only if the recipe needs it.
5. Run `npm run check`, then `npm run ask -- "<hero query>"` and show me the result and its credit/token usage.

Show a short plan first (5 bullets max), then do it without waiting unless something is ambiguous.
