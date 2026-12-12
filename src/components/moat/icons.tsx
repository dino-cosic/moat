/** One icon family: 24px grid, 2px round strokes. */
type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const ArrowRight = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const Check = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
export const Copy = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 012-2h9" />
  </svg>
);
export const External = ({ className = "size-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 01-1 1H6a1 1 0 01-1-1V7a1 1 0 011-1h4" />
  </svg>
);
export const Storefront = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M4 9l1.5-5h13L20 9M4 9h16M4 9a2.5 2.5 0 005 0 2.5 2.5 0 006 0 2.5 2.5 0 005 0M5 12v8h14v-8M10 20v-5h4v5" />
  </svg>
);
export const Blueprint = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M4 20V10l8-6 8 6v10zM9 20v-6h6v6" strokeDasharray="0" />
    <path d="M12 4v2" />
  </svg>
);
export const Pin = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
);
export const Alert = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M12 4l9 16H3zM12 10v4M12 17.2v.1" />
  </svg>
);
