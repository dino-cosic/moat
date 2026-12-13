/** Only http(s) URLs may become a link target: blocks javascript:, data: and the like. Returns "#" otherwise. */
export function safeHref(url: string): string {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : "#";
  } catch {
    return "#";
  }
}
