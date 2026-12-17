export declare const SEC = 1000;
export declare const MIN: number;
export declare const HOUR: number;
export declare const DAY: number;
export interface City {
    /** Stable id used in links: never change one once shipped. */
    id: string;
    name: string;
    country: string;
    /** ISO 3166 country code. */
    cc: string;
    zone: string;
    lat: number;
    lon: number;
    aka?: string;
}
export interface WallClock {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
    weekday: number;
}
export interface ZoneOption {
    zone: string;
    label: string;
    detail: string;
    country?: string;
}
export declare const FEATURED_ZONES: readonly string[];
/** True when the runtime accepts this IANA time zone name. */
export declare function isValidZone(zone: string): boolean;
export declare function canonicalZone(zone: string): string;
export declare function detectBrowserZone(): string;
/** Offset from UTC in minutes at instant ms for the given IANA zone. */
export declare function offsetMin(zone: string, ms: number): number;
/** Wall-clock date and time in the given IANA zone at instant ms. */
export declare function wallOf(zone: string, ms: number): WallClock;
/**
 * Convert a wall-clock reading in an IANA zone into an exact epoch millisecond instant.
 * During a spring-forward gap it lands cleanly after the skipped hour.
 */
export declare function localToInstant(zone: string, year: number, month: number, day: number, hour?: number, minute?: number, second?: number): number;
/** Short zone abbreviation for display only (e.g. GMT, BST, AEDT), or UTC offset fallback. */
export declare function zoneAbbr(zone: string, ms: number, country?: string): string;
export declare function formatUtcOffset(min: number): string;
export declare function getCities(): City[];
export declare function cityById(id: string): City | undefined;
export declare function cityForZone(zone: string): City | undefined;
/** Human-readable place name for a zone (e.g. "London", "Sydney", "UTC"). */
export declare function zonePlaceName(zone: string): string;
/**
 * True when the query is an ambiguous zone abbreviation.
 * Rejects uppercase abbreviations unconditionally (e.g. "IST", "BST", "CST"), and also flags
 * lowercase abbreviations (e.g. "bst", "pst", "est") that do not start any curated city or country name.
 * Pass `{ includeUtc: true }` for city-only search (where UTC is not a city).
 */
export declare function isAbbreviation(query: string, opts?: {
    includeUtc?: boolean;
}): boolean;
/**
 * Search the curated city list by city name, alternate name, country (or short code such as UK/USA/UAE),
 * IANA zone, or multi-word query ("London UK"). Rejects zone abbreviations including UTC.
 */
export declare function searchCities(query: string, limit?: number): City[];
/**
 * Search cities, countries, and IANA zone names.
 * Rejects ambiguous zone abbreviations (except UTC, which is an unambiguous standard).
 */
export declare function searchZones(query: string, limit?: number): ZoneOption[];
