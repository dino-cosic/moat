"use client";

import { useRef } from "react";
import type { Intake, MoatResult } from "@/lib/moat-types";
import { CopyButton } from "./CopyButton";
import { dateParts, friendlyDate } from "./format";
import { Alert } from "./icons";
import { Chip, DateTile, SectionHead } from "./Plate";
import { SourceLink } from "./SourceLink";

export function CalendarBlock({
  calendar,
  stage,
}: {
  calendar: MoatResult["calendar"];
  stage: Intake["stage"];
}) {
  return (
    <section aria-labelledby="calendar">
      <SectionHead
        id="calendar"
        title={
          stage === "planning" ? "Your first 30 days" : "Your next 30 days"
        }
        hint="Each date comes with a post you can copy and paste."
        color="blue"
      />
      {calendar.length === 0 ? (
        <p className="mt-3 text-base text-muted">
          We didn&apos;t find dated happenings for your street. Try a more
          specific neighborhood.
        </p>
      ) : (
        <ol className="mt-4 space-y-4">
          {calendar.map((e, i) => (
            <CalendarEntry key={i} e={e} />
          ))}
        </ol>
      )}
    </section>
  );
}

function CalendarEntry({ e }: { e: MoatResult["calendar"][number] }) {
  const ref = useRef<HTMLQuoteElement>(null);
  const threat = e.type === "threat";
  return (
    <li
      className={`rounded-2xl border-2 p-4 ${
        threat
          ? "border-warn-ink bg-warn text-warn-ink"
          : "border-border bg-card"
      }`}
    >
      <div className="flex gap-4">
        <DateTile parts={dateParts(e.date)} tone={threat ? "warn" : "light"} />
        <div className="min-w-0 flex-1">
          <p className="sr-only">{friendlyDate(e.date)}</p>
          {threat && (
            <p className="mb-1.5">
              <Chip tone="warn">
                <Alert className="mr-1 size-3.5" /> Heads up
              </Chip>
            </p>
          )}
          <p className="text-xl font-semibold leading-snug">{e.hook}</p>
          <SourceLink url={e.source_url} />
        </div>
      </div>
      <p className="mt-2 text-base leading-relaxed">
        <span className="font-bold">What to do: </span>
        {e.action}
      </p>
      <p className="mt-4 text-sm font-bold uppercase tracking-wide text-muted">
        Ready to post
      </p>
      <blockquote
        ref={ref}
        className="mt-1.5 whitespace-pre-line rounded-xl border-2 border-dashed border-[#0e2447]/50 bg-white p-3.5 text-base leading-relaxed text-foreground"
      >
        {e.copy}
      </blockquote>
      <CopyButton text={e.copy} targetRef={ref} />
    </li>
  );
}
