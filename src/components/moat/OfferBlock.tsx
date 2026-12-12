import type { MoatResult, Intake } from "@/lib/moat-types";
import { SourceLink } from "./SourceLink";

export function OfferBlock({
  offer,
  stage,
}: {
  offer: MoatResult["offer"];
  stage: Intake["stage"];
}) {
  return (
    <section>
      <h2 className="text-xl font-semibold">
        {stage === "planning"
          ? "Your opening offer"
          : "Your offer only a local shop can make"}
      </h2>
      <div className="mt-3 rounded-2xl bg-chalk p-5 text-chalk-ink">
        <p className="text-xl font-semibold leading-snug text-balance">
          {offer.headline}
        </p>
        <p className="mt-3 text-base leading-relaxed">{offer.description}</p>
        <p className="mt-3 text-base leading-relaxed text-chalk-dim">
          {offer.why_it_works}
        </p>
      </div>
      {offer.based_on.length > 0 && (
        <div className="mt-1 flex flex-col">
          {offer.based_on.map((u) => (
            <SourceLink key={u} url={u} />
          ))}
        </div>
      )}
      {offer.ally && (
        <div className="mt-4 rounded-2xl border border-border bg-card p-4">
          <h3 className="text-base font-semibold">A neighbor to team up with</h3>
          <p className="mt-1.5 text-base font-medium">{offer.ally.name}</p>
          <p className="mt-1 text-base leading-snug">{offer.ally.idea}</p>
          <SourceLink url={offer.ally.url} />
        </div>
      )}
    </section>
  );
}
