import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

import { navigateToTab } from "@/navigation/navigationRef";
import { storage, storageKeys } from "@/services/storage";
import type { AppNotificationGroup, ReminderTime } from "@/types";

const isWeb = Platform.OS === "web";

if (!isWeb) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

const defaultNotificationGroup: AppNotificationGroup = {
  confessionReminders: [],
  mortalSinReminders: {},
};

const loadNotificationGroup = async () => storage.get<AppNotificationGroup>(storageKeys.scheduledNotifications, defaultNotificationGroup);
const saveNotificationGroup = async (group: AppNotificationGroup) => storage.set(storageKeys.scheduledNotifications, group);

export const requestNotificationPermissions = async () => {
  if (isWeb) {
    return false;
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.status === "granted") {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === "granted";
};

export const scheduleConfessionReminders = async (lastConfessionDate: Date) => {
  await cancelConfessionReminders();

  if (!(await requestNotificationPermissions())) {
    return;
  }

  const thirtyDays = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Confession Reminder",
      body: "30 days since your last confession. Consider going soon.",
      data: { route: "Dashboard" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(lastConfessionDate.getTime() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  const sixtyDays = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Confession Reminder",
      body: "60 days since your last confession. Seek Reconciliation.",
      data: { route: "Dashboard" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(lastConfessionDate.getTime() + 60 * 24 * 60 * 60 * 1000),
    },
  });

  await saveNotificationGroup({ ...(await loadNotificationGroup()), confessionReminders: [thirtyDays, sixtyDays] });
};

export const cancelConfessionReminders = async () => {
  if (isWeb) {
    return;
  }
  const group = await loadNotificationGroup();
  await Promise.all(group.confessionReminders.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
  await saveNotificationGroup({ ...group, confessionReminders: [] });
};

export const scheduleMortalSinReminders = async (sinId: string, description: string) => {
  if (!(await requestNotificationPermissions())) {
    return;
  }

  const offsets = [24, 72, 24 * 7, 24 * 30];
  const group = await loadNotificationGroup();
  const scheduledIds: string[] = [];

  for (const offsetHours of offsets) {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Mortal Sin Reminder",
        body: `You logged: ${description}. Seek the Sacrament of Reconciliation.`,
        data: { route: "ConfessionList", sinId },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(Date.now() + offsetHours * 60 * 60 * 1000),
      },
    });

    scheduledIds.push(notificationId);
  }

  group.mortalSinReminders[sinId] = scheduledIds;
  await saveNotificationGroup(group);
};

export const cancelMortalSinReminders = async (sinId: string) => {
  if (isWeb) {
    return;
  }
  const group = await loadNotificationGroup();
  const notificationIds = group.mortalSinReminders[sinId] ?? [];

  await Promise.all(notificationIds.map((id) => Notifications.cancelScheduledNotificationAsync(id)));

  delete group.mortalSinReminders[sinId];
  await saveNotificationGroup(group);
};

export const cancelAllMortalSinReminders = async () => {
  if (isWeb) {
    return;
  }
  const group = await loadNotificationGroup();
  const allNotificationIds = Object.values(group.mortalSinReminders).flat();

  await Promise.all(allNotificationIds.map((id) => Notifications.cancelScheduledNotificationAsync(id)));

  group.mortalSinReminders = {};
  await saveNotificationGroup(group);
};

export const scheduleDailyExamenReminder = async (time: ReminderTime) => {
  if (!(await requestNotificationPermissions())) {
    return;
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Daily Examen",
      body: "Take a few minutes for your Ignatian Examen.",
      data: { route: "ExamenIntro" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      hour: time.hour,
      minute: time.minute,
      repeats: true,
    },
  });

  const group = await loadNotificationGroup();
  group.dailyExamenReminder = id;
  await saveNotificationGroup(group);
};

export const cancelDailyExamenReminder = async () => {
  if (isWeb) {
    return;
  }
  const group = await loadNotificationGroup();

  if (group.dailyExamenReminder) {
    await Notifications.cancelScheduledNotificationAsync(group.dailyExamenReminder);
    group.dailyExamenReminder = undefined;
    await saveNotificationGroup(group);
  }
};

export const cancelAllScheduledNotifications = async () => {
  if (isWeb) {
    await saveNotificationGroup({ confessionReminders: [], mortalSinReminders: {}, dailyExamenReminder: undefined });
    return;
  }
  const group = await loadNotificationGroup();

  await Promise.all(group.confessionReminders.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
  await Promise.all(Object.values(group.mortalSinReminders).flat().map((id) => Notifications.cancelScheduledNotificationAsync(id)));

  if (group.dailyExamenReminder) {
    await Notifications.cancelScheduledNotificationAsync(group.dailyExamenReminder);
  }

  await saveNotificationGroup({ confessionReminders: [], mortalSinReminders: {}, dailyExamenReminder: undefined });
};

export const registerNotificationTapRouting = () => {
  if (isWeb) {
    return { remove: () => undefined };
  }
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const route = response.notification.request.content.data?.route;
    const sinId = response.notification.request.content.data?.sinId;

    if (route === "ConfessionList") {
      navigateToTab("ConfessionTab", "ConfessionList");
      return;
    }

    if (route === "ExamenIntro") {
      navigateToTab("ExamineTab", "ExamenIntro");
      return;
    }

    if (route === "Dashboard") {
      navigateToTab("HomeTab", "Dashboard");
      return;
    }

    if (sinId) {
      navigateToTab("ConfessionTab", "ConfessionList");
    }
  });
};