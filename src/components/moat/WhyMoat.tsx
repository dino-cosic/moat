import { SectionHead, type KeyColor } from "./Plate";

const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";

type Fact = {
  big: string;
  unit: string;
  line: string;
  note?: string;
  source: string;
  url: string;
};

// Figures from docs/MARKET-DATA.md. Re-check there before changing any number.
const FACTS: Fact[] = [
  {
    big: "40",
    unit: "%",
    line: "of owners who don't use AI say they don't know where to start.",
    source: "Goldman Sachs 10,000 Small Businesses",
    url: "https://www.goldmansachs.com/pdfs/citizenship/10000-small-businesses/us/news-and-program-information/pages/infographic-artificial-intelligence/transcript.pdf",
  },
  {
    big: "5",
    unit: "hrs",
    line: "saved each week by the typical owner who uses AI.",
    note: "Owners' own estimates.",
    source: "SBE Council survey, March 2026",
    url: "https://sbecouncil.org/2026/03/11/new-sbe-council-tech-use-survey-the-digital-state-of-small-business",
  },
  {
    big: "+14",
    unit: "pts",
    line: "higher expected sales growth than similar shops that don't use it.",
    note: "A link, not proof that AI caused it.",
    source: "New York Fed, October 2026",
    url: "https://libertystreeteconomics.newyorkfed.org/2026/10/ai-adoption-and-employment-expectations-evidence-from-a-survey-of-small-business-owners",
  },
];

const STEPS = [
  {
    when: "30 seconds",
    title: "Tell us about your shop",
    body: "Four plain questions: what you sell, where, and what you want more of. No sign-up.",
  },
  {
    when: "About a minute",
    title: "We look around your street",
    body: "We search the web just now: nearby rivals, what their customers complain about, who is around, what's on in the next 30 days.",
  },
  {
    when: "This week",
    title: "You get one thing to do first",
    body: "A dated plan and posts ready to paste. Every claim links to where we found it.",
  },
];

const CONTENTS: { name: string; what: string; color: KeyColor }[] = [
  {
    name: "Do this first",
    what: "One move for this week, under an hour, free.",
    color: "yellow",
  },
  {
    name: "Who you're up against",
    what: "Nearby chains and shops, and what their customers complain about.",
    color: "pink",
  },
  {
    name: "Your area",
    what: "Who is around, and when your street is busy.",
    color: "blue",
  },
  {
    name: "Your offer",
    what: "What only a local shop can promise.",
    color: "yellow",
  },
  {
    name: "Your next 30 days",
    what: "Dated moments, plus posts to copy.",
    color: "green",
  },
];

/** How it works: three beats on a hairline rule. Sequence carries information here. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how" className={`${wrap} mt-16 lg:mt-24`}>
      <SectionHead id="how" color="blue" title="How it works" />
      <ol className="mt-6 grid border-t-2 border-[#0e2447] sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            className={`py-5 sm:px-6 sm:py-6 ${i > 0 ? "border-t border-border sm:border-l sm:border-t-0" : "sm:pl-0"}`}
          >
            <p className="font-display text-xl font-semibold uppercase tracking-[0.06em] text-accent">
              {s.when}
            </p>
            <h3 className="mt-1 text-2xl font-bold leading-tight">{s.title}</h3>
            <p className="mt-2 max-w-[38ch] text-lg leading-snug text-muted">
              {s.body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The evidence: a navy plate, figures set into a ledger beside the argument. */
export function WhyMoat() {
  return (
    <section
      aria-labelledby="why-moat"
      className="on-navy mt-16 bg-chalk text-chalk-ink lg:mt-24"
    >
      <div
        className={`${wrap} grid gap-10 py-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-16 lg:py-20`}
      >
        <div className="lg:sticky lg:top-10 lg:self-start">
          <h2
            id="why-moat"
            className="font-display text-5xl font-bold uppercase leading-[0.95] text-balance sm:text-6xl"
          >
            Starting is the hard part<span className="text-yellow">.</span>
          </h2>
          <p className="mt-4 max-w-[34ch] text-xl leading-snug text-chalk-dim">
            You&apos;ve heard AI can help a shop like yours. Nobody showed you
            what to do on Monday. Moat does.
          </p>
        </div>
        <div>
          <ul className="border-t border-white/25">
            {FACTS.map((f) => (
              <li
                key={f.big}
                className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-x-4 border-b border-white/25 py-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-6"
              >
                <p className="whitespace-nowrap font-display text-6xl font-bold leading-none text-yellow">
                  {f.big}
                  <span className="ml-1 text-3xl">{f.unit}</span>
                </p>
                <div>
                  <p className="text-xl leading-snug">{f.line}</p>
                  {f.note && (
                    <p className="mt-1 text-base text-chalk-dim">{f.note}</p>
                  )}
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-11 items-center text-base font-medium text-chalk-ink underline decoration-chalk-dim decoration-2 underline-offset-4 hover:decoration-yellow"
                  >
                    {f.source}
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-xl border-2 border-warn-border bg-warn p-4 text-lg leading-snug text-warn-ink">
            <strong>Being honest:</strong> only 31% of small firms say AI raised
            their sales (New York Fed, 2025 Small Business Credit Survey). A
            tool alone doesn&apos;t do it. Knowing the one thing to do this week
            does.
          </p>
        </div>
      </div>
    </section>
  );
}

/** What the plan holds, keyed in the same colours the plan uses. */
export function PlanContents() {
  return (
    <section aria-labelledby="inside" className={`${wrap} mt-16 lg:mt-24`}>
      <SectionHead
        id="inside"
        color="green"
        title="What's in your plan"
        hint="Everything is written for your street, this month."
      />
      <ul className="mt-6 grid border-t-2 border-[#0e2447] sm:grid-cols-2 sm:gap-x-12">
        {CONTENTS.map((c) => (
          <li
            key={c.name}
            className="flex items-start gap-3 border-b border-border py-4"
          >
            <span
              aria-hidden="true"
              className="mt-1 size-5 shrink-0 rounded-[4px] border-2 border-[#0e2447]"
              style={{
                background: {
                  yellow: "#ffd23f",
                  pink: "#f1a7a0",
                  blue: "#9cc3e0",
                  green: "#b5d99c",
                  navy: "#16325c",
                }[c.color],
              }}
            />
            <p className="text-lg leading-snug">
              <strong className="font-bold">{c.name}.</strong> {c.what}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col items-start gap-3">
        <a
          href="#start"
          className="inline-flex min-h-14 items-center rounded-xl border-2 border-[#0e2447] bg-yellow px-7 text-xl font-bold text-foreground shadow-[0_6px_14px_-6px_rgba(14,36,71,0.5)] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Make my plan
        </a>
        <p className="text-base text-muted">
          About a minute. Free. No sign-up.
        </p>
      </div>
    </section>
  );
}
