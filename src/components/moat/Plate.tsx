import type { ReactNode } from "react";

const KEY = {
  navy: "#16325c",
  yellow: "#ffd23f",
  pink: "#f1a7a0",
  blue: "#9cc3e0",
  green: "#b5d99c",
} as const;
export type KeyColor = keyof typeof KEY;

/** Section heading: a map-key swatch, then the plate name in condensed caps. */
export function SectionHead({
  id,
  title,
  hint,
  color = "navy",
}: {
  id?: string;
  title: string;
  hint?: string;
  color?: KeyColor;
}) {
  return (
    <div className="scroll-mt-16">
      <h2
        id={id}
        className="flex items-center gap-2.5 scroll-mt-16 font-display text-[1.85rem] font-bold uppercase leading-none tracking-[0.02em]"
      >
        <span
          aria-hidden="true"
          className="size-5 shrink-0 rounded-[4px] border-2 border-[#0e2447]"
          style={{ background: KEY[color] }}
        />
        {title}
      </h2>
      {hint && <p className="mt-2 text-base leading-snug text-muted">{hint}</p>}
    </div>
  );
}

export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "chain" | "local" | "warn" | "navy";
}) {
  const cls = {
    neutral: "bg-blue-soft text-foreground",
    chain: "bg-pink text-brick-ink",
    local: "bg-yellow text-foreground",
    warn: "bg-warn-ink text-warn",
    navy: "bg-chalk text-chalk-ink",
  }[tone];
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 font-display text-[0.95rem] font-semibold uppercase leading-none tracking-wide ${cls}`}
    >
      {children}
    </span>
  );
}

/** A small calendar block: weekday over big day number over month. */
export function DateTile({
  parts,
  tone = "light",
}: {
  parts: { weekday: string; day: string; month: string } | null;
  tone?: "light" | "yellow" | "warn";
}) {
  if (!parts) return null;
  const cls = {
    light: "bg-card border-[#0e2447]",
    yellow: "bg-yellow border-[#0e2447]",
    warn: "bg-warn border-warn-ink",
  }[tone];
  return (
    <div
      className={`flex w-16 shrink-0 flex-col self-start items-center rounded-xl border-2 px-1 py-1.5 text-foreground ${cls}`}
      aria-hidden="true"
    >
      <span className="font-display text-sm font-semibold uppercase leading-none tracking-wider">
        {parts.weekday}
      </span>
      <span className="num font-display text-[2rem] font-bold leading-[1.05]">
        {parts.day}
      </span>
      <span className="font-display text-sm font-semibold uppercase leading-none tracking-wider">
        {parts.month}
      </span>
    </div>
  );
}
