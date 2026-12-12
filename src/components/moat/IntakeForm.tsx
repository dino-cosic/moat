"use client";

import { useState } from "react";
import { IntakeSchema, type Intake } from "@/lib/moat-types";

type Stage = Intake["stage"];
type Fields = {
  business: string;
  category: string;
  location: string;
  goal: string;
  competitors: string;
  hours: string;
};
type Errors = Partial<Record<keyof Fields, string>>;

const input =
  "mt-1.5 block min-h-12 w-full rounded-lg border border-border bg-card px-3.5 text-base text-foreground placeholder:text-placeholder focus:border-accent";

const EXAMPLES: { label: string; intake: Intake }[] = [
  {
    label: "Coffee shop in The Loop, Chicago",
    intake: {
      stage: "running",
      business: "Corner Cup",
      category: "coffee shop",
      location: "The Loop, Chicago",
      goal: "More people on weekday mornings",
    },
  },
  {
    label: "Bakery in Park Slope, Brooklyn",
    intake: {
      stage: "running",
      business: "Sweet Rise Bakery",
      category: "bakery",
      location: "Park Slope, Brooklyn",
      goal: "More weekend regulars",
    },
  },
  {
    label: "Thinking of a bookshop in the Mission, San Francisco",
    intake: {
      stage: "planning",
      category: "bookshop",
      location: "Mission District, San Francisco",
      goal: "Find the gap to open into",
    },
  },
];

function validate(stage: Stage, f: Fields): Errors {
  const e: Errors = {};
  if (stage === "running" && !f.business.trim())
    e.business = "Please tell us the name of your business.";
  if (f.category.trim().length < 2)
    e.category = "What kind of shop is it? For example: bakery.";
  if (f.location.trim().length < 3)
    e.location = "Where is it? For example: Andersonville, Chicago.";
  if (f.goal.trim().length < 3)
    e.goal = "Tell us what you want most right now.";
  return e;
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-base font-medium">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-base text-brick-ink">
          {error}
        </p>
      )}
    </div>
  );
}

export function IntakeForm({
  initial,
  onSubmit,
}: {
  initial: Intake | null;
  onSubmit: (i: Intake) => void;
}) {
  const [stage, setStage] = useState<Stage>(initial?.stage ?? "running");
  const [f, setF] = useState<Fields>({
    business: initial?.business ?? "",
    category: initial?.category ?? "",
    location: initial?.location ?? "",
    goal: initial?.goal ?? "",
    competitors: initial?.competitors ?? "",
    hours: initial?.hours ?? "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const running = stage === "running";

  const bind = (k: keyof Fields) => ({
    id: k,
    value: f[k],
    onChange: (ev: React.ChangeEvent<HTMLInputElement>) =>
      setF((p) => ({ ...p, [k]: ev.target.value })),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
    className: input,
  });

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const errs = validate(stage, f);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const parsed = IntakeSchema.safeParse({
      stage,
      business: running ? f.business : undefined,
      category: f.category,
      location: f.location,
      goal: f.goal,
      competitors: f.competitors || undefined,
      hours: running ? f.hours || undefined : undefined,
    });
    if (parsed.success) onSubmit(parsed.data);
    else
      setErrors({
        location: "Please check what you typed and try again.",
      });
  };

  const choice = (value: Stage, label: string) => {
    const on = stage === value;
    return (
      <button
        type="button"
        role="radio"
        aria-checked={on}
        onClick={() => {
          setStage(value);
          setErrors({});
        }}
        className={`min-h-14 rounded-xl border px-3 py-2 text-base font-medium leading-snug transition-colors ${
          on
            ? "border-accent bg-accent text-accent-ink"
            : "border-border bg-card text-foreground hover:border-accent"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <form onSubmit={submit} noValidate className="mt-6 space-y-5">
      <p className="text-lg leading-relaxed text-balance">
        Tell us about your shop. In about a minute you get one offer, a{" "}
        <span className="whitespace-nowrap">30-day</span> plan and posts ready to share.
      </p>

      <div role="radiogroup" aria-label="Where are you at?" className="grid grid-cols-2 gap-3">
        {choice("running", "I already run a business")}
        {choice("planning", "I'm thinking of opening a business")}
      </div>

      {running && (
        <Field id="business" label="Business name" error={errors.business}>
          <input {...bind("business")} autoComplete="organization" placeholder="Corner Cup" />
        </Field>
      )}
      <Field id="category" label="What kind of shop?" error={errors.category}>
        <input {...bind("category")} placeholder="bakery" />
      </Field>
      <Field id="location" label="Where? Neighborhood and city" error={errors.location}>
        <input {...bind("location")} placeholder="Andersonville, Chicago" />
      </Field>
      <Field id="goal" label="What do you want most right now?" error={errors.goal}>
        <input
          {...bind("goal")}
          placeholder={
            running
              ? "More people on weekday mornings"
              : "Find the gap to open into"
          }
        />
      </Field>
      <Field id="competitors" label="Who do you compete with?" optional>
        <input {...bind("competitors")} placeholder="Starbucks on Clark St, Uber Eats" />
      </Field>
      {running && (
        <Field id="hours" label="When are you open?" optional>
          <input {...bind("hours")} placeholder="Mon-Sat 7-3" />
        </Field>
      )}

      <button
        type="submit"
        className="min-h-14 w-full rounded-xl bg-accent px-5 text-lg font-semibold text-accent-ink transition-colors hover:bg-accent-strong active:bg-accent-strong"
      >
        Show me my plan
      </button>

      <div className="border-t border-border pt-5">
        <p className="text-base font-medium">Not sure? Try an example</p>
        <div className="mt-3 flex flex-col gap-3">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => onSubmit(ex.intake)}
              className="min-h-12 rounded-xl border border-border bg-card px-4 py-2 text-left text-base leading-snug transition-colors hover:border-accent active:bg-background"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
