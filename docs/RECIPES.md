# Recipes: likely challenge shapes and how to bend the skeleton

Each recipe lists what to change. Most need only `prompts.ts`, one schema, and one component.

## 1. Research / Q&A agent (default, works out of the box)

Chat + tool trace + sources. Change `SYSTEM_PROMPT` to the domain, swap `EXAMPLES` in `Chat.tsx`.

## 2. Structured report / dashboard ("analyze X", "due diligence", "market map")

- Edit `ReportSchema` in `src/lib/structured.ts` to the fields the UI needs (scores, pros/cons, prices…).
- `POST /api/report {question}` returns typed JSON. Render cards/tables from it in a new component.
- For deeper reports: run the agent first (`runAgent`), then feed its final text into `messages.parse` with the schema.

## 3. Compare entities (products, companies, candidates)

- Schema: `{ entities: [{ name, attributes: Record<string,string>, sources[] }], verdict }`.
- Prompt: "search each entity separately and in parallel; use the vendor's own site via web_extract for facts".
- UI: a comparison table, one column per entity.

## 4. Monitor / news watch / alerts

- `web_search` with `topic: "news"`, `timeRange: "day"|"week"`. Use `/api/search` directly for a feed without LLM cost.
- Claude summarises/clusters items into a digest; optionally score importance with a schema.
- Fake "scheduled" via a "Refresh" button for the demo.

## 5. Fact-check / claim verification

- Input: a claim or URL. `web_extract` the URL, extract claims (schema), `web_search` evidence per claim.
- Output per claim: `verdict: supported|refuted|unclear`, evidence quotes, source URLs.

## 6. Lead / company enrichment

- Input: company names or domains (paste list / CSV). For each: `site_map` -> `web_extract` key pages (about, pricing, careers).
- Schema per company; render as a table with an export-to-CSV button.
- Parallelise per item (Promise.all over `structuredReport`-style calls) to keep runtime down.

## 7. Docs / website assistant ("chat with this site")

- `site_map` with instructions, then `web_extract` the relevant pages; or `site_crawl` with `limit` 10.
- Put the site URL in the system prompt and `includeDomains` on searches.

## 8. Travel / events / local recommendations

- `web_search` with `country`, `timeRange`; extract from event listings. Map or itinerary view in the UI.

## Knobs

| Want             | Change                                                                   |
| ---------------- | ------------------------------------------------------------------------ |
| Faster answers   | `CLAUDE_EFFORT=low`, fewer `maxResults`, `searchDepth: basic`            |
| Cheaper model    | `CLAUDE_MODEL=claude-sonnet-5-5` or `claude-haiku-5-5`                   |
| Deeper research  | `CLAUDE_EFFORT=high`, `MAX_AGENT_ITERATIONS` up, `searchDepth: advanced` |
| Fewer tokens     | lower `SEARCH_SNIPPET_CHARS` / `EXTRACT_CHARS_PER_URL` in `config.ts`    |
| Restrict sources | `includeDomains` in the tool call or hard-code it in `tavily.ts`         |
