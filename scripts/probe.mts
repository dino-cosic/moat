// npm run probe  ->  T0: raw Tavily test of the Moat query recipes (docs/TAVILY.md). No Claude calls.
// Prints title | url | snippet per result, and credits used. Budget: under 30 credits.
import { config } from "dotenv";
config({ path: ".env.local" });
config();

const { search } = await import("../src/lib/tavily");
type Args = Parameters<typeof search>[0];

function monthNames(now = new Date()): [string, string] {
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      month: "long",
      year: "numeric",
    }).format(d);
  const next = new Date(now);
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + 1);
  return [fmt(now), fmt(next)];
}

const REVIEW_DOMAINS = ["reddit.com", "yelp.com", "tripadvisor.com"];
const [m1, m2] = monthNames();

// Override with: npm run probe -- "<category>" "<neighborhood>" "<city>" "<competitor1>,<competitor2>,<competitor3>"
const [
  category = "coffee shop",
  hood = "Andersonville",
  city = "Chicago",
  comps = "Starbucks,Kopi Cafe,Dunkin",
] = process.argv.slice(2);

const probes: Args[] = [
  { query: `${category} ${hood} ${city}`, maxResults: 8 },
  {
    query: `${category} chain OR delivery near ${hood} ${city}`,
    maxResults: 8,
  },
  {
    query: "The Loop Chicago neighborhood guide residents offices",
    maxResults: 5,
  },
  {
    query: "The Loop Chicago schools OR university OR park OR office buildings",
    maxResults: 5,
  },
  {
    query: "Lincoln Square Chicago neighborhood guide residents offices",
    maxResults: 5,
  },
  {
    query:
      "Lincoln Square Chicago schools OR university OR park OR office buildings",
    maxResults: 5,
  },
  ...comps.split(",").flatMap((c): Args[] => [
    {
      query: `${c.trim()} ${hood} reviews complaints`,
      maxResults: 5,
      includeDomains: REVIEW_DOMAINS,
    },
    { query: `${c.trim()} ${hood} reviews complaints`, maxResults: 5 },
  ]),
  { query: `${hood} ${city} events ${m1}`, maxResults: 5 },
  { query: `${hood} ${city} events ${m2}`, maxResults: 5 },
];

let total = 0;
const results = await Promise.allSettled(
  probes.map((p) => search({ ...p, searchDepth: "basic" })),
);
results.forEach((r, i) => {
  const p = probes[i];
  console.log(
    `\n=== ${p.query}${p.includeDomains ? "  [review domains]" : ""}`,
  );
  if (r.status === "rejected") {
    console.log(
      `  FAILED: ${r.reason instanceof Error ? r.reason.message : r.reason}`,
    );
    return;
  }
  total += r.value.credits;
  if (!r.value.sources.length) console.log("  (no results)");
  for (const s of r.value.sources)
    console.log(
      `  - ${s.title} | ${s.url}${s.publishedDate ? ` | ${s.publishedDate}` : ""}\n    ${(s.snippet ?? "").replace(/\s+/g, " ").slice(0, 200)}`,
    );
});
console.log(`\nTotal credits: ${total} (${probes.length} searches)`);
