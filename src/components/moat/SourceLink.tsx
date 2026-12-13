import { safeHref } from "@/lib/safe-url";
import { External } from "./icons";

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** The "Where we found this" link that goes on every claim. */
export function SourceLink({ url }: { url: string }) {
  return (
    <a
      href={safeHref(url)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 max-w-full items-center gap-1.5 text-[0.95rem] font-medium text-accent underline decoration-blue decoration-2 underline-offset-4 hover:decoration-accent"
    >
      <External className="size-4 shrink-0" />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        Where we found this: {hostOf(url)}
      </span>
    </a>
  );
}
