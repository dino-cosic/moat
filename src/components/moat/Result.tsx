"use client";

import { useEffect, useRef, useState } from "react";
import { useStartup } from "@/lib/client/useStartup";
import type { Intake, MoatResult } from "@/lib/moat-types";
import { AreaBlock } from "./AreaBlock";
import { CalendarBlock } from "./CalendarBlock";
import { CompetitorCards } from "./CompetitorCards";
import { FirstMove } from "./FirstMove";
import { dateParts } from "./format";
import {
  Alert,
  ArrowRight,
  CalendarIcon,
  FileText,
  Flag,
  Overview,
  Pin,
  Tag,
} from "./icons";
import { OfferBlock } from "./OfferBlock";
import { Chip, DateTile } from "./Plate";
import { ReportActions } from "./ReportActions";
import { StartupBlock } from "./StartupBlock";

type TabId =
  "overview" | "area" | "offer" | "calendar" | "rivals" | "paperwork";

const ICON = {
  overview: Overview,
  area: Pin,
  offer: Tag,
  calendar: CalendarIcon,
  rivals: Flag,
  paperwork: FileText,
} as const;

const KIND_LABEL = {
  chain: "Chain",
  big_player: "Big player",
  local: "Local shop",
} as const;

export function Result({
  result,
  intake,
  notes,
  onStartOver,
}: {
  result: MoatResult;
  intake: Intake;
  notes: string[];
  onStartOver: () => void;
}) {
  const stage = intake.stage;
  const startup = useStartup();
  const [tab, setTab] = useState<TabId>("overview");
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const title = intake.business?.trim() || `A new ${intake.category}`;

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "overview", label: "Plan" },
    { id: "area", label: "Area" },
    { id: "offer", label: "Offer" },
    { id: "calendar", label: "30 days", count: result.calendar.length },
    { id: "rivals", label: "Rivals", count: result.battle_cards.length },
  ];
  if (startup.guide) tabs.push({ id: "paperwork", label: "Paperwork" });

  const go = (id: TabId) => {
    setTab(id);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // The paperwork lookup finishes in the background: take the owner to it.
  const hasGuide = Boolean(startup.guide);
  const [sawGuide, setSawGuide] = useState(false);
  if (hasGuide !== sawGuide) {
    setSawGuide(hasGuide);
    if (hasGuide) setTab("paperwork");
  }
  useEffect(() => {
    if (hasGuide) window.scrollTo({ top: 0, behavior: "instant" });
  }, [hasGuide]);

  const onKey = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === tab);
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown")
      n = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    if (n < 0) return;
    e.preventDefault();
    const id = tabs[n].id;
    setTab(id);
    tabRefs.current[id]?.focus();
  };

  const panel = (id: TabId) =>
    `min-w-0 ${tab === id ? "moat-rise" : "hidden"} print:block print:mb-8`;

  const nextDates = result.calendar.slice(0, 3);

  return (
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-10">
      <header className="mt-5 flex items-start justify-between gap-4 lg:col-span-2 lg:mt-8">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-muted">
            {stage === "planning" ? "Your plan, before you open" : "Your plan"}
          </p>
          <h1 className="font-display text-[2.1rem] font-bold uppercase leading-none tracking-[0.02em] text-balance lg:text-5xl">
            {title}
          </h1>
          <p className="mt-1 text-base text-muted">{intake.location}</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="print:hidden hidden min-h-11 shrink-0 items-center rounded-xl border-2 border-[#0e2447] bg-card px-4 font-semibold hover:bg-yellow active:translate-y-px sm:inline-flex"
        >
          Save as PDF
        </button>
      </header>

      <nav
        aria-label="Your plan"
        className="print:hidden fixed inset-x-0 bottom-0 z-20 border-t-2 border-[#0e2447] bg-card pb-[env(safe-area-inset-bottom)] lg:sticky lg:z-auto lg:mt-6 lg:self-start lg:border-0 lg:bg-transparent lg:pb-0 lg:top-6"
      >
        <div
          role="tablist"
          aria-label="Sections of your plan"
          onKeyDown={onKey}
          className="mx-auto flex max-w-2xl lg:max-w-none lg:flex-col lg:gap-1.5"
        >
          {tabs.map((t) => {
            const Icon = ICON[t.id];
            const on = tab === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el;
                }}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={on}
                aria-controls={`panel-${t.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => go(t.id)}
                className={`relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 px-1 font-display text-[0.95rem] font-semibold uppercase leading-none tracking-wide lg:min-h-12 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:border-2 lg:px-4 lg:text-lg ${
                  on
                    ? "bg-yellow text-foreground lg:border-[#0e2447]"
                    : "text-muted hover:bg-yellow-soft lg:border-transparent lg:text-foreground"
                }`}
              >
                <Icon className="size-6" />
                <span>{t.label}</span>
                {t.count != null && (
                  <span className="num hidden rounded-md bg-chalk px-1.5 py-0.5 text-sm text-chalk-ink lg:ml-auto lg:inline">
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="mt-5 min-w-0 pb-24 lg:mt-6 lg:pb-8">
        {/* Plan: the one thing to do, and a glance at everything else. */}
        <div
          role="tabpanel"
          id="panel-overview"
          aria-labelledby="tab-overview"
          className={panel("overview")}
        >
          <div className="space-y-6">
            <FirstMove move={result.first_move} />

            <section aria-labelledby="glance-offer">
              <div className="rounded-2xl border-2 border-[#0e2447] bg-yellow-soft p-5">
                <h2
                  id="glance-offer"
                  className="font-display text-xl font-bold uppercase tracking-wide"
                >
                  {stage === "planning"
                    ? "Your opening offer"
                    : "Your offer only a local shop can make"}
                </h2>
                <p className="mt-2 font-display text-[1.8rem] font-bold uppercase leading-[1.02] text-balance">
                  {result.offer.headline}
                </p>
                <button
                  type="button"
                  onClick={() => go("offer")}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-4"
                >
                  See how it works <ArrowRight className="size-4" />
                </button>
              </div>
            </section>

            {nextDates.length > 0 && (
              <section aria-labelledby="glance-dates">
                <h2
                  id="glance-dates"
                  className="font-display text-xl font-bold uppercase tracking-wide"
                >
                  Coming up
                </h2>
                <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-card">
                  {nextDates.map((e, i) => (
                    <li key={i} className="flex items-center gap-3 p-3">
                      <DateTile
                        parts={dateParts(e.date)}
                        tone={e.type === "threat" ? "warn" : "light"}
                      />
                      <div className="min-w-0 flex-1">
                        {e.type === "threat" && (
                          <Chip tone="warn">
                            <Alert className="mr-1 size-3.5" /> Heads up
                          </Chip>
                        )}
                        <p className="text-lg font-semibold leading-snug">
                          {e.hook}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => go("calendar")}
                  className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-4"
                >
                  All {result.calendar.length} dates and posts to copy
                  <ArrowRight className="size-4" />
                </button>
              </section>
            )}

            {result.battle_cards.length > 0 && (
              <section aria-labelledby="glance-rivals">
                <h2
                  id="glance-rivals"
                  className="font-display text-xl font-bold uppercase tracking-wide"
                >
                  {stage === "planning"
                    ? "Who you'd be up against"
                    : "Who you're up against"}
                </h2>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {result.battle_cards.map((c, i) => (
                    <li
                      key={i}
                      className={`rounded-lg border-2 border-[#0e2447] px-3 py-1.5 font-display text-lg font-bold uppercase tracking-wide ${c.kind === "local" ? "bg-[#ffe9a0]" : "bg-pink"}`}
                      title={KIND_LABEL[c.kind]}
                    >
                      {c.competitor}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => go("rivals")}
                  className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-4"
                >
                  What each one keeps getting wrong
                  <ArrowRight className="size-4" />
                </button>
              </section>
            )}

            {notes.length > 0 && (
              <div className="rounded-2xl border-2 border-warn-border bg-warn p-4 text-base leading-relaxed text-warn-ink">
                {notes.map((n, i) => (
                  <p key={i} className={i > 0 ? "mt-2" : ""}>
                    {n}
                  </p>
                ))}
              </div>
            )}

            <section
              aria-labelledby="take-it"
              className="print:hidden rounded-2xl bg-blue-soft p-5"
            >
              <h2
                id="take-it"
                className="font-display text-xl font-bold uppercase tracking-wide"
              >
                Take it with you
              </h2>
              <p className="mt-1 mb-3 text-base leading-snug">
                We searched the web just now and wrote this for you. Check the
                links, you know your street best.
              </p>
              <ReportActions
                result={result}
                intake={intake}
                startup={startup.guide}
                paperwork={
                  stage === "planning" && !startup.guide ? (
                    <button
                      type="button"
                      disabled={startup.status === "loading"}
                      onClick={() => startup.run(intake)}
                      className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#0e2447] bg-yellow px-5 text-lg font-semibold hover:brightness-95 active:translate-y-px disabled:opacity-70"
                    >
                      {startup.status === "loading"
                        ? "Looking up the paperwork… (about 30 seconds)"
                        : "Add paperwork to open"}
                    </button>
                  ) : null
                }
              />
              {startup.status === "error" && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border-2 border-warn-ink bg-warn p-3 text-base font-semibold text-warn-ink"
                >
                  {startup.error}
                </p>
              )}
              <button
                type="button"
                onClick={onStartOver}
                className="mt-3 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-[#0e2447] bg-card px-5 text-lg font-semibold hover:bg-yellow active:translate-y-px"
              >
                Try another shop or street
                <ArrowRight />
              </button>
            </section>
          </div>
        </div>

        <div
          role="tabpanel"
          id="panel-area"
          aria-labelledby="tab-area"
          className={panel("area")}
        >
          <AreaBlock area={result.area} />
        </div>
        <div
          role="tabpanel"
          id="panel-offer"
          aria-labelledby="tab-offer"
          className={panel("offer")}
        >
          <OfferBlock offer={result.offer} stage={stage} />
        </div>
        <div
          role="tabpanel"
          id="panel-calendar"
          aria-labelledby="tab-calendar"
          className={panel("calendar")}
        >
          <CalendarBlock calendar={result.calendar} stage={stage} />
        </div>
        <div
          role="tabpanel"
          id="panel-rivals"
          aria-labelledby="tab-rivals"
          className={panel("rivals")}
        >
          <CompetitorCards cards={result.battle_cards} stage={stage} />
        </div>
        {startup.guide && (
          <div
            role="tabpanel"
            id="panel-paperwork"
            aria-labelledby="tab-paperwork"
            className={panel("paperwork")}
          >
            <StartupBlock guide={startup.guide} notes={startup.notes} />
          </div>
        )}
      </main>
    </div>
  );
}
