import { Platform } from "react-native";
import { addDays } from "date-fns";
import * as Notifications from "expo-notifications";

import { getLiturgicalDay } from "@/liturgy/calendars";
import {
  computeNextParishConfessionSlot,
  FASTING_EVE_TIME,
  HOLY_DAY_EVE_TIME,
  SUNDAY_MORNING_TIME,
  SUNDAY_VIGIL_TIME,
} from "@/services/domain";
import { storage, storageKeys } from "@/services/storage";
import type {
  AppNotificationGroup,
  BookmarkedDevotion,
  DevotionBookmarkKind,
  EucharisticFastState,
  ParishConfessionSlot,
  ReminderTime,
  SettingsState,
} from "@/types";

const isWeb = Platform.OS === "web";

export const ANDROID_NOTIFICATION_CHANNEL_ID = "confessitron_reminders";
export const ANDROID_BELLS_CHANNEL_ID = "confessitron_bells";

/** Hard ceiling below iOS's 64-pending-local-notification limit so OS never silently drops alerts. */
export const MAX_SCHEDULED_NOTIFICATIONS = 54;

export type NotificationRouteTarget =
  | "today"
  | "confess"
  | "journal_new"
  | "pray_office"
  | "pray_office_morning"
  | "pray_office_compline"
  | "pray_office_angelus"
  | "pray_hub"
  | "pray_fasting"
  | "pray_calendar"
  | "pray_stations"
  | "pray_lectio"
  | "pray_chaplet"
  | "pray_prayer"
  | "pray_liturgy"
  | "pray_liturgy_tomorrow"
  | "pray_intentions";

export interface NotificationRoutePayload {
  target: NotificationRouteTarget;
  dateKey?: string;
  bookmarkKind?: DevotionBookmarkKind;
  bookmarkTargetId?: string;
}

export type NotificationPermissionState =
  | "granted"
  | "denied"
  | "undetermined"
  | "unavailable";

export interface NotificationSyncSnapshot {
  settings: SettingsState;
  lastConfessionDate: string | null;
  hasUnresolvedGraveSin: boolean;
  hasPendingPenance: boolean;
  /** Optional anchor timestamp so toggling unrelated switches never resets grave-sin countdowns. */
  earliestUnresolvedGraveAt?: string | null;
  /** Optional anchor timestamp so toggling unrelated switches never resets penance countdowns. */
  earliestPendingPenanceAt?: string | null;
  eucharisticFast?: EucharisticFastState | null;
  parishSchedules?: ParishConfessionSlot[];
  hasActiveNovenaReminder?: boolean;
  novenaReminderTime?: ReminderTime;
  /** Supports multiple active novenas with distinct daily reminder times. */
  novenaReminderTimes?: ReminderTime[];
  bookmarkedDevotions?: BookmarkedDevotion[];
}

type TrackedNotificationMap = Record<AppNotificationGroup, string[]>;

const EMPTY_TRACKED_MAP: TrackedNotificationMap = {
  confession: [],
  grave_sin: [],
  daily_examen: [],
  penance: [],
  daily_office: [],
  angelus_bells: [],
  fasting_calendar: [],
  holy_days: [],
  first_devotions: [],
  sunday_prep: [],
  bookmarked_devotions: [],
  eucharistic_fast: [],
  parish_confession: [],
  novena: [],
  contemplatio_timer: [],
};

const ALL_GROUPS: AppNotificationGroup[] = [
  "confession",
  "grave_sin",
  "daily_examen",
  "penance",
  "daily_office",
  "angelus_bells",
  "fasting_calendar",
  "holy_days",
  "first_devotions",
  "sunday_prep",
  "bookmarked_devotions",
  "eucharistic_fast",
  "parish_confession",
  "novena",
  "contemplatio_timer",
];

const SYNC_MANAGED_GROUPS: AppNotificationGroup[] = ALL_GROUPS.filter(
  (g) => g !== "contemplatio_timer",
);

const FUTURE_BUFFER_MS = 60_000;

const warnDev = (context: string, error: unknown): void => {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn(`[Confessitron:notifications] ${context}`, error);
  }
};

// Configure foreground presentation without requesting permissions at launch.
if (!isWeb && typeof Notifications.setNotificationHandler === "function") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

let syncQueue: Promise<void> = Promise.resolve();
let lastHandledNotificationId: string | null = null;

function isPermissionGranted(
  response: Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>,
): boolean {
  if (response.status === "granted" || response.granted) {
    return true;
  }
  const iosStatus = response.ios?.status;
  if (iosStatus !== undefined && Notifications.IosAuthorizationStatus) {
    return (
      iosStatus === Notifications.IosAuthorizationStatus.AUTHORIZED ||
      iosStatus === Notifications.IosAuthorizationStatus.PROVISIONAL ||
      iosStatus === Notifications.IosAuthorizationStatus.EPHEMERAL
    );
  }
  return false;
}

/**
 * Checks current notification permission status without showing any OS prompt.
 */
export async function getNotificationPermissionStatus(): Promise<NotificationPermissionState> {
  if (isWeb) {
    return "unavailable";
  }
  try {
    const current = await Notifications.getPermissionsAsync();
    if (isPermissionGranted(current)) {
      return "granted";
    }
    if (current.status === "denied") {
      return "denied";
    }
    return "undetermined";
  } catch (error) {
    warnDev("getNotificationPermissionStatus failed", error);
    return "unavailable";
  }
}

/**
 * Configures the private Android notification channels before scheduling.
 */
export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }
  try {
    await Promise.all([
      Notifications.setNotificationChannelAsync(ANDROID_NOTIFICATION_CHANNEL_ID, {
        name: "Confessitron Reminders",
        importance: Notifications.AndroidImportance.DEFAULT,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
      }),
      Notifications.setNotificationChannelAsync(ANDROID_BELLS_CHANNEL_ID, {
        name: "Angelus & Prayer Bells",
        importance: Notifications.AndroidImportance.DEFAULT,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
      }),
    ]);
  } catch (error) {
    warnDev("setNotificationChannelAsync failed", error);
  }
}

/**
 * Explicitly requests notification permissions ONLY when the user opts in
 * to a reminder toggle. Never called at app launch.
 */
export async function requestNotificationPermissionsOnOptIn(): Promise<boolean> {
  if (isWeb) {
    return false;
  }
  try {
    await ensureAndroidNotificationChannel();
    const current = await Notifications.getPermissionsAsync();
    if (isPermissionGranted(current)) {
      return true;
    }

    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: false,
        allowSound: true,
      },
    });
    return isPermissionGranted(requested);
  } catch (error) {
    warnDev("requestNotificationPermissionsOnOptIn failed", error);
    return false;
  }
}

async function loadTrackedIds(): Promise<TrackedNotificationMap> {
  const stored = await storage.get<Partial<TrackedNotificationMap>>(
    storageKeys.scheduledNotifications,
    {},
  );
  const result = { ...EMPTY_TRACKED_MAP };
  for (const group of ALL_GROUPS) {
    const val = stored[group];
    result[group] = Array.isArray(val) ? val : [];
  }
  return result;
}

async function saveTrackedIds(map: TrackedNotificationMap): Promise<void> {
  await storage.set(storageKeys.scheduledNotifications, map);
}

/**
 * PRIVACY INVARIANT:
 * Notification copy NEVER includes user-entered sin descriptions, prayer intention
 * names, parish names, or sensitive theological terms. Discreet mode (default)
 * uses completely neutral copy; non-discreet mode uses only gentle, dignified category copy.
 */
function buildNotificationCopy(
  group: AppNotificationGroup,
  discreet: boolean,
  variant?: string,
): { title: string; body: string; target: NotificationRouteTarget } {
  if (discreet) {
    switch (group) {
      case "daily_examen":
        return {
          title: "Confessitron",
          body: "Take a quiet moment for prayer and reflection.",
          target: "journal_new",
        };
      case "confession":
        return {
          title: "Grace & Peace",
          body: "Consider making time for quiet reflection today.",
          target: "confess",
        };
      case "grave_sin":
        return {
          title: "Confessitron",
          body: "Take a quiet moment for prayer and reflection.",
          target: "confess",
        };
      case "penance":
        return {
          title: "Grace & Peace",
          body: "Take a peaceful moment to complete your reflection today.",
          target: "confess",
        };
      case "daily_office":
        return {
          title: "Grace & Peace",
          body:
            variant === "morning"
              ? "Begin your morning with a quiet moment of prayer."
              : "Close your evening in quiet peace and prayer.",
          target: variant === "morning" ? "pray_office_morning" : "pray_office_compline",
        };
      case "angelus_bells":
        return {
          title: "Grace & Peace",
          body: "Pause for a quiet moment of prayer.",
          target: "pray_office_angelus",
        };
      case "fasting_calendar":
        return {
          title: "Grace & Peace",
          body:
            variant === "eve"
              ? "Tomorrow is a scheduled day of mindful observance."
              : "Today is a scheduled day of mindful observance.",
          target: "pray_fasting",
        };
      case "holy_days":
        return {
          title: "Grace & Peace",
          body:
            variant === "eve"
              ? "An important feast observance begins this evening."
              : "Today is a special feast day on your calendar.",
          target: "pray_calendar",
        };
      case "first_devotions":
        return {
          title: "Grace & Peace",
          body: "An optional monthly devotion is on your calendar today.",
          target: "pray_calendar",
        };
      case "sunday_prep":
        return {
          title: "Grace & Peace",
          body: "Prepare peacefully for tomorrow's or today's gathering.",
          target: variant === "vigil" ? "pray_liturgy_tomorrow" : "pray_liturgy",
        };
      case "bookmarked_devotions":
        return {
          title: "Grace & Peace",
          body: "Time for your scheduled quiet prayer.",
          target: "pray_hub",
        };
      case "eucharistic_fast":
        return {
          title: "Grace & Peace",
          body:
            variant === "before_start"
              ? "Your scheduled preparation window begins in 15 minutes."
              : variant === "start"
                ? "Your scheduled preparation window begins now."
                : "Your scheduled preparation window is now complete.",
          target: "pray_fasting",
        };
      case "parish_confession":
        return {
          title: "Grace & Peace",
          body: "Your scheduled time for quiet reflection is approaching soon.",
          target: variant === "mass" ? "pray_fasting" : "confess",
        };
      case "novena":
        return {
          title: "Grace & Peace",
          body: "Take a peaceful moment for your daily prayer today.",
          target: "pray_intentions",
        };
      case "contemplatio_timer":
        return {
          title: "Grace & Peace",
          body: "Your quiet reflection time has concluded.",
          target: "pray_lectio",
        };
    }
  }

  switch (group) {
    case "daily_examen":
      return {
        title: "Daily Examen",
        body: "Take a few quiet minutes to review your day in prayer.",
        target: "journal_new",
      };
    case "confession":
      return {
        title: "Sacrament of Reconciliation",
        body: "Consider making time for Confession soon.",
        target: "confess",
      };
    case "grave_sin":
      return {
        title: "Sacrament of Reconciliation",
        body: "Consider seeking the grace of Confession when you are able.",
        target: "confess",
      };
    case "penance":
      return {
        title: "Penance & Prayer",
        body: "Take a quiet moment to complete your assigned penance.",
        target: "confess",
      };
    case "daily_office":
      return {
        title: variant === "morning" ? "Morning Prayer (Lauds)" : "Night Prayer (Compline)",
        body:
          variant === "morning"
            ? "Offer your morning to the Lord in peace."
            : "Pause for Night Prayer and entrust your day to Christ.",
        target: variant === "morning" ? "pray_office_morning" : "pray_office_compline",
      };
    case "angelus_bells": {
      const isEaster = variant === "easter";
      return {
        title: isEaster ? "Regina Caeli Bells" : "The Angelus Bells",
        body: isEaster
          ? "Queen of Heaven, rejoice — pause to pray the Regina Caeli."
          : "The Angel of the Lord declared unto Mary — pause to pray the Angelus.",
        target: "pray_office_angelus",
      };
    }
    case "fasting_calendar":
      return {
        title:
          variant === "eve"
            ? "Fasting & Abstinence Tomorrow"
            : "Day of Fasting & Abstinence",
        body:
          variant === "eve"
            ? "Check your rite's fasting & abstinence guidance for tomorrow (exemptions apply)."
            : "Observe today's fasting or abstinence according to your Catholic rite (exemptions apply).",
        target: "pray_fasting",
      };
    case "holy_days":
      return {
        title:
          variant === "eve"
            ? "Holy Day of Obligation Tomorrow"
            : "Holy Day of Obligation Today",
        body:
          variant === "eve"
            ? "A Holy Day of Obligation begins with this evening's Vigil Mass."
            : "Remember to attend Holy Mass or Divine Liturgy today.",
        target: "pray_calendar",
      };
    case "first_devotions":
      return {
        title:
          variant === "first_friday"
            ? "First Friday Devotion"
            : "First Saturday Devotion",
        body:
          variant === "first_friday"
            ? "Honor the Most Sacred Heart of Jesus today."
            : "Honor the Immaculate Heart of Mary today.",
        target: "pray_calendar",
      };
    case "sunday_prep":
      return {
        title: variant === "vigil" ? "Sunday Vigil Preparation" : "The Lord's Day",
        body:
          variant === "vigil"
            ? "Preview tomorrow's Sunday Mass readings and Eucharistic fast."
            : "Rejoice on Sunday — follow Holy Mass and today's Gospel.",
        target: variant === "vigil" ? "pray_liturgy_tomorrow" : "pray_liturgy",
      };
    case "bookmarked_devotions":
      return {
        title: variant ? variant : "Scheduled Devotion",
        body: variant
          ? `Take a quiet moment to pray ${variant}.`
          : "Take a quiet moment for your bookmarked Catholic devotion.",
        target: "pray_hub",
      };
    case "eucharistic_fast":
      return {
        title:
          variant === "before_start"
            ? "Eucharistic Fast Begins in 15 Min"
            : variant === "start"
              ? "Begin Your Eucharistic Fast Now"
              : "Eucharistic Fast Complete",
        body:
          variant === "before_start"
            ? "Finish food and beverages soon (water and medicine never break the fast)."
            : variant === "start"
              ? "Begin fasting before Holy Communion (water and medicine never break the fast)."
              : "Your Eucharistic fast before Holy Communion is now complete.",
        target: "pray_fasting",
      };
    case "parish_confession":
      return {
        title: variant === "mass" ? "Parish Mass Reminder" : "Parish Confession Reminder",
        body:
          variant === "mass"
            ? "Your saved parish Mass time is approaching soon."
            : "Your saved parish Confession window is approaching soon.",
        target: variant === "mass" ? "pray_fasting" : "confess",
      };
    case "novena":
      return {
        title: "Daily Novena Prayer",
        body: "Take a quiet moment to pray today's day of your novena.",
        target: "pray_intentions",
      };
    case "contemplatio_timer":
      return {
        title: "Silent Contemplation Complete",
        body: "Your Lectio Divina resting time has finished. Peace be with you.",
        target: "pray_lectio",
      };
  }
}

async function cancelIdsForGroup(
  group: AppNotificationGroup,
  tracked: TrackedNotificationMap,
): Promise<void> {
  const idsToCancel = new Set<string>(tracked[group]);

  if (!isWeb && typeof Notifications.getAllScheduledNotificationsAsync === "function") {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      for (const req of scheduled) {
        if (req.content.data?.group === group) {
          idsToCancel.add(req.identifier);
        }
      }
    } catch (error) {
      warnDev(`getAllScheduledNotificationsAsync failed while cancelling "${group}"`, error);
    }
  }

  if (!isWeb) {
    await Promise.all(
      Array.from(idsToCancel).map(async (id) => {
        try {
          await Notifications.cancelScheduledNotificationAsync(id);
        } catch (error) {
          warnDev(`cancelScheduledNotificationAsync failed for "${id}"`, error);
        }
      }),
    );
  }

  tracked[group] = [];
}

/** Cancels all scheduled notifications belonging to a specific reminder group. */
export async function cancelNotificationGroup(group: AppNotificationGroup): Promise<void> {
  const next = syncQueue
    .catch(() => undefined)
    .then(async () => {
      const tracked = await loadTrackedIds();
      await cancelIdsForGroup(group, tracked);
      await saveTrackedIds(tracked);
    });
  syncQueue = next;
  return next;
}

/** Cancels every scheduled notification (including any legacy orphans) and clears tracking state. */
export function cancelAllScheduledNotifications(): Promise<void> {
  const next = syncQueue
    .catch(() => undefined)
    .then(async () => {
      lastHandledNotificationId = null;
      if (!isWeb) {
        try {
          await Notifications.cancelAllScheduledNotificationsAsync();
        } catch (error) {
          warnDev("cancelAllScheduledNotificationsAsync failed", error);
        }
      }
      await saveTrackedIds({ ...EMPTY_TRACKED_MAP });
    });
  syncQueue = next;
  return next;
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.max(min, Math.min(max, Math.floor(value)));
}

interface BudgetCounter {
  count: number;
  max: number;
}

function canScheduleMore(budget: BudgetCounter): boolean {
  return budget.count < budget.max;
}

async function scheduleDateNotification(
  group: AppNotificationGroup,
  date: Date,
  discreet: boolean,
  budget: BudgetCounter,
  options?: {
    variant?: string;
    extraData?: Record<string, unknown>;
    customTarget?: NotificationRouteTarget;
  },
): Promise<string | null> {
  if (!canScheduleMore(budget)) {
    return null;
  }
  if (date.getTime() <= Date.now() + FUTURE_BUFFER_MS) {
    return null;
  }

  const copy = buildNotificationCopy(group, discreet, options?.variant);
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: {
          group,
          target: options?.customTarget ?? copy.target,
          ...(options?.variant ? { variant: options.variant } : {}),
          ...(options?.extraData ?? {}),
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        ...(Platform.OS === "android"
          ? { channelId: ANDROID_NOTIFICATION_CHANNEL_ID }
          : {}),
      },
    });
    budget.count += 1;
    return id;
  } catch (error) {
    warnDev(`scheduleDateNotification failed for "${group}"`, error);
    return null;
  }
}

async function scheduleDailyTrigger(
  group: AppNotificationGroup,
  hour: number,
  minute: number,
  discreet: boolean,
  budget: BudgetCounter,
  options?: {
    variant?: string;
    extraData?: Record<string, unknown>;
    customTarget?: NotificationRouteTarget;
  },
): Promise<string | null> {
  if (!canScheduleMore(budget)) {
    return null;
  }
  const copy = buildNotificationCopy(group, discreet, options?.variant);
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: {
          group,
          target: options?.customTarget ?? copy.target,
          ...(options?.variant ? { variant: options.variant } : {}),
          ...(options?.extraData ?? {}),
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: clampInt(hour, 0, 23),
        minute: clampInt(minute, 0, 59),
        ...(Platform.OS === "android"
          ? {
              channelId:
                group === "angelus_bells"
                  ? ANDROID_BELLS_CHANNEL_ID
                  : ANDROID_NOTIFICATION_CHANNEL_ID,
            }
          : {}),
      },
    });
    budget.count += 1;
    return id;
  } catch (error) {
    warnDev(`scheduleDailyTrigger failed for "${group}"`, error);
    return null;
  }
}

async function scheduleWeeklyTrigger(
  group: AppNotificationGroup,
  jsDayOfWeek: number,
  hour: number,
  minute: number,
  discreet: boolean,
  budget: BudgetCounter,
  options?: {
    variant?: string;
    extraData?: Record<string, unknown>;
    customTarget?: NotificationRouteTarget;
  },
): Promise<string | null> {
  if (!canScheduleMore(budget)) {
    return null;
  }
  const copy = buildNotificationCopy(group, discreet, options?.variant);
  // Expo WEEKLY weekday: 1 = Sunday .. 7 = Saturday
  const expoWeekday = ((Math.floor(jsDayOfWeek) % 7) + 7) % 7 + 1;
  const weeklyType =
    Notifications.SchedulableTriggerInputTypes.WEEKLY ?? ("weekly" as const);

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: {
          group,
          target: options?.customTarget ?? copy.target,
          ...(options?.variant ? { variant: options.variant } : {}),
          ...(options?.extraData ?? {}),
        },
      },
      trigger: {
        type: weeklyType,
        weekday: expoWeekday,
        hour: clampInt(hour, 0, 23),
        minute: clampInt(minute, 0, 59),
        ...(Platform.OS === "android"
          ? { channelId: ANDROID_NOTIFICATION_CHANNEL_ID }
          : {}),
      } as Notifications.NotificationTriggerInput,
    });
    budget.count += 1;
    return id;
  } catch (error) {
    warnDev(`scheduleWeeklyTrigger failed for "${group}"`, error);
    return null;
  }
}

/**
 * Schedules a one-shot completion notification for the Lectio Divina silent Contemplatio timer
 * so it fires cleanly even if the device locks.
 */
export async function scheduleContemplatioCompletionNotification(
  secondsFromNow: number,
  discreet: boolean,
): Promise<void> {
  if (isWeb || secondsFromNow <= 5) {
    return;
  }
  const permission = await getNotificationPermissionStatus();
  if (permission !== "granted") {
    return;
  }
  await ensureAndroidNotificationChannel();
  const tracked = await loadTrackedIds();
  await cancelIdsForGroup("contemplatio_timer", tracked);

  // Enforce the single iOS 54-notification ceiling across all groups including Contemplatio.
  const totalTracked = ALL_GROUPS.reduce((sum, g) => sum + tracked[g].length, 0);
  if (totalTracked >= MAX_SCHEDULED_NOTIFICATIONS) {
    await saveTrackedIds(tracked);
    return;
  }

  const fireAt = new Date(Date.now() + Math.round(secondsFromNow) * 1000);
  const copy = buildNotificationCopy("contemplatio_timer", discreet);
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: {
          group: "contemplatio_timer" as AppNotificationGroup,
          target: copy.target,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireAt,
        ...(Platform.OS === "android"
          ? { channelId: ANDROID_NOTIFICATION_CHANNEL_ID }
          : {}),
      },
    });
    if (id) {
      tracked.contemplatio_timer.push(id);
      await saveTrackedIds(tracked);
    }
  } catch (error) {
    warnDev("scheduleContemplatioCompletionNotification failed", error);
  }
}

export async function cancelContemplatioCompletionNotification(): Promise<void> {
  await cancelNotificationGroup("contemplatio_timer");
}

function routeTargetForBookmark(kind: DevotionBookmarkKind): NotificationRouteTarget {
  switch (kind) {
    case "chaplet":
      return "pray_chaplet";
    case "prayer":
      return "pray_prayer";
    case "hour":
      return "pray_office";
    case "stations":
      return "pray_stations";
    case "lectio":
      return "pray_lectio";
    case "liturgy":
      return "pray_liturgy";
  }
}

function subtractMinutesFromWeeklySlot(
  dayOfWeek: number,
  hour: number,
  minute: number,
  leadMinutes: number,
): { dayOfWeek: number; hour: number; minute: number } {
  const totalMinutesInWeek = 7 * 24 * 60;
  const startTotal = dayOfWeek * 24 * 60 + hour * 60 + minute;
  const adjusted = (startTotal - leadMinutes + totalMinutesInWeek) % totalMinutesInWeek;
  const nextDay = Math.floor(adjusted / (24 * 60));
  const rem = adjusted % (24 * 60);
  return {
    dayOfWeek: nextDay,
    hour: Math.floor(rem / 60),
    minute: rem % 60,
  };
}

function getNextMonthlyOccurrence(
  dayOfMonth: number,
  hour: number,
  minute: number,
  now: Date,
): Date {
  const clampedDay = clampInt(dayOfMonth, 1, 28);
  const candidate = new Date(
    now.getFullYear(),
    now.getMonth(),
    clampedDay,
    clampInt(hour, 0, 23),
    clampInt(minute, 0, 59),
    0,
    0,
  );
  if (candidate.getTime() <= now.getTime() + FUTURE_BUFFER_MS) {
    return new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      clampedDay,
      clampInt(hour, 0, 23),
      clampInt(minute, 0, 59),
      0,
      0,
    );
  }
  return candidate;
}

function findFirstWeekdayOfMonth(
  year: number,
  monthIndex: number,
  targetDow: number,
  hour: number,
  minute: number,
): Date {
  const firstOfMonth = new Date(year, monthIndex, 1, hour, minute, 0, 0);
  const offset = (targetDow - firstOfMonth.getDay() + 7) % 7;
  return new Date(year, monthIndex, 1 + offset, hour, minute, 0, 0);
}

async function performSyncAllNotifications(
  snapshot: NotificationSyncSnapshot,
): Promise<void> {
  if (isWeb) {
    await saveTrackedIds({ ...EMPTY_TRACKED_MAP });
    return;
  }

  const {
    settings,
    lastConfessionDate,
    hasUnresolvedGraveSin,
    hasPendingPenance,
    earliestUnresolvedGraveAt,
    earliestPendingPenanceAt,
    eucharisticFast,
    parishSchedules,
    hasActiveNovenaReminder,
    novenaReminderTime,
    novenaReminderTimes,
    bookmarkedDevotions,
  } = snapshot;
  const discreet = settings.discreetNotifications;
  const isKidMode = Boolean(settings.kidModeEnabled);
  const tracked = await loadTrackedIds();

  for (const group of SYNC_MANAGED_GROUPS) {
    await cancelIdsForGroup(group, tracked);
  }

  const angelusEnabled =
    !isKidMode &&
    Boolean(settings.angelusBells?.enabled) &&
    (settings.angelusBells.morning.enabled ||
      settings.angelusBells.noon.enabled ||
      settings.angelusBells.evening.enabled);

  const dailyOfficeEnabled = !isKidMode && settings.dailyOfficeReminderEnabled;

  const hasParishReminder =
    !isKidMode &&
    Array.isArray(parishSchedules) &&
    parishSchedules.some((slot) => slot.reminderEnabled);

  const hasFastReminder =
    !isKidMode &&
    Boolean(
      eucharisticFast &&
        (eucharisticFast.notifyBeforeFastStarts ||
          eucharisticFast.notifyOnFastStart ||
          eucharisticFast.notifyOnComplete),
    );

  const scheduledBookmarks = isKidMode
    ? []
    : (bookmarkedDevotions ?? []).filter(
        (b) => b.schedule?.enabled && b.schedule.frequency !== "none",
      );

  const anyEnabled =
    settings.dailyExamenReminder ||
    (!isKidMode && settings.confessionReminderEnabled) ||
    (!isKidMode && settings.graveSinReminderEnabled) ||
    settings.penanceReminderEnabled ||
    dailyOfficeEnabled ||
    angelusEnabled ||
    (!isKidMode && settings.fastingReminderEnabled) ||
    (!isKidMode && settings.holyDayReminderEnabled) ||
    (!isKidMode &&
      (settings.firstFridayReminderEnabled || settings.firstSaturdayReminderEnabled)) ||
    (!isKidMode &&
      (settings.sundayVigilReminderEnabled || settings.sundayMorningReminderEnabled)) ||
    scheduledBookmarks.length > 0 ||
    hasFastReminder ||
    hasParishReminder ||
    (!isKidMode && Boolean(hasActiveNovenaReminder));

  if (!anyEnabled) {
    await saveTrackedIds(tracked);
    return;
  }

  // Never request permissions automatically here — only proceed if already granted.
  const permission = await getNotificationPermissionStatus();
  if (permission !== "granted") {
    await saveTrackedIds(tracked);
    return;
  }

  await ensureAndroidNotificationChannel();

  const budget: BudgetCounter = {
    count: tracked.contemplatio_timer.length,
    max: MAX_SCHEDULED_NOTIFICATIONS,
  };
  const now = new Date();
  const todayLiturgical = getLiturgicalDay(
    now,
    settings.riteId ?? "roman_ordinary",
    settings.calendarConfig,
  );

  // 1. Daily Examen (DAILY trigger)
  if (settings.dailyExamenReminder) {
    const id = await scheduleDailyTrigger(
      "daily_examen",
      settings.dailyExamenTime.hour,
      settings.dailyExamenTime.minute,
      discreet,
      budget,
    );
    if (id) {
      tracked.daily_examen.push(id);
    }
  }

  // 2. Confession cadence reminder (future-guarded DATE triggers; adult mode only)
  if (!isKidMode && settings.confessionReminderEnabled && lastConfessionDate) {
    const baseDate = new Date(lastConfessionDate);
    if (!Number.isNaN(baseDate.getTime())) {
      const cadence = settings.confessionCadenceDays;
      const candidateDates =
        cadence >= 365
          ? [addDays(baseDate, cadence - 14), addDays(baseDate, cadence)]
          : [addDays(baseDate, cadence), addDays(baseDate, cadence + 14)];

      for (const candidate of candidateDates) {
        const id = await scheduleDateNotification("confession", candidate, discreet, budget);
        if (id) {
          tracked.confession.push(id);
        }
      }
    }
  }

  // 3. Unresolved grave matter reminder (anchored to earliestUnresolvedGraveAt; adult mode only)
  if (!isKidMode && settings.graveSinReminderEnabled && hasUnresolvedGraveSin) {
    const parsedAnchor = earliestUnresolvedGraveAt ? new Date(earliestUnresolvedGraveAt) : null;
    const anchorMs =
      parsedAnchor && !Number.isNaN(parsedAnchor.getTime())
        ? parsedAnchor.getTime()
        : Date.now();
    const offsetsHours = [24, 72, 24 * 7];
    for (const hours of offsetsHours) {
      const targetDate = new Date(anchorMs + hours * 60 * 60 * 1000);
      const id = await scheduleDateNotification("grave_sin", targetDate, discreet, budget);
      if (id) {
        tracked.grave_sin.push(id);
      }
    }
  }

  // 4. Pending penance reminder (anchored to earliestPendingPenanceAt)
  if (settings.penanceReminderEnabled && hasPendingPenance) {
    const parsedAnchor = earliestPendingPenanceAt ? new Date(earliestPendingPenanceAt) : null;
    const anchorMs =
      parsedAnchor && !Number.isNaN(parsedAnchor.getTime())
        ? parsedAnchor.getTime()
        : Date.now();
    const offsetsHours = [6, 24];
    for (const hours of offsetsHours) {
      const targetDate = new Date(anchorMs + hours * 60 * 60 * 1000);
      const id = await scheduleDateNotification("penance", targetDate, discreet, budget);
      if (id) {
        tracked.penance.push(id);
      }
    }
  }

  // 5. Daily Office (Morning Prayer & Night Prayer / Compline — DAILY triggers; adult mode)
  if (dailyOfficeEnabled) {
    const morningTime = settings.dailyOfficeMorningTime ?? { hour: 7, minute: 30 };
    const complineTime = settings.dailyOfficeComplineTime ?? { hour: 21, minute: 30 };
    const morningId = await scheduleDailyTrigger(
      "daily_office",
      morningTime.hour,
      morningTime.minute,
      discreet,
      budget,
      { variant: "morning" },
    );
    const complineId = await scheduleDailyTrigger(
      "daily_office",
      complineTime.hour,
      complineTime.minute,
      discreet,
      budget,
      { variant: "compline" },
    );
    if (morningId) {
      tracked.daily_office.push(morningId);
    }
    if (complineId) {
      tracked.daily_office.push(complineId);
    }
  }

  // 6. Angelus / Regina Caeli Bells (up to 3 customizable DAILY bells!)
  if (angelusEnabled && settings.angelusBells) {
    const bellVariant = todayLiturgical.isEastertide ? "easter" : "ordinary";
    const slots = [
      settings.angelusBells.morning,
      settings.angelusBells.noon,
      settings.angelusBells.evening,
    ];
    for (const slot of slots) {
      if (!slot.enabled) {
        continue;
      }
      const id = await scheduleDailyTrigger(
        "angelus_bells",
        slot.time.hour,
        slot.time.minute,
        discreet,
        budget,
        { variant: bellVariant },
      );
      if (id) {
        tracked.angelus_bells.push(id);
      }
    }
  }

  // 7. Backwards & Forward Eucharistic Fast Alerts (15-min heads-up, Begin Fasting Now, Fast Complete)
  if (hasFastReminder && eucharisticFast) {
    const fastStartDate = new Date(eucharisticFast.fastStartAt ?? eucharisticFast.startedAt);
    const communionDate = new Date(eucharisticFast.targetCommunionAt);

    if (eucharisticFast.notifyBeforeFastStarts && !Number.isNaN(fastStartDate.getTime())) {
      const headsUp = new Date(fastStartDate.getTime() - 15 * 60 * 1000);
      const id = await scheduleDateNotification("eucharistic_fast", headsUp, discreet, budget, {
        variant: "before_start",
      });
      if (id) {
        tracked.eucharistic_fast.push(id);
      }
    }
    if (eucharisticFast.notifyOnFastStart && !Number.isNaN(fastStartDate.getTime())) {
      const id = await scheduleDateNotification(
        "eucharistic_fast",
        fastStartDate,
        discreet,
        budget,
        { variant: "start" },
      );
      if (id) {
        tracked.eucharistic_fast.push(id);
      }
    }
    if (eucharisticFast.notifyOnComplete && !Number.isNaN(communionDate.getTime())) {
      const id = await scheduleDateNotification(
        "eucharistic_fast",
        communionDate,
        discreet,
        budget,
        { variant: "complete" },
      );
      if (id) {
        tracked.eucharistic_fast.push(id);
      }
    }
  }

  // 8. Recurring Weekly Parish Confession & Mass Slots (WEEKLY triggers — never expire!)
  if (hasParishReminder && parishSchedules) {
    const enabledSlots = parishSchedules.filter((slot) => slot.reminderEnabled);
    const hasWeeklySupport = Boolean(Notifications.SchedulableTriggerInputTypes.WEEKLY);

    for (const slot of enabledSlots.slice(0, 6)) {
      const lead = slot.reminderLeadMinutes ?? 30;
      const slotVariant = slot.kind === "mass" ? "mass" : "confession";
      if (hasWeeklySupport) {
        const adjusted = subtractMinutesFromWeeklySlot(
          slot.dayOfWeek,
          slot.startHour,
          slot.startMinute,
          lead,
        );
        const id = await scheduleWeeklyTrigger(
          "parish_confession",
          adjusted.dayOfWeek,
          adjusted.hour,
          adjusted.minute,
          discreet,
          budget,
          { variant: slotVariant },
        );
        if (id) {
          tracked.parish_confession.push(id);
        }
      } else {
        const upcoming = computeNextParishConfessionSlot([slot], now, "all");
        if (upcoming) {
          let reminderDate = new Date(upcoming.nextDate.getTime() - lead * 60 * 1000);
          if (reminderDate.getTime() <= Date.now() + FUTURE_BUFFER_MS) {
            const nextWeek = computeNextParishConfessionSlot(
              [slot],
              new Date(upcoming.nextDate.getTime() + 60_000),
              "all",
            );
            if (nextWeek) {
              reminderDate = new Date(nextWeek.nextDate.getTime() - lead * 60 * 1000);
            }
          }
          const id = await scheduleDateNotification(
            "parish_confession",
            reminderDate,
            discreet,
            budget,
            { variant: slotVariant },
          );
          if (id) {
            tracked.parish_confession.push(id);
          }
        }
      }
    }
  }

  // 9. Sunday Mass Vigil & Morning Prep (WEEKLY — synced with shared domain constants)
  if (!isKidMode) {
    if (settings.sundayVigilReminderEnabled) {
      const id = await scheduleWeeklyTrigger(
        "sunday_prep",
        6,
        SUNDAY_VIGIL_TIME.hour,
        SUNDAY_VIGIL_TIME.minute,
        discreet,
        budget,
        { variant: "vigil" },
      );
      if (id) {
        tracked.sunday_prep.push(id);
      }
    }
    if (settings.sundayMorningReminderEnabled) {
      const id = await scheduleWeeklyTrigger(
        "sunday_prep",
        0,
        SUNDAY_MORNING_TIME.hour,
        SUNDAY_MORNING_TIME.minute,
        discreet,
        budget,
        { variant: "morning" },
      );
      if (id) {
        tracked.sunday_prep.push(id);
      }
    }
  }

  // 10. Active 9-Day Novenas gentle daily prayer cues (supports multiple distinct reminder times!)
  if (!isKidMode && hasActiveNovenaReminder) {
    const timesToSchedule =
      Array.isArray(novenaReminderTimes) && novenaReminderTimes.length > 0
        ? novenaReminderTimes
        : [novenaReminderTime ?? { hour: 9, minute: 0 }];
    for (const time of timesToSchedule.slice(0, 6)) {
      const id = await scheduleDailyTrigger("novena", time.hour, time.minute, discreet, budget);
      if (id) {
        tracked.novena.push(id);
      }
    }
  }

  // 11. Calendar-Driven Holy Days of Obligation (Next 60 Days — scheduled BEFORE unbounded bookmarks so never starved)
  if (!isKidMode && settings.holyDayReminderEnabled) {
    const morningTime = settings.holyDayReminderTime ?? { hour: 7, minute: 30 };
    for (let offset = 0; offset <= 60 && canScheduleMore(budget); offset += 1) {
      const probe = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12, 0, 0, 0);
      const dayInfo = getLiturgicalDay(probe, settings.riteId, settings.calendarConfig);
      if (!dayInfo.isHolyDayOfObligation) {
        continue;
      }
      if (settings.holyDayReminderEveEnabled) {
        const eveDate = new Date(
          probe.getFullYear(),
          probe.getMonth(),
          probe.getDate() - 1,
          HOLY_DAY_EVE_TIME.hour,
          HOLY_DAY_EVE_TIME.minute,
          0,
          0,
        );
        const eveId = await scheduleDateNotification("holy_days", eveDate, discreet, budget, {
          variant: "eve",
          extraData: { dateKey: dayInfo.dateKey },
        });
        if (eveId) {
          tracked.holy_days.push(eveId);
        }
      }
      const morningDate = new Date(
        probe.getFullYear(),
        probe.getMonth(),
        probe.getDate(),
        clampInt(morningTime.hour, 0, 23),
        clampInt(morningTime.minute, 0, 59),
        0,
        0,
      );
      const morningId = await scheduleDateNotification(
        "holy_days",
        morningDate,
        discreet,
        budget,
        {
          variant: "morning",
          extraData: { dateKey: dayInfo.dateKey },
        },
      );
      if (morningId) {
        tracked.holy_days.push(morningId);
      }
    }
  }

  // 12. Calendar-Driven Fasting & Abstinence Reminders (Next 21 Days — Rite & Region Aware!)
  if (!isKidMode && settings.fastingReminderEnabled) {
    const morningTime = settings.fastingReminderTime ?? { hour: 7, minute: 30 };
    let scheduledFastingDays = 0;
    const MAX_FASTING_DAYS = 10;

    for (
      let offset = 0;
      offset <= 21 && scheduledFastingDays < MAX_FASTING_DAYS && canScheduleMore(budget);
      offset += 1
    ) {
      const probe = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12, 0, 0, 0);
      const dayInfo = getLiturgicalDay(probe, settings.riteId, settings.calendarConfig);
      if (dayInfo.fasting.level === "none") {
        continue;
      }
      const isRequired = dayInfo.fasting.isBindingObligation;
      const shouldInclude = isRequired || settings.includeVoluntaryFastingReminders;
      if (!shouldInclude) {
        continue;
      }

      scheduledFastingDays += 1;

      if (settings.fastingReminderEveEnabled) {
        const eveDate = new Date(
          probe.getFullYear(),
          probe.getMonth(),
          probe.getDate() - 1,
          FASTING_EVE_TIME.hour,
          FASTING_EVE_TIME.minute,
          0,
          0,
        );
        const eveId = await scheduleDateNotification(
          "fasting_calendar",
          eveDate,
          discreet,
          budget,
          {
            variant: "eve",
            extraData: { dateKey: dayInfo.dateKey },
          },
        );
        if (eveId) {
          tracked.fasting_calendar.push(eveId);
        }
      }

      const morningDate = new Date(
        probe.getFullYear(),
        probe.getMonth(),
        probe.getDate(),
        clampInt(morningTime.hour, 0, 23),
        clampInt(morningTime.minute, 0, 59),
        0,
        0,
      );
      const morningId = await scheduleDateNotification(
        "fasting_calendar",
        morningDate,
        discreet,
        budget,
        {
          variant: "morning",
          extraData: { dateKey: dayInfo.dateKey },
        },
      );
      if (morningId) {
        tracked.fasting_calendar.push(morningId);
      }
    }
  }

  // 13. Bookmarked Devotions (Daily / Weekly / Monthly schedules, routing directly to that devotion!)
  for (const bookmark of scheduledBookmarks) {
    const sched = bookmark.schedule;
    if (!sched || !sched.enabled) {
      continue;
    }
    const customTarget = routeTargetForBookmark(bookmark.kind);
    const extraData = {
      bookmarkKind: bookmark.kind,
      bookmarkTargetId: bookmark.targetId,
    };
    // Always keep discreet mode strictly neutral (never emit custom/catalog title when discreet=true)
    const nonDiscreetVariant = undefined;

    if (sched.frequency === "daily") {
      const id = await scheduleDailyTrigger(
        "bookmarked_devotions",
        sched.time.hour,
        sched.time.minute,
        discreet,
        budget,
        { variant: nonDiscreetVariant, customTarget, extraData },
      );
      if (id) {
        tracked.bookmarked_devotions.push(id);
      }
    } else if (sched.frequency === "weekly") {
      const days =
        Array.isArray(sched.weekdays) && sched.weekdays.length > 0
          ? sched.weekdays
          : [0];
      for (const dow of days) {
        const id = await scheduleWeeklyTrigger(
          "bookmarked_devotions",
          dow,
          sched.time.hour,
          sched.time.minute,
          discreet,
          budget,
          { variant: nonDiscreetVariant, customTarget, extraData },
        );
        if (id) {
          tracked.bookmarked_devotions.push(id);
        }
      }
    } else if (sched.frequency === "monthly") {
      const firstOccurrence = getNextMonthlyOccurrence(
        sched.dayOfMonth ?? 1,
        sched.time.hour,
        sched.time.minute,
        now,
      );
      const id1 = await scheduleDateNotification(
        "bookmarked_devotions",
        firstOccurrence,
        discreet,
        budget,
        { variant: nonDiscreetVariant, customTarget, extraData },
      );
      if (id1) {
        tracked.bookmarked_devotions.push(id1);
      }
      // Also schedule the following month so monthly reminders persist even if app isn't opened that month.
      const secondOccurrence = getNextMonthlyOccurrence(
        sched.dayOfMonth ?? 1,
        sched.time.hour,
        sched.time.minute,
        new Date(firstOccurrence.getTime() + 60_000),
      );
      const id2 = await scheduleDateNotification(
        "bookmarked_devotions",
        secondOccurrence,
        discreet,
        budget,
        { variant: nonDiscreetVariant, customTarget, extraData },
      );
      if (id2) {
        tracked.bookmarked_devotions.push(id2);
      }
    }
  }

  // 14. First Friday & First Saturday Optional Monthly Devotions (Next 4 Months)
  if (
    !isKidMode &&
    (settings.firstFridayReminderEnabled || settings.firstSaturdayReminderEnabled)
  ) {
    for (let monthOffset = 0; monthOffset < 4 && canScheduleMore(budget); monthOffset += 1) {
      const baseMonth = now.getMonth() + monthOffset;
      const targetYear = now.getFullYear() + Math.floor(baseMonth / 12);
      const targetMonth = baseMonth % 12;

      if (settings.firstFridayReminderEnabled) {
        const firstFri = findFirstWeekdayOfMonth(targetYear, targetMonth, 5, 7, 30);
        const id = await scheduleDateNotification(
          "first_devotions",
          firstFri,
          discreet,
          budget,
          { variant: "first_friday" },
        );
        if (id) {
          tracked.first_devotions.push(id);
        }
      }

      if (settings.firstSaturdayReminderEnabled) {
        const firstSat = findFirstWeekdayOfMonth(targetYear, targetMonth, 6, 7, 30);
        const id = await scheduleDateNotification(
          "first_devotions",
          firstSat,
          discreet,
          budget,
          { variant: "first_saturday" },
        );
        if (id) {
          tracked.first_devotions.push(id);
        }
      }
    }
  }

  await saveTrackedIds(tracked);
}

/**
 * Single serialized reconciliation entry point: cancels disabled groups and
 * cleanly schedules only enabled groups within iOS's 64-notification ceiling.
 */
export function syncAllNotifications(snapshot: NotificationSyncSnapshot): Promise<void> {
  const next = syncQueue
    .catch(() => undefined)
    .then(() => performSyncAllNotifications(snapshot));
  syncQueue = next;
  return next;
}

const VALID_TARGETS = new Set<NotificationRouteTarget>([
  "today",
  "confess",
  "journal_new",
  "pray_office",
  "pray_office_morning",
  "pray_office_compline",
  "pray_office_angelus",
  "pray_hub",
  "pray_fasting",
  "pray_calendar",
  "pray_stations",
  "pray_lectio",
  "pray_chaplet",
  "pray_prayer",
  "pray_liturgy",
  "pray_liturgy_tomorrow",
  "pray_intentions",
]);

function resolveNotificationPayload(
  data: Record<string, unknown> | undefined,
): NotificationRoutePayload {
  const rawTarget = data?.target;
  const dateKey = typeof data?.dateKey === "string" ? data.dateKey : undefined;
  const bookmarkKind =
    typeof data?.bookmarkKind === "string"
      ? (data.bookmarkKind as DevotionBookmarkKind)
      : undefined;
  const bookmarkTargetId =
    typeof data?.bookmarkTargetId === "string" ? data.bookmarkTargetId : undefined;

  if (typeof rawTarget === "string" && VALID_TARGETS.has(rawTarget as NotificationRouteTarget)) {
    return {
      target: rawTarget as NotificationRouteTarget,
      dateKey,
      bookmarkKind,
      bookmarkTargetId,
    };
  }

  const group = data?.group;
  if (group === "daily_examen") {
    return { target: "journal_new" };
  }
  if (group === "confession" || group === "grave_sin" || group === "penance") {
    return { target: "confess" };
  }
  if (group === "parish_confession") {
    return { target: data?.variant === "mass" ? "pray_fasting" : "confess" };
  }
  if (group === "daily_office") {
    return {
      target: data?.variant === "morning" ? "pray_office_morning" : "pray_office_compline",
    };
  }
  if (group === "angelus_bells") {
    return { target: "pray_office_angelus" };
  }
  if (group === "eucharistic_fast" || group === "fasting_calendar") {
    return { target: "pray_fasting", dateKey };
  }
  if (group === "holy_days" || group === "first_devotions") {
    return { target: "pray_calendar", dateKey };
  }
  if (group === "sunday_prep") {
    return {
      target: data?.variant === "vigil" ? "pray_liturgy_tomorrow" : "pray_liturgy",
    };
  }
  if (group === "novena") {
    return { target: "pray_intentions" };
  }
  if (group === "contemplatio_timer") {
    return { target: "pray_lectio" };
  }

  // Backward-compatible mapping for legacy v1 payloads
  const legacyRoute = data?.route;
  if (legacyRoute === "ExamenIntro") {
    return { target: "journal_new" };
  }
  if (legacyRoute === "ConfessionList") {
    return { target: "confess" };
  }
  return { target: "today" };
}

/**
 * Registers tap routing for local notifications across all reminder groups.
 */
export function registerNotificationTapRouting(
  onRoute: (payload: NotificationRoutePayload | NotificationRouteTarget) => void,
): { remove: () => void } {
  if (isWeb) {
    return { remove: () => undefined };
  }

  const dispatchResponse = (response: Notifications.NotificationResponse | null | undefined) => {
    if (!response) {
      return;
    }
    const id = response.notification.request.identifier;
    const deliveryDate = response.notification.date ?? "";
    const actionId = response.actionIdentifier ?? "";
    // Composite key includes delivery timestamp so repeating DAILY/WEEKLY triggers route on every occurrence.
    const responseKey = `${id}:${deliveryDate}:${actionId}`;
    if (id && responseKey === lastHandledNotificationId) {
      return;
    }
    lastHandledNotificationId = responseKey;
    const data = response.notification.request.content.data as Record<string, unknown> | undefined;
    onRoute(resolveNotificationPayload(data));
  };

  if (typeof Notifications.getLastNotificationResponse === "function") {
    try {
      const initial = Notifications.getLastNotificationResponse();
      if (initial) {
        dispatchResponse(initial);
        if (typeof Notifications.clearLastNotificationResponse === "function") {
          Notifications.clearLastNotificationResponse();
        }
      }
    } catch (error) {
      warnDev("getLastNotificationResponse failed", error);
    }
  }

  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    dispatchResponse(response);
  });

  return {
    remove: () => subscription.remove(),
  };
}
