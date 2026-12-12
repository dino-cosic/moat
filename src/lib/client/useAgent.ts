"use client";

import { useCallback, useRef, useState } from "react";
import {
  MAX_MESSAGE_CHARS,
  MAX_MESSAGES,
  type AgentEvent,
  type ChatMessage,
  type Source,
} from "../events";

export type ToolCall = {
  id: string;
  name: string;
  input: unknown;
  status: "running" | "ok" | "error";
  summary?: string;
};

export type Turn = {
  role: "user" | "assistant";
  content: string;
  thinking?: string;
  tools?: ToolCall[];
  sources?: Source[];
  usage?: { inputTokens: number; outputTokens: number; tavilyCredits: number };
  error?: string;
  // Text/thinking as of the last completed model turn; a "rollback" event restores these.
  committed?: { content: string; thinking?: string };
};

/** Last MAX_MESSAGES messages, starting with a user message, each clipped to MAX_MESSAGE_CHARS. */
function fitHistory(history: ChatMessage[]): ChatMessage[] {
  let recent = history.slice(-MAX_MESSAGES);
  while (recent.length > 1 && recent[0].role !== "user")
    recent = recent.slice(1);
  return recent.map((m) => ({
    ...m,
    content: m.content.slice(0, MAX_MESSAGE_CHARS),
  }));
}

/** React hook: sends the chat to /api/agent and folds the NDJSON event stream into `turns`. */
export function useAgent(endpoint = "/api/agent") {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const patchLast = (fn: (t: Turn) => Turn) =>
    setTurns((prev) => [...prev.slice(0, -1), fn(prev[prev.length - 1])]);

  const apply = useCallback((e: AgentEvent) => {
    switch (e.type) {
      case "text":
        return patchLast((t) => ({ ...t, content: t.content + e.delta }));
      case "thinking":
        return patchLast((t) => ({
          ...t,
          thinking: (t.thinking ?? "") + e.delta,
        }));
      case "checkpoint":
        return patchLast((t) => ({
          ...t,
          committed: { content: t.content, thinking: t.thinking },
        }));
      case "rollback":
        return patchLast((t) => ({
          ...t,
          content: t.committed?.content ?? "",
          thinking: t.committed?.thinking,
        }));
      case "tool_start":
        return patchLast((t) => ({
          ...t,
          tools: [
            ...(t.tools ?? []),
            { id: e.id, name: e.name, input: e.input, status: "running" },
          ],
        }));
      case "tool_end":
        return patchLast((t) => {
          const seen = new Set((t.sources ?? []).map((s) => s.url));
          return {
            ...t,
            tools: (t.tools ?? []).map((c) =>
              c.id === e.id
                ? { ...c, status: e.ok ? "ok" : "error", summary: e.summary }
                : c,
            ),
            sources: [
              ...(t.sources ?? []),
              ...(e.sources ?? []).filter(
                (s) => !seen.has(s.url) && seen.add(s.url),
              ),
            ],
          };
        });
      case "usage":
        return patchLast((t) => ({ ...t, usage: e }));
      case "error":
        return patchLast((t) => ({ ...t, error: e.message }));
    }
  }, []);

  /** Returns false (and does nothing) when the text is empty or a run is already in progress. */
  const send = useCallback(
    (text: string): boolean => {
      if (!text.trim() || busy) return false;
      const history = fitHistory([
        ...turns
          .filter((t) => t.content)
          .map((t) => ({ role: t.role, content: t.content })),
        { role: "user", content: text },
      ]);
      setTurns((prev) => [
        ...prev,
        { role: "user", content: text },
        { role: "assistant", content: "" },
      ]);
      setBusy(true);
      const ac = new AbortController();
      abortRef.current = ac;

      (async () => {
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: history }),
            signal: ac.signal,
          });
          if (!res.ok || !res.body) {
            const detail = await res.json().catch(() => null);
            throw new Error(detail?.error ?? `HTTP ${res.status}`);
          }
          const reader = res.body
            .pipeThrough(new TextDecoderStream())
            .getReader();
          let buf = "";
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            buf += value;
            const lines = buf.split("\n");
            buf = lines.pop() ?? "";
            for (const line of lines)
              if (line.trim()) apply(JSON.parse(line) as AgentEvent);
          }
        } catch (err) {
          if (!ac.signal.aborted) {
            patchLast((t) => ({
              ...t,
              error: err instanceof Error ? err.message : String(err),
            }));
          }
        } finally {
          setBusy(false);
          abortRef.current = null;
        }
      })();
      return true;
    },
    [apply, busy, endpoint, turns],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const reset = useCallback(() => setTurns([]), []);

  return { turns, busy, send, stop, reset };
}
