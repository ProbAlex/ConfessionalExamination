import { Platform } from "react-native";
import { addDays, differenceInCalendarDays, differenceInMinutes, format, isValid } from "date-fns";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import type {
  ConfessionElapsedState,
  ConfessionElapsedStatus,
  IndulgenceRecord,
  IndulgenceWindowState,
  JournalEntry,
  JournalMode,
  ParishConfessionSlot,
  ParishSlotKind,
  PrayerCompanionMode,
  ReminderTime,
  SettingsState,
  SinEntry,
  SinSeverityKey,
} from "@/types";

/**
 * Enchiridion Indulgentiarum (4th ed., 1999), Norm 20 §3:
 * Sacramental confession may occur within roughly 20 days before or after
 * the indulgenced work.
 */
export const INDULGENCE_WINDOW_DAYS = 20;

/**
 * Shared local notification default times imported by both notifications.ts and SettingsScreen.tsx
 * so displayed UI copy and actual OS trigger times can never drift.
 */
export const FASTING_EVE_TIME: ReminderTime = { hour: 20, minute: 0 };
export const HOLY_DAY_EVE_TIME: ReminderTime = { hour: 17, minute: 0 };
export const SUNDAY_VIGIL_TIME: ReminderTime = { hour: 16, minute: 30 };
export const SUNDAY_MORNING_TIME: ReminderTime = { hour: 7, minute: 30 };

let idSequence = 0;

const warnDev = (context: string, error: unknown): void => {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn(`[Confessitron:domain] ${context}`, error);
  }
};

export const defaultSettings: SettingsState = {
  hasCompletedOnboarding: false,
  communion: "catholic",
  tradition: "catholic",
  riteId: "roman_ordinary",
  calendarConfig: {
    holyDaysRegion: "US",
    calendarStyle: "gregorian",
    paschalion: "gregorian",
    showVoluntaryTraditionalFasts: false,
    showParallelLiturgicalText: false,
  },
  spiritualityId: "ignatian",
  commandmentNumberingOverride: null,
  riteVariantId: "order_of_penance_2023",
  actOfContritionId: "catholic_contrition_traditional",
  enabledVocations: ["general"],
  kidModeEnabled: false,
  hasKidModePin: false,
  showIndulgences: true,
  showGravityHints: true,
  defaultExamenView: "checklist",
  autoSaveExamenDraft: true,
  autoClearSinListOnConfession: true,
  useTraditional15MysteryRosary: false,
  showLeoninePrayers1962: true,
  eucharisticFastDurationMinutes: 60,
  appLockEnabled: false,
  appLockGraceSeconds: 60,
  hideInAppSwitcher: true,
  preventScreenshots: false,
  discreetNotifications: true,
  confessionCadenceDays: 30,
  confessionReminderEnabled: false,
  graveSinReminderEnabled: false,
  dailyExamenReminder: false,
  dailyExamenTime: { hour: 20, minute: 0 },
  penanceReminderEnabled: false,
  dailyOfficeReminderEnabled: false,
  dailyOfficeMorningTime: { hour: 7, minute: 30 },
  dailyOfficeComplineTime: { hour: 21, minute: 30 },
  angelusBells: {
    enabled: false,
    morning: { enabled: true, time: { hour: 6, minute: 0 } },
    noon: { enabled: true, time: { hour: 12, minute: 0 } },
    evening: { enabled: true, time: { hour: 18, minute: 0 } },
  },
  fastingReminderEnabled: false,
  fastingReminderEveEnabled: true,
  fastingReminderTime: { hour: 7, minute: 30 },
  includeVoluntaryFastingReminders: false,
  holyDayReminderEnabled: false,
  holyDayReminderEveEnabled: true,
  holyDayReminderTime: { hour: 7, minute: 30 },
  firstFridayReminderEnabled: false,
  firstSaturdayReminderEnabled: false,
  sundayVigilReminderEnabled: false,
  sundayMorningReminderEnabled: false,
  themeMode: "system",
  boothAlwaysOled: true,
  boothAutoDim: false,
  boothKeepAwake: true,
  readingScale: "standard",
  hapticsEnabled: true,
};

/** Generates a collision-resistant local identifier with a descriptive prefix. */
export function createId(prefix: string): string {
  idSequence = (idSequence + 1) % 1_000_000;
  const timestamp = Date.now().toString(36);
  const seq = idSequence.toString(36).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${timestamp}_${seq}_${rand}`;
}

/**
 * Returns true when a severity represents grave / mortal matter
 * (including migrated legacy "weighty_burden" entries).
 */
export function isGraveSeverity(severity: SinSeverityKey): boolean {
  return severity === "mortal" || severity === "weighty_burden";
}

/** Returns local calendar day formatted as YYYY-MM-DD (never UTC-shifted). */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Parses either a local YYYY-MM-DD key (at local noon to avoid DST midnight edges)
 * or an ISO-8601 timestamp into a valid Date, returning null if invalid.
 */
export function parseLocalDateOrIso(input: string | null | undefined): Date | null {
  if (!input) {
    return null;
  }
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]) - 1;
    const day = Number(ymdMatch[3]);
    const localDate = new Date(year, month, day, 12, 0, 0, 0);
    return isValid(localDate) ? localDate : null;
  }

  const parsed = new Date(input);
  return isValid(parsed) ? parsed : null;
}

/**
 * Computes elapsed time, gentle pastoral status, and confessional opening phrase
 * since the user's last confession. Uses total days/minutes via date-fns so day
 * counts never wrap around monthly boundaries.
 */
export function computeConfessionElapsed(
  lastConfessionDate: string | null,
  cadenceDays: number,
  now: Date = new Date(),
): ConfessionElapsedState {
  const lastDate = parseLocalDateOrIso(lastConfessionDate);
  if (!lastDate) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      hasConfession: false,
      status: "unset",
      formattedSummary: "Not yet recorded",
      boothPhrase: "This is my first confession in a long time.",
    };
  }

  const totalMinutes = Math.max(0, differenceInMinutes(now, lastDate));
  const days = Math.floor(totalMinutes / (24 * 60));
  const remainderMinutes = totalMinutes % (24 * 60);
  const hours = Math.floor(remainderMinutes / 60);
  const minutes = remainderMinutes % 60;

  const safeCadence = Math.max(1, Math.round(cadenceDays));
  const recentCutoff = Math.round(safeCadence * 0.75);

  let status: ConfessionElapsedStatus;
  if (days < recentCutoff) {
    status = "recent";
  } else if (days <= safeCadence) {
    status = "approaching";
  } else {
    status = "consider";
  }

  let formattedSummary: string;
  if (days === 0 && hours === 0 && minutes < 1) {
    formattedSummary = "Just now";
  } else if (days === 0 && hours === 0) {
    formattedSummary = `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  } else if (days === 0) {
    formattedSummary = `${hours}h ${minutes}m ago`;
  } else if (days === 1) {
    formattedSummary = "1 day ago";
  } else {
    formattedSummary = `${days} days ago`;
  }

  const boothPhrase = formatBoothElapsedPhrase(days);

  return {
    days,
    hours,
    minutes,
    hasConfession: true,
    status,
    formattedSummary,
    boothPhrase,
  };
}

function formatBoothElapsedPhrase(days: number): string {
  if (days <= 0) {
    return "It has been less than a day since my last confession.";
  }
  if (days === 1) {
    return "It has been 1 day since my last confession.";
  }
  if (days < 14) {
    return `It has been ${days} days since my last confession.`;
  }
  if (days < 30 && days % 7 === 0) {
    const weeks = days / 7;
    return `It has been ${weeks} ${weeks === 1 ? "week" : "weeks"} since my last confession.`;
  }
  if (days < 60) {
    return `It has been ${days} days since my last confession.`;
  }
  if (days < 365) {
    const months = Math.round(days / 30);
    return `It has been ${months} ${months === 1 ? "month" : "months"} since my last confession.`;
  }

  const years = Math.floor(days / 365);
  const remMonths = Math.round((days % 365) / 30);
  if (remMonths === 0 || remMonths === 12) {
    const totalYears = remMonths === 12 ? years + 1 : years;
    return `It has been ${totalYears} ${totalYears === 1 ? "year" : "years"} since my last confession.`;
  }
  return `It has been ${years} ${years === 1 ? "year" : "years"} and ${remMonths} ${remMonths === 1 ? "month" : "months"} since my last confession.`;
}

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function formatSlotTime12h(hour: number, minute: number): string {
  const safeHour = ((Math.floor(hour) % 24) + 24) % 24;
  const safeMin = Math.max(0, Math.min(59, Math.floor(minute)));
  const suffix = safeHour >= 12 ? "PM" : "AM";
  const twelve = safeHour % 12 === 0 ? 12 : safeHour % 12;
  return `${twelve}:${String(safeMin).padStart(2, "0")} ${suffix}`;
}

export interface NextParishConfessionSlot {
  slot: ParishConfessionSlot;
  nextDate: Date;
  summaryLabel: string;
}

/**
 * Computes the next upcoming local parish confession or Mass window from the user's saved weekly slots.
 * Defaults to "confession" slots so confession heroes never display Mass times unless requested.
 */
export function computeNextParishConfessionSlot(
  slots: ParishConfessionSlot[],
  now: Date = new Date(),
  kindFilter: ParishSlotKind | "all" = "confession",
): NextParishConfessionSlot | null {
  if (!Array.isArray(slots) || slots.length === 0) {
    return null;
  }

  let best: { slot: ParishConfessionSlot; nextDate: Date } | null = null;

  for (const slot of slots) {
    const effectiveKind: ParishSlotKind = slot.kind ?? "confession";
    if (kindFilter !== "all" && effectiveKind !== kindFilter) {
      continue;
    }
    if (
      !Number.isFinite(slot.dayOfWeek) ||
      slot.dayOfWeek < 0 ||
      slot.dayOfWeek > 6 ||
      !Number.isFinite(slot.startHour) ||
      !Number.isFinite(slot.startMinute)
    ) {
      continue;
    }
    const dayOfWeek = Math.floor(slot.dayOfWeek);
    const dayDiff = (dayOfWeek - now.getDay() + 7) % 7;
    const candidate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + dayDiff,
      Math.max(0, Math.min(23, Math.floor(slot.startHour))),
      Math.max(0, Math.min(59, Math.floor(slot.startMinute))),
      0,
      0,
    );

    if (candidate.getTime() <= now.getTime()) {
      candidate.setDate(candidate.getDate() + 7);
    }

    if (!best || candidate.getTime() < best.nextDate.getTime()) {
      best = { slot, nextDate: candidate };
    }
  }

  if (!best) {
    return null;
  }

  const dayLabel = WEEKDAY_SHORT[best.slot.dayOfWeek] ?? "Sat";
  const timeLabel = formatSlotTime12h(best.slot.startHour, best.slot.startMinute);
  const parishPrefix = best.slot.parishName.trim()
    ? `${best.slot.parishName.trim()} · `
    : "";

  return {
    slot: best.slot,
    nextDate: best.nextDate,
    summaryLabel: `${parishPrefix}${dayLabel} ${timeLabel}`,
  };
}

export type PenancePrayTarget =
  | { screen: "PrayerCompanion"; params: { mode: PrayerCompanionMode } }
  | { screen: "StationsOfTheCross" }
  | {
      screen: "DailyOffice";
      params?: { initialHour?: "lauds" | "vespers" | "compline" | "angelus" };
    }
  | { screen: "LectioDivina" }
  | { screen: "Prayers"; params?: { initialCategory?: string } };

/**
 * Shared smart router for "Pray Now" buttons on assigned penances across TodayScreen and ConfessScreen.
 */
export function resolvePenancePrayTarget(
  description: string,
  isKidMode = false,
): PenancePrayTarget | null {
  const lower = description.toLowerCase();
  if (isKidMode) {
    if (
      lower.includes("rosary") ||
      lower.includes("decade") ||
      lower.includes("hail mary") ||
      lower.includes("our father")
    ) {
      return { screen: "PrayerCompanion", params: { mode: "kid_decade" } };
    }
    return { screen: "Prayers" };
  }

  if (lower.includes("station") || lower.includes("way of the cross") || lower.includes("via crucis")) {
    return { screen: "StationsOfTheCross" };
  }
  if (lower.includes("divine mercy")) {
    return { screen: "PrayerCompanion", params: { mode: "divine_mercy" } };
  }
  if (lower.includes("st. michael") || lower.includes("saint michael") || lower.includes("michael")) {
    return { screen: "PrayerCompanion", params: { mode: "st_michael" } };
  }
  if (lower.includes("seven sorrows") || lower.includes("7 sorrows") || lower.includes("dolors")) {
    return { screen: "PrayerCompanion", params: { mode: "seven_sorrows" } };
  }
  if (lower.includes("precious blood")) {
    return { screen: "PrayerCompanion", params: { mode: "precious_blood" } };
  }
  if (lower.includes("five wounds") || lower.includes("5 wounds")) {
    return { screen: "PrayerCompanion", params: { mode: "five_wounds" } };
  }
  if (lower.includes("sacred heart")) {
    return { screen: "PrayerCompanion", params: { mode: "sacred_heart" } };
  }
  if (lower.includes("holy face")) {
    return { screen: "PrayerCompanion", params: { mode: "holy_face" } };
  }
  if (lower.includes("holy spirit") || lower.includes("veni creator")) {
    return { screen: "PrayerCompanion", params: { mode: "holy_spirit" } };
  }
  if (lower.includes("holy name")) {
    return { screen: "PrayerCompanion", params: { mode: "holy_name" } };
  }
  if (lower.includes("st. joseph") || lower.includes("saint joseph")) {
    return { screen: "PrayerCompanion", params: { mode: "st_joseph" } };
  }
  if (lower.includes("infant of prague")) {
    return { screen: "PrayerCompanion", params: { mode: "infant_of_prague" } };
  }
  if (lower.includes("st. jude") || lower.includes("saint jude")) {
    return { screen: "PrayerCompanion", params: { mode: "st_jude" } };
  }
  if (lower.includes("st. anthony") || lower.includes("saint anthony")) {
    return { screen: "PrayerCompanion", params: { mode: "st_anthony" } };
  }
  if (lower.includes("therese") || lower.includes("thérèse") || lower.includes("little flower")) {
    return { screen: "PrayerCompanion", params: { mode: "st_therese" } };
  }
  if (lower.includes("holy souls") || lower.includes("purgatory") || lower.includes("st. gertrude")) {
    return { screen: "PrayerCompanion", params: { mode: "holy_souls" } };
  }
  if (lower.includes("franciscan crown") || lower.includes("seven joys")) {
    return { screen: "PrayerCompanion", params: { mode: "franciscan_crown" } };
  }
  if (lower.includes("chotki") || lower.includes("jesus prayer") || lower.includes("komboskini")) {
    return { screen: "PrayerCompanion", params: { mode: "chotki" } };
  }
  if (lower.includes("rosary") || lower.includes("decade")) {
    return { screen: "PrayerCompanion", params: { mode: "rosary" } };
  }
  if (lower.includes("angelus") || lower.includes("regina caeli")) {
    return { screen: "DailyOffice", params: { initialHour: "angelus" } };
  }
  if (lower.includes("compline") || lower.includes("night prayer")) {
    return { screen: "DailyOffice", params: { initialHour: "compline" } };
  }
  if (lower.includes("vespers") || lower.includes("evening prayer")) {
    return { screen: "DailyOffice", params: { initialHour: "vespers" } };
  }
  if (lower.includes("lauds") || lower.includes("morning prayer")) {
    return { screen: "DailyOffice", params: { initialHour: "lauds" } };
  }
  if (lower.includes("lectio") || lower.includes("gospel") || lower.includes("scripture")) {
    return { screen: "LectioDivina" };
  }
  if (lower.includes("litany")) {
    return { screen: "Prayers", params: { initialCategory: "litany" } };
  }
  if (
    lower.includes("psalm") ||
    lower.includes("miserere") ||
    lower.includes("hail mary") ||
    lower.includes("our father") ||
    lower.includes("glory be") ||
    lower.includes("creed") ||
    lower.includes("contrition") ||
    lower.includes("memorare") ||
    lower.includes("salve") ||
    lower.includes("pray")
  ) {
    return { screen: "Prayers" };
  }
  return null;
}

/**
 * Returns true if the indulgenced work's calendar date falls within ~20 days
 * before or after the given sacramental confession date (Norm 20 §3).
 */
export function isWithinIndulgenceWindow(
  workDateOrKey: string,
  confessionDateIso: string,
): boolean {
  const workDate = parseLocalDateOrIso(workDateOrKey);
  const confessionDate = parseLocalDateOrIso(confessionDateIso);
  if (!workDate || !confessionDate) {
    return false;
  }
  return Math.abs(differenceInCalendarDays(workDate, confessionDate)) <= INDULGENCE_WINDOW_DAYS;
}

export interface ResolveIndulgenceStatusParams {
  date: string;
  eucharistReceived: boolean;
  prayerForPopeSaid: boolean;
  fullDetachment: boolean;
  hasLinkedConfession: boolean;
  existingRecords: IndulgenceRecord[];
  ignoreRecordId?: string;
}

/**
 * Determines indulgence status according to Enchiridion Indulgentiarum (1999):
 * - Norm 18 §1: At most one plenary indulgence may be acquired per day.
 * - Norm 20 §3: Confession may occur within ~20 days before or after the work.
 * - Norm 20 §4: Without full detachment (or other required condition), it is partial.
 */
export function resolveIndulgenceStatus({
  date,
  eucharistReceived,
  prayerForPopeSaid,
  fullDetachment,
  hasLinkedConfession,
  existingRecords,
  ignoreRecordId,
}: ResolveIndulgenceStatusParams): IndulgenceRecord["status"] {
  const plenaryAlreadyEarnedOnDay = existingRecords.some(
    (record) =>
      record.id !== ignoreRecordId &&
      record.date === date &&
      record.status === "plenary",
  );

  const meetsNonConfessionPlenaryConditions =
    fullDetachment && eucharistReceived && prayerForPopeSaid && !plenaryAlreadyEarnedOnDay;

  if (!hasLinkedConfession) {
    return meetsNonConfessionPlenaryConditions ? "pending_confession" : "partial";
  }

  return meetsNonConfessionPlenaryConditions ? "plenary" : "partial";
}

/**
 * Upgrades any pending-confession indulgence records performed within ~20 days
 * of a newly recorded Confession to "plenary" (max 1 per local calendar day when
 * full detachment + Eucharist + prayer for the Pope are met) or "partial" (Norm 20 §4).
 */
export function upgradePendingIndulgencesOnConfession(
  records: IndulgenceRecord[],
  confessionDateIso: string,
): IndulgenceRecord[] {
  const plenaryDates = new Set<string>(
    records.filter((r) => r.status === "plenary").map((r) => r.date),
  );

  const indexed = records.map((record, index) => ({ record, index }));
  const chronological = [...indexed].sort((a, b) =>
    a.record.createdAt.localeCompare(b.record.createdAt),
  );

  const upgraded = new Map<number, IndulgenceRecord>();

  for (const { record, index } of chronological) {
    if (record.status !== "pending_confession") {
      continue;
    }
    if (!isWithinIndulgenceWindow(record.date, confessionDateIso)) {
      continue;
    }

    const canBePlenary =
      record.fullDetachment &&
      record.eucharistReceived &&
      record.prayerForPopeSaid &&
      !plenaryDates.has(record.date);

    if (canBePlenary) {
      plenaryDates.add(record.date);
      upgraded.set(index, {
        ...record,
        confessionDateLinked: confessionDateIso,
        status: "plenary",
      });
    } else {
      upgraded.set(index, {
        ...record,
        confessionDateLinked: confessionDateIso,
        status: "partial",
      });
    }
  }

  if (upgraded.size === 0) {
    return records;
  }

  return records.map((record, index) => upgraded.get(index) ?? record);
}

/**
 * Computes the Enchiridion Indulgentiarum (1999) Norms 18 & 20 indulgence window state.
 */
export function computeIndulgenceWindow(
  lastConfessionDate: string | null,
  records: IndulgenceRecord[],
  now: Date = new Date(),
): IndulgenceWindowState {
  const todayKey = getLocalDateKey(now);
  const plenaryEarnedToday = records.some(
    (record) => record.date === todayKey && record.status === "plenary",
  );

  const pendingConfessionCount = records.filter((record) => {
    if (record.status !== "pending_confession") {
      return false;
    }
    const recordDate = parseLocalDateOrIso(record.date) ?? parseLocalDateOrIso(record.createdAt);
    if (!recordDate) {
      return false;
    }
    const daysSinceWork = differenceInCalendarDays(now, recordDate);
    return daysSinceWork <= INDULGENCE_WINDOW_DAYS;
  }).length;

  const lastDate = parseLocalDateOrIso(lastConfessionDate);
  if (!lastDate || !lastConfessionDate) {
    return {
      hasRecentConfession: false,
      daysRemaining: 0,
      windowEndDate: null,
      plenaryEarnedToday,
      totalPlenaryInWindow: 0,
      totalPartialInWindow: 0,
      pendingConfessionCount,
    };
  }

  const windowEnd = addDays(lastDate, INDULGENCE_WINDOW_DAYS);
  const daysElapsed = differenceInCalendarDays(now, lastDate);
  const hasRecentConfession =
    daysElapsed >= 0 && daysElapsed <= INDULGENCE_WINDOW_DAYS;
  const daysRemaining = hasRecentConfession
    ? Math.max(0, INDULGENCE_WINDOW_DAYS - daysElapsed)
    : 0;

  let totalPlenaryInWindow = 0;
  let totalPartialInWindow = 0;

  if (hasRecentConfession) {
    for (const record of records) {
      const inCurrentWindow =
        record.confessionDateLinked === lastConfessionDate ||
        isWithinIndulgenceWindow(record.date, lastConfessionDate);

      if (!inCurrentWindow) {
        continue;
      }
      if (record.status === "plenary") {
        totalPlenaryInWindow += 1;
      } else if (record.status === "partial") {
        totalPartialInWindow += 1;
      }
    }
  }

  return {
    hasRecentConfession,
    daysRemaining,
    windowEndDate: hasRecentConfession ? windowEnd.toISOString() : null,
    plenaryEarnedToday,
    totalPlenaryInWindow,
    totalPartialInWindow,
    pendingConfessionCount,
  };
}

function stripTrailingPeriod(text: string): string {
  return text.replace(/\.+$/, "").trim();
}

function ensureSentencePunctuation(text: string): string {
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

/**
 * Formats a SinEntry into natural confessional phrasing:
 * - "custom": rendered verbatim (never prepending "I have ")
 * - "state": rendered as "I have ${description}." (never appending "1 time")
 * - "countable": rendered as "I have ${description}" + frequencyNote or count when enabled
 */
export function formatSinSentence(sin: SinEntry, showCounts = true): string {
  const trimmed = sin.description.trim();
  if (!trimmed) {
    return "";
  }

  const style = sin.phraseStyle ?? "countable";

  if (style === "custom") {
    return trimmed;
  }

  const body = stripTrailingPeriod(trimmed);
  const base = /^I\b/i.test(body) ? body : `I have ${body}`;

  if (style === "state") {
    return ensureSentencePunctuation(base);
  }

  const note = sin.frequencyNote?.trim();
  if (note) {
    return ensureSentencePunctuation(`${base} ${stripTrailingPeriod(note)}`);
  }

  if (showCounts && sin.count !== null && sin.count > 0) {
    const unit = sin.count === 1 ? "time" : "times";
    return `${base} ${sin.count} ${unit}.`;
  }

  return ensureSentencePunctuation(base);
}

/**
 * Merges an incoming SinEntry into the confession list.
 * - "increment" mode (default): merges matching questionId (or description + severity) by adding countable counts.
 * - "replace" mode: idempotently replaces matching questionId (or normalized description) for Examen batch saves.
 */
export function mergeSinEntry(
  list: SinEntry[],
  incoming: SinEntry,
  mode: "increment" | "replace" = "increment",
): SinEntry[] {
  const normalizedDesc = incoming.description.trim().toLowerCase();

  const existingIndex = list.findIndex((entry) => {
    if (incoming.questionId && entry.questionId) {
      if (mode === "replace") {
        return entry.questionId === incoming.questionId;
      }
      return entry.questionId === incoming.questionId && entry.severity === incoming.severity;
    }

    const sameDesc = entry.description.trim().toLowerCase() === normalizedDesc;
    if (mode === "replace") {
      return sameDesc;
    }
    return sameDesc && entry.severity === incoming.severity;
  });

  if (existingIndex === -1) {
    return [incoming, ...list];
  }

  const existing = list[existingIndex];
  const updated = [...list];

  if (mode === "replace") {
    updated[existingIndex] = {
      ...existing,
      ...incoming,
      id: existing.id,
      spokenInBooth: false,
    };
    return updated;
  }

  const isNonCountable =
    incoming.phraseStyle === "state" ||
    incoming.count === null;

  const mergedCount = isNonCountable
    ? existing.count ?? incoming.count
    : (existing.count ?? 0) + (incoming.count ?? 1);

  updated[existingIndex] = {
    ...existing,
    count: mergedCount,
    frequencyNote: incoming.frequencyNote ?? existing.frequencyNote,
    circumstances: incoming.circumstances ?? existing.circumstances,
    phraseStyle: incoming.phraseStyle ?? existing.phraseStyle,
    questionId: incoming.questionId ?? existing.questionId,
    timestamp: incoming.timestamp,
    spokenInBooth: false,
  };

  return updated;
}

export function formatReminderTime(time: ReminderTime): string {
  const hour = Math.max(0, Math.min(23, Math.floor(time.hour)));
  const minute = Math.max(0, Math.min(59, Math.floor(time.minute)));
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export const JOURNAL_MODE_LABELS: Record<JournalMode, string> = {
  examen: "Daily Ignatian Examen",
  ignatian_discernment: "Ignatian Discernment",
  spiritual_direction: "Spiritual Direction",
  lectio_divina: "Lectio Divina",
  mental_prayer: "Carmelite Mental Prayer",
  particular_examen: "Particular Examen",
  salesian_bouquet: "Salesian Spiritual Bouquet",
  nepsis_watchfulness: "Evening Watchfulness (Nepsis)",
};

const JOURNAL_MOOD_LABELS: Record<NonNullable<JournalEntry["mood"]>, string> = {
  consolation: "Consolation",
  desolation: "Desolation",
  neutral: "Peace / Neutral",
};

const JOURNAL_SECTION_LABELS: Record<string, string> = {
  gratitude: "Gratitude",
  petition: "Petition for Light",
  review: "Review of the Day",
  sorrow: "Sorrow & Healing",
  renewal: "Renewal & Resolution",
  topic: "Matter of Discernment",
  movements: "Movements of the Spirit",
  freedom: "Interior Freedom",
  guidance: "Director's Guidance",
  response: "Response & Resolution",
  questions: "Questions to Bring",
  takeaways: "Key Takeaways",
  commitments: "Commitments",
  // Lectio Divina
  passage: "Sacred Scripture Passage",
  lectio: "Lectio (Word That Stood Out)",
  meditatio: "Meditatio (Reflection)",
  oratio: "Oratio (Prayer to the Lord)",
  contemplatio: "Contemplatio (Resting in God)",
  actio: "Actio (Concrete Resolution)",
  // Carmelite Mental Prayer
  presence: "Entering God's Presence",
  listening: "Quiet Listening & Scripture",
  colloquy: "Loving Colloquy with Christ",
  // Particular Examen
  virtue: "Virtue Focus",
  morning_intention: "Morning Intention",
  evening_review: "Evening Review",
  grace_requested: "Grace Requested",
  // Salesian Spiritual Bouquet
  intention: "Morning Direction of Intention",
  bouquet: "Spiritual Nosegay / Bouquet",
  gentleness: "Patience & Little Virtues",
  // Eastern Catholic Nepsis
  watchfulness: "Custody of the Heart (Nepsis)",
  passions: "Thoughts & Passions Observed",
  prayer_rule: "Jesus Prayer & Healing",
  note: "Reflection",
};

const JOURNAL_SECTION_ORDER = [
  "passage",
  "lectio",
  "meditatio",
  "oratio",
  "contemplatio",
  "actio",
  "gratitude",
  "petition",
  "review",
  "sorrow",
  "renewal",
  "topic",
  "movements",
  "freedom",
  "guidance",
  "response",
  "presence",
  "listening",
  "colloquy",
  "virtue",
  "morning_intention",
  "evening_review",
  "grace_requested",
  "intention",
  "bouquet",
  "gentleness",
  "watchfulness",
  "passions",
  "prayer_rule",
  "questions",
  "takeaways",
  "commitments",
  "note",
];

function labelForJournalSection(key: string): string {
  if (JOURNAL_SECTION_LABELS[key]) {
    return JOURNAL_SECTION_LABELS[key];
  }
  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/** Returns ordered non-empty sections for display or export. */
export function getOrderedJournalSections(
  entry: JournalEntry,
): Array<{ key: string; label: string; value: string }> {
  const sections = entry.sections ?? {};
  const keys = Object.keys(sections);
  const orderedKeys = [
    ...JOURNAL_SECTION_ORDER.filter((k) => keys.includes(k)),
    ...keys.filter((k) => !JOURNAL_SECTION_ORDER.includes(k)),
  ];

  const result: Array<{ key: string; label: string; value: string }> = [];
  for (const key of orderedKeys) {
    const raw = sections[key];
    if (typeof raw === "string" && raw.trim().length > 0) {
      result.push({
        key,
        label: labelForJournalSection(key),
        value: raw.trim(),
      });
    }
  }
  return result;
}

/** Returns a concise plain-text preview of a JournalEntry for list cards. */
export function journalEntryPreview(entry: JournalEntry, maxLength = 120): string {
  const sections = getOrderedJournalSections(entry);
  const parts = sections.map((s) => s.value);
  if (entry.directorGuidance?.trim() && !sections.some((s) => s.key === "guidance")) {
    parts.push(entry.directorGuidance.trim());
  }
  const combined = parts.join(" · ");
  if (!combined) {
    return "";
  }
  return combined.length > maxLength ? `${combined.slice(0, maxLength - 1)}…` : combined;
}

/**
 * Formats spiritual journal entries into clean, human-readable Markdown
 * (never raw JSON).
 */
export function formatJournalAsMarkdown(entries: JournalEntry[]): string {
  const lines: string[] = [
    "# Confessitron Spiritual Journal",
    "",
    `_Exported locally on ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}_`,
    "",
  ];

  if (entries.length === 0) {
    lines.push("_No journal entries recorded._");
    return lines.join("\n");
  }

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  sorted.forEach((entry, index) => {
    if (index > 0) {
      lines.push("---", "");
    }

    const parsedDate = parseLocalDateOrIso(entry.date);
    const dateHeading = parsedDate
      ? format(parsedDate, "MMMM d, yyyy · h:mm a")
      : entry.date;
    const modeLabel = JOURNAL_MODE_LABELS[entry.mode] ?? "Spiritual Journal";
    const heading = entry.title?.trim() ? entry.title.trim() : modeLabel;

    lines.push(`## ${heading}`);
    lines.push("");

    const metaParts: string[] = [`**Date:** ${dateHeading}`, `**Mode:** ${modeLabel}`];
    if (entry.mood) {
      metaParts.push(`**Movement:** ${JOURNAL_MOOD_LABELS[entry.mood]}`);
    }
    if (entry.followsDirectionSession) {
      metaParts.push("**Context:** Follows Spiritual Direction");
    }
    lines.push(metaParts.join(" · "));
    lines.push("");

    const orderedSections = getOrderedJournalSections(entry);
    for (const section of orderedSections) {
      lines.push(`### ${section.label}`);
      lines.push("");
      lines.push(section.value);
      lines.push("");
    }

    const extraGuidance = entry.directorGuidance?.trim();
    const guidanceAlreadyRendered = orderedSections.some(
      (s) => s.key === "guidance" && s.value === extraGuidance,
    );
    if (extraGuidance && !guidanceAlreadyRendered) {
      lines.push("### Director's Guidance");
      lines.push("");
      lines.push(extraGuidance);
      lines.push("");
    }
  });

  return lines.join("\n").trimEnd() + "\n";
}

/**
 * Exports spiritual journal entries as a clean Markdown file (`confessitron-journal.md`).
 * - Web: triggers an immediate client-side Blob download.
 * - iOS/Android: writes to `Paths.cache`, shares via `expo-sharing`, and removes
 *   the temporary file in `finally` so private text is never left lingering on disk.
 */
export async function exportJournalFile(
  entries: JournalEntry[],
): Promise<{ ok: boolean; reason?: string }> {
  const markdown = formatJournalAsMarkdown(entries);
  const fileName = "confessitron-journal.md";

  if (Platform.OS === "web") {
    try {
      if (
        typeof document === "undefined" ||
        typeof Blob === "undefined" ||
        typeof URL === "undefined"
      ) {
        return { ok: false, reason: "File download is unavailable in this browser." };
      }

      const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      try {
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } finally {
        URL.revokeObjectURL(url);
      }
      return { ok: true };
    } catch (error) {
      warnDev("Web journal export failed", error);
      return { ok: false, reason: "Could not download journal file." };
    }
  }

  let tempFile: File | null = null;
  try {
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      return { ok: false, reason: "Sharing is not available on this device." };
    }

    tempFile = new File(Paths.cache, fileName);
    await tempFile.write(markdown);
    await Sharing.shareAsync(tempFile.uri, {
      mimeType: "text/markdown",
      dialogTitle: "Export Spiritual Journal",
    });
    return { ok: true };
  } catch (error) {
    warnDev("Native journal export failed", error);
    return {
      ok: false,
      reason: error instanceof Error ? error.message : "Could not export journal.",
    };
  } finally {
    if (tempFile) {
      try {
        if (tempFile.exists) {
          tempFile.delete();
        }
      } catch (cleanupError) {
        warnDev("Failed to delete temporary journal export file", cleanupError);
      }
    }
  }
}
