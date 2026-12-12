"use client";

import { useEffect, useRef, useState } from "react";
import { useAgent } from "@/lib/client/useAgent";
import { Markdown } from "./Markdown";
import { Sources, ToolTrace } from "./AgentTrace";

// >>> EDIT AT KICKOFF: example prompts that show off the challenge use case in one click (great for demos).
const EXAMPLES = [
  "What happened in AI this week? Give me the 5 most important stories.",
  "Compare the pricing of the top 3 vector databases, with sources.",
  "Summarize https://docs.tavily.com and tell me which endpoint to use for news monitoring.",
];

export function Chat() {
  const { turns, busy, send, stop, reset } = useAgent();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(
    () => bottomRef.current?.scrollIntoView({ behavior: "smooth" }),
    [turns],
  );

  // Only clear the box when the message was actually sent (not while a run is in progress).
  const submit = (text: string) => {
    if (send(text)) setInput("");
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pb-40 pt-6">
      {turns.length === 0 && (
        <div className="mt-16 flex flex-col gap-3">
          <p className="text-muted">Try one of these:</p>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => submit(ex)}
              className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm hover:border-accent"
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      {turns.map((t, i) =>
        t.role === "user" ? (
          <div
            key={i}
            className="self-end rounded-2xl bg-foreground px-4 py-2 text-background"
          >
            {t.content}
          </div>
        ) : (
          <div key={i} className="flex flex-col gap-3">
            {t.thinking && (
              <details className="text-xs text-muted">
                <summary className="cursor-pointer">Reasoning</summary>
                <p className="mt-1 whitespace-pre-wrap">{t.thinking}</p>
              </details>
            )}
            {t.tools && t.tools.length > 0 && <ToolTrace tools={t.tools} />}
            {t.content ? (
              <Markdown>{t.content}</Markdown>
            ) : (
              busy &&
              i === turns.length - 1 && (
                <p className="animate-pulse text-sm text-muted">Working…</p>
              )
            )}
            {t.error && (
              <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">
                {t.error}
              </p>
            )}
            {t.sources && <Sources sources={t.sources} />}
            {t.usage && (
              <p className="font-mono text-[11px] text-muted">
                {t.usage.inputTokens.toLocaleString()} in ·{" "}
                {t.usage.outputTokens.toLocaleString()} out ·{" "}
                {t.usage.tavilyCredits} Tavily credits
              </p>
            )}
          </div>
        ),
      )}
      <div ref={bottomRef} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
        className="fixed inset-x-0 bottom-0 border-t border-border bg-background/90 backdrop-blur"
      >
        <div className="mx-auto flex max-w-3xl gap-2 px-4 py-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(input);
              }
            }}
            rows={1}
            placeholder="Ask anything that needs the live web…"
            className="flex-1 resize-none rounded-xl border border-border bg-card px-4 py-3 outline-none focus:border-accent"
          />
          {busy ? (
            <button
              type="button"
              onClick={stop}
              className="rounded-xl border border-border px-4"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              className="rounded-xl bg-accent px-5 font-medium text-white disabled:opacity-40"
              disabled={!input.trim()}
            >
              Send
            </button>
          )}
          {turns.length > 0 && !busy && (
            <button
              type="button"
              onClick={reset}
              className="rounded-xl px-3 text-sm text-muted"
            >
              New
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
