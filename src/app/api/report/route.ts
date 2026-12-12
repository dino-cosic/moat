import { parseBody, ReportBody } from "@/lib/guard";
import { structuredReport } from "@/lib/structured";

// POST { question } -> { report, credits }. Typed JSON for dashboards / cards (see src/lib/structured.ts).
export const maxDuration = 120;

export async function POST(req: Request) {
  const body = await parseBody(req, ReportBody);
  if (!body.ok) return body.response;
  try {
    return Response.json(await structuredReport(body.data.question));
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
