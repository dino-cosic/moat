import type { Intake, MoatResult } from "@/lib/moat-types";
import { AreaBlock } from "./AreaBlock";
import { CalendarBlock } from "./CalendarBlock";
import { CompetitorCards } from "./CompetitorCards";
import { FirstMove } from "./FirstMove";
import { OfferBlock } from "./OfferBlock";

export function Result({
  result,
  stage,
  notes,
  onStartOver,
}: {
  result: MoatResult;
  stage: Intake["stage"];
  notes: string[];
  onStartOver: () => void;
}) {
  const area = <AreaBlock key="area" area={result.area} />;
  const first = <FirstMove key="first" move={result.first_move} />;
  return (
    <div className="mt-6 space-y-10">
      {stage === "planning" ? [area, first] : [first, area]}
      <OfferBlock offer={result.offer} stage={stage} />
      <CalendarBlock calendar={result.calendar} stage={stage} />
      <CompetitorCards cards={result.battle_cards} stage={stage} />

      {notes.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4 text-base leading-relaxed">
          {notes.map((n, i) => (
            <p key={i} className={i > 0 ? "mt-2" : ""}>
              {n}
            </p>
          ))}
        </div>
      )}

      <footer className="border-t border-border pt-6">
        <p className="text-base leading-relaxed text-muted">
          We searched the web just now and wrote this for you. Check the links,
          you know your street best.
        </p>
        <button
          type="button"
          onClick={onStartOver}
          className="mt-4 min-h-14 w-full rounded-xl border border-accent px-5 text-lg font-semibold text-accent hover:bg-accent hover:text-accent-ink"
        >
          Start over
        </button>
      </footer>
    </div>
  );
}
