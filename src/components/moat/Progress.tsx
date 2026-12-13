"use client";

import { useEffect, useRef, useState } from "react";
import type { MoatStep } from "@/lib/client/useMoat";
import { BlockMap } from "./BlockMap";
import { Check } from "./icons";

const STAGES = [
  "Look around",
  "Find rivals",
  "Read reviews",
  "Write plan",
  "Check links",
];

/** The long wait is the "write the plan" step: keep the owner company with what is actually happening. */
const WRITING = [
  "Matching what customers complain about to what only you can do…",
  "Picking the one offer a chain can't copy…",
  "Lining up your next 30 days with real local dates…",
  "Writing posts in your voice, ready to paste…",
  "Making sure every claim has a link you can check…",
];

function phaseOf(steps: MoatStep[]): number {
  const last = steps.at(-1);
  if (!last) return 0;
  switch (last.stage) {
    case "plan":
      return 2;
    case "extract":
      return 3;
    case "compose":
      return 4;
    case "verify":
      return 5;
    default:
      return steps.length <= 2 ? 1 : 3;
  }
}

const FLOOR = [0.03, 0.1, 0.25, 0.42, 0.6, 0.95];
const TAU = [6, 6, 12, 20, 40, 6]; // seconds a stage is expected to take

const clock = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Progress({
  steps,
  searched,
}: {
  steps: MoatStep[];
  searched: { done: number; total: number };
}) {
  const phase = phaseOf(steps);
  const [tick, setTick] = useState({ elapsed: 0, inPhase: 0, pct: FLOOR[0] });
  const live = useRef({ start: 0, phase, phaseAt: 0, peak: 0 });

  // One clock drives the timer, the bar and the narration: the wait always visibly moves.
  useEffect(() => {
    const now = Date.now();
    live.current.phase = phase;
    live.current.phaseAt = now;
    if (!live.current.start) live.current.start = now;
  }, [phase]);

  useEffect(() => {
    const id = setInterval(() => {
      const L = live.current;
      const now = Date.now();
      const inPhase = Math.max(0, (now - L.phaseAt) / 1000);
      const lo = FLOOR[L.phase];
      const hi = FLOOR[Math.min(5, L.phase + 1)];
      const raw =
        lo + (hi - lo) * 0.9 * (1 - Math.exp(-inPhase / TAU[L.phase]));
      L.peak = Math.min(0.97, Math.max(L.peak, raw));
      setTick({
        elapsed: Math.round((now - L.start) / 1000),
        inPhase,
        pct: L.peak,
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Keep the phone awake and warn before the tab is closed: leaving loses the run.
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const hold = () => {
      navigator.wakeLock
        ?.request("screen")
        .then((l) => (lock = l))
        .catch(() => {});
    };
    hold();
    const onVis = () => document.visibilityState === "visible" && hold();
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("beforeunload", warn);
    const title = document.title;
    document.title = "Surveying your street… · Moat";
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("beforeunload", warn);
      lock?.release().catch(() => {});
      document.title = title;
    };
  }, []);

  const { elapsed, inPhase, pct } = tick;
  const current = steps.at(-1)?.message ?? "Getting started…";
  const writing = phase === 4;
  const line = WRITING[Math.floor(inPhase / 7) % WRITING.length];
  const slow = elapsed > 100;

  return (
    <section
      aria-live="polite"
      className="mt-5 lg:mt-10 lg:grid lg:grid-cols-2 lg:items-start lg:gap-10"
    >
      <div className="on-navy overflow-hidden rounded-2xl bg-chalk text-chalk-ink lg:sticky lg:top-6">
        <BlockMap phase={phase} className="block aspect-[400/210] w-full" />
        <div className="px-4 pb-5 pt-4">
          <h2 className="font-display text-[2rem] font-bold uppercase leading-none tracking-[0.02em]">
            Surveying your street
          </h2>
          <p className="mt-2 text-lg leading-snug text-chalk-dim">
            Usually about a minute. Keep this page open, we&apos;ll keep your
            screen awake.
          </p>
        </div>
      </div>

      <div className="mt-4 lg:mt-0">
        <div className="rounded-2xl border border-border bg-card p-4 lg:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-muted">
              Step {Math.max(1, phase)} of {STAGES.length}:{" "}
              {STAGES[Math.max(1, phase) - 1]}
            </p>
            <p
              className="num font-display text-xl font-semibold"
              aria-label="Time so far"
            >
              {clock(elapsed)}
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Progress, estimated"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct * 100)}
            className="relative mt-3 h-3 overflow-hidden rounded-full bg-blue-soft"
          >
            <div
              className="moat-sweep relative h-full overflow-hidden rounded-full bg-yellow transition-[width] duration-1000 ease-out"
              style={{ width: `${Math.round(pct * 100)}%` }}
            />
          </div>
          <ol className="mt-3 grid grid-cols-5 gap-1" aria-hidden="true">
            {STAGES.map((s, i) => {
              const n = i + 1;
              const done = phase > n;
              const here = Math.max(1, phase) === n;
              return (
                <li
                  key={s}
                  className={`flex h-9 items-center justify-center rounded-md text-center font-display text-[0.8rem] font-semibold uppercase leading-none tracking-wide ${
                    done
                      ? "bg-blue-soft text-foreground"
                      : here
                        ? "moat-pulse bg-chalk text-yellow"
                        : "bg-background text-muted"
                  }`}
                >
                  {done ? <Check className="size-4" /> : s.split(" ")[0]}
                </li>
              );
            })}
          </ol>

          <p
            key={current}
            className="moat-rise mt-4 flex items-start gap-2.5 text-xl font-semibold leading-snug"
          >
            <span
              aria-hidden="true"
              className="moat-pulse mt-2 size-3 shrink-0 rounded-full bg-yellow ring-2 ring-chalk"
            />
            {current}
          </p>
          {writing && (
            <p
              key={line}
              className="moat-rise mt-2 text-lg leading-snug text-muted"
            >
              {line}
            </p>
          )}
          {searched.total > 0 && (
            <div className="mt-3">
              <div className="flex flex-wrap gap-1" aria-hidden="true">
                {Array.from({ length: searched.total }, (_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-4 rounded-full transition-colors duration-500 ${
                      i < searched.done ? "bg-chalk" : "bg-blue-soft"
                    }`}
                  />
                ))}
              </div>
              <p className="num mt-1.5 text-sm text-muted">
                Looked at {searched.done} of {searched.total} searches so far
              </p>
            </div>
          )}
          {slow && (
            <p className="mt-3 rounded-lg bg-yellow-soft p-3 text-base leading-snug">
              Still going. A busy street takes a little longer. Nothing is lost,
              please stay here.
            </p>
          )}
        </div>

        {steps.length > 1 && (
          <ol className="mt-4 space-y-2.5 px-1">
            {steps.slice(0, -1).map((s, i) => (
              <li
                key={i}
                className="moat-rise flex items-start gap-2.5 text-base leading-snug text-muted"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-green text-foreground">
                  <Check className="size-3.5" />
                </span>
                {s.message}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
