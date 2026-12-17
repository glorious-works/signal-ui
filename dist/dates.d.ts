export interface CivilDate {
    year: number;
    month: number;
    day: number;
}
/** True when (year, month, day) is a real Gregorian calendar date between 1970 and 9999. */
export declare function isValidCivilDate(year: number, month: number, day: number): boolean;
/** Parse a strict YYYY-MM-DD civil date string. Rejects impossible dates such as 2026-02-30. */
export declare function parseCivilDate(str: string): CivilDate | null;
/** Format a civil date as YYYY-MM-DD. */
export declare function formatCivilDate(d: CivilDate): string;
/** Exact integer calendar days from `from` to `to` (positive when `to` is after `from`), immune to DST. */
export declare function civilDayDiff(from: CivilDate, to: CivilDate): number;
/** Add whole calendar days without DST drift. */
export declare function addCivilDays(d: CivilDate, delta: number): CivilDate;
/** Add whole calendar months, clamping to the target month's last valid day (e.g. 31 Jan + 1m -> 28 Feb). */
export declare function addCalendarMonths(d: CivilDate, months: number): CivilDate;
/** Short trigger-friendly British date format (e.g. "Fri 18 Dec 2026"). */
export declare function formatTriggerDate(iso: string, fallback?: string): string;
