// Client-only. The visitor's own API keys live in this browser's localStorage and are sent as headers
// with each request (see src/lib/keys.ts on the server). They never go anywhere else.

const A = "moat.anthropicKey";
const T = "moat.tavilyKey";

export type StoredKeys = { anthropic: string; tavily: string };

export function loadKeys(): StoredKeys {
  try {
    return {
      anthropic: localStorage.getItem(A) ?? "",
      tavily: localStorage.getItem(T) ?? "",
    };
  } catch {
    return { anthropic: "", tavily: "" };
  }
}

const VALID = /^[\x21-\x7E]{1,300}$/;
const squash = (v: string) => v.replace(/\s+/g, "");

/** Saves the keys. Returns an error message (and saves nothing) if a key has characters that cannot be sent. */
export function saveKeys(keys: StoredKeys): string | null {
  const entries = [
    [A, squash(keys.anthropic), "Anthropic"],
    [T, squash(keys.tavily), "Tavily"],
  ] as const;
  for (const [, v, name] of entries)
    if (v && !VALID.test(v))
      return `The ${name} key has a character that is not allowed. Copy it again from your account page.`;
  try {
    for (const [k, v] of entries) {
      if (v) localStorage.setItem(k, v);
      else localStorage.removeItem(k);
    }
  } catch {
    // storage blocked: keys just won't persist
  }
  return null;
}

/** Headers to add to /api/moat and /api/startup. Empty when no keys are saved. */
export function keyHeaders(): Record<string, string> {
  const { anthropic, tavily } = loadKeys();
  const h: Record<string, string> = {};
  if (/^[\x21-\x7E]+$/.test(anthropic)) h["x-anthropic-key"] = anthropic;
  if (/^[\x21-\x7E]+$/.test(tavily)) h["x-tavily-key"] = tavily;
  return h;
}
