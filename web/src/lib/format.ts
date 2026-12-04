const pad = (n: number) => String(n).padStart(2, "0");

function utcDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** `2026-01-15T14:30:00Z` → `2026-01-15 14:30 UTC` */
export function formatUtcDateTime(iso: string): string {
  const d = new Date(iso);
  return `${utcDate(iso)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

/** `2026-01-15T14:30:00Z` → `2026-01-15` */
export function formatUtcDate(iso: string): string {
  return utcDate(iso);
}

const countFormat = new Intl.NumberFormat("en-US");

/** `1248` → `1,248`, como en el diseño. */
export function formatCount(n: number): string {
  return countFormat.format(n);
}

/** `pluralize(1, "producto", "productos")` → `1 producto` */
export function pluralize(n: number, singular: string, plural: string): string {
  return `${formatCount(n)} ${n === 1 ? singular : plural}`;
}
