import type { MoatResult } from "@/lib/moat-types";
import { DateTile } from "./Plate";
import { dateParts, friendlyDate } from "./format";

export function FirstMove({ move }: { move: MoatResult["first_move"] }) {
  return (
    <section
      aria-labelledby="first"
      className="on-navy rounded-2xl bg-chalk p-5 text-chalk-ink"
    >
      <div className="flex items-start justify-between gap-4">
        <h2
          id="first"
          className="scroll-mt-16 font-display text-[2.4rem] font-bold uppercase leading-[0.95] tracking-[0.02em] text-yellow"
        >
          Do this first
          <span className="mt-1 block text-xl font-semibold tracking-wider text-chalk-dim">
            This week
          </span>
        </h2>
        <DateTile parts={dateParts(move.date)} tone="yellow" />
      </div>
      <p className="mt-4 text-2xl font-semibold leading-snug text-balance">
        {move.action}
      </p>
      <p className="mt-4 text-lg text-chalk-dim">{friendlyDate(move.date)}</p>
    </section>
  );
}
