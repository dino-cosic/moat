import type { Intake, MoatResult } from "@/lib/moat-types";
import { AreaBlock } from "./AreaBlock";
import { CalendarBlock } from "./CalendarBlock";
import { CompetitorCards } from "./CompetitorCards";
import { FirstMove } from "./FirstMove";
import { ArrowRight } from "./icons";
import { OfferBlock } from "./OfferBlock";
import { ReportActions } from "./ReportActions";

export function Result({
  result,
  intake,
  notes,
  onStartOver,
}: {
  result: MoatResult;
  intake: Intake;
  notes: string[];
  onStartOver: () => void;
}) {
  const stage = intake.stage;
  const nav: [string, string][] =
    stage === "planning"
      ? [
          ["area", "Your area"],
          ["first", "Do this first"],
          ["offer", "Offer"],
          ["calendar", "30 days"],
          ["rivals", "Rivals"],
        ]
      : [
          ["first", "Do this first"],
          ["area", "Your area"],
          ["offer", "Offer"],
          ["calendar", "30 days"],
          ["rivals", "Rivals"],
        ];
  const area = <AreaBlock key="area" area={result.area} />;
  const first = <FirstMove key="first" move={result.first_move} />;
  const title = intake.business?.trim() || `A new ${intake.category}`;

  return (
    <div className="moat-rise lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-10">
      <div className="mt-5 lg:col-span-2 lg:mt-10 lg:px-6 lg:py-5 rounded-2xl border-2 border-[#0e2447] bg-card px-4 py-3">
        <p className="text-sm font-semibold text-muted">
          {stage === "planning" ? "Your plan, before you open" : "Your plan"}
        </p>
        <h1 className="font-display text-[2.1rem] font-bold uppercase leading-none tracking-[0.02em] text-balance">
          {title}
        </h1>
        <p className="mt-1 text-base text-muted">{intake.location}</p>
      </div>

      <div className="mt-3 lg:col-span-2">
        <ReportActions result={result} intake={intake} />
      </div>

      <nav
        aria-label="Jump to"
        className="print:hidden sticky top-0 z-10 -mx-4 mt-3 overflow-x-auto bg-background/95 px-4 py-2.5 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:top-6 lg:mx-0 lg:mt-6 lg:self-start lg:overflow-visible lg:bg-transparent lg:px-0 lg:py-0"
      >
        <ul className="flex w-max gap-2 lg:w-auto lg:flex-col">
          {nav.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-flex min-h-11 items-center rounded-full border-2 border-[#0e2447] bg-card px-4 font-display text-lg font-semibold uppercase tracking-wide hover:bg-yellow active:bg-yellow lg:w-full lg:rounded-xl"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-4 min-w-0 space-y-10 lg:mt-6">
        {stage === "planning" ? [area, first] : [first, area]}
        <OfferBlock offer={result.offer} stage={stage} />
        <CalendarBlock calendar={result.calendar} stage={stage} />
        <CompetitorCards cards={result.battle_cards} stage={stage} />

        {notes.length > 0 && (
          <div className="rounded-2xl border-2 border-warn-border bg-warn p-4 text-base leading-relaxed text-warn-ink">
            {notes.map((n, i) => (
              <p key={i} className={i > 0 ? "mt-2" : ""}>
                {n}
              </p>
            ))}
          </div>
        )}

        <footer className="print:hidden rounded-2xl bg-blue-soft p-5">
          <p className="text-lg leading-relaxed">
            We searched the web just now and wrote this for you. Check the
            links, you know your street best.
          </p>
          <button
            type="button"
            onClick={onStartOver}
            className="mt-4 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-[#0e2447] bg-card px-5 text-lg font-semibold hover:bg-yellow active:translate-y-px"
          >
            Try another shop or street
            <ArrowRight />
          </button>
        </footer>
      </div>
    </div>
  );
}
