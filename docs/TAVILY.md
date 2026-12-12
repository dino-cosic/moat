# Tavily cheat sheet (`@tavily/core` 1.1)

```ts
import { tavily } from "@tavily/core";
const tv = tavily({ apiKey: process.env.TAVILY_API_KEY });
```

| Call                       | Use for                          | Key options                                                                                                                                                                                                                                                                  | Credits (verify at docs.tavily.com/documentation/api-credits) |
| -------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `tv.search(query, opts)`   | Ranked web results               | `searchDepth` basic/advanced/fast/ultra-fast, `topic` general/news/finance, `timeRange` day/week/month/year, `startDate`/`endDate`, `maxResults` ≤20, `includeDomains`/`excludeDomains`, `includeAnswer`, `includeRawContent`, `includeImages`, `country`, `chunksPerSource` | basic 1, advanced 2                                           |
| `tv.extract(urls, opts)`   | Full page content of known URLs  | `extractDepth` basic/advanced, `format` markdown/text, `query` (rerank chunks), `chunksPerSource`                                                                                                                                                                            | 1 per 5 URLs (advanced 2)                                     |
| `tv.map(url, opts)`        | List a site's URLs               | `instructions`, `limit`, `maxDepth`, `selectPaths`, `allowExternal`                                                                                                                                                                                                          | ~1 per 10 pages                                               |
| `tv.crawl(url, opts)`      | Map + extract in one             | `instructions`, `limit`, `maxDepth`, `extractDepth`, `selectPaths`                                                                                                                                                                                                           | map + extract                                                 |
| `tv.research(input, opts)` | Tavily's own async deep-research | `model` mini/pro/auto, `outputSchema`, `stream`, `citationFormat`; poll with `tv.getResearch(requestId)`                                                                                                                                                                     | higher, check docs                                            |

Response notes: results are camelCase (`publishedDate`, `rawContent`); pass `includeUsage: true` to get `usage.credits`.
Errors: `TavilyRequestError` (`status`, `body`).

Budget: 8,000 credits per builder. A typical agent question = 2-6 searches + 0-2 extracts, about 5-10 credits.

## How Moat uses Tavily

`timeRange` filters by **publish date in the past**, so it finds recent news, not upcoming events. For the next 30 days, search listing pages by month name (`topic: "general"`) and let Compose keep only entries whose date the source states and that fall in the window.

| Need                                              | Call      | Query and options                                                                                                                                                                                                              |
| ------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Competitors near the shop (all kinds)             | `search`  | 2 searches, `maxResults` 8 each: `"<category> <neighborhood> <city>"` (finds locals) and `"<category> chain OR delivery near <neighborhood> <city>"` (finds chains, big players). Always run, then merge with the owner's list |
| Customer complaints (one per competitor, up to 8) | `search`  | `"<competitor> <neighborhood> <city> reviews complaints"`, no `includeDomains` (tested: it drifts to other towns)                                                                                                              |
| Upcoming local events                             | `search`  | `"<neighborhood> <city> events December 2026"` and `"... January 2027"`, `topic: "general"`, `maxResults` 5                                                                                                                    |
| Recent local news (openings, closures)            | `search`  | `"<neighborhood> <city> opening OR closing"`, `topic: "news"`, `timeRange: "month"`                                                                                                                                            |
| Threats (construction, permits, new chain)        | `search`  | `"<neighborhood> construction OR permit OR new <category>"`, `topic: "news"`, `timeRange: "month"`                                                                                                                             |
| Area: who's around                                | `search`  | 2 searches, `maxResults` 5: `"<neighborhood> <city> neighborhood guide residents offices"` and `"<neighborhood> <city> schools OR university OR park OR office buildings"`, `topic: "general"`                                 |
| Main Street ally (Should)                         | `search`  | `"independent shops <neighborhood> <city>"`, `maxResults` 5                                                                                                                                                                    |
| Full text of the best pages                       | `extract` | top 3 complaint URLs, `basic`; first thing to cut                                                                                                                                                                              |

**Day-one test (first 15 minutes):** run the complaint query for 3 real competitors, the events query, and the 2 area queries for an office area (the Loop) and a family area (Lincoln Square), and read the raw results (`/api/search`, no Claude tokens). If Yelp/Google Maps return nothing usable, switch to Reddit, local forums, local news and the competitors' own pages, and label the cards "customer sentiment from the web".

Budget: one Moat run is about 2 discovery + up to 8 complaint + 5 event/news/ally + 2 area searches plus 1 extract, roughly 17-19 credits. Cache every run by input hash so rehearsals cost nothing.
