"use client";

import { useCallback, useRef, useState } from "react";
import { keyHeaders } from "./apiKeys";
import type { Intake, StartupGuide } from "../moat-types";

export type StartupStatus = "idle" | "loading" | "done" | "error";

/** POSTs the intake to /api/startup (one JSON answer, no stream). */
export function useStartup() {
  const [status, setStatus] = useState<StartupStatus>("idle");
  const [guide, setGuide] = useState<StartupGuide | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async (intake: Intake) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/startup", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...keyHeaders() },
        body: JSON.stringify(intake),
        signal: ac.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.guide) {
        setError(data?.error ?? "We lost the connection. Please try again.");
        setStatus("error");
        return;
      }
      setGuide(data.guide as StartupGuide);
      setNotes((data.notes ?? []) as string[]);
      setStatus("done");
    } catch {
      if (ac.signal.aborted) return;
      setError("We lost the connection. Please try again.");
      setStatus("error");
    }
  }, []);

  return { status, guide, notes, error, run };
}
