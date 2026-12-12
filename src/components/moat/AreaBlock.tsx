import type { MoatResult } from "@/lib/moat-types";
import { SourceLink } from "./SourceLink";

const TYPE_LABEL: Record<MoatResult["area"]["types"][number]["type"], string> = {
  office: "Office area",
  school: "Schools nearby",
  family: "Family homes",
  students: "Students nearby",
  tourist: "Visitors and tourists",
  nightlife: "Evening crowd",
  shopping: "Shopping street",
};

export function AreaBlock({ area }: { area: MoatResult["area"] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold">Your area</h2>
      <p className="mt-2 text-lg leading-relaxed">{area.summary}</p>

      {area.types.length > 0 && (
        <>
          <h3 className="mt-6 text-base font-semibold">Who&apos;s around</h3>
          <ul className="mt-2 divide-y divide-border border-y border-border">
            {area.types.map((t, i) => (
              <li key={i} className="py-3">
                <span className="inline-block rounded-full bg-chalk px-3 py-1 text-sm font-medium text-chalk-ink">
                  {TYPE_LABEL[t.type]}
                </span>
                <p className="mt-2 text-base leading-snug">{t.signal}</p>
                <SourceLink url={t.url} />
              </li>
            ))}
          </ul>
        </>
      )}

      {area.busy_times.length > 0 && (
        <>
          <h3 className="mt-6 text-base font-semibold">
            When your street is busy
          </h3>
          <ul className="mt-2 space-y-2">
            {area.busy_times.map((b, i) => (
              <li key={i} className="text-base leading-snug">
                <span className="font-medium">{b.when}:</span> {b.who}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            This is our best read from what&apos;s around, not foot-traffic
            counts.
          </p>
        </>
      )}

      {area.hours_tip && (
        <>
          <h3 className="mt-6 text-base font-semibold">
            Hours worth thinking about
          </h3>
          <p className="mt-2 text-base leading-snug">
            {area.hours_tip.suggestion}
          </p>
          <p className="mt-1 text-base leading-snug text-muted">
            {area.hours_tip.why}
          </p>
          {area.hours_tip.vs_current && (
            <p className="mt-1 text-base leading-snug">
              {area.hours_tip.vs_current}
            </p>
          )}
        </>
      )}
    </section>
  );
}
