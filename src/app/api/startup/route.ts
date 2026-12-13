import { MoatBody, parseBody } from "@/lib/guard";
import { getCachedStartup, runStartup, saveStartup } from "@/lib/startup";

// On-demand startup paperwork guide for the planning stage. Body: the same intake as /api/moat.
export const maxDuration = 120;

export async function POST(req: Request) {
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
    const { guide, notes } = await runStartup(intake, req.signal);
    await saveStartup(intake, guide, notes);
    return Response.json({ guide, notes, cached: false });
  } catch (err) {
    if (!req.signal.aborted) console.error("[startup] run failed:", err);
    return Response.json(
      {
        error:
          "We couldn't put the paperwork guide together. Please try again in a minute.",
      },
      { status: 500 },
    );
  }
}
