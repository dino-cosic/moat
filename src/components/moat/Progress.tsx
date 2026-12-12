import type { MoatStep } from "@/lib/client/useMoat";

function Tick() {
  return (
    <svg viewBox="0 0 20 20" className="size-5 shrink-0 text-accent" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <path d="M6 10.5l2.7 2.7L14 7.8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Progress({
  steps,
  searched,
}: {
  steps: MoatStep[];
  searched: { done: number; total: number };
}) {
  return (
    <section className="mt-8" aria-live="polite">
      <h2 className="text-2xl font-semibold tracking-tight">
        Working on your plan
      </h2>
      <p className="mt-1 text-lg text-muted">This takes about a minute.</p>
      <ol className="mt-6 space-y-4">
        {steps.map((s, i) => {
          const current = i === steps.length - 1;
          return (
            <li key={i} className="flex items-start gap-3 text-lg leading-snug">
              {current ? (
                <span className="mt-1.5 flex size-5 shrink-0 items-center justify-center" aria-hidden="true">
                  <span className="size-3 rounded-full bg-accent motion-safe:animate-pulse" />
                </span>
              ) : (
                <span className="mt-0.5"><Tick /></span>
              )}
              <span className={current ? "font-medium" : "text-muted"}>
                {s.message}
              </span>
            </li>
          );
        })}
      </ol>
      {searched.total > 0 && (
        <p className="mt-6 text-sm text-muted">
          Looked at {searched.done} of {searched.total} pages
        </p>
      )}
    </section>
  );
}
