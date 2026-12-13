import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Server-only. Storage for cached runs (moat.ts, startup.ts).
//
// - Vercel / any serverless host: set the Upstash Redis REST env vars (the Vercel Marketplace integration
//   sets KV_REST_API_URL + KV_REST_API_TOKEN) and runs are cached there for 30 days.
// - Local dev: JSON files in data/runs/ (git-tracked runs also ship with the deploy and are read as a
//   fallback, so the committed demo runs still work on a read-only filesystem).

const TTL_SECONDS = 60 * 60 * 24 * 30;
const dir = () => path.join(process.cwd(), "data", "runs");

function redisConfig() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

export const redisEnabled = () => redisConfig() !== null;
export const redisCall = (c: (string | number)[]) => redis(c);

async function redis(command: (string | number)[]): Promise<unknown> {
  const cfg = redisConfig();
  if (!cfg) throw new Error("redis not configured");
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}` },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  return ((await res.json()) as { result?: unknown }).result;
}

/** Cached JSON by name (e.g. "ab12…" or "startup-ab12…"), or null. Never throws. */
export async function readRun(name: string): Promise<unknown | null> {
  if (redisConfig()) {
    try {
      const raw = await redis(["GET", `moat:run:${name}`]);
      if (typeof raw === "string") return JSON.parse(raw);
    } catch {
      // fall through to the files
    }
  }
  try {
    return JSON.parse(await readFile(path.join(dir(), `${name}.json`), "utf8"));
  } catch {
    return null;
  }
}

/** Saves JSON by name. Never throws: a failed save only means the next run is not a cache hit. */
export async function writeRun(name: string, value: unknown): Promise<void> {
  if (redisConfig()) {
    try {
      await redis([
        "SET",
        `moat:run:${name}`,
        JSON.stringify(value),
        "EX",
        TTL_SECONDS,
      ]);
    } catch {
      // ignore
    }
    return;
  }
  try {
    await mkdir(dir(), { recursive: true });
    await writeFile(
      path.join(dir(), `${name}.json`),
      JSON.stringify(value, null, 2),
    );
  } catch {
    // Read-only filesystem: skip saving.
  }
}
