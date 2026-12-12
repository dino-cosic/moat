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
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-2 hover:text-foreground"
    >
      <span className="break-all">Where we found this: {hostOf(url)}</span>
    </a>
  );
}
