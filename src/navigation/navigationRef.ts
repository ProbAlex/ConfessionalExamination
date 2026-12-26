import { createNavigationContainerRef } from "@react-navigation/native";

import type { RootStackParamList } from "./types";

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function routeFromNotification(target: "today" | "confess" | "journal_new"): void {
  if (!navigationRef.isReady()) {
    return;
  }

  if (target === "journal_new") {
    navigationRef.navigate("MainTabs", {
      screen: "JournalTab",
      params: {
        screen: "JournalEditor",
        params: { initialMode: "examen" },
      },
    });
    return;
  }

  if (target === "confess") {
    navigationRef.navigate("MainTabs", {
      screen: "ConfessTab",
      params: { screen: "ConfessHome" },
    });
    return;
  }

  navigationRef.navigate("MainTabs", {
    screen: "TodayTab",
    params: { screen: "TodayHome" },
  });
}
