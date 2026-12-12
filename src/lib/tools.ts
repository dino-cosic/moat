import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { AgentEvent, Source } from "./events";
import * as T from "./tavily";

// Tavily, exposed to Claude as client tools. Each tool reports progress to the UI through `emit`.
// To add a tool: copy one block, give it a clear description (Claude picks tools from it),
// return a compact JSON string, and add it to the array at the bottom.

type Emit = (e: AgentEvent) => void;

export function makeTools(
  emit: Emit,
  usage: { tavilyCredits: number },
  signal?: AbortSignal,
) {
  // Wraps a tool body: emits start/end, counts credits, turns errors into an error string
  // Claude can read and recover from, instead of crashing the loop.
  function wrap<A>(
    name: string,
    body: (args: A) => Promise<{
      result: unknown;
      summary: string;
      sources?: Source[];
      credits: number;
    }>,
  ) {
    return async (
      args: A,
      ctx?: { toolUse: { id: string }; signal?: AbortSignal | null },
    ) => {
      // User pressed Stop (request aborted) or the runner was aborted: don't spend Tavily credits.
      // @tavily/core takes no AbortSignal, so a call already in flight still finishes.
      if (signal?.aborted || ctx?.signal?.aborted)
        return JSON.stringify({ error: "aborted" });
      const id = ctx?.toolUse.id ?? crypto.randomUUID();
      emit({ type: "tool_start", id, name, input: args });
      try {
        const out = await body(args);
        usage.tavilyCredits += out.credits;
        emit({
          type: "tool_end",
          id,
          name,
          ok: true,
          summary: out.summary,
          sources: out.sources,
        });
        return JSON.stringify(out.result);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        emit({ type: "tool_end", id, name, ok: false, summary: message });
        return JSON.stringify({ error: message });
      }
    };
  }

  const webSearch = betaZodTool({
    name: "web_search",
    description:
      "Search the live web with Tavily. Returns ranked results with title, url, snippet and published date. " +
      "Use for anything current, factual or niche. Run several focused queries rather than one broad one. " +
      "Use topic=news with timeRange for recent events; searchDepth=advanced only when basic results are thin.",
    inputSchema: z.object({
      query: z
        .string()
        .describe(
          "A focused search query, like you would type into a search engine.",
        ),
      searchDepth: z.enum(["basic", "advanced"]).optional(),
      topic: z.enum(["general", "news", "finance"]).optional(),
      timeRange: z.enum(["day", "week", "month", "year"]).optional(),
      maxResults: z.number().int().min(1).max(10).optional(),
      includeDomains: z
        .array(z.string())
        .optional()
        .describe("Restrict to these domains, e.g. ['sec.gov']."),
      excludeDomains: z.array(z.string()).optional(),
    }),
    eager_input_streaming: true,
    run: wrap("web_search", async (args: T.SearchArgs) => {
      const { sources, credits } = await T.search(args);
      return {
        result: sources,
        sources,
        credits,
        summary: `${sources.length} results for "${args.query}"`,
      };
    }),
  });

  const webExtract = betaZodTool({
    name: "web_extract",
    description:
      "Fetch and read the full content of up to 5 specific URLs (as markdown). " +
      "Use after web_search when a snippet is not enough, or when the user gives you a URL.",
    inputSchema: z.object({
      urls: z.array(z.string().url()).min(1).max(5),
      query: z
        .string()
        .optional()
        .describe("What you are looking for; focuses the extracted content."),
    }),
    eager_input_streaming: true,
    run: wrap(
      "web_extract",
      async (args: { urls: string[]; query?: string }) => {
        const out = await T.extract(args.urls, args.query);
        return {
          result: out,
          sources: out.pages.map((p) => ({ url: p.url, title: p.title })),
          credits: out.credits,
          summary: `read ${out.pages.length} page(s)${out.failed.length ? `, ${out.failed.length} failed` : ""}`,
        };
      },
    ),
  });

  const siteMap = betaZodTool({
    name: "site_map",
    description:
      "List the URLs of a website (site map). Use to discover which pages of a known site are worth reading.",
    inputSchema: z.object({
      url: z.string().describe("Root URL, e.g. https://docs.example.com"),
      instructions: z
        .string()
        .optional()
        .describe("Natural-language focus, e.g. 'pricing and API docs'."),
    }),
    eager_input_streaming: true,
    run: wrap(
      "site_map",
      async (args: { url: string; instructions?: string }) => {
        const out = await T.mapSite(args.url, args.instructions);
        return {
          result: out.urls,
          credits: out.credits,
          summary: `${out.urls.length} URLs on ${args.url}`,
        };
      },
    ),
  });

  const siteCrawl = betaZodTool({
    name: "site_crawl",
    description:
      "Crawl a website and return the content of up to 10 pages matching the instructions. " +
      "More expensive than site_map + web_extract; use when you need many pages from one site.",
    inputSchema: z.object({
      url: z.string(),
      instructions: z.string().optional(),
    }),
    eager_input_streaming: true,
    run: wrap(
      "site_crawl",
      async (args: { url: string; instructions?: string }) => {
        const out = await T.crawl(args.url, args.instructions);
        return {
          result: out.pages,
          sources: out.pages.map((p) => ({ url: p.url })),
          credits: out.credits,
          summary: `crawled ${out.pages.length} page(s) on ${args.url}`,
        };
      },
    ),
  });

  return [webSearch, webExtract, siteMap, siteCrawl];
}
