"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "./icons";

/** Copies the post text. If the clipboard is blocked, selects the text so it can be copied by hand. */
export function CopyButton({
  text,
  targetRef,
}: {
  text: string;
  targetRef: React.RefObject<HTMLElement | null>;
}) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const flash = (s: "copied" | "manual") => {
    setState(s);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2500);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      flash("copied");
    } catch {
      const el = targetRef.current;
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      flash("manual");
    }
  };

  const done = state === "copied";
  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className={`mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-[#0e2447] px-5 text-lg font-semibold transition-colors active:translate-y-px ${
        done
          ? "bg-green text-foreground"
          : "bg-yellow text-foreground hover:bg-[#ffc400]"
      }`}
    >
      {done ? <Check /> : <Copy />}
      {done
        ? "Copied! Paste it in your post"
        : state === "manual"
          ? "Selected. Press copy on your keyboard"
          : "Copy this post"}
    </button>
  );
}
