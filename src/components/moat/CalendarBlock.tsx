"use client";

import { useRef } from "react";
import type { Intake, MoatResult } from "@/lib/moat-types";
import { CopyButton } from "./CopyButton";
import { friendlyDate } from "./format";
import { SourceLink } from "./SourceLink";

export function CalendarBlock({
  calendar,
  stage,
}: {
  calendar: MoatResult["calendar"];
  stage: Intake["stage"];
}) {
  return (
    <section>
      <h2 className="text-xl font-semibold">
        {stage === "planning" ? "Your first 30 days" : "Your next 30 days"}
      </h2>
      {calendar.length === 0 ? (
        <p className="mt-2 text-base text-muted">
          We didn&apos;t find dated happenings for your street. Try a more
          specific neighborhood.
        </p>
      ) : (
        <ol className="mt-3 space-y-4">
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
      className={`rounded-2xl border p-4 ${
        threat
          ? "border-warn-border bg-warn text-warn-ink"
          : "border-border bg-card"
      }`}
    >
      <p className="text-base font-semibold">
        {friendlyDate(e.date)}
        {threat && (
          <span className="ml-2 rounded-full bg-warn-ink px-2.5 py-0.5 text-sm font-medium text-warn">
            Heads up
          </span>
        )}
      </p>
      <p className="mt-1.5 text-lg font-medium leading-snug">{e.hook}</p>
      <SourceLink url={e.source_url} />
      <p className="mt-1 text-base leading-relaxed">{e.action}</p>
      <blockquote
        ref={ref}
        className="mt-3 whitespace-pre-line rounded-lg border border-border bg-background/70 p-3 text-base leading-relaxed text-foreground"
      >
        {e.copy}
      </blockquote>
      <CopyButton text={e.copy} targetRef={ref} />
    </li>
  );
}
