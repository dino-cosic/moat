"use client";

import { useCallback, useRef, useState } from "react";
import { keyHeaders } from "./apiKeys";
import type { Intake, MoatEvent, MoatResult, MoatStage } from "../moat-types";

export type MoatStatus = "idle" | "running" | "done" | "error";
export type MoatStep = { stage: MoatStage; message: string };

const LOST = "We lost the connection. Please try again.";

/** React hook: POSTs the intake to /api/moat and folds the NDJSON stream into state. */
export function useMoat() {
  const [status, setStatus] = useState<MoatStatus>("idle");
  const [steps, setSteps] = useState<MoatStep[]>([]);
  const [searched, setSearched] = useState({ done: 0, total: 0 });
  const [result, setResult] = useState<MoatResult | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [cached, setCached] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
    setSteps([]);
    setSearched({ done: 0, total: 0 });
    setResult(null);
    setNotes([]);
    setCached(false);
    setError(null);
  }, []);

  const run = useCallback((intake: Intake) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setStatus("running");
    setSteps([]);
    setSearched({ done: 0, total: 0 });
    setResult(null);
    setNotes([]);
    setCached(false);
    setError(null);

    const fail = (message: string) => {
      setError(message);
      setStatus("error");
    };

    (async () => {
      let finished = false;
      try {
        const res = await fetch("/api/moat", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...keyHeaders() },
          body: JSON.stringify(intake),
          signal: ac.signal,
        });
        if (!res.ok || !res.body) {
          const detail = await res.json().catch(() => null);
          return fail(detail?.error ?? LOST);
        }
        const reader = res.body
          .pipeThrough(new TextDecoderStream())
          .getReader();
        let buf = "";
        const apply = (e: MoatEvent) => {
          if (e.type === "step")
            setSteps((s) => [...s, { stage: e.stage, message: e.message }]);
          else if (e.type === "search")
            setSearched({ done: e.done, total: e.total });
          else if (e.type === "done") {
            finished = true;
            setResult(e.result);
            setNotes(e.notes);
            setCached(e.cached);
            setStatus("done");
          } else if (e.type === "error") {
            finished = true;
            fail(e.message);
          }
        };
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += value;
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const line of lines)
            if (line.trim()) apply(JSON.parse(line) as MoatEvent);
        }
        if (!finished && !ac.signal.aborted) fail(LOST);
      } catch {
        if (!ac.signal.aborted) fail(LOST);
      }
    })();
  }, []);

  return { status, steps, searched, result, notes, cached, error, run, reset };
}
