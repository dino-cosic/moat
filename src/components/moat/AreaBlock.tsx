import type { MoatResult } from "@/lib/moat-types";
import { Chip, SectionHead } from "./Plate";
import { SourceLink } from "./SourceLink";

const TYPE_LABEL: Record<MoatResult["area"]["types"][number]["type"], string> =
  {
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
    <section aria-labelledby="area">
      <SectionHead id="area" title="Your area" color="green" />
      <p className="mt-3 text-lg leading-relaxed">{area.summary}</p>

      {area.types.length > 0 && (
        <div className="mt-5">
          <h3 className="text-base font-bold">Who&apos;s around</h3>
          <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-card">
            {area.types.map((t, i) => (
              <li key={i} className="px-4 py-3">
                <Chip tone="neutral">{TYPE_LABEL[t.type]}</Chip>
                <p className="mt-2 text-base leading-snug">{t.signal}</p>
                <SourceLink url={t.url} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {area.busy_times.length > 0 && (
        <div className="mt-5">
          <h3 className="text-base font-bold">When your street is busy</h3>
          <ul className="mt-2 divide-y divide-[#0e2447]/15 rounded-2xl bg-green-soft px-4">
            {area.busy_times.map((b, i) => (
              <li
                key={i}
                className="py-3 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4"
              >
                <p className="font-display text-xl font-bold uppercase leading-tight tracking-wide">
                  {b.when}
                </p>
                <p className="mt-0.5 text-base leading-snug sm:mt-0">{b.who}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">
            This is our best read from what&apos;s around, not foot-traffic
            counts.
          </p>
        </div>
      )}

      {area.hours_tip && (
        <div className="mt-5 rounded-2xl border-2 border-[#0e2447] bg-blue-soft p-4">
          <h3 className="font-display text-xl font-bold uppercase tracking-wide">
            Hours worth thinking about
          </h3>
          <p className="mt-1.5 text-lg font-semibold leading-snug">
            {area.hours_tip.suggestion}
          </p>
          <p className="mt-1.5 text-base leading-snug">{area.hours_tip.why}</p>
          {area.hours_tip.vs_current && (
            <p className="mt-1.5 text-base leading-snug text-muted">
              {area.hours_tip.vs_current}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
