import { MoatBody, parseBody } from "@/lib/guard";
import { assertKeys, keyErrorMessage, safeErr, withKeys } from "@/lib/keys";
import { limitServerSpend, waitText } from "@/lib/rate-limit";
import { getCachedStartup, runStartup, saveStartup } from "@/lib/startup";

// On-demand startup paperwork guide for the planning stage. Body: the same intake as /api/moat.
export const maxDuration = 120;
const RUNS_PER_HOUR = Number(process.env.RUNS_PER_HOUR) || 6;

export const POST = (req: Request) => withKeys(req, () => handle(req));

async function handle(req: Request) {
  const body = await parseBody(req, MoatBody);
  if (!body.ok)
    return Response.json(
      { error: "Please start from your plan." },
      { status: 400 },
    );
  const intake = body.data;
  if (intake.stage !== "planning")
    return Response.json(
      { error: "The paperwork guide is for people about to open." },
      { status: 400 },
    );

  const cached = await getCachedStartup(intake);
  if (cached) return Response.json({ ...cached, cached: true });
  try {
    assertKeys();
    const wait = await limitServerSpend(req, RUNS_PER_HOUR);
    if (wait !== null)
      return Response.json(
        { error: waitText(wait, "paperwork guides") },
        { status: 429, headers: { "Retry-After": String(wait) } },
      );
    const { guide, notes } = await runStartup(intake, req.signal);
    await saveStartup(intake, guide, notes);
    return Response.json({ guide, notes, cached: false });
  } catch (err) {
    if (!req.signal.aborted)
      console.error("[startup] run failed:", safeErr(err));
    const keyMessage = keyErrorMessage(err);
    return Response.json(
      {
        error:
          keyMessage ??
          "We couldn't put the paperwork guide together. Please try again in a minute.",
      },
      { status: keyMessage ? 401 : 500 },
    );
  }
}
