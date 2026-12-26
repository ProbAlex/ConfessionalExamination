import { useMemo } from "react";

import { useAppStore } from "@/context/AppStoreContext";
import {
  DEFAULT_LITURGICAL_CALENDAR_CONFIG,
  getLiturgicalDay,
  getLiturgicalMonth,
  normalizeToLocalNoon,
  toDateKey,
} from "@/liturgy/calendars";
import type { LiturgicalDayInfo } from "@/liturgy/types";
import type { LiturgicalCalendarConfig, LiturgicalRiteId } from "@/types";

function resolveRiteAndConfig(settings: {
  riteId?: LiturgicalRiteId;
  calendarConfig?: LiturgicalCalendarConfig;
}): {
  riteId: LiturgicalRiteId;
  calendarConfig: LiturgicalCalendarConfig;
} {
  return {
    riteId: settings.riteId ?? "roman_ordinary",
    calendarConfig:
      settings.calendarConfig ?? DEFAULT_LITURGICAL_CALENDAR_CONFIG,
  };
}

/**
 * Memoized hook returning the offline LiturgicalDayInfo for the requested date (defaults to today)
 * using the user's active Catholic rite and calendar configuration.
 */
export function useLiturgicalDay(date?: Date): LiturgicalDayInfo {
  const { settings } = useAppStore();
  const { riteId, calendarConfig } = resolveRiteAndConfig(settings);

  const normalizedDate = date
    ? normalizeToLocalNoon(date)
    : normalizeToLocalNoon(new Date());
  const dateKey = toDateKey(normalizedDate);

  const {
    holyDaysRegion,
    calendarStyle,
    paschalion,
    showVoluntaryTraditionalFasts,
    showParallelLiturgicalText,
    easternParticularLaw,
  } = calendarConfig;

  return useMemo(() => {
    const [y, m, d] = dateKey.split("-").map(Number);
    return getLiturgicalDay(new Date(y, m - 1, d, 12, 0, 0, 0), riteId, {
      holyDaysRegion,
      calendarStyle,
      paschalion,
      showVoluntaryTraditionalFasts,
      showParallelLiturgicalText,
      easternParticularLaw,
    });
  }, [
    dateKey,
    riteId,
    holyDaysRegion,
    calendarStyle,
    paschalion,
    showVoluntaryTraditionalFasts,
    showParallelLiturgicalText,
    easternParticularLaw,
  ]);
}

/**
 * Memoized hook returning the full array of offline LiturgicalDayInfo entries
 * for every day of a given year and 0-indexed month (0..11).
 */
export function useLiturgicalMonth(
  year: number,
  monthIndex: number,
): LiturgicalDayInfo[] {
  const { settings } = useAppStore();
  const { riteId, calendarConfig } = resolveRiteAndConfig(settings);

  const {
    holyDaysRegion,
    calendarStyle,
    paschalion,
    showVoluntaryTraditionalFasts,
    showParallelLiturgicalText,
    easternParticularLaw,
  } = calendarConfig;

  return useMemo(
    () =>
      getLiturgicalMonth(year, monthIndex, riteId, {
        holyDaysRegion,
        calendarStyle,
        paschalion,
        showVoluntaryTraditionalFasts,
        showParallelLiturgicalText,
        easternParticularLaw,
      }),
    [
      year,
      monthIndex,
      riteId,
      holyDaysRegion,
      calendarStyle,
      paschalion,
      showVoluntaryTraditionalFasts,
      showParallelLiturgicalText,
      easternParticularLaw,
    ],
  );
}
