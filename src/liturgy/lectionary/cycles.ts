import {
  computeFirstSundayOfAdvent,
  diffCalendarDays,
  normalizeToLocalNoon,
} from "@/liturgy/calendars/computus";

/**
 * Returns the liturgical year number (the civil year in which Easter of that liturgical year falls).
 * A new liturgical year begins on the First Sunday of Advent (Nov 27..Dec 3).
 */
export function getLiturgicalYear(date: Date): number {
  const d = normalizeToLocalNoon(date);
  const year = d.getFullYear();
  const advent1 = computeFirstSundayOfAdvent(year);
  return diffCalendarDays(d, advent1) >= 0 ? year + 1 : year;
}

/**
 * Returns the 3-year Roman Sunday Lectionary Cycle ("A", "B", or "C").
 * Verified:
 * - Dec 1, 2024 (Advent 1, liturgical year 2025) -> "C"
 * - Nov 30, 2025 (Advent 1, liturgical year 2026) -> "A"
 * - Nov 29, 2026 (Advent 1, liturgical year 2027) -> "B"
 */
export function getSundayCycle(date: Date): "A" | "B" | "C" {
  const litYear = getLiturgicalYear(date);
  const mod = ((litYear % 3) + 3) % 3;
  if (mod === 1) return "A";
  if (mod === 2) return "B";
  return "C";
}

/**
 * Returns the 2-year Roman Weekday Lectionary Cycle ("I" for odd liturgical years, "II" for even liturgical years).
 * Switches on the First Sunday of Advent (with the liturgical year), not on January 1.
 */
export function getWeekdayCycle(date: Date): "I" | "II" {
  return getLiturgicalYear(date) % 2 === 1 ? "I" : "II";
}
