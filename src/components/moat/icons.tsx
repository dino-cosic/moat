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
export const Overview = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <rect x="4" y="4" width="7" height="9" rx="1.5" />
    <rect x="13" y="4" width="7" height="5" rx="1.5" />
    <rect x="13" y="11" width="7" height="9" rx="1.5" />
    <rect x="4" y="15" width="7" height="5" rx="1.5" />
  </svg>
);
export const Tag = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M3.5 12.5V4.5a1 1 0 011-1h8l8 8a1 1 0 010 1.4l-7.1 7.1a1 1 0 01-1.4 0z" />
    <circle cx="8.5" cy="8.5" r="1.3" />
  </svg>
);
export const CalendarIcon = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);
export const Flag = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
  </svg>
);
export const FileText = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M6 3.5h8l4.5 4.5V20a.5.5 0 01-.5.5H6a.5.5 0 01-.5-.5V4a.5.5 0 01.5-.5zM14 3.5V8h4.5M9 13h6M9 16.5h6" />
  </svg>
);
export const ChevronDown = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);
