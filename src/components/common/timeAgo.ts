const relativeTime = new Intl.RelativeTimeFormat("id", { numeric: "auto" });
const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

export function timeAgo(timestamp: number): string {
  const diff = timestamp - Date.now();
  for (const [unit, ms] of units) {
    if (Math.abs(diff) >= ms) return relativeTime.format(Math.round(diff / ms), unit);
  }
  return "baru saja";
}
