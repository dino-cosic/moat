import { parseBody, SearchBody } from "@/lib/guard";
import { search } from "@/lib/tavily";

// POST { query, topic?, timeRange?, maxResults? (≤10), includeDomains?, excludeDomains? } -> { sources, credits }.
// Raw Tavily search, no LLM: for fast UI features (feeds, autocomplete). Always basic depth (1 credit).
export async function POST(req: Request) {
  const body = await parseBody(req, SearchBody);
  if (!body.ok) return body.response;
  try {
    return Response.json(
      await search({
        ...body.data,
        searchDepth: "basic",
        maxResults: body.data.maxResults ?? 5,
      }),
    );
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
