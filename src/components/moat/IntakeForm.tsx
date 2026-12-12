"use client";

import { useState } from "react";
import { IntakeSchema, type Intake } from "@/lib/moat-types";
import { ArrowRight, Blueprint, Check, Pin, Storefront } from "./icons";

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
  "mt-2 block min-h-14 w-full rounded-xl border-2 border-[#9fb0c4] bg-white px-4 text-lg text-foreground placeholder:text-placeholder focus:border-accent focus:outline-none focus:ring-4 focus:ring-yellow/70 aria-[invalid=true]:border-brick-ink";

const EXAMPLES: { label: string; sub: string; intake: Intake }[] = [
  {
    label: "Coffee shop",
    sub: "The Loop, Chicago",
    intake: {
      stage: "running",
      business: "Corner Cup",
      category: "coffee shop",
      location: "The Loop, Chicago",
      goal: "More people on weekday mornings",
    },
  },
  {
    label: "Bakery",
    sub: "Park Slope, Brooklyn",
    intake: {
      stage: "running",
      business: "Sweet Rise Bakery",
      category: "bakery",
      location: "Park Slope, Brooklyn",
      goal: "More weekend regulars",
    },
  },
  {
    label: "Thinking of a bookshop",
    sub: "The Mission, San Francisco",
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
      <label htmlFor={id} className="block text-lg font-semibold leading-snug">
        {label}
        {optional && (
          <span className="font-normal text-muted"> (optional)</span>
        )}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-2 text-base font-medium text-brick-ink"
        >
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
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(first)?.focus();
      return;
    }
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

  const choice = (value: Stage, label: string, icon: React.ReactNode) => {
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
        className={`relative flex min-h-24 flex-col items-start justify-between gap-2 rounded-xl border-2 p-3.5 text-left text-base font-semibold leading-snug transition-colors active:translate-y-px ${
          on
            ? "border-[#0e2447] bg-chalk text-chalk-ink"
            : "border-[#9fb0c4] bg-white text-foreground hover:border-accent"
        }`}
      >
        <span className={on ? "text-yellow" : "text-accent"}>{icon}</span>
        <span>{label}</span>
        {on && (
          <span className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-yellow text-foreground">
            <Check className="size-4" />
          </span>
        )}
      </button>
    );
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-x-6 gap-y-6 md:grid-cols-2"
    >
      <div className="md:col-span-2">
        <h2 className="font-display text-[2rem] font-bold uppercase leading-none tracking-[0.02em]">
          Tell us about your shop
        </h2>
        <p className="mt-2 text-lg leading-snug text-muted text-balance">
          In about a minute you get one offer, a{" "}
          <span className="whitespace-nowrap">30-day</span> plan and posts ready
          to share.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Where are you at?"
        className="grid grid-cols-2 gap-3 md:col-span-2"
      >
        {choice("running", "I already run a business", <Storefront />)}
        {choice(
          "planning",
          "I'm thinking of opening a business",
          <Blueprint />,
        )}
      </div>

      {running && (
        <Field id="business" label="Business name" error={errors.business}>
          <input
            {...bind("business")}
            autoComplete="organization"
            placeholder="Corner Cup"
          />
        </Field>
      )}
      <Field id="category" label="What kind of shop?" error={errors.category}>
        <input {...bind("category")} placeholder="bakery" />
      </Field>
      <Field
        id="location"
        label="Where? Neighborhood and city"
        error={errors.location}
      >
        <input
          {...bind("location")}
          autoComplete="address-level2"
          placeholder="Andersonville, Chicago"
        />
      </Field>
      <Field
        id="goal"
        label="What do you want most right now?"
        error={errors.goal}
      >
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
        <input
          {...bind("competitors")}
          placeholder="Starbucks on Clark St, Uber Eats"
        />
      </Field>
      {running && (
        <Field id="hours" label="When are you open?" optional>
          <input {...bind("hours")} placeholder="Mon-Sat 7-3" />
        </Field>
      )}

      <button
        type="submit"
        className="inline-flex min-h-16 w-full items-center md:col-span-2 md:mx-auto md:max-w-md justify-center gap-2.5 rounded-xl border-2 border-[#0e2447] bg-yellow px-5 font-display text-[1.6rem] font-bold uppercase tracking-wide text-foreground transition-colors hover:bg-[#ffc400] active:translate-y-px"
      >
        Show me my plan
        <ArrowRight className="size-6" />
      </button>

      <div className="border-t-2 border-dashed border-[#9fb0c4] pt-5 md:col-span-2">
        <p className="flex items-center gap-1.5 text-base font-semibold">
          <Pin className="size-5 text-accent" />
          Not sure? Try a sample street
        </p>
        <ul className="mt-3 grid gap-2.5 md:grid-cols-3">
          {EXAMPLES.map((ex) => (
            <li key={ex.label}>
              <button
                type="button"
                onClick={() => onSubmit(ex.intake)}
                className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border-2 border-[#9fb0c4] bg-white px-4 py-2 text-left transition-colors hover:border-accent active:bg-blue-soft"
              >
                <span>
                  <span className="block text-lg font-semibold leading-tight">
                    {ex.label}
                  </span>
                  <span className="block text-base leading-tight text-muted">
                    {ex.sub}
                  </span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-accent" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </form>
  );
}
