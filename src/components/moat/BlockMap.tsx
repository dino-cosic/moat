/**
 * The signature drawing: one block of a main street, surveyed like an old insurance map. Parcels are
 * coloured by what they are (pink = chain, yellow = local shop, blue = neighbour, green = open space).
 * `phase` colours it in stage by stage while Moat works; 5 shows the finished sheet. Decorative.
 */
type Kind = "chain" | "local" | "you" | "ally" | "green";
type Parcel = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: Kind;
  at: number;
};

const PARCELS: Parcel[] = [
  { id: "a", x: 14, y: 14, w: 108, h: 76, kind: "chain", at: 2 },
  { id: "b1", x: 162, y: 14, w: 48, h: 76, kind: "local", at: 2 },
  { id: "you", x: 214, y: 14, w: 48, h: 76, kind: "you", at: 1 },
  { id: "c", x: 302, y: 14, w: 84, h: 76, kind: "local", at: 2 },
  { id: "d1", x: 14, y: 130, w: 52, h: 76, kind: "ally", at: 2 },
  { id: "d2", x: 70, y: 130, w: 52, h: 76, kind: "local", at: 2 },
  { id: "e1", x: 162, y: 130, w: 68, h: 76, kind: "chain", at: 2 },
  { id: "e2", x: 234, y: 130, w: 28, h: 76, kind: "local", at: 2 },
  { id: "f1", x: 302, y: 130, w: 40, h: 76, kind: "chain", at: 2 },
  { id: "f2", x: 346, y: 130, w: 40, h: 76, kind: "green", at: 2 },
];

const FILL: Record<Kind, string> = {
  chain: "#f1a7a0",
  local: "#ffe9a0",
  you: "#ffd23f",
  ally: "#9cc3e0",
  green: "#b5d99c",
};
const BLANK = "#2a5088";

export function BlockMap({
  phase = 5,
  className = "",
}: {
  phase?: number;
  className?: string;
}) {
  const complaints = PARCELS.filter((p) => p.kind === "chain");
  return (
    <svg
      viewBox="0 0 400 220"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="220" fill="#16325c" />
      {/* streets */}
      <g fill="#1f4378">
        <rect x="0" y="96" width="400" height="28" />
        <rect x="130" y="0" width="24" height="220" />
        <rect x="270" y="0" width="24" height="220" />
      </g>
      <g
        stroke="#9cc3e0"
        strokeOpacity={phase >= 1 ? 0.55 : 0}
        strokeWidth="1.5"
        fill="none"
        style={{ transition: "stroke-opacity .8s" }}
      >
        <path d="M0 110h400" strokeDasharray="8 7" />
        <path d="M142 0v220M282 0v220" strokeDasharray="8 7" />
      </g>
      <text
        x="196"
        y="114.5"
        textAnchor="middle"
        fontFamily="var(--font-barlow-condensed), sans-serif"
        fontWeight="700"
        fontSize="9"
        letterSpacing="2.2"
        fill="#b9c8dc"
        opacity={phase >= 1 ? 1 : 0}
        style={{ transition: "opacity .8s" }}
      >
        MAIN STREET
      </text>

      {/* parcels */}
      {PARCELS.map((p, i) => {
        const on = phase >= p.at;
        return (
          <rect
            key={p.id}
            x={p.x}
            y={p.y}
            width={p.w}
            height={p.h}
            rx="2"
            fill={on ? FILL[p.kind] : BLANK}
            stroke={on ? "#0e2447" : "#4a74b0"}
            strokeWidth="1.5"
            style={{
              transition: "fill .7s cubic-bezier(.22,1,.36,1)",
              transitionDelay: on ? `${i * 90}ms` : "0ms",
            }}
          />
        );
      })}

      {/* hatch on the chains: brick */}
      {phase >= 2 &&
        complaints.map((p) => (
          <g key={p.id} stroke="#c9605a" strokeWidth="1" opacity=".55">
            {Array.from({ length: Math.floor(p.w / 9) }, (_, k) => (
              <path key={k} d={`M${p.x + 4 + k * 9} ${p.y + p.h - 4}l8 -8`} />
            ))}
          </g>
        ))}

      {/* phase 3: a flag on every chain where complaints were found */}
      {complaints.map((p, i) => (
        <g
          key={p.id}
          opacity={phase >= 3 ? 1 : 0}
          style={{ transition: "opacity .5s", transitionDelay: `${i * 160}ms` }}
        >
          <path
            d={`M${p.x + 10} ${p.y + 30}v-18`}
            stroke="#0e2447"
            strokeWidth="1.5"
          />
          <path
            d={`M${p.x + 10} ${p.y + 12}h12l-3 4 3 4h-12z`}
            fill="#f28c38"
            stroke="#0e2447"
            strokeWidth="1"
          />
        </g>
      ))}

      {/* phase 4: the offer route, from your door to the street */}
      <path
        d="M238 90V110H182"
        fill="none"
        stroke="#ffd23f"
        strokeWidth="2.5"
        strokeLinecap="round"
        className={phase === 4 ? "moat-march" : ""}
        strokeDasharray={phase >= 4 ? "6 6" : "0 400"}
        opacity={phase >= 4 ? 1 : 0}
        style={{ transition: "opacity .5s" }}
      />

      {/* phases 1-3: a survey line sweeps the block while Moat looks around */}
      {phase >= 1 && phase <= 3 && (
        <g className="moat-scan" aria-hidden="true">
          <rect x="-1" y="0" width="2" height="220" fill="#ffd23f" opacity=".7" />
          <rect x="-14" y="0" width="13" height="220" fill="#ffd23f" opacity=".12" />
        </g>
      )}

      {/* your shop */}
      <g>
        {phase >= 1 && (
          <rect
            x="214"
            y="14"
            width="48"
            height="76"
            rx="2"
            fill="none"
            stroke="#ffd23f"
            strokeWidth="2"
            className={phase >= 5 ? "" : "moat-ping"}
            opacity={phase >= 5 ? 0 : 1}
          />
        )}
        <text
          x="238"
          y="56"
          textAnchor="middle"
          fontFamily="var(--font-barlow-condensed), sans-serif"
          fontWeight="700"
          fontSize="13"
          letterSpacing="1.2"
          fill="#16325c"
        >
          YOU
        </text>
      </g>

      {/* phase 5: checked */}
      {phase >= 5 &&
        PARCELS.filter((p) => p.kind !== "green").map((p, i) => (
          <path
            key={p.id}
            d={`M${p.x + p.w - 14} ${p.y + p.h - 10}l3.5 3.5 7-8`}
            fill="none"
            stroke="#0e2447"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="moat-rise"
            style={{ animationDelay: `${i * 70}ms` }}
          />
        ))}
    </svg>
  );
}

/** The map key: what each colour means. Doubles as the legend for the competitor cards. */
export function MapKey({ className = "" }: { className?: string }) {
  const items: [string, string][] = [
    ["#f1a7a0", "Chain or big player"],
    ["#ffd23f", "You"],
    ["#ffe9a0", "Local shop"],
    ["#9cc3e0", "Neighbour"],
  ];
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1.5 ${className}`}>
      {items.map(([c, l]) => (
        <li key={l} className="flex items-center gap-1.5 text-sm">
          <span
            className="size-3.5 rounded-[3px] border border-[#0e2447]"
            style={{ background: c }}
          />
          {l}
        </li>
      ))}
    </ul>
  );
}
