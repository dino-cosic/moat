"use client";

import { useEffect, useState } from "react";
import { useMoat } from "@/lib/client/useMoat";
import type { Intake } from "@/lib/moat-types";
import { Alert } from "./icons";
import { IntakeForm } from "./IntakeForm";
import { Hero, TopBar } from "./Masthead";
import { Progress } from "./Progress";
import { Result } from "./Result";
import { HowItWorks, PlanContents, WhyMoat } from "./WhyMoat";

const shell = "mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8";

export function MoatApp() {
  const moat = useMoat();
  // Kept so the form comes back filled in after an error or "Start over".
  const [intake, setIntake] = useState<Intake | null>(null);

  // Each view starts at the top, so a finished plan opens on "Do this first".
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [moat.status]);

  // The tab says what is happening, for owners who switch away while they wait.
  useEffect(() => {
    if (moat.status === "done") {
      document.title = "Your plan is ready · Moat";
      return () => {
        document.title = "Moat: find what the chains can't do";
      };
    }
  }, [moat.status]);

  const submit = (i: Intake) => {
    setIntake(i);
    moat.run(i);
  };

  if (moat.status === "running")
    return (
      <>
        <TopBar />
        <div className={shell}>
          <Progress steps={moat.steps} searched={moat.searched} />
        </div>
      </>
    );

  if (moat.status === "done" && moat.result && intake)
    return (
      <>
        <TopBar />
        <div className={shell}>
          <Result
            result={moat.result}
            intake={intake}
            notes={moat.notes}
            onStartOver={moat.reset}
          />
        </div>
      </>
    );

  return (
    <>
      <Hero />
      <div className={`${shell} -mt-8 lg:-mt-14`}>
        <div
          id="start"
          className="mx-auto max-w-4xl scroll-mt-4 rounded-2xl border-2 border-[#0e2447] bg-card px-4 pb-6 pt-6 shadow-[0_12px_32px_-12px_rgba(14,36,71,0.35)] sm:px-8 sm:pb-8 sm:pt-8"
        >
          {moat.status === "error" && (
            <div
              role="alert"
              className="mb-6 rounded-xl border-2 border-warn-ink bg-warn p-4 text-warn-ink"
            >
              <p className="flex items-start gap-2 text-lg font-semibold leading-snug">
                <Alert className="mt-0.5 size-5 shrink-0" />
                {moat.error}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {intake && (
                  <button
                    type="button"
                    onClick={() => moat.run(intake)}
                    className="min-h-12 rounded-lg border-2 border-[#0e2447] bg-yellow px-5 text-base font-semibold text-foreground"
                  >
                    Try again
                  </button>
                )}
                <button
                  type="button"
                  onClick={moat.reset}
                  className="min-h-12 rounded-lg border-2 border-warn-ink px-5 text-base font-semibold"
                >
                  Start over
                </button>
              </div>
            </div>
          )}
          <IntakeForm initial={intake} onSubmit={submit} />
        </div>
      </div>
      <HowItWorks />
      <WhyMoat />
      <PlanContents />
      <footer className="mx-auto mt-16 w-full max-w-6xl px-4 pb-10 text-base text-muted sm:px-6 lg:px-8">
        We search the web just now and write your plan. Check the links, you
        know your street best.
      </footer>
    </>
  );
}
