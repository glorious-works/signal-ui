export interface CivilDate {
  year: number;
  month: number;
  day: number;
}

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad2 = (n: number) => String(n).padStart(2, "0");

/** True when (year, month, day) is a real Gregorian calendar date between 1970 and 9999. */
export function isValidCivilDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1970 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
}

/** Parse a strict YYYY-MM-DD civil date string. Rejects impossible dates such as 2026-02-30. */
export function parseCivilDate(str: string): CivilDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (!isValidCivilDate(year, month, day)) return null;
  return { year, month, day };
}

/** Format a civil date as YYYY-MM-DD. */
export function formatCivilDate(d: CivilDate): string {
  return `${String(d.year).padStart(4, "0")}-${pad2(d.month)}-${pad2(d.day)}`;
}

/** Exact integer calendar days from `from` to `to` (positive when `to` is after `from`), immune to DST. */
export function civilDayDiff(from: CivilDate, to: CivilDate): number {
  const a = Date.UTC(from.year, from.month - 1, from.day);
  const b = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((b - a) / 86_400_000);
}

/** Add whole calendar days without DST drift. */
export function addCivilDays(d: CivilDate, delta: number): CivilDate {
  const dt = new Date(Date.UTC(d.year, d.month - 1, d.day + delta));
  return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
}

/** Add whole calendar months, clamping to the target month's last valid day (e.g. 31 Jan + 1m -> 28 Feb). */
export function addCalendarMonths(d: CivilDate, months: number): CivilDate {
  const totalMonths = d.year * 12 + (d.month - 1) + months;
  const year = Math.floor(totalMonths / 12);
  const month = ((totalMonths % 12) + 12) % 12 + 1;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { year, month, day: Math.min(d.day, lastDay) };
}

/** Short trigger-friendly British date format (e.g. "Fri 18 Dec 2026"). */
export function formatTriggerDate(iso: string, fallback = "Pick a date"): string {
  const d = parseCivilDate(iso);
  if (!d) return fallback;
  const wd = new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay();
  return `${WEEKDAYS_SHORT[wd]} ${d.day} ${MONTHS_SHORT[d.month - 1]} ${d.year}`;
}
