import { createNavigationContainerRef } from "@react-navigation/native";

import type { NotificationRouteTarget } from "@/services/notifications";
import type { RootStackParamList } from "./types";

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

let pendingTarget: NotificationRouteTarget | null = null;
let onboardingCompleted = false;

function navigateToTarget(target: NotificationRouteTarget): void {
  if (target === "journal_new") {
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
          params: { initialHour: "morning" },
        },
      },
      { pop: true },
    );
    return;
  }

  if (target === "pray_office_compline" || target === "pray_office") {
    navigationRef.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "DailyOffice",
          params: { initialHour: "compline" },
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
          params: { initialSegment: "liturgy" },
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
        screen: "TodayTab",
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

export function routeFromNotification(target: NotificationRouteTarget): void {
  if (!navigationRef.isReady() || !onboardingCompleted) {
    pendingTarget = target;
    return;
  }

  navigateToTarget(target);
}

export function flushPendingNotificationRoute(
  hasCompletedOnboarding: boolean,
): void {
  onboardingCompleted = hasCompletedOnboarding;
  if (!hasCompletedOnboarding || !navigationRef.isReady() || !pendingTarget) {
    return;
  }

  const target = pendingTarget;
  pendingTarget = null;
  navigateToTarget(target);
}
