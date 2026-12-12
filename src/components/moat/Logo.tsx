/**
 * The Moat mark: a corner shop (striped awning, yellow front, navy door) standing inside a ring of
 * water. The ring is the moat. Same drawing as src/app/icon.svg. Decorative when it sits beside the name.
 */
const STRIPES = [
  { top: [14, 19], bottom: [10, 17], fill: "#F1A7A0" },
  { top: [19, 24], bottom: [17, 24], fill: "#FFFFFF" },
  { top: [24, 29], bottom: [24, 31], fill: "#F1A7A0" },
  { top: [29, 34], bottom: [31, 38], fill: "#FFFFFF" },
] as const;

export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="11" fill="#16325C" />
      <rect
        x="5"
        y="5"
        width="38"
        height="38"
        rx="8"
        fill="none"
        stroke="#9CC3E0"
        strokeWidth="2.5"
      />
      <rect x="13" y="22" width="22" height="15" fill="#FFD23F" />
      <rect x="20.5" y="27" width="7" height="10" fill="#16325C" />
      {STRIPES.map((s, i) => (
        <g key={i} fill={s.fill}>
          <polygon
            points={`${s.top[0]},13 ${s.top[1]},13 ${s.bottom[1]},22 ${s.bottom[0]},22`}
          />
          <path
            d={`M${s.bottom[0]} 22 a${(s.bottom[1] - s.bottom[0]) / 2} ${(s.bottom[1] - s.bottom[0]) / 2} 0 0 0 ${s.bottom[1] - s.bottom[0]} 0`}
          />
        </g>
      ))}
      <rect x="9" y="37" width="30" height="2" rx="1" fill="#9CC3E0" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="size-10 shrink-0" />
      <span className="font-display text-[2rem] font-bold uppercase leading-none tracking-[0.04em]">
        Moat
      </span>
    </span>
  );
}
