import { usingOwnKeys } from "./keys";
import { redisCall, redisEnabled } from "./run-store";

// Server-only. Fixed-window rate limit per client IP, for the routes that spend credits.
// Uses the shared Upstash Redis when configured (needed on Vercel: instances do not share memory);
// otherwise an in-memory map, which is per-instance and so only a soft limit there.

const memory = new Map<string, { n: number; reset: number }>();

export function clientIp(req: Request): string {
  // Only Vercel (or a proxy you vouch for with TRUST_PROXY=1) overwrites these headers. Anywhere else a
  // caller could invent them to dodge the limit, so ignore them and use one shared bucket.
  if (!process.env.VERCEL && process.env.TRUST_PROXY !== "1") return "unknown";
  const h = req.headers;
  return (
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  ).slice(0, 64);
}

/** Returns seconds to wait if over the limit, else null. Counts this call. Never throws. */
export async function rateLimit(
  req: Request,
  name: string,
  max: number,
  windowSec: number,
): Promise<number | null> {
  const id = `${name}:${clientIp(req)}`;
  if (redisEnabled()) {
    try {
      const key = `moat:rl:${id}`;
      await redisCall(["SET", key, 0, "EX", windowSec, "NX"]); // sets the window once, so it always expires
      const n = Number(await redisCall(["INCR", key]));
      if (n > max) {
        const ttl = Number(await redisCall(["TTL", key]));
        return ttl > 0 ? ttl : windowSec;
      }
      return null;
    } catch {
      // fall through to the in-memory limit
    }
  }
  const now = Date.now();
  if (memory.size > 5000)
    for (const [k, v] of memory) if (v.reset < now) memory.delete(k);
  let e = memory.get(id);
  if (!e || e.reset < now) {
    e = { n: 0, reset: now + windowSec * 1000 };
    memory.set(id, e);
  }
  e.n++;
  return e.n > max ? Math.ceil((e.reset - now) / 1000) : null;
}

export const waitText = (sec: number, what = "plans") =>
  `You've started a lot of ${what}. Please try again in ${Math.max(1, Math.ceil(sec / 60))} minute(s).`;

/**
 * The limit protects the server's credits, so callers who bring their own keys skip it.
 * One shared counter ("run") covers every route, so RUNS_PER_HOUR is the real budget per IP.
 */
export function limitServerSpend(req: Request, max: number) {
  return usingOwnKeys()
    ? Promise.resolve(null)
    : rateLimit(req, "run", max, 3600);
}
