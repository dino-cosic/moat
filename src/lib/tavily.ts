import { tavily, type TavilyClient } from "@tavily/core";
import {
  EXTRACT_CHARS_PER_URL,
  SEARCH_SNIPPET_CHARS,
  SEARCH_TIMEOUT_MS,
} from "./config";
import { isKeyProblem, resolveKey, safeErr } from "./keys";
import type { Source } from "./events";

// Server-only Tavily client + compact helpers.
// Credit costs (verify on docs.tavily.com/documentation/api-credits if it matters):
//   search basic = 1, advanced = 2 | extract basic = 1 per 5 URLs, advanced = 2 per 5
//   map = 1 per 10 pages | crawl = map + extract cost

let shared: TavilyClient | undefined;

// The caller's own key when the request carried one (src/lib/keys.ts), else TAVILY_API_KEY.
export function tv(): TavilyClient {
  const { key, own } = resolveKey("tavily");
  if (own) return tavily({ apiKey: key }); // per request: never reuse a visitor's key
  return (shared ??= tavily({ apiKey: key }));
}

const clip = (s: string | undefined | null, n: number) =>
  !s ? "" : s.length > n ? `${s.slice(0, n)}…[truncated]` : s;

export type SearchArgs = {
  query: string;
  searchDepth?: "basic" | "advanced";
  topic?: "general" | "news" | "finance";
  timeRange?: "day" | "week" | "month" | "year";
  maxResults?: number;
  includeDomains?: string[];
  excludeDomains?: string[];
};

export async function search(args: SearchArgs) {
  const res = await tv().search(args.query, {
    searchDepth: args.searchDepth ?? "basic",
    topic: args.topic ?? "general",
    timeRange: args.timeRange,
    maxResults: args.maxResults ?? 6,
    includeDomains: args.includeDomains,
    excludeDomains: args.excludeDomains,
    includeAnswer: false,
    includeUsage: true,
  });
  const sources: Source[] = res.results.map((r) => ({
    url: r.url,
    title: r.title,
    snippet: clip(r.content, SEARCH_SNIPPET_CHARS),
    publishedDate: r.publishedDate,
    score: r.score,
  }));
  return { sources, credits: res.usage?.credits ?? 0 };
}

export async function extract(urls: string[], query?: string) {
  const res = await tv().extract(urls, {
    extractDepth: "basic",
    format: "markdown",
    query, // reranks chunks toward the question when given
    includeUsage: true,
  });
  return {
    pages: res.results.map((r) => ({
      url: r.url,
      title: r.title ?? undefined,
      content: clip(r.rawContent, EXTRACT_CHARS_PER_URL),
    })),
    failed: res.failedResults,
    credits: res.usage?.credits ?? 0,
  };
}

export async function mapSite(url: string, instructions?: string, limit = 50) {
  const res = await tv().map(url, { instructions, limit, includeUsage: true });
  return { urls: res.results, credits: res.usage?.credits ?? 0 };
}

export async function crawl(url: string, instructions?: string, limit = 10) {
  const res = await tv().crawl(url, {
    instructions,
    limit,
    maxDepth: 2,
    extractDepth: "basic",
    format: "markdown",
    includeUsage: true,
  });
  return {
    pages: res.results.map((r) => ({
      url: r.url,
      content: clip(r.rawContent, 4000),
    })),
    credits: res.usage?.credits ?? 0,
  };
}

// Moat pipeline wrappers: never throw, always basic depth, always time-boxed.

export function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`timed out after ${ms} ms`)),
      ms,
    );
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

export type SafeSearchResult = {
  query: string;
  sources: Source[];
  credits: number;
  ok: boolean;
};

export async function searchSafe(args: SearchArgs): Promise<SafeSearchResult> {
  try {
    const r = await withTimeout(
      search({ ...args, searchDepth: "basic" }),
      SEARCH_TIMEOUT_MS,
    );
    return { query: args.query, ...r, ok: true };
  } catch (e) {
    if (isKeyProblem(e)) throw e; // a bad or missing key will not get better: fail the run
    console.error(`[tavily] search failed: ${safeErr(e)}`);
    return { query: args.query, sources: [], credits: 0, ok: false };
  }
}

export async function extractSafe(urls: string[], query?: string) {
  try {
    const r = await withTimeout(extract(urls, query), SEARCH_TIMEOUT_MS);
    return { ...r, ok: true };
  } catch (e) {
    if (isKeyProblem(e)) throw e;
    console.error(`[tavily] extract failed: ${safeErr(e)}`);
    return {
      pages: [] as { url: string; title?: string; content: string }[],
      failed: [],
      credits: 0,
      ok: false,
    };
  }
}
