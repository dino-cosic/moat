/** "2026-12-15" -> "Tuesday, Dec 15" (the date is already the shop's local day). */
export function friendlyDate(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  if (!y || !m || !d) return day;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** "2026-12-15" -> { weekday: "Tue", day: "15", month: "Dec" } for the date tiles. */
export function dateParts(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  const f = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o }).format(dt);
  return {
    weekday: f({ weekday: "short" }),
    day: String(d),
    month: f({ month: "short" }),
  };
}
