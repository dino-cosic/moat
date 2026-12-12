"use client";

import { useEffect, useState } from "react";
import { useMoat } from "@/lib/client/useMoat";
import type { Intake } from "@/lib/moat-types";
import { IntakeForm } from "./IntakeForm";
import { Progress } from "./Progress";
import { Result } from "./Result";

const shell = "mx-auto w-full max-w-xl px-4 pb-16";

export function MoatApp() {
  const moat = useMoat();
  // Kept so the form comes back filled in after an error or "Start over".
  const [intake, setIntake] = useState<Intake | null>(null);

  // Each view starts at the top, so a finished plan opens on "Do this first".
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [moat.status]);

  const submit = (i: Intake) => {
    setIntake(i);
    moat.run(i);
  };

  if (moat.status === "running")
    return (
      <div className={shell}>
        <Progress steps={moat.steps} searched={moat.searched} />
      </div>
    );

  if (moat.status === "done" && moat.result && intake)
    return (
      <div className={shell}>
        <Result
          result={moat.result}
          stage={intake.stage}
          notes={moat.notes}
          onStartOver={moat.reset}
        />
      </div>
    );

  return (
    <div className={shell}>
      {moat.status === "error" && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-warn-border bg-warn p-4 text-warn-ink"
        >
          <p className="text-base font-medium">{moat.error}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {intake && (
              <button
                type="button"
                onClick={() => moat.run(intake)}
                className="min-h-12 rounded-lg bg-accent px-5 text-base font-semibold text-accent-ink"
              >
                Try again
              </button>
            )}
            <button
              type="button"
              onClick={moat.reset}
              className="min-h-12 rounded-lg border border-warn-border px-5 text-base font-semibold"
            >
              Start over
            </button>
          </div>
        </div>
      )}
      <IntakeForm initial={intake} onSubmit={submit} />
    </div>
  );
}
