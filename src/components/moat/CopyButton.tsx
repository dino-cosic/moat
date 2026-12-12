"use client";

import { useEffect, useRef, useState } from "react";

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
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const flash = (s: "copied" | "manual") => {
    setState(s);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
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

  return (
    <button
      type="button"
      onClick={copy}
      className="mt-3 min-h-12 w-full rounded-xl border border-accent px-5 text-base font-semibold text-accent hover:bg-accent hover:text-accent-ink"
    >
      {state === "copied"
        ? "Copied!"
        : state === "manual"
          ? "Selected. Press copy on your keyboard."
          : "Copy"}
    </button>
  );
}
