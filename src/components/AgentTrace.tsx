import type { Source } from "@/lib/events";
import type { ToolCall } from "@/lib/client/useAgent";
import { safeHref } from "@/lib/safe-url";

const label: Record<string, string> = {
  web_search: "Search",
  web_extract: "Read",
  site_map: "Map",
  site_crawl: "Crawl",
};

function describe(call: ToolCall) {
  const i = call.input as Record<string, unknown>;
  if (typeof i?.query === "string") return i.query;
  if (Array.isArray(i?.urls))
    return (i.urls as string[]).map((u) => new URL(u).hostname).join(", ");
  if (typeof i?.url === "string") return i.url;
  return "";
}

/** Shows what the agent is doing: tool calls as they run. Judges love seeing the agent work. */
export function ToolTrace({ tools }: { tools: ToolCall[] }) {
  return (
    <ul className="flex flex-col gap-1 text-xs font-mono">
      {tools.map((t) => (
        <li key={t.id} className="flex items-center gap-2 text-muted">
          <span
            className={
              t.status === "running"
                ? "size-2 rounded-full bg-accent animate-pulse"
                : t.status === "ok"
                  ? "size-2 rounded-full bg-emerald-500"
                  : "size-2 rounded-full bg-red-500"
            }
          />
          <span className="font-semibold text-foreground">
            {label[t.name] ?? t.name}
          </span>
          <span className="truncate">{describe(t)}</span>
          {t.summary && (
            <span className="shrink-0 opacity-70">· {t.summary}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Sources({ sources }: { sources: Source[] }) {
  if (!sources.length) return null;
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-muted">
        {sources.length} sources
      </summary>
      <ol className="mt-2 grid gap-2 sm:grid-cols-2">
        {sources.map((s) => (
          <li
            key={s.url}
            className="rounded-lg border border-border bg-card p-2"
          >
            <a
              href={safeHref(s.url)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 font-medium hover:underline"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://www.google.com/s2/favicons?domain=${new URL(s.url).hostname}&sz=32`}
                alt=""
                className="size-4"
              />
              <span className="line-clamp-1">
                {s.title ?? new URL(s.url).hostname}
              </span>
            </a>
            {s.snippet && (
              <p className="mt-1 line-clamp-2 text-xs text-muted">
                {s.snippet}
              </p>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
