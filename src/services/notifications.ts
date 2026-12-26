import { Platform } from "react-native";
import { addDays } from "date-fns";
import * as Notifications from "expo-notifications";

import { storage, storageKeys } from "@/services/storage";
import type { AppNotificationGroup, SettingsState } from "@/types";

const isWeb = Platform.OS === "web";

export const ANDROID_NOTIFICATION_CHANNEL_ID = "confessitron_reminders";

export type NotificationRouteTarget = "today" | "confess" | "journal_new";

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
}

type TrackedNotificationMap = Record<AppNotificationGroup, string[]>;

const EMPTY_TRACKED_MAP: TrackedNotificationMap = {
  confession: [],
  grave_sin: [],
  daily_examen: [],
  penance: [],
};

const ALL_GROUPS: AppNotificationGroup[] = [
  "confession",
  "grave_sin",
  "daily_examen",
  "penance",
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
  };
}

async function saveTrackedIds(map: TrackedNotificationMap): Promise<void> {
  await storage.set(storageKeys.scheduledNotifications, map);
}

/**
 * PRIVACY INVARIANT:
 * Notification copy NEVER includes user-entered sin descriptions or sensitive
 * theological terms. Discreet mode (default) uses completely neutral copy;
 * non-discreet mode uses only gentle, dignified category copy.
 */
function buildNotificationCopy(
  group: AppNotificationGroup,
  discreet: boolean,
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
  }
}

async function cancelIdsForGroup(
  group: AppNotificationGroup,
  tracked: TrackedNotificationMap,
): Promise<void> {
  const idsToCancel = new Set<string>(tracked[group]);

  // Also sweep any OS-scheduled notifications tagged with this group so
  // storage/OS drift can never leave orphaned duplicates.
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
export async function cancelAllScheduledNotifications(): Promise<void> {
  if (!isWeb) {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      warnDev("cancelAllScheduledNotificationsAsync failed", error);
    }
  }
  await saveTrackedIds({ ...EMPTY_TRACKED_MAP });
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

async function scheduleDailyExamen(
  hour: number,
  minute: number,
  discreet: boolean,
): Promise<string | null> {
  const copy = buildNotificationCopy("daily_examen", discreet);
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: {
          group: "daily_examen" as AppNotificationGroup,
          target: copy.target,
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
    warnDev("scheduleDailyExamen failed", error);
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

  const { settings, lastConfessionDate, hasUnresolvedGraveSin, hasPendingPenance } = snapshot;
  const discreet = settings.discreetNotifications;
  const tracked = await loadTrackedIds();

  // Always cancel every group first before re-scheduling enabled groups
  // so toggling reminders never leaves orphaned duplicates.
  for (const group of ALL_GROUPS) {
    await cancelIdsForGroup(group, tracked);
  }

  const anyEnabled =
    settings.dailyExamenReminder ||
    settings.confessionReminderEnabled ||
    settings.graveSinReminderEnabled ||
    settings.penanceReminderEnabled;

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

  // 1. Daily Examen (cross-platform SchedulableTriggerInputTypes.DAILY)
  if (settings.dailyExamenReminder) {
    const id = await scheduleDailyExamen(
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

  // 3. Unresolved grave matter reminder (discreet / gentle category copy ONLY — never sin text)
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

function resolveNotificationTarget(data: Record<string, unknown> | undefined): NotificationRouteTarget {
  const target = data?.target;
  if (target === "today" || target === "confess" || target === "journal_new") {
    return target;
  }

  const group = data?.group;
  if (group === "daily_examen") {
    return "journal_new";
  }
  if (group === "confession" || group === "grave_sin" || group === "penance") {
    return "confess";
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
 * Registers tap routing for local notifications:
 * - `daily_examen` -> `"journal_new"`
 * - `confession` / `grave_sin` / `penance` -> `"confess"`
 * - default -> `"today"`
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
