import { createNavigationContainerRef } from "@react-navigation/native";
import { addDays } from "date-fns";

import { getLocalDateKey } from "@/services/domain";
import type {
  NotificationRoutePayload,
  NotificationRouteTarget,
} from "@/services/notifications";
import type { CanonicalHourId, PrayerCompanionMode } from "@/types";
import type { RootStackParamList } from "./types";

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

let pendingNotificationPayload: NotificationRoutePayload | null = null;
let onboardingReady = false;
let kidModeActive = false;

export function setNavigationKidMode(enabled: boolean): void {
  kidModeActive = enabled;
}

function normalizePayload(
  input: NotificationRoutePayload | NotificationRouteTarget,
): NotificationRoutePayload {
  return typeof input === "string" ? { target: input } : input;
}

function executeNotificationNavigation(payload: NotificationRoutePayload): void {
  const { target, dateKey, bookmarkTargetId } = payload;

  if (target === "journal_new") {
    if (kidModeActive) {
      navigationRef.navigate(
        "MainTabs",
        {
          screen: "PrayTab",
          params: {
            screen: "KidGoodnightExamen",
          },
        },
        { pop: true },
      );
      return;
    }
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "JournalTab",
        params: {
          screen: "JournalEditor",
          params: { initialMode: "examen" },
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "confess") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "ConfessTab",
        params: { screen: "ConfessHome" },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_office_morning") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "DailyOffice",
          params: { initialHour: "lauds" },
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_office_angelus") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "DailyOffice",
          params: { initialHour: "angelus" },
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_office_compline" || target === "pray_office") {
    const hourParam = (bookmarkTargetId as CanonicalHourId | undefined) ?? "compline";
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "DailyOffice",
          params: { initialHour: hourParam },
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_fasting") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "FastingCompanion",
          params: dateKey ? { initialDateKey: dateKey } : undefined,
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_calendar") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "LiturgicalCalendar",
          params: dateKey ? { initialDateKey: dateKey } : undefined,
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_stations") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: { screen: "StationsOfTheCross" },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_lectio") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "LectioDivina",
          params: dateKey ? { dateKey } : undefined,
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_chaplet") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "PrayerCompanion",
          params: bookmarkTargetId
            ? { initialMode: bookmarkTargetId as PrayerCompanionMode }
            : undefined,
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_prayer") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "Prayers",
          params: bookmarkTargetId ? { initialPrayerId: bookmarkTargetId } : undefined,
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_liturgy" || target === "pray_liturgy_tomorrow") {
    const resolvedDateKey =
      target === "pray_liturgy_tomorrow"
        ? getLocalDateKey(addDays(new Date(), 1))
        : dateKey;
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "LiturgyFollowAlong",
          params: resolvedDateKey ? { dateKey: resolvedDateKey } : undefined,
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_hub") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "PrayHub",
          params: { initialSegment: "devotions" },
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_intentions") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "PrayerIntentions",
          params: { initialTab: "novenas" },
        },
      },
      { pop: true },
    );
    return;
  }

  navigationRef.navigate(
    "MainTabs",
    {
      screen: "TodayTab",
      params: { screen: "TodayHome" },
    },
    { pop: true },
  );
}

/**
 * Routes notification taps safely. Queues taps until NavigationContainer is ready
 * and onboarding is completed so cold-start taps are never lost.
 */
export function routeFromNotification(
  input: NotificationRoutePayload | NotificationRouteTarget,
): void {
  const payload = normalizePayload(input);
  if (!navigationRef.isReady() || !onboardingReady) {
    pendingNotificationPayload = payload;
    return;
  }
  executeNotificationNavigation(payload);
}

/**
 * Updates onboarding readiness and flushes any queued cold-start notification route.
 */
export function flushPendingNotificationRoute(hasCompletedOnboarding: boolean): void {
  onboardingReady = hasCompletedOnboarding;
  if (!hasCompletedOnboarding) {
    pendingNotificationPayload = null;
    return;
  }
  if (pendingNotificationPayload && navigationRef.isReady()) {
    const nextPayload = pendingNotificationPayload;
    pendingNotificationPayload = null;
    executeNotificationNavigation(nextPayload);
  }
}
