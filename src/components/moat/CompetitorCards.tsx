"use client";

import { useState } from "react";
import type { Intake, MoatResult } from "@/lib/moat-types";
import { MapKey } from "./BlockMap";
import { ChevronDown } from "./icons";
import { Chip, SectionHead } from "./Plate";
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
  // One rival open at a time keeps the list short; the first starts open.
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section aria-labelledby="rivals">
      <SectionHead
        id="rivals"
        title={
          stage === "planning"
            ? "Who you'd be up against"
            : "Who you're up against"
        }
        hint="Tap a name to see what they keep getting wrong."
        color="pink"
      />
      <MapKey className="mt-3 text-muted" />
      <ul className="mt-4 space-y-3">
        {cards.map((c, i) => {
          const big = c.kind !== "local";
          const isOpen = open === i;
          return (
            <li
              key={i}
              className="overflow-hidden rounded-2xl border-2 border-[#0e2447] bg-card"
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`rival-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left ${big ? "bg-pink" : "bg-[#ffe9a0]"}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="font-display text-[1.6rem] font-bold uppercase leading-none tracking-wide">
                        {c.competitor}
                      </span>
                      <Chip tone="navy">{KIND_LABEL[c.kind]}</Chip>
                    </span>
                    {c.distance_hint && (
                      <span className="mt-1 block text-sm font-medium text-foreground/80">
                        {c.distance_hint}
                      </span>
                    )}
                    {!isOpen && (
                      <span className="mt-1.5 line-clamp-2 block text-base leading-snug print:hidden">
                        {c.weakness}
                      </span>
                    )}
                  </span>
                  <ChevronDown
                    className={`mt-1 size-6 shrink-0 transition-transform print:hidden ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </h3>
              <div
                id={`rival-${i}`}
                className={`p-4 ${isOpen ? "" : "hidden"} print:block`}
              >
                <p className="text-lg leading-relaxed">{c.weakness}</p>
                {c.evidence_strength === "thin" && (
                  <p className="mt-2 inline-block rounded-md bg-warn px-2.5 py-1 text-sm font-semibold text-warn-ink">
                    Only a little info found on this one
                  </p>
                )}
                {c.evidence.length > 0 && (
                  <ul className="mt-3 divide-y divide-border border-y border-border">
                    {c.evidence.map((e, j) => (
                      <li key={j} className="py-2">
                        <p className="text-base leading-snug text-muted">
                          &ldquo;{e.snippet}&rdquo;
                        </p>
                        <SourceLink url={e.url} />
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-4 rounded-xl bg-blue-soft p-3.5">
                  <p className="font-display text-lg font-bold uppercase tracking-wide">
                    {big ? "How you win" : "How you stand apart"}
                  </p>
                  <p className="mt-1 text-base leading-relaxed">
                    {c.how_you_win}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
