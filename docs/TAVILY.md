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
