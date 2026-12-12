import type { MoatResult, Intake } from "@/lib/moat-types";
import { SectionHead } from "./Plate";
import { SourceLink } from "./SourceLink";

export function OfferBlock({
  offer,
  stage,
}: {
  offer: MoatResult["offer"];
  stage: Intake["stage"];
}) {
  return (
    <section aria-labelledby="offer">
      <SectionHead
        id="offer"
        title={
          stage === "planning"
            ? "Your opening offer"
            : "Your offer only a local shop can make"
        }
        color="yellow"
      />
      <div className="mt-3 rounded-2xl border-2 border-[#0e2447] bg-yellow-soft p-5">
        <p className="font-display text-[2rem] font-bold uppercase leading-[1.02] tracking-[0.01em] text-balance">
          {offer.headline}
        </p>
        <p className="mt-3 text-lg leading-relaxed">{offer.description}</p>
        <p className="mt-3 text-base leading-relaxed text-muted">
          {offer.why_it_works}
        </p>
        {offer.based_on.length > 0 && (
          <div className="mt-2 flex flex-col border-t border-[#0e2447]/20 pt-1">
            {offer.based_on.map((u) => (
              <SourceLink key={u} url={u} />
            ))}
          </div>
        )}
      </div>
      {offer.ally && (
        <div className="mt-4 rounded-2xl border-2 border-[#0e2447] bg-blue-soft p-4">
          <h3 className="font-display text-xl font-bold uppercase tracking-wide">
            A neighbor to team up with
          </h3>
          <p className="mt-1.5 text-lg font-semibold">{offer.ally.name}</p>
          <p className="mt-1 text-base leading-snug">{offer.ally.idea}</p>
          <SourceLink url={offer.ally.url} />
        </div>
      )}
    </section>
  );
}
