"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { loadKeys, saveKeys, type StoredKeys } from "@/lib/client/apiKeys";

const CHANGED = "moat-keys-changed";
const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGED, cb);
  return () => window.removeEventListener(CHANGED, cb);
};
const announce = () => window.dispatchEvent(new Event(CHANGED));

const field =
  "mt-1 min-h-12 w-full rounded-lg border-2 border-[#0e2447] bg-white px-3 text-base text-foreground";

type Which = keyof StoredKeys;
const LABEL: Record<Which, string> = {
  anthropic: "Anthropic",
  tavily: "Tavily",
};

/** Small "Saved" / "Missing" pill. Colour is never the only signal: the words and the mark say it too. */
function Pill({ ok }: { ok: boolean }) {
  return (
    <span
      className={`ml-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sm font-semibold ${
        ok ? "bg-[#d9f2d0] text-[#14532d]" : "bg-[#fde0dc] text-[#8a1c14]"
      }`}
    >
      <span aria-hidden>{ok ? "✓" : "!"}</span>
      {ok ? "Saved" : "Missing"}
    </span>
  );
}

/** "API keys" button for the top bar, with a dialog to paste your own Anthropic and Tavily keys. */
export function KeySettings() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [keys, setKeys] = useState<StoredKeys>({ anthropic: "", tavily: "" });
  // What is saved in localStorage ("<anthropic><tavily>" as true/false). Server snapshot: nothing saved.
  const status = useSyncExternalStore(
    subscribe,
    () => {
      const k = loadKeys();
      return `${Boolean(k.anthropic)}|${Boolean(k.tavily)}`;
    },
    () => "false|false",
  );
  const [hasA, hasT] = status.split("|").map((v) => v === "true");
  const ready = hasA && hasT;
  const missing = Number(!hasA) + Number(!hasT);

  const open = () => {
    setKeys(loadKeys());
    setError(null);
    dialog.current?.showModal();
  };

  const [error, setError] = useState<string | null>(null);
  const save = () => {
    const problem = saveKeys(keys);
    setError(problem);
    if (problem) return;
    announce();
    dialog.current?.close();
  };

  /** Removes one key from localStorage right away: no Save needed. */
  const clearOne = (which: Which) => {
    const next = { ...loadKeys(), [which]: "" };
    saveKeys(next);
    setKeys((k) => ({ ...k, [which]: "" }));
    announce();
  };

  const clearAll = () => {
    saveKeys({ anthropic: "", tavily: "" });
    setKeys({ anthropic: "", tavily: "" });
    announce();
  };

  const inputs: { which: Which; placeholder: string; ok: boolean }[] = [
    { which: "anthropic", placeholder: "sk-ant-…", ok: hasA },
    { which: "tavily", placeholder: "tvly-…", ok: hasT },
  ];

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={
          ready
            ? "API keys: both saved"
            : `API keys: ${missing} missing. Open to add them`
        }
        className={`inline-flex min-h-10 items-center gap-2 rounded-lg border-2 px-3 text-base font-semibold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white ${
          ready
            ? "border-[#4ade80] bg-[#14532d] text-white hover:bg-[#166534]"
            : "border-[#fca5a5] bg-[#991b1b] text-white hover:bg-[#b91c1c]"
        }`}
      >
        <span aria-hidden className="text-lg leading-none">
          {ready ? "✓" : "!"}
        </span>
        {ready ? "API keys set" : "Add API keys"}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="keys-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border-2 border-[#0e2447] bg-card p-6 text-foreground backdrop:bg-black/50"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <h2 id="keys-title" className="text-2xl font-bold">
            Your API keys
          </h2>
          <p className="mt-2 text-base text-muted">
            Plans run on your own Anthropic and Tavily accounts. The keys stay
            in this browser and are only sent with your plan requests. We do not
            store them.
          </p>
          {inputs.map(({ which, placeholder, ok }) => (
            <div key={which} className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`key-${which}`}
                  className="text-base font-semibold"
                >
                  {LABEL[which]} key
                  <Pill ok={ok} />
                </label>
                {(ok || keys[which]) && (
                  <button
                    type="button"
                    onClick={() => clearOne(which)}
                    className="min-h-10 px-2 text-base font-semibold text-[#8a1c14] underline"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                id={`key-${which}`}
                type="password"
                autoComplete="off"
                spellCheck={false}
                placeholder={placeholder}
                value={keys[which]}
                onChange={(e) => setKeys({ ...keys, [which]: e.target.value })}
                className={`${field} ${ok ? "!border-[#15803d]" : "!border-[#b91c1c]"}`}
              />
            </div>
          ))}
          <p className="mt-3 text-sm text-muted">
            One plan uses about 20 Tavily credits plus some Claude usage.
            “Clear” removes a key from this browser straight away.
          </p>
          {error && (
            <p
              role="alert"
              className="mt-3 text-base font-semibold text-[#8a1c14]"
            >
              {error}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              className="min-h-12 rounded-lg border-2 border-[#0e2447] bg-yellow px-5 text-base font-semibold text-foreground"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="min-h-12 rounded-lg border-2 border-[#0e2447] px-5 text-base font-semibold"
            >
              Close
            </button>
            {(hasA || hasT) && (
              <button
                type="button"
                onClick={clearAll}
                className="min-h-12 px-3 text-base font-semibold text-[#8a1c14] underline"
              >
                Clear both
              </button>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
