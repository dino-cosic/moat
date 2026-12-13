import {
  assertKeys,
  safeErr,
  starterApiOff,
  starterError,
  withKeys,
} from "@/lib/keys";
import { limitServerSpend, waitText } from "@/lib/rate-limit";
import { parseBody, ReportBody } from "@/lib/guard";
import { structuredReport } from "@/lib/structured";

// POST { question } -> { report, credits }. Typed JSON for dashboards / cards (see src/lib/structured.ts).
export const maxDuration = 120;

export const POST = (req: Request) => withKeys(req, () => handle(req));

async function handle(req: Request) {
  const off = starterApiOff();
  if (off) return off;
  const body = await parseBody(req, ReportBody);
  if (!body.ok) return body.response;
  try {
    assertKeys();
    const wait = await limitServerSpend(req, 20);
    if (wait !== null)
      return Response.json(
        { error: waitText(wait, "reports") },
        { status: 429, headers: { "Retry-After": String(wait) } },
      );
    return Response.json(await structuredReport(body.data.question));
  } catch (err) {
    console.error("[report] failed:", safeErr(err));
    return Response.json({ error: starterError(err) }, { status: 500 });
  }
}
