import type { Intake, MoatResult } from "./moat-types";

/** Plain-text version of the plan, for email. */
export function reportText(result: MoatResult, intake: Intake): string {
  const title = intake.business?.trim() || `A new ${intake.category}`;
  const L: string[] = [`${title} - ${intake.location}`, ""];
  L.push(
    "DO THIS FIRST",
    `${result.first_move.date}: ${result.first_move.action}`,
    "",
    "YOUR AREA",
    result.area.summary,
  );
  for (const b of result.area.busy_times) L.push(`- ${b.when}: ${b.who}`);
  if (result.area.hours_tip)
    L.push(`Hours tip: ${result.area.hours_tip.suggestion}`);
  const o = result.offer;
  L.push("", "OFFER", o.headline, o.description, o.why_it_works);
  L.push("", "NEXT 30 DAYS");
  for (const c of result.calendar)
    L.push(`- ${c.date} (${c.type}) ${c.hook}: ${c.action}`);
  L.push("", "RIVALS");
  for (const b of result.battle_cards)
    L.push(`- ${b.competitor}: ${b.weakness} How you win: ${b.how_you_win}`);
  return L.join("\n");
}
