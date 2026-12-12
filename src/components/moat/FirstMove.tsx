import type { MoatResult } from "@/lib/moat-types";
import { friendlyDate } from "./format";

export function FirstMove({ move }: { move: MoatResult["first_move"] }) {
  return (
    <section className="rounded-2xl bg-chalk p-5 text-chalk-ink">
      <h2 className="text-base font-medium text-chalk-dim">
        Do this first (this week)
      </h2>
      <p className="mt-3 text-2xl font-semibold leading-snug text-balance">
        {move.action}
      </p>
      <p className="mt-4 text-lg text-chalk-dim">{friendlyDate(move.date)}</p>
    </section>
  );
}
