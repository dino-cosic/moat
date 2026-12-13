import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { anthropic, FALLBACK_PARAMS } from "./anthropic";
import { COMPOSE_EFFORT, EXTRACT_URLS, MODEL } from "./config";
import type { Source } from "./events";
import { cacheKey, normalizeUrl, splitLocation } from "./moat";
import { readRun, writeRun } from "./run-store";
import {
  StartupGuideSchema,
  type Intake,
  type StartupGuide,
} from "./moat-types";
import { STARTUP_PROMPT, startupContext } from "./prompts";
import { rethrowKeyProblem } from "./keys";
import { extractSafe, searchSafe } from "./tavily";

// Server-only: on-demand "what do I need on paper to open?" research for planning-stage owners.
// About 8 Tavily credits (7 searches + 1 extract). Never import from a "use client" file.

const EXTRACT_CHARS = 4000;
const SNIPPET_CHARS = 700;

const isOfficial = (url: string) => {
  try {
    const h = new URL(url).hostname.toLowerCase();
    return /\.(gov|us)$/.test(h) || /\.(gov|state)\.[a-z]{2}\.us$/.test(h);
  } catch {
    return false;
  }
};

const trim = (sources: Source[]) =>
  sources.map((s) => ({
    title: s.title ?? "",
    url: s.url,
    official: isOfficial(s.url),
    snippet: (s.snippet ?? "").slice(0, SNIPPET_CHARS),
    score: s.score,
  }));

export function verifyGuide(
  guide: StartupGuide,
  retrieved: Set<string>,
  place: string,
): { guide: StartupGuide; notes: string[] } {
  const steps = guide.steps.filter((s) => retrieved.has(normalizeUrl(s.url)));
  const notes: string[] = [];
  if (steps.length < 4)
    notes.push(
      `We found only a little official paperwork info for ${place}. Check your city or county website, or ask the local small business center.`,
    );
  return { guide: { ...guide, steps }, notes };
}

export async function runStartup(
  intake: Intake,
  signal?: AbortSignal,
): Promise<{ guide: StartupGuide; notes: string[]; credits: number }> {
  const now = new Date();
  const { city } = splitLocation(intake.location);
  const cat = intake.category;
  const retrieved = new Set<string>();
  let credits = 0;

  const queries: Parameters<typeof searchSafe>[0][] = [
    {
      query: `how to start a ${cat} business in ${city} license permit requirements`,
      maxResults: 5,
    },
    {
      query: `${city} business license registration new business`,
      maxResults: 5,
    },
    {
      query: `${cat} permit license requirements ${city} health department`,
      maxResults: 5,
    },
    {
      query: `${city} zoning permit certificate of occupancy ${cat}`,
      maxResults: 4,
    },
    {
      query: `${city} state business registration LLC sales tax permit new business`,
      maxResults: 5,
    },
    {
      query: `start a small business EIN business structure licenses permits`,
      maxResults: 4,
      includeDomains: ["sba.gov", "irs.gov", "usa.gov"],
    },
    { query: `${cat} business insurance requirements ${city}`, maxResults: 4 },
  ];
  // allSettled: wait for every search, then fail once on a key problem (no searches left running).
  const outcomes = await Promise.allSettled(queries.map((q) => searchSafe(q)));
  rethrowKeyProblem(outcomes);
  const settled = outcomes.map((o) =>
    o.status === "fulfilled"
      ? o.value
      : { query: "", sources: [] as Source[], credits: 0, ok: false },
  );
  const groups = settled.map((r) => {
    credits += r.credits;
    r.sources.forEach((s) => retrieved.add(normalizeUrl(s.url)));
    return r.sources;
  });
  if (signal?.aborted) throw new Error("aborted");

  // Read the best official pages closely.
  const best = groups
    .flat()
    .filter((s) => s.url)
    .sort(
      (a, b) =>
        Number(isOfficial(b.url)) - Number(isOfficial(a.url)) ||
        (b.score ?? 0) - (a.score ?? 0),
    )
    .slice(0, EXTRACT_URLS)
    .map((s) => s.url);
  let pages: { url: string; title: string; content: string }[] = [];
  if (best.length > 0) {
    const ex = await extractSafe(
      best,
      "requirements fees steps to open a business",
    );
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

  const evidence = {
    local_rules: trim([...groups[0], ...groups[1], ...groups[2], ...groups[3]]),
    state_and_taxes: trim(groups[4]),
    federal_basics: trim(groups[5]),
    insurance: trim(groups[6]),
    ...(pages.length > 0 ? { full_pages: pages } : {}),
  };
  const response = await anthropic().beta.messages.parse(
    {
      ...FALLBACK_PARAMS,
      model: MODEL,
      max_tokens: 12000,
      output_config: {
        effort: COMPOSE_EFFORT,
        format: betaZodOutputFormat(StartupGuideSchema),
      },
      system: [
        {
          type: "text",
          text: STARTUP_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        {
          role: "user",
          content:
            `${startupContext(intake, now)}\n\n` +
            `Web results (JSON):\n${JSON.stringify(evidence)}\n\n` +
            `Write the guide only from these results.`,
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

  return { ...verifyGuide(response.parsed_output, retrieved, city), credits };
}

// Cache: "startup-<intake hash>" in src/lib/run-store.ts (same rules as the main run cache).
const cacheName = (intake: Intake) => `startup-${cacheKey(intake)}`;

export async function getCachedStartup(intake: Intake) {
  const parsed = (await readRun(cacheName(intake))) as {
    guide?: unknown;
    notes?: string[];
  } | null;
  const guide = StartupGuideSchema.safeParse(parsed?.guide);
  if (!parsed || !guide.success) return null;
  return { guide: guide.data, notes: parsed.notes ?? [] };
}

export async function saveStartup(
  intake: Intake,
  guide: StartupGuide,
  notes: string[],
) {
  await writeRun(cacheName(intake), {
    intake,
    guide,
    notes,
    createdAt: new Date().toISOString(),
  });
}
