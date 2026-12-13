import {
  assertKeys,
  safeErr,
  starterApiOff,
  starterError,
  withKeys,
} from "@/lib/keys";
import { limitServerSpend, waitText } from "@/lib/rate-limit";
import { parseBody, SearchBody } from "@/lib/guard";
import { search } from "@/lib/tavily";

// POST { query, topic?, timeRange?, maxResults? (≤10), includeDomains?, excludeDomains? } -> { sources, credits }.
// Raw Tavily search, no LLM: for fast UI features (feeds, autocomplete). Always basic depth (1 credit).
export const POST = (req: Request) => withKeys(req, () => handle(req));

async function handle(req: Request) {
  const off = starterApiOff();
  if (off) return off;
  const body = await parseBody(req, SearchBody);
  if (!body.ok) return body.response;
  try {
    assertKeys();
    const wait = await limitServerSpend(req, 60);
    if (wait !== null)
      return Response.json(
        { error: waitText(wait, "searches") },
        { status: 429, headers: { "Retry-After": String(wait) } },
      );
    return Response.json(
      await search({
        ...body.data,
        searchDepth: "basic",
        maxResults: body.data.maxResults ?? 5,
      }),
    );
  } catch (err) {
    console.error("[search] failed:", safeErr(err));
    return Response.json({ error: starterError(err) }, { status: 500 });
  }
}
