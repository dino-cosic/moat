import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { anthropic, FALLBACK_PARAMS } from "./anthropic";
import {
  COMPOSE_EFFORT,
  EXTRACT_URLS,
  MAX_COMPETITORS,
  MAX_SEARCHES_PER_RUN,
  MODEL,
  PLAN_EFFORT,
} from "./config";
import type { Source } from "./events";
import {
  MoatResultSchema,
  COMPETITOR_KINDS,
  type BattleCard,
  type Intake,
  type MoatEvent,
  type MoatResult,
} from "./moat-types";
import {
  COMPOSE_PROMPT,
  PLAN_PROMPT,
  addDays,
  composeContext,
  monthNames,
  today,
} from "./prompts";
import {
  extractSafe,
  searchSafe,
  withTimeout,
  type SafeSearchResult,
} from "./tavily";

// Server-only Moat pipeline: Wave A searches -> Plan -> Wave B complaints -> Compose -> Verify.
// Never import this file from a "use client" file.

const PLAN_TIMEOUT_MS = 25_000;
const EXTRACT_CHARS = 4000; // per page; keeps Compose fast
const COMPOSE_SNIPPET_CHARS = 800; // keeps the Compose input small enough to stay fast

type Kind = (typeof COMPETITOR_KINDS)[number];
type Competitor = { name: string; kind: Kind; complaint_query: string };

const PlanSchema = z.object({
  competitors: z.array(
    z.object({
      name: z.string(),
      kind: z.enum(COMPETITOR_KINDS),
      complaint_query: z.string(),
    }),
  ),
});

export type MoatRun = {
  result: MoatResult;
  notes: string[];
  credits: number;
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Split "Andersonville, Chicago" on the last comma. No comma: both are the whole string. */
export function splitLocation(location: string): {
  neighborhood: string;
  city: string;
} {
  const i = location.lastIndexOf(",");
  if (i < 0) return { neighborhood: location.trim(), city: location.trim() };
  return {
    neighborhood: location.slice(0, i).trim() || location.trim(),
    city: location.slice(i + 1).trim() || location.trim(),
  };
}

const splitList = (s?: string) =>
  (s ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

/** Lower-case the host, drop #fragment and a trailing slash, so URLs compare reliably. */
export function normalizeUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    u.hash = "";
    u.hostname = u.hostname.toLowerCase();
    return u.toString().replace(/\/$/, "");
  } catch {
    return raw.trim().replace(/#.*$/, "").replace(/\/$/, "");
  }
}

function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new Error("aborted");
}

const trimSources = (sources: Source[], snippetChars = COMPOSE_SNIPPET_CHARS) =>
  sources.map((s) => ({
    title: s.title ?? "",
    url: s.url,
    snippet: (s.snippet ?? "").slice(0, snippetChars),
    publishedDate: s.publishedDate ?? null,
    score: s.score,
  }));

// ---------------------------------------------------------------------------
// Plan: which competitors to check
// ---------------------------------------------------------------------------

function fallbackCompetitors(
  intake: Intake,
  discovery: Source[],
  neighborhood: string,
  city: string,
): Competitor[] {
  const own = intake.business?.trim().toLowerCase();
  const seen = new Set<string>();
  const out: Competitor[] = [];
  const add = (name: string) => {
    const key = name.trim().toLowerCase();
    if (!key || key === own || seen.has(key)) return;
    seen.add(key);
    out.push({
      name: name.trim(),
      kind: "local",
      complaint_query: `${name.trim()} ${neighborhood} ${city} reviews complaints`,
    });
  };
  splitList(intake.competitors).forEach(add);
  discovery.forEach((s) => s.title && add(s.title));
  return out.slice(0, MAX_COMPETITORS);
}

async function planCompetitors(
  intake: Intake,
  discovery: Source[],
  neighborhood: string,
  city: string,
  signal?: AbortSignal,
): Promise<Competitor[]> {
  const ownerList = splitList(intake.competitors);
  let planned: Competitor[] = [];
  try {
    const call = anthropic().beta.messages.parse(
      {
        ...FALLBACK_PARAMS,
        model: MODEL,
        max_tokens: 4000,
        output_config: {
          effort: PLAN_EFFORT,
          format: betaZodOutputFormat(PlanSchema),
        },
        system: [
          {
            type: "text",
            text: PLAN_PROMPT,
            cache_control: { type: "ephemeral" },
          },
        ],
        messages: [
          {
            role: "user",
            content:
              `Owner intake: ${JSON.stringify(intake)}\n\n` +
              `Discovery results (JSON):\n${JSON.stringify(trimSources(discovery, 300))}`,
          },
        ],
      },
      { signal },
    );
    const res = await withTimeout(call, PLAN_TIMEOUT_MS);
    if (res.parsed_output) planned = res.parsed_output.competitors;
  } catch (e) {
    if (signal?.aborted) throw e;
    console.error(
      `[moat] plan failed, using fallback: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
  if (planned.length === 0) {
    planned = fallbackCompetitors(intake, discovery, neighborhood, city);
  }

  // Always merge in the owner's list, dedupe by lower-cased name, owner entries survive the cap.
  const own = intake.business?.trim().toLowerCase();
  const seen = new Set<string>();
  const merged: Competitor[] = [];
  for (const c of planned) {
    const key = c.name.trim().toLowerCase();
    if (!key || key === own || seen.has(key)) continue;
    seen.add(key);
    merged.push({
      ...c,
      name: c.name.trim(),
      complaint_query:
        c.complaint_query.trim() ||
        `${c.name.trim()} ${neighborhood} ${city} reviews complaints`,
    });
  }
  for (const name of ownerList) {
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({
      name,
      kind: "local",
      complaint_query: `${name} ${neighborhood} ${city} reviews complaints`,
    });
  }
  const ownerKeys = new Set(ownerList.map((n) => n.toLowerCase()));
  while (merged.length > MAX_COMPETITORS) {
    let idx = -1;
    for (let i = merged.length - 1; i >= 0; i--) {
      if (!ownerKeys.has(merged[i].name.toLowerCase())) {
        idx = i;
        break;
      }
    }
    merged.splice(idx < 0 ? merged.length - 1 : idx, 1);
  }
  return merged;
}

// ---------------------------------------------------------------------------
// Verify: drop anything not backed by a retrieved URL, enforce the window
// ---------------------------------------------------------------------------

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const isRealDay = (d: string) => DAY_RE.test(d) && addDays(d, 0) === d; // round-trips only for a real calendar date

export function verifyResult(
  result: MoatResult,
  retrieved: Set<string>,
  todayStr: string,
  neighborhood: string,
): { result: MoatResult; notes: string[] } {
  const ok = (url: string) => retrieved.has(normalizeUrl(url));
  const notes: string[] = [];
  const sharpen = `Try a more specific neighborhood, like 'Logan Square, Chicago'.`;

  // Competitor cards: keep only evidence we actually retrieved; chains and big players first.
  const cards: BattleCard[] = result.battle_cards.map((c) => {
    const evidence = c.evidence.filter((e) => ok(e.url));
    return {
      ...c,
      evidence,
      evidence_strength: evidence.length === 0 ? "thin" : c.evidence_strength,
    };
  });
  const big = cards.filter((c) => c.kind !== "local");
  const local = cards.filter((c) => c.kind === "local");
  const battle_cards = [...big, ...local].slice(0, MAX_COMPETITORS);

  const area = {
    ...result.area,
    types: result.area.types.filter((t) => ok(t.url)),
  };

  const ally =
    result.offer.ally && ok(result.offer.ally.url) ? result.offer.ally : null;
  const offer = {
    ...result.offer,
    ally,
    based_on: result.offer.based_on.filter(ok),
  };

  const windowEnd = addDays(todayStr, 30);
  const calendar = result.calendar
    .filter(
      (e) =>
        ok(e.source_url) &&
        isRealDay(e.date) &&
        e.date >= todayStr &&
        e.date <= windowEnd,
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const firstMoveOk =
    isRealDay(result.first_move.date) &&
    result.first_move.date >= todayStr &&
    result.first_move.date <= addDays(todayStr, 7);
  const first_move = firstMoveOk
    ? result.first_move
    : { ...result.first_move, date: addDays(todayStr, 1) };

  if (battle_cards.length < 2) {
    notes.push(
      `We found only a little about who is near ${neighborhood}. ${sharpen}`,
    );
  }
  if (calendar.length < 4) {
    notes.push(
      `We found only a few dated happenings near ${neighborhood} for the next 30 days. ${sharpen}`,
    );
  }
  if (!calendar.some((e) => e.type === "threat")) {
    notes.push(
      `We did not find a clear heads-up (like construction or a new shop opening) for ${neighborhood}. Keep an eye on the street.`,
    );
  }

  return {
    result: { first_move, area, battle_cards, offer, calendar },
    notes,
  };
}

// ---------------------------------------------------------------------------
// Pipeline
// ---------------------------------------------------------------------------

export async function runMoat(
  intake: Intake,
  emit: (e: MoatEvent) => void,
  signal?: AbortSignal,
): Promise<MoatRun> {
  const now = new Date();
  const todayStr = today(now);
  const { neighborhood, city } = splitLocation(intake.location);
  const place = `${neighborhood} ${city}`;
  const [month1, month2] = monthNames(now);
  const retrieved = new Set<string>();
  let credits = 0;
  let searchesDone = 0;
  let sourcesFound = 0;
  let searchesTotal = 0;

  const tracked = async (
    args: Parameters<typeof searchSafe>[0],
  ): Promise<SafeSearchResult> => {
    const r = await searchSafe(args);
    credits += r.credits;
    searchesDone++;
    sourcesFound += r.sources.length;
    for (const s of r.sources) retrieved.add(normalizeUrl(s.url));
    emit({
      type: "search",
      done: searchesDone,
      total: searchesTotal,
      found: sourcesFound,
    });
    return r;
  };

  // --- Wave A: templated searches, all in parallel -------------------------
  checkAborted(signal);
  emit({
    type: "step",
    stage: "search",
    message: `Looking up ${intake.category} places near ${neighborhood}…`,
  });
  const waveA = {
    discovery1: {
      query: `${intake.category} ${place}`,
      maxResults: 8,
    },
    discovery2: {
      query: `${intake.category} chain OR delivery near ${place}`,
      maxResults: 8,
    },
    area1: {
      query: `${place} neighborhood guide residents offices`,
      maxResults: 5,
    },
    area2: {
      query: `${place} schools OR university OR park OR office buildings`,
      maxResults: 5,
    },
    events1: {
      query: `${place} events ${month1}`,
      topic: "general" as const,
      maxResults: 5,
    },
    events2: {
      query: `${place} events ${month2}`,
      topic: "general" as const,
      maxResults: 5,
    },
    news: {
      query: `${place} opening OR closing`,
      topic: "news" as const,
      timeRange: "month" as const,
      maxResults: 5,
    },
    threats: {
      query: `${neighborhood} construction OR permit OR new ${intake.category}`,
      topic: "news" as const,
      timeRange: "month" as const,
      maxResults: 5,
    },
    ally: {
      query: `independent shops ${place}`,
      maxResults: 5,
    },
  };
  const keys = Object.keys(waveA) as (keyof typeof waveA)[];
  searchesTotal = keys.length;
  emit({
    type: "step",
    stage: "search",
    message: `Checking what's happening in ${neighborhood} in the next 30 days…`,
  });
  const settledA = await Promise.allSettled(keys.map((k) => tracked(waveA[k])));
  const a = Object.fromEntries(
    keys.map((k, i) => {
      const s = settledA[i];
      return [k, s.status === "fulfilled" ? s.value.sources : []];
    }),
  ) as Record<keyof typeof waveA, Source[]>;

  // --- Plan -----------------------------------------------------------------
  checkAborted(signal);
  emit({
    type: "step",
    stage: "plan",
    message: `Finding who you're up against near ${neighborhood}…`,
  });
  const discovery = [...a.discovery1, ...a.discovery2];
  const competitors = await planCompetitors(
    intake,
    discovery,
    neighborhood,
    city,
    signal,
  );

  // --- Wave B: one complaint search per competitor ---------------------------
  checkAborted(signal);
  const room = Math.max(0, MAX_SEARCHES_PER_RUN - searchesTotal);
  const toCheck = competitors.slice(0, room);
  searchesTotal += toCheck.length;
  const complaints: Record<string, ReturnType<typeof trimSources>> = {};
  emit({
    type: "step",
    stage: "search",
    message:
      toCheck.length > 0
        ? `Reading what customers say about ${toCheck
            .slice(0, 2)
            .map((c) => c.name)
            .join(", ")}${toCheck.length > 2 ? " and others" : ""}…`
        : "Reading what customers say…",
  });
  const settledB = await Promise.allSettled(
    toCheck.map((c) => tracked({ query: c.complaint_query, maxResults: 5 })),
  );
  toCheck.forEach((c, i) => {
    const s = settledB[i];
    complaints[c.name] = trimSources(
      s.status === "fulfilled" ? s.value.sources : [],
    );
  });

  // --- Extract (T13): read the best complaint pages closely -------------------
  const topComplaints = Object.values(complaints)
    .flat()
    .filter((s) => s.url)
    .sort((x, y) => (y.score ?? 0) - (x.score ?? 0))
    .slice(0, EXTRACT_URLS)
    .map((s) => s.url);
  let pages: { url: string; title: string; content: string }[] = [];
  if (topComplaints.length > 0) {
    checkAborted(signal);
    emit({
      type: "step",
      stage: "search",
      message: "Reading the most useful reviews closely…",
    });
    const ex = await extractSafe(topComplaints, "customer complaints");
    credits += ex.credits;
    pages = ex.pages.map((p) => {
      retrieved.add(normalizeUrl(p.url));
      return {
        url: p.url,
        title: p.title ?? "",
        content: p.content.slice(0, EXTRACT_CHARS),
      };
    });
  }

  // --- Compose ----------------------------------------------------------------
  checkAborted(signal);
  emit({ type: "step", stage: "compose", message: "Writing your plan…" });
  const evidence = {
    competitors: toCheck.map((c) => ({ name: c.name, guessed_kind: c.kind })),
    discovery: trimSources(discovery),
    area: trimSources([...a.area1, ...a.area2]),
    events: trimSources([...a.events1, ...a.events2]),
    news: trimSources(a.news),
    threats: trimSources(a.threats),
    ally: trimSources(a.ally),
    complaints,
    ...(pages.length > 0 ? { full_pages: pages } : {}),
  };
  const response = await anthropic().beta.messages.parse(
    {
      ...FALLBACK_PARAMS,
      model: MODEL,
      max_tokens: 16000,
      output_config: {
        effort: COMPOSE_EFFORT,
        format: betaZodOutputFormat(MoatResultSchema),
      },
      system: [
        {
          type: "text",
          text: COMPOSE_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        {
          role: "user",
          content:
            `${composeContext(intake, now)}\n\n` +
            `Web results (JSON):\n${JSON.stringify(evidence)}\n\n` +
            `Write the plan only from these results.`,
        },
      ],
    },
    { signal },
  );
  if (response.stop_reason === "refusal")
    throw new Error("The model declined this request.");
  if (!response.parsed_output)
    throw new Error(
      `No structured output (stop_reason: ${response.stop_reason})`,
    );

  // --- Verify -----------------------------------------------------------------
  checkAborted(signal);
  emit({
    type: "step",
    stage: "verify",
    message: "Checking every link…",
  });
  const verified = verifyResult(
    response.parsed_output,
    retrieved,
    todayStr,
    neighborhood,
  );
  return { ...verified, credits };
}

// ---------------------------------------------------------------------------
// Run cache: data/runs/<hash of intake>.json (read-only deploys just skip saving)
// ---------------------------------------------------------------------------

type CachedRun = {
  intake: Intake;
  result: MoatResult;
  notes: string[];
  createdAt: string;
};

const RUNS_DIR = () => path.join(process.cwd(), "data", "runs");

export function cacheKey(intake: Intake): string {
  const clean = (s?: string) => s?.trim().toLowerCase() || undefined;
  const normalized = {
    stage: intake.stage,
    business: clean(intake.business),
    category: clean(intake.category),
    location: clean(intake.location),
    goal: clean(intake.goal),
    competitors: clean(intake.competitors),
    hours: clean(intake.hours),
  };
  // JSON.stringify drops undefined, i.e. empty optional fields.
  return createHash("sha256")
    .update(JSON.stringify(normalized))
    .digest("hex")
    .slice(0, 16);
}

export async function getCachedRun(
  intake: Intake,
): Promise<{ result: MoatResult; notes: string[] } | null> {
  try {
    const raw = await readFile(
      path.join(RUNS_DIR(), `${cacheKey(intake)}.json`),
      "utf8",
    );
    const parsed = JSON.parse(raw) as CachedRun;
    const result = MoatResultSchema.safeParse(parsed.result);
    if (!result.success) return null;
    return { result: result.data, notes: parsed.notes ?? [] };
  } catch {
    return null;
  }
}

export async function saveRun(
  intake: Intake,
  result: MoatResult,
  notes: string[],
): Promise<void> {
  try {
    await mkdir(RUNS_DIR(), { recursive: true });
    const value: CachedRun = {
      intake,
      result,
      notes,
      createdAt: new Date().toISOString(),
    };
    await writeFile(
      path.join(RUNS_DIR(), `${cacheKey(intake)}.json`),
      JSON.stringify(value, null, 2),
    );
  } catch {
    // Read-only deploy: serving from the cache still works, saving does not.
  }
}
