import type { Intake, MoatResult } from "@/lib/moat-types";
import { SourceLink } from "./SourceLink";

const KIND_LABEL = {
  chain: "Chain",
  big_player: "Big player",
  local: "Local shop",
} as const;

export function CompetitorCards({
  cards,
  stage,
}: {
  cards: MoatResult["battle_cards"];
  stage: Intake["stage"];
}) {
  return (
    <section>
      <h2 className="text-xl font-semibold">
        {stage === "planning" ? "Who you'd be up against" : "Who you're up against"}
      </h2>
      <ul className="mt-3 space-y-4">
        {cards.map((c, i) => {
          const big = c.kind !== "local";
          return (
            <li key={i} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold">{c.competitor}</h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${
                    big ? "bg-brick text-brick-ink" : "bg-border text-foreground"
                  }`}
                >
                  {KIND_LABEL[c.kind]}
                </span>
              </div>
              {c.distance_hint && (
                <p className="mt-0.5 text-sm text-muted">{c.distance_hint}</p>
              )}
              <p className="mt-2 text-base leading-relaxed">{c.weakness}</p>
              {c.evidence_strength === "thin" && (
                <p className="mt-2 text-sm font-medium text-muted">
                  Only a little info found on this one
                </p>
              )}
              {c.evidence.length > 0 && (
                <ul className="mt-2 divide-y divide-border">
                  {c.evidence.map((e, j) => (
                    <li key={j} className="py-1.5">
                      <p className="text-base leading-snug">{e.snippet}</p>
                      <SourceLink url={e.url} />
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-base leading-relaxed">
                <span className="font-semibold">
                  {big ? "How you win" : "How you stand apart"}:
                </span>{" "}
                {c.how_you_win}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
