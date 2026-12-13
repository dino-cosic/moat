import { STARTUP_GROUPS, type StartupGuide } from "@/lib/moat-types";
import { SectionHead } from "./Plate";
import { SourceLink } from "./SourceLink";

export const GROUP_LABEL: Record<(typeof STARTUP_GROUPS)[number], string> = {
  form: "Make it official",
  license: "Licenses and permits",
  tax: "Taxes",
  insurance: "Insurance",
  hiring: "Hiring",
  space: "Your space",
};

export function StartupBlock({
  guide,
  notes,
}: {
  guide: StartupGuide;
  notes: string[];
}) {
  let n = 0;
  return (
    <section aria-labelledby="paperwork">
      <SectionHead
        id="paperwork"
        title="Paperwork to open"
        hint="Rules differ by city and state. Check each link with the office before you pay or file."
        color="blue"
      />
      <div className="mt-3 rounded-2xl border-2 border-[#0e2447] bg-blue-soft p-5">
        <p className="text-lg leading-relaxed">{guide.summary}</p>
      </div>
      <div className="mt-4 space-y-4">
        {STARTUP_GROUPS.map((g) => {
          const steps = guide.steps.filter((s) => s.group === g);
          if (steps.length === 0) return null;
          return (
            <div key={g}>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide">
                {GROUP_LABEL[g]}
              </h3>
              <ol className="mt-2 space-y-3">
                {steps.map((s) => (
                  <li
                    key={s.url + s.title}
                    className="rounded-2xl border-2 border-[#0e2447] bg-card p-4"
                  >
                    <p className="text-lg font-semibold leading-snug">
                      <span className="mr-2 text-muted">{++n}.</span>
                      {s.title}
                    </p>
                    <p className="mt-1 text-base leading-relaxed">
                      {s.what_to_do}
                    </p>
                    {(s.who || s.cost_hint) && (
                      <p className="mt-1 text-base text-muted">
                        {[s.who, s.cost_hint].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    <SourceLink url={s.url} />
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
      {guide.ask_a_pro.length > 0 && (
        <div className="mt-4 rounded-2xl border-2 border-[#0e2447] bg-yellow-soft p-4">
          <h3 className="font-display text-xl font-bold uppercase tracking-wide">
            Worth asking a lawyer or accountant
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-base leading-relaxed">
            {guide.ask_a_pro.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>
      )}
      {notes.map((t) => (
        <p
          key={t}
          className="mt-3 rounded-2xl border-2 border-warn-border bg-warn p-4 text-base text-warn-ink"
        >
          {t}
        </p>
      ))}
      <p className="mt-3 text-sm text-muted">
        General information from the web, not legal advice.
      </p>
    </section>
  );
}
