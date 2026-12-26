import { computeByzantineDay } from "@/liturgy/calendars/byzantine";
import {
  makeLocalNoonDate,
  normalizeToLocalNoon,
} from "@/liturgy/calendars/computus";
import { computeMaroniteDay } from "@/liturgy/calendars/maronite";
import { computeOrdinariateDay } from "@/liturgy/calendars/ordinariate";
import { computeRoman1962Day } from "@/liturgy/calendars/roman1962";
import { computeRomanOrdinaryDay } from "@/liturgy/calendars/romanOrdinary";
import { computeSyroMalabarDay } from "@/liturgy/calendars/syroMalabar";
import type { LiturgicalDayInfo } from "@/liturgy/types";
import type { LiturgicalCalendarConfig, LiturgicalRiteId } from "@/types";

export const DEFAULT_LITURGICAL_CALENDAR_CONFIG: LiturgicalCalendarConfig = {
  holyDaysRegion: "US",
  calendarStyle: "gregorian",
  paschalion: "gregorian",
  showVoluntaryTraditionalFasts: true,
  showParallelLiturgicalText: true,
};

/**
 * Computes the complete offline LiturgicalDayInfo for any date (2000–2099+) and any of the 6 Catholic rites.
 * Pure, deterministic, zero network calls, DST-safe.
 */
export function getLiturgicalDay(
  date: Date,
  riteId: LiturgicalRiteId = "roman_ordinary",
  config: LiturgicalCalendarConfig = DEFAULT_LITURGICAL_CALENDAR_CONFIG,
): LiturgicalDayInfo {
  const safeDate =
    date instanceof Date && !Number.isNaN(date.getTime())
      ? normalizeToLocalNoon(date)
      : normalizeToLocalNoon(new Date());
  const mergedConfig: LiturgicalCalendarConfig = {
    ...DEFAULT_LITURGICAL_CALENDAR_CONFIG,
    ...config,
  };

  switch (riteId) {
    case "roman_1962":
      return computeRoman1962Day(safeDate, mergedConfig);
    case "ordinariate_dw":
      return computeOrdinariateDay(safeDate, mergedConfig);
    case "byzantine_catholic":
      return computeByzantineDay(safeDate, mergedConfig);
    case "maronite":
      return computeMaroniteDay(safeDate, mergedConfig);
    case "syro_malabar":
      return computeSyroMalabarDay(safeDate, mergedConfig);
    case "roman_ordinary":
    default:
      return computeRomanOrdinaryDay(safeDate, mergedConfig);
  }
}

/**
 * Computes LiturgicalDayInfo for every calendar day in a given year and 0-indexed month (0..11).
 */
export function getLiturgicalMonth(
  year: number,
  monthIndex: number,
  riteId: LiturgicalRiteId = "roman_ordinary",
  config: LiturgicalCalendarConfig = DEFAULT_LITURGICAL_CALENDAR_CONFIG,
): LiturgicalDayInfo[] {
  const normalizedMonth = ((Math.trunc(monthIndex) % 12) + 12) % 12;
  const daysInMonth = new Date(year, normalizedMonth + 1, 0).getDate();
  const results: LiturgicalDayInfo[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const d = makeLocalNoonDate(year, normalizedMonth + 1, day);
    results.push(getLiturgicalDay(d, riteId, config));
  }
  return results;
}

export * from "@/liturgy/calendars/computus";
export { computeByzantineDay, computeByzantineOctoechosTone, computeByzantinePascha } from "@/liturgy/calendars/byzantine";
export { computeMaroniteDay } from "@/liturgy/calendars/maronite";
export { computeOrdinariateDay } from "@/liturgy/calendars/ordinariate";
export { computeRoman1962Day } from "@/liturgy/calendars/roman1962";
export {
  computeBaptismOfTheLordDate,
  computeEpiphanyDate,
  computeRomanOrdinaryDay,
  evaluateLatinHolyDay,
} from "@/liturgy/calendars/romanOrdinary";
export { computeSyroMalabarDay } from "@/liturgy/calendars/syroMalabar";
