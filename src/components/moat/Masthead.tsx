import { KeySettings } from "./KeySettings";
import { Wordmark } from "./Logo";
import { BlockMap, MapKey } from "./BlockMap";
import { APP_TAGLINE } from "@/lib/brand";

const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";

/** Navy bar: logo and name on the left, what the product is on the right (desktop only). */
function Bar({ border = false }: { border?: boolean }) {
  return (
    <div
      className={`${wrap} flex h-16 items-center justify-between lg:h-20 ${border ? "border-b border-white/10" : ""}`}
    >
      <Wordmark />
      <div className="flex items-center gap-6">
        <p className="hidden font-display text-lg font-semibold uppercase tracking-[0.08em] text-chalk-dim lg:block">
          When you support small business, you are supporting a dream.
        </p>
        <KeySettings />
      </div>
    </div>
  );
}

/** Slim bar for the working and result screens. */
export function TopBar() {
  return (
    <header className="on-navy bg-chalk text-chalk-ink">
      <Bar />
    </header>
  );
}

/** Home masthead: bar, the promise beside the block map. The form card overlaps its lower edge. */
export function Hero() {
  const [lead, rest] = APP_TAGLINE.split(", and ");
  return (
    <header className="on-navy bg-chalk pb-14 text-chalk-ink lg:pb-24">
      <Bar border />
      <div
        className={`${wrap} grid items-center gap-6 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:pt-12`}
      >
        <div>
          <h1 className="font-display text-[2.9rem] font-bold uppercase leading-[0.95] tracking-[0.01em] text-balance sm:text-6xl lg:text-7xl">
            {lead.replace(/\.$/, "")}
            <span className="text-yellow">.</span>
          </h1>
          <p className="mt-3 max-w-[34ch] text-lg leading-snug text-chalk-dim lg:mt-5 lg:text-2xl">
            …and the 30 days to do it in.
            <span className="sr-only"> {rest}</span>
          </p>
          <a
            href="#start"
            className="mt-6 inline-flex min-h-14 items-center rounded-xl border-2 border-yellow bg-yellow px-7 text-xl font-bold text-[#12233b] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Make my plan
          </a>
          <p className="mt-2 text-base text-chalk-dim">
            About a minute. Free. No sign-up.
          </p>
          <MapKey className="mt-6 hidden text-chalk-dim lg:flex" />
        </div>
        <BlockMap className="block aspect-[400/200] w-full rounded-2xl lg:aspect-[400/220]" />
      </div>
    </header>
  );
}
