import { format } from "date-fns";

import type { MarianAntiphonId } from "@/liturgy/types";

export interface SimpleCalendarDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

/**
 * Constructs a Date pinned to local noon (12:00:00.000) to avoid DST midnight drift.
 */
export function makeLocalNoonDate(
  year: number,
  month1Based: number,
  day: number,
): Date {
  return new Date(year, month1Based - 1, day, 12, 0, 0, 0);
}

/**
 * Normalizes any Date instance to local noon on the same local calendar day.
 */
export function normalizeToLocalNoon(date: Date): Date {
  return makeLocalNoonDate(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
}

/**
 * Formats a Date as local YYYY-MM-DD key.
 */
export function toDateKey(date: Date): string {
  return format(normalizeToLocalNoon(date), "yyyy-MM-dd");
}

/**
 * Parses a YYYY-MM-DD key into a local-noon Date.
 */
export function parseDateKey(key: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key.trim());
  if (!match) {
    return normalizeToLocalNoon(new Date());
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return makeLocalNoonDate(year, month, day);
}

/**
 * Converts a Gregorian calendar date (Y, M 1..12, D 1..31) to Julian Day Number (JDN).
 * Pure integer arithmetic — completely immune to DST and timezone shifts.
 */
export function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/**
 * Converts a Julian Day Number (JDN) to a Gregorian calendar date (Y, M 1..12, D 1..31).
 */
export function jdnToGregorian(jdn: number): SimpleCalendarDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);

  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);

  return { year, month, day };
}

/**
 * Converts a Julian calendar date (Y, M 1..12, D 1..31) to Julian Day Number (JDN).
 */
export function julianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    32083
  );
}

/**
 * Converts a Julian Day Number (JDN) to a Julian calendar date (Y, M 1..12, D 1..31).
 */
export function jdnToJulian(jdn: number): SimpleCalendarDate {
  const c = jdn + 32082;
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);

  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = d - 4800 + Math.floor(m / 10);

  return { year, month, day };
}

/**
 * Converts a Julian calendar date (Y, M 1..12, D 1..31) to the equivalent Gregorian Date (local noon).
 */
export function julianToGregorian(
  year: number,
  month: number,
  day: number,
): Date {
  const jdn = julianToJdn(year, month, day);
  const greg = jdnToGregorian(jdn);
  return makeLocalNoonDate(greg.year, greg.month, greg.day);
}

/**
 * Converts a Gregorian Date to its corresponding Julian calendar date (Y, M 1..12, D 1..31).
 */
export function gregorianToJulian(date: Date): SimpleCalendarDate {
  const jdn = gregorianToJdn(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
  return jdnToJulian(jdn);
}

/**
 * Exact difference in whole calendar days: (a - b).
 * Positive when a is after b; 0 on the same calendar day.
 */
export function diffCalendarDays(a: Date, b: Date): number {
  const jdnA = gregorianToJdn(a.getFullYear(), a.getMonth() + 1, a.getDate());
  const jdnB = gregorianToJdn(b.getFullYear(), b.getMonth() + 1, b.getDate());
  return jdnA - jdnB;
}

/**
 * Adds a signed integer number of calendar days using pure JDN math (DST-safe).
 */
export function addCalendarDays(date: Date, days: number): Date {
  const jdn =
    gregorianToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate()) +
    Math.trunc(days);
  const greg = jdnToGregorian(jdn);
  return makeLocalNoonDate(greg.year, greg.month, greg.day);
}

/**
 * Day of week using JDN: 0 = Sunday, 1 = Monday, ..., 6 = Saturday.
 */
export function getDayOfWeek(date: Date): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  const jdn = gregorianToJdn(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
  // JDN 0 was a Monday -> (jdn + 1) % 7 gives 0 = Sunday .. 6 = Saturday.
  return (((jdn + 1) % 7) + 7) % 7 as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * Meeus / Anonymous Gregorian Easter algorithm.
 * Verified: 2025-04-20, 2026-04-05, 2027-03-28, 2028-04-16.
 */
export function computeGregorianEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return makeLocalNoonDate(year, month, day);
}

/**
 * Meeus Julian Easter algorithm, converted via exact JDN to the Gregorian calendar.
 * Verified: 2025-04-20, 2026-04-12, 2027-05-02, 2028-04-16.
 */
export function computeJulianEasterInGregorian(year: number): Date {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31); // 3 = March, 4 = April (Julian)
  const day = ((d + e + 114) % 31) + 1;
  return julianToGregorian(year, month, day);
}

/**
 * Computes the First Sunday of Advent for a given Gregorian year.
 * Always the Sunday closest to St. Andrew's Day (Nov 30), i.e. Nov 27..Dec 3,
 * and 4 Sundays before Christmas Day (Dec 25).
 */
export function computeFirstSundayOfAdvent(year: number): Date {
  const christmas = makeLocalNoonDate(year, 12, 25);
  const christmasDow = getDayOfWeek(christmas);
  // Days back to 4th Sunday of Advent: if Dec 25 is Sunday, 4th Sun is Dec 18 (-7).
  const daysToAdvent4 = christmasDow === 0 ? 7 : christmasDow;
  return addCalendarDays(christmas, -(daysToAdvent4 + 21));
}

/**
 * Returns the traditional Roman Marian Antiphon assigned to the liturgical season:
 * - Advent 1 through Feb 2 (Presentation of the Lord) -> "alma_redemptoris"
 * - Feb 3 through Holy Saturday (Easter - 1) -> "ave_regina"
 * - Easter Sunday through Pentecost (Easter + eastertideEndOffsetDays; default 49, or 55 for 1962 Pentecost Octave) -> "regina_caeli"
 * - Day after Eastertide ends through Saturday before Advent 1 -> "salve_regina"
 */
export function getMarianAntiphonForDate(
  date: Date,
  easter: Date,
  advent1: Date,
  presentationFeb2: Date,
  eastertideEndOffsetDays = 49,
): MarianAntiphonId {
  if (
    diffCalendarDays(date, advent1) >= 0 ||
    diffCalendarDays(date, presentationFeb2) <= 0
  ) {
    return "alma_redemptoris";
  }

  const diffFromEaster = diffCalendarDays(date, easter);
  if (diffFromEaster < 0) {
    return "ave_regina";
  }
  if (diffFromEaster <= eastertideEndOffsetDays) {
    return "regina_caeli";
  }
  return "salve_regina";
}

/**
 * Formats an ordinal number (1 -> "1st", 2 -> "2nd", 3 -> "3rd", 4 -> "4th", etc.).
 */
export function formatOrdinal(n: number): string {
  const abs = Math.abs(Math.trunc(n));
  const mod100 = abs % 100;
  if (mod100 >= 11 && mod100 <= 13) {
    return `${abs}th`;
  }
  switch (abs % 10) {
    case 1:
      return `${abs}st`;
    case 2:
      return `${abs}nd`;
    case 3:
      return `${abs}rd`;
    default:
      return `${abs}th`;
  }
}
