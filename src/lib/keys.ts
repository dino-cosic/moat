import { AsyncLocalStorage } from "node:async_hooks";
import Anthropic from "@anthropic-ai/sdk";

// Server-only. Bring-your-own-key support.
//
// A caller may send its own keys in the `x-anthropic-key` / `x-tavily-key` headers. The API routes wrap
// their handler in `withKeys(req, ...)`, so anthropic() and tv() pick those keys up for that request only
// (AsyncLocalStorage: nothing is shared between concurrent requests, nothing is stored or logged).
//
// Env keys are the fallback. Set REQUIRE_USER_KEYS=1 on a public deploy so the server's own keys are
// never spent on visitors: a request without keys then fails with MissingKeyError.

type Provider = "anthropic" | "tavily";
type Keys = Partial<Record<Provider, string>>;

const store = new AsyncLocalStorage<Keys>();

const HEADERS: Record<Provider, string> = {
  anthropic: "x-anthropic-key",
  tavily: "x-tavily-key",
};
const ENV: Record<Provider, string> = {
  anthropic: "ANTHROPIC_API_KEY",
  tavily: "TAVILY_API_KEY",
};

export class MissingKeyError extends Error {
  constructor(readonly provider: Provider) {
    super(`No ${provider} API key.`);
    this.name = "MissingKeyError";
  }
}

// Printable ASCII only, sane length: anything else is ignored rather than forwarded.
const clean = (v: string | null): string | undefined => {
  const t = v?.trim();
  return t && t.length <= 300 && /^[\x21-\x7E]+$/.test(t) ? t : undefined;
};

/** Run `fn` with the keys found in the request headers (if any) in scope. */
export function withKeys<T>(req: Request, fn: () => T): T {
  const keys: Keys = {
    anthropic: clean(req.headers.get(HEADERS.anthropic)),
    tavily: clean(req.headers.get(HEADERS.tavily)),
  };
  return store.run(keys, fn);
}

/**
 * May the server's own keys be spent on callers? Never with REQUIRE_USER_KEYS=1. On Vercel they are also
 * refused unless the app sits behind APP_PASSWORD (or ALLOW_SERVER_KEYS=1 says it is intentional), so a
 * forgotten setting cannot turn the public URL into free credits for strangers.
 */
function serverKeysAllowed(): boolean {
  if (process.env.REQUIRE_USER_KEYS === "1") return false;
  if (process.env.VERCEL && !process.env.APP_PASSWORD)
    return process.env.ALLOW_SERVER_KEYS === "1";
  return true;
}

/** Starter routes (/api/agent, /api/search, /api/report) are dev-only: 404 in production unless ENABLE_STARTER_API=1. */
export function starterApiOff(): Response | null {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ENABLE_STARTER_API !== "1"
  )
    return new Response("Not found", { status: 404 });
  return null;
}

/** Plain-words message for a starter-route error: key problems say so, anything else stays generic. */
export const starterError = (err: unknown) =>
  keyErrorMessage(err) ?? "Something went wrong. Please try again.";

/** The key for this request: the caller's own, else the server's (unless REQUIRE_USER_KEYS=1). */
export function resolveKey(provider: Provider): { key: string; own: boolean } {
  const own = store.getStore()?.[provider];
  if (own) return { key: own, own: true };
  // A caller who brings one key must bring both: never fill the gap with the server's key.
  if (usingOwnKeys()) throw new MissingKeyError(provider);
  const fromEnv = process.env[ENV[provider]];
  if (fromEnv && serverKeysAllowed()) return { key: fromEnv, own: false };
  throw new MissingKeyError(provider);
}

/** Throws MissingKeyError up front, so a run does not do work it cannot finish. */
export function assertKeys(): void {
  resolveKey("anthropic");
  resolveKey("tavily");
}

export const usingOwnKeys = () => {
  const s = store.getStore();
  return Boolean(s?.anthropic || s?.tavily);
};

/**
 * Safe to log: name and message only. Never log a raw error from a request that used a visitor's key:
 * axios errors (Tavily) carry the request config, including the Authorization header.
 */
export const safeErr = (err: unknown) =>
  err instanceof Error ? `${err.name}: ${err.message}` : String(err);

/** HTTP status of an SDK or axios error, if it has one. */
function statusOf(err: unknown): number | undefined {
  const e = err as { status?: unknown; response?: { status?: unknown } };
  const s = e?.status ?? e?.response?.status;
  if (typeof s === "number") return s;
  const m = /status code (\d{3})/i.exec(
    err instanceof Error ? err.message : "",
  );
  return m ? Number(m[1]) : undefined;
}

/** Throws the first key problem among settled promises; other failures just leave a gap in the results. */
export function rethrowKeyProblem(settled: PromiseSettledResult<unknown>[]) {
  for (const s of settled)
    if (s.status === "rejected" && isKeyProblem(s.reason)) throw s.reason;
}

/** True for key errors a retry cannot fix (so searchSafe and the pipeline must not swallow them). */
export const isKeyProblem = (err: unknown) => keyErrorMessage(err) !== null;

/**
 * Plain-words message when the problem is about keys, else null.
 * Call it from a catch block that runs inside `withKeys`.
 */
export function keyErrorMessage(err: unknown): string | null {
  if (err instanceof MissingKeyError)
    return `Add your API keys at the top of the page, then try again.`;
  if (!usingOwnKeys()) return null;
  const status = statusOf(err);
  if (
    err instanceof Anthropic.AuthenticationError ||
    err instanceof Anthropic.PermissionDeniedError ||
    status === 401 ||
    status === 403
  )
    return "One of your API keys was not accepted. Check both under “API keys” at the top of the page.";
  // Tavily 432/433 = plan or pay-as-you-go limit reached; Anthropic reports an empty balance as a 400.
  // A plain 429 is a burst limit that clears by itself: not a key problem, so it is not fatal.
  if (
    status === 432 ||
    status === 433 ||
    (err instanceof Anthropic.BadRequestError &&
      /credit balance/i.test(err.message))
  )
    return "Your API key is out of credits. Check your account, then try again.";
  return null;
}
