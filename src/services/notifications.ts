import { Platform } from "react-native";
import { addDays } from "date-fns";
import * as Notifications from "expo-notifications";

import { computeNextParishConfessionSlot } from "@/services/domain";
import { storage, storageKeys } from "@/services/storage";
import type {
  AppNotificationGroup,
  EucharisticFastState,
  ParishConfessionSlot,
  SettingsState,
} from "@/types";

const isWeb = Platform.OS === "web";

export const ANDROID_NOTIFICATION_CHANNEL_ID = "confessitron_reminders";

export type NotificationRouteTarget =
  | "today"
  | "confess"
  | "journal_new"
  | "pray_office"
  | "pray_office_morning"
  | "pray_office_compline"
  | "pray_hub"
  | "pray_intentions";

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
  eucharisticFast?: EucharisticFastState | null;
  parishSchedules?: ParishConfessionSlot[];
  hasActiveNovenaReminder?: boolean;
}

type TrackedNotificationMap = Record<AppNotificationGroup, string[]>;

const EMPTY_TRACKED_MAP: TrackedNotificationMap = {
  confession: [],
  grave_sin: [],
  daily_examen: [],
  penance: [],
  daily_office: [],
  eucharistic_fast: [],
  parish_confession: [],
  novena: [],
};

const ALL_GROUPS: AppNotificationGroup[] = [
  "confession",
  "grave_sin",
  "daily_examen",
  "penance",
  "daily_office",
  "eucharistic_fast",
  "parish_confession",
  "novena",
];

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
 * Configures the private Android notification channel before scheduling.
 */
export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }
  try {
    await Notifications.setNotificationChannelAsync(ANDROID_NOTIFICATION_CHANNEL_ID, {
      name: "Confessitron Reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
    });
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
  return {
    confession: Array.isArray(stored.confession) ? stored.confession : [],
    grave_sin: Array.isArray(stored.grave_sin) ? stored.grave_sin : [],
    daily_examen: Array.isArray(stored.daily_examen) ? stored.daily_examen : [],
    penance: Array.isArray(stored.penance) ? stored.penance : [],
    daily_office: Array.isArray(stored.daily_office) ? stored.daily_office : [],
    eucharistic_fast: Array.isArray(stored.eucharistic_fast) ? stored.eucharistic_fast : [],
    parish_confession: Array.isArray(stored.parish_confession) ? stored.parish_confession : [],
    novena: Array.isArray(stored.novena) ? stored.novena : [],
  };
}

async function saveTrackedIds(map: TrackedNotificationMap): Promise<void> {
  await storage.set(storageKeys.scheduledNotifications, map);
}

/**
 * PRIVACY INVARIANT:
 * Notification copy NEVER includes user-entered sin descriptions, prayer intention
 * names, parish details, or sensitive theological terms. Discreet mode (default)
 * uses completely neutral copy; non-discreet mode uses only gentle, dignified category copy.
 */
function buildNotificationCopy(
  group: AppNotificationGroup,
  discreet: boolean,
  variant?: "morning" | "compline",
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
          target:
            variant === "morning"
              ? "pray_office_morning"
              : "pray_office_compline",
        };
      case "eucharistic_fast":
        return {
          title: "Grace & Peace",
          body: "Your scheduled preparation window is now complete.",
          target: "pray_hub",
        };
      case "parish_confession":
        return {
          title: "Grace & Peace",
          body: "Your scheduled time for quiet reflection is approaching soon.",
          target: "confess",
        };
      case "novena":
        return {
          title: "Grace & Peace",
          body: "Take a peaceful moment for your daily prayer today.",
          target: "pray_intentions",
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
        title: variant === "morning" ? "Morning Offering" : "Night Prayer (Compline)",
        body:
          variant === "morning"
            ? "Offer your day to the Lord in peace."
            : "Pause for Night Prayer and entrust your day to Christ.",
        target:
          variant === "morning"
            ? "pray_office_morning"
            : "pray_office_compline",
      };
    case "eucharistic_fast":
      return {
        title: "Eucharistic Fast Complete",
        body: "Your Eucharistic fast before Holy Communion is now complete.",
        target: "pray_hub",
      };
    case "parish_confession":
      return {
        title: "Parish Confession Reminder",
        body: "Your saved parish Confession time begins in 30 minutes.",
        target: "confess",
      };
    case "novena":
      return {
        title: "Daily Novena Prayer",
        body: "Take a quiet moment to pray today's day of your novena.",
        target: "pray_intentions",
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
  const tracked = await loadTrackedIds();
  await cancelIdsForGroup(group, tracked);
  await saveTrackedIds(tracked);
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

async function scheduleDateNotification(
  group: AppNotificationGroup,
  date: Date,
  discreet: boolean,
): Promise<string | null> {
  if (date.getTime() <= Date.now() + FUTURE_BUFFER_MS) {
    return null;
  }

  const copy = buildNotificationCopy(group, discreet);
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: {
          group,
          target: copy.target,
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
  variant?: "morning" | "compline",
): Promise<string | null> {
  const copy = buildNotificationCopy(group, discreet, variant);
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: {
          group,
          target: copy.target,
          ...(variant ? { variant } : {}),
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: clampInt(hour, 0, 23),
        minute: clampInt(minute, 0, 59),
        ...(Platform.OS === "android"
          ? { channelId: ANDROID_NOTIFICATION_CHANNEL_ID }
          : {}),
      },
    });
    return id;
  } catch (error) {
    warnDev(`scheduleDailyTrigger failed for "${group}"`, error);
    return null;
  }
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
    eucharisticFast,
    parishSchedules,
    hasActiveNovenaReminder,
  } = snapshot;
  const discreet = settings.discreetNotifications;
  const tracked = await loadTrackedIds();

  for (const group of ALL_GROUPS) {
    await cancelIdsForGroup(group, tracked);
  }

  const hasParishReminder =
    Array.isArray(parishSchedules) &&
    parishSchedules.some((slot) => slot.reminderEnabled);
  const hasFastReminder = Boolean(eucharisticFast && eucharisticFast.notifyOnComplete);

  const anyEnabled =
    settings.dailyExamenReminder ||
    settings.confessionReminderEnabled ||
    settings.graveSinReminderEnabled ||
    settings.penanceReminderEnabled ||
    settings.dailyOfficeReminderEnabled ||
    hasFastReminder ||
    hasParishReminder ||
    Boolean(hasActiveNovenaReminder);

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

  // 1. Daily Examen (DAILY trigger)
  if (settings.dailyExamenReminder) {
    const id = await scheduleDailyTrigger(
      "daily_examen",
      settings.dailyExamenTime.hour,
      settings.dailyExamenTime.minute,
      discreet,
    );
    if (id) {
      tracked.daily_examen.push(id);
    }
  }

  // 2. Confession cadence reminder (future-guarded DATE triggers)
  if (settings.confessionReminderEnabled && lastConfessionDate) {
    const baseDate = new Date(lastConfessionDate);
    if (!Number.isNaN(baseDate.getTime())) {
      const cadence = settings.confessionCadenceDays;
      const candidateDates =
        cadence >= 365
          ? [addDays(baseDate, cadence - 14), addDays(baseDate, cadence)]
          : [addDays(baseDate, cadence), addDays(baseDate, cadence + 14)];

      for (const candidate of candidateDates) {
        const id = await scheduleDateNotification("confession", candidate, discreet);
        if (id) {
          tracked.confession.push(id);
        }
      }
    }
  }

  // 3. Unresolved grave matter reminder (discreet / gentle category copy ONLY)
  if (settings.graveSinReminderEnabled && hasUnresolvedGraveSin) {
    const nowMs = Date.now();
    const offsetsHours = [24, 72, 24 * 7];
    for (const hours of offsetsHours) {
      const targetDate = new Date(nowMs + hours * 60 * 60 * 1000);
      const id = await scheduleDateNotification("grave_sin", targetDate, discreet);
      if (id) {
        tracked.grave_sin.push(id);
      }
    }
  }

  // 4. Pending penance reminder
  if (settings.penanceReminderEnabled && hasPendingPenance) {
    const nowMs = Date.now();
    const offsetsHours = [6, 24];
    for (const hours of offsetsHours) {
      const targetDate = new Date(nowMs + hours * 60 * 60 * 1000);
      const id = await scheduleDateNotification("penance", targetDate, discreet);
      if (id) {
        tracked.penance.push(id);
      }
    }
  }

  // 5. Daily Office (Morning Offering & Night Prayer / Compline — DAILY triggers)
  if (settings.dailyOfficeReminderEnabled) {
    const morningTime = settings.dailyOfficeMorningTime ?? { hour: 7, minute: 30 };
    const complineTime = settings.dailyOfficeComplineTime ?? { hour: 21, minute: 30 };
    const morningId = await scheduleDailyTrigger(
      "daily_office",
      morningTime.hour,
      morningTime.minute,
      discreet,
      "morning",
    );
    const complineId = await scheduleDailyTrigger(
      "daily_office",
      complineTime.hour,
      complineTime.minute,
      discreet,
      "compline",
    );
    if (morningId) {
      tracked.daily_office.push(morningId);
    }
    if (complineId) {
      tracked.daily_office.push(complineId);
    }
  }

  // 6. Eucharistic Fast completion (future-guarded DATE trigger)
  if (eucharisticFast && eucharisticFast.notifyOnComplete) {
    const target = new Date(eucharisticFast.targetCommunionAt);
    if (!Number.isNaN(target.getTime())) {
      const id = await scheduleDateNotification("eucharistic_fast", target, discreet);
      if (id) {
        tracked.eucharistic_fast.push(id);
      }
    }
  }

  // 7. Next Parish Confession Slot (30 minutes before upcoming saved window)
  if (hasParishReminder && parishSchedules) {
    const enabledSlots = parishSchedules.filter((slot) => slot.reminderEnabled);
    const upcoming = computeNextParishConfessionSlot(enabledSlots);
    if (upcoming) {
      let reminderDate = new Date(upcoming.nextDate.getTime() - 30 * 60 * 1000);
      if (reminderDate.getTime() <= Date.now() + FUTURE_BUFFER_MS) {
        const nextWeek = computeNextParishConfessionSlot(
          enabledSlots,
          new Date(upcoming.nextDate.getTime() + 60_000),
        );
        if (nextWeek) {
          reminderDate = new Date(nextWeek.nextDate.getTime() - 30 * 60 * 1000);
        }
      }
      const id = await scheduleDateNotification("parish_confession", reminderDate, discreet);
      if (id) {
        tracked.parish_confession.push(id);
      }
    }
  }

  // 8. Active 9-Day Novena gentle daily prayer cue (DAILY trigger at 9:00 AM)
  if (hasActiveNovenaReminder) {
    const id = await scheduleDailyTrigger("novena", 9, 0, discreet);
    if (id) {
      tracked.novena.push(id);
    }
  }

  await saveTrackedIds(tracked);
}

/**
 * Single serialized reconciliation entry point: cancels disabled groups and
 * cleanly schedules only enabled groups with valid future triggers.
 */
export function syncAllNotifications(snapshot: NotificationSyncSnapshot): Promise<void> {
  const next = syncQueue
    .catch(() => undefined)
    .then(() => performSyncAllNotifications(snapshot));
  syncQueue = next;
  return next;
}

function resolveNotificationTarget(
  data: Record<string, unknown> | undefined,
): NotificationRouteTarget {
  const target = data?.target;
  if (
    target === "today" ||
    target === "confess" ||
    target === "journal_new" ||
    target === "pray_office" ||
    target === "pray_office_morning" ||
    target === "pray_office_compline" ||
    target === "pray_hub" ||
    target === "pray_intentions"
  ) {
    return target;
  }

  const group = data?.group;
  if (group === "daily_examen") {
    return "journal_new";
  }
  if (
    group === "confession" ||
    group === "grave_sin" ||
    group === "penance" ||
    group === "parish_confession"
  ) {
    return "confess";
  }
  if (group === "daily_office") {
    return data?.variant === "morning"
      ? "pray_office_morning"
      : "pray_office_compline";
  }
  if (group === "eucharistic_fast") {
    return "pray_hub";
  }
  if (group === "novena") {
    return "pray_intentions";
  }

  // Backward-compatible mapping for any legacy v1 payloads
  const legacyRoute = data?.route;
  if (legacyRoute === "ExamenIntro") {
    return "journal_new";
  }
  if (legacyRoute === "ConfessionList") {
    return "confess";
  }
  return "today";
}

/**
 * Registers tap routing for local notifications across all reminder groups.
 */
export function registerNotificationTapRouting(
  onRoute: (target: NotificationRouteTarget) => void,
): { remove: () => void } {
  if (isWeb) {
    return { remove: () => undefined };
  }

  const dispatchResponse = (response: Notifications.NotificationResponse | null | undefined) => {
    if (!response) {
      return;
    }
    const id = response.notification.request.identifier;
    if (id && id === lastHandledNotificationId) {
      return;
    }
    lastHandledNotificationId = id;
    const data = response.notification.request.content.data as Record<string, unknown> | undefined;
    onRoute(resolveNotificationTarget(data));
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
