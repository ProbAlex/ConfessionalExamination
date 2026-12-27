import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { defaultSettings } from "@/services/domain";
import {
  ANDROID_BELLS_CHANNEL_ID,
  ANDROID_NOTIFICATION_CHANNEL_ID,
  ensureAndroidNotificationChannel,
  syncAllNotifications,
  type NotificationSyncSnapshot,
} from "@/services/notifications";
import {
  clearKidModePin,
  hasKidModePin,
  setKidModePin,
  verifyKidModePin,
} from "@/services/security";
import {
  clearAllStorage,
  legacyStorageKeys,
  migrateLegacyConfessioData,
  secureStorageKeys,
  storage,
  storageKeys,
} from "@/services/storage";
import type {
  AppNotificationGroup,
  EucharisticFastState,
  ExamenDraft,
  GraveSinAlertEvent,
  JournalEntry,
  ParishConfessionSlot,
  SettingsState,
  SinEntry,
  TemptationLog,
} from "@/types";

const originalPlatformOS = Platform.OS;

function setPlatformOS(os: "ios" | "android" | "web"): void {
  Object.defineProperty(Platform, "OS", {
    value: os,
    configurable: true,
    writable: true,
  });
}

function makeSnapshot(
  settingsOverrides: Partial<SettingsState> = {},
  overrides: Partial<Omit<NotificationSyncSnapshot, "settings">> = {},
): NotificationSyncSnapshot {
  return {
    settings: {
      ...defaultSettings,
      ...settingsOverrides,
    },
    lastConfessionDate: new Date().toISOString(),
    hasUnresolvedGraveSin: false,
    hasPendingPenance: false,
    ...overrides,
  };
}

const mockSchedule = Notifications.scheduleNotificationAsync as jest.Mock;
const mockCancel = Notifications.cancelScheduledNotificationAsync as jest.Mock;
const mockSetChannel = Notifications.setNotificationChannelAsync as jest.Mock;
const mockGetPermissions = Notifications.getPermissionsAsync as jest.Mock;
const mockRequestPermissions = Notifications.requestPermissionsAsync as jest.Mock;

describe("Notifications — Privacy, Triggers, Channels & Deduplication", () => {
  let idCounter = 0;

  beforeEach(async () => {
    setPlatformOS("ios");
    jest.clearAllMocks();
    await AsyncStorage.clear();
    idCounter = 0;
    mockGetPermissions.mockResolvedValue({ status: "granted" });
    mockSchedule.mockImplementation(async () => `notif-id-${++idCounter}`);
  });

  afterAll(() => {
    setPlatformOS(originalPlatformOS as "ios" | "android" | "web");
  });

  it("NEVER includes sin descriptions or 'Mortal Sin' in notifications (both discreet & non-discreet)", async () => {
    for (const discreet of [true, false]) {
      mockSchedule.mockClear();

      await syncAllNotifications(
        makeSnapshot(
          {
            discreetNotifications: discreet,
            dailyExamenReminder: true,
            confessionReminderEnabled: true,
            graveSinReminderEnabled: true,
            penanceReminderEnabled: true,
          },
          {
            lastConfessionDate: new Date().toISOString(),
            hasUnresolvedGraveSin: true,
            hasPendingPenance: true,
          },
        ),
      );

      // 1 daily_examen + 2 confession + 3 grave_sin + 2 penance = 8 notifications
      expect(mockSchedule).toHaveBeenCalledTimes(8);

      for (const [callArg] of mockSchedule.mock.calls) {
        const title: string = callArg.content?.title ?? "";
        const body: string = callArg.content?.body ?? "";
        const combined = `${title} ${body}`;

        expect(combined).not.toMatch(/mortal\s*sin/i);
        expect(combined).not.toMatch(/\bmortal\b/i);
        expect(combined).not.toMatch(/grave\s*sin/i);
        expect(combined).not.toMatch(/venial/i);
        expect(callArg.content?.data?.sinDescription).toBeUndefined();
        expect(callArg.content?.data?.sinText).toBeUndefined();

        if (discreet) {
          expect(combined).not.toMatch(/confession|penance|reconciliation|examen|\bsin\b/i);
        }
      }
    }
  });

  it("uses cross-platform DAILY trigger (never CALENDAR) for Daily Examen on iOS and Android", async () => {
    for (const os of ["ios", "android"] as const) {
      setPlatformOS(os);
      mockSchedule.mockClear();

      await syncAllNotifications(
        makeSnapshot({
          dailyExamenReminder: true,
          dailyExamenTime: { hour: 21, minute: 30 },
        }),
      );

      expect(mockSchedule).toHaveBeenCalledTimes(1);
      const trigger = mockSchedule.mock.calls[0][0].trigger;

      expect(trigger.type).toBe(Notifications.SchedulableTriggerInputTypes.DAILY);
      expect(trigger.type).not.toBe(Notifications.SchedulableTriggerInputTypes.CALENDAR);
      expect(trigger.hour).toBe(21);
      expect(trigger.minute).toBe(30);

      if (os === "android") {
        expect(trigger.channelId).toBe(ANDROID_NOTIFICATION_CHANNEL_ID);
      } else {
        expect(trigger.channelId).toBeUndefined();
      }
    }
  });

  it("creates an Android notification channel with PRIVATE lockscreen visibility", async () => {
    setPlatformOS("android");

    await ensureAndroidNotificationChannel();
    expect(mockSetChannel).toHaveBeenCalledTimes(2);
    expect(mockSetChannel).toHaveBeenCalledWith(ANDROID_NOTIFICATION_CHANNEL_ID, {
      name: "Confessitron Reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
    });
    expect(mockSetChannel).toHaveBeenCalledWith(ANDROID_BELLS_CHANNEL_ID, {
      name: "Angelus & Prayer Bells",
      importance: Notifications.AndroidImportance.DEFAULT,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
    });

    mockSetChannel.mockClear();
    await syncAllNotifications(
      makeSnapshot({
        penanceReminderEnabled: true,
      }, { hasPendingPenance: true }),
    );
    expect(mockSetChannel).toHaveBeenCalledTimes(2);
    for (const [req] of mockSchedule.mock.calls) {
      expect(req.trigger.channelId).toBe(ANDROID_NOTIFICATION_CHANNEL_ID);
    }

    // No channel creation on iOS
    setPlatformOS("ios");
    mockSetChannel.mockClear();
    await ensureAndroidNotificationChannel();
    expect(mockSetChannel).not.toHaveBeenCalled();
  });

  it("cancels previously tracked notifications BEFORE scheduling replacements (no duplicates)", async () => {
    await syncAllNotifications(
      makeSnapshot({
        dailyExamenReminder: true,
        penanceReminderEnabled: true,
      }, { hasPendingPenance: true }),
    );

    // 1 daily_examen + 2 penance = 3 IDs: notif-id-1, notif-id-2, notif-id-3
    expect(mockSchedule).toHaveBeenCalledTimes(3);
    mockCancel.mockClear();
    mockSchedule.mockClear();

    await syncAllNotifications(
      makeSnapshot({
        dailyExamenReminder: true,
        penanceReminderEnabled: true,
      }, { hasPendingPenance: true }),
    );

    // All 3 previous IDs must be cancelled
    expect(mockCancel).toHaveBeenCalledTimes(3);
    expect(mockCancel).toHaveBeenCalledWith("notif-id-1");
    expect(mockCancel).toHaveBeenCalledWith("notif-id-2");
    expect(mockCancel).toHaveBeenCalledWith("notif-id-3");

    // Every cancel happened strictly before every new schedule call
    const maxCancelOrder = Math.max(...mockCancel.mock.invocationCallOrder);
    const minScheduleOrder = Math.min(...mockSchedule.mock.invocationCallOrder);
    expect(maxCancelOrder).toBeLessThan(minScheduleOrder);
    expect(mockSchedule).toHaveBeenCalledTimes(3);
  });

  it("controls each reminder toggle independently without leaking disabled groups", async () => {
    // 1. Only dailyExamenReminder enabled
    await syncAllNotifications(
      makeSnapshot(
        {
          dailyExamenReminder: true,
          confessionReminderEnabled: false,
          graveSinReminderEnabled: false,
          penanceReminderEnabled: false,
        },
        {
          lastConfessionDate: new Date().toISOString(),
          hasUnresolvedGraveSin: true,
          hasPendingPenance: true,
        },
      ),
    );
    expect(mockSchedule).toHaveBeenCalledTimes(1);
    expect(mockSchedule.mock.calls[0][0].content.data.group).toBe("daily_examen");

    // 2. Only confessionReminderEnabled enabled
    mockSchedule.mockClear();
    await syncAllNotifications(
      makeSnapshot(
        {
          dailyExamenReminder: false,
          confessionReminderEnabled: true,
          confessionCadenceDays: 30,
          graveSinReminderEnabled: false,
          penanceReminderEnabled: false,
        },
        {
          lastConfessionDate: new Date().toISOString(),
          hasUnresolvedGraveSin: true,
          hasPendingPenance: true,
        },
      ),
    );
    expect(mockSchedule).toHaveBeenCalledTimes(2);
    expect(
      mockSchedule.mock.calls.every(([req]) => req.content.data.group === "confession"),
    ).toBe(true);
    expect(
      mockSchedule.mock.calls.every(
        ([req]) => req.trigger.type === Notifications.SchedulableTriggerInputTypes.DATE,
      ),
    ).toBe(true);

    // 3. Only graveSinReminderEnabled enabled
    mockSchedule.mockClear();
    await syncAllNotifications(
      makeSnapshot(
        {
          dailyExamenReminder: false,
          confessionReminderEnabled: false,
          graveSinReminderEnabled: true,
          penanceReminderEnabled: false,
        },
        { hasUnresolvedGraveSin: true, hasPendingPenance: true },
      ),
    );
    expect(mockSchedule).toHaveBeenCalledTimes(3);
    expect(
      mockSchedule.mock.calls.every(([req]) => req.content.data.group === "grave_sin"),
    ).toBe(true);

    // 4. graveSinReminderEnabled with no unresolved grave sin schedules 0
    mockSchedule.mockClear();
    await syncAllNotifications(
      makeSnapshot(
        { graveSinReminderEnabled: true },
        { hasUnresolvedGraveSin: false },
      ),
    );
    expect(mockSchedule).not.toHaveBeenCalled();

    // 5. Only penanceReminderEnabled with pending penance
    mockSchedule.mockClear();
    await syncAllNotifications(
      makeSnapshot(
        { penanceReminderEnabled: true },
        { hasUnresolvedGraveSin: true, hasPendingPenance: true },
      ),
    );
    expect(mockSchedule).toHaveBeenCalledTimes(2);
    expect(
      mockSchedule.mock.calls.every(([req]) => req.content.data.group === "penance"),
    ).toBe(true);

    // 6. Past confession dates never schedule stale past DATE triggers
    mockSchedule.mockClear();
    const longAgoIso = new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString();
    await syncAllNotifications(
      makeSnapshot(
        { confessionReminderEnabled: true, confessionCadenceDays: 30 },
        { lastConfessionDate: longAgoIso },
      ),
    );
    expect(mockSchedule).not.toHaveBeenCalled();

    // 7. Does not auto-request permissions during background sync
    mockSchedule.mockClear();
    mockGetPermissions.mockResolvedValueOnce({ status: "undetermined" });
    await syncAllNotifications(makeSnapshot({ dailyExamenReminder: true }));
    expect(mockRequestPermissions).not.toHaveBeenCalled();
    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it("handles ALL 8 notification groups with strict privacy, discreet mode, valid DAILY/future DATE triggers, and no auto-permission request", async () => {
    const now = new Date();
    const futureFastTarget = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
    const eucharisticFast: EucharisticFastState = {
      fastStartAt: now.toISOString(),
      startedAt: now.toISOString(),
      durationMinutes: 60,
      targetCommunionAt: futureFastTarget,
      notifyOnComplete: true,
    };

    // Place a parish slot 2 days in the future so its -30min reminder is strictly in the future
    const futureDow = ((now.getDay() + 2) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
    const parishSchedules: ParishConfessionSlot[] = [
      {
        id: "slot_secret_parish",
        parishName: "St. Jude Secret Parish Name",
        dayOfWeek: futureDow,
        startHour: 15,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        note: "Private note about confessor",
        reminderEnabled: true,
      },
    ];

    const expectedGroups: AppNotificationGroup[] = [
      "confession",
      "grave_sin",
      "daily_examen",
      "penance",
      "daily_office",
      "eucharistic_fast",
      "parish_confession",
      "novena",
    ];

    for (const discreet of [true, false]) {
      mockSchedule.mockClear();

      await syncAllNotifications(
        makeSnapshot(
          {
            discreetNotifications: discreet,
            dailyExamenReminder: true,
            confessionReminderEnabled: true,
            graveSinReminderEnabled: true,
            penanceReminderEnabled: true,
            dailyOfficeReminderEnabled: true,
            dailyOfficeMorningTime: { hour: 7, minute: 15 },
            dailyOfficeComplineTime: { hour: 21, minute: 45 },
          },
          {
            lastConfessionDate: now.toISOString(),
            hasUnresolvedGraveSin: true,
            hasPendingPenance: true,
            eucharisticFast,
            parishSchedules,
            hasActiveNovenaReminder: true,
          },
        ),
      );

      // 1 daily_examen + 2 confession + 3 grave_sin + 2 penance + 2 daily_office + 1 eucharistic_fast + 1 parish_confession + 1 novena = 13
      expect(mockSchedule).toHaveBeenCalledTimes(13);

      const scheduledGroups = new Set<string>();
      for (const [req] of mockSchedule.mock.calls) {
        const group = req.content?.data?.group as string;
        scheduledGroups.add(group);

        const title: string = req.content?.title ?? "";
        const body: string = req.content?.body ?? "";
        const combined = `${title} ${body}`;

        // Must NEVER leak parish names, private notes, or sin terminology
        expect(combined).not.toContain("St. Jude Secret Parish Name");
        expect(combined).not.toContain("Private note about confessor");
        expect(combined).not.toMatch(/mortal\s*sin|\bmortal\b|grave\s*sin|venial/i);

        // Must ONLY use cross-platform DAILY, WEEKLY, or future-guarded DATE triggers (never iOS-only CALENDAR)
        const triggerType = req.trigger?.type;
        expect([
          Notifications.SchedulableTriggerInputTypes.DAILY,
          Notifications.SchedulableTriggerInputTypes.WEEKLY,
          Notifications.SchedulableTriggerInputTypes.DATE,
        ]).toContain(triggerType);
        expect(triggerType).not.toBe(Notifications.SchedulableTriggerInputTypes.CALENDAR);

        if (triggerType === Notifications.SchedulableTriggerInputTypes.DATE) {
          expect(req.trigger.date).toBeInstanceOf(Date);
          expect(req.trigger.date.getTime()).toBeGreaterThan(Date.now());
        }

        if (discreet) {
          expect(combined).not.toMatch(
            /confession|penance|reconciliation|examen|compline|eucharistic|novena|\bsin\b/i,
          );
        }
      }

      for (const group of expectedGroups) {
        expect(scheduledGroups.has(group)).toBe(true);
      }
    }

    expect(mockRequestPermissions).not.toHaveBeenCalled();
  });
});

describe("Legacy @confessio/* -> @confessitron/* Storage Migration", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("migrates all legacy v1 keys into v2 keys cleanly, drops private grave sin text, and is idempotent", async () => {
    const lastConfessionIso = "2026-04-10T16:00:00.000Z";
    await AsyncStorage.setItem(legacyStorageKeys.lastConfessionDate, lastConfessionIso);
    await AsyncStorage.setItem(
      legacyStorageKeys.sinList,
      JSON.stringify([
        {
          id: "legacy_sin_1",
          category: "Fifth Commandment",
          description: "lost my temper",
          type: "venial",
          count: 2,
          timestamp: "2026-04-15T10:00:00.000Z",
        },
        {
          id: "legacy_sin_2",
          category: "Third Commandment",
          description: "missed Sunday Mass",
          type: "mortal",
          count: 1,
        },
      ]),
    );
    await AsyncStorage.setItem(
      legacyStorageKeys.mortalSinEvents,
      JSON.stringify([
        {
          id: "legacy_grave_1",
          committed_at: "2026-04-16T09:00:00.000Z",
          sin_description: "SECRET SENSITIVE SIN TEXT THAT MUST BE DROPPED",
          resolved: false,
        },
      ]),
    );
    await AsyncStorage.setItem(
      legacyStorageKeys.journalEntries,
      JSON.stringify([
        {
          id: "legacy_j_1",
          date: "2026-04-17T21:00:00.000Z",
          mode: "examen",
          consolation_desolation: "consolation",
          content: JSON.stringify({
            gratitude: "Peaceful morning Mass.",
            review: "Patient during a busy day.",
          }),
        },
      ]),
    );
    await AsyncStorage.setItem(
      legacyStorageKeys.recurringSinsNote,
      JSON.stringify("Impatience at work"),
    );
    await AsyncStorage.setItem(
      legacyStorageKeys.temptationLogs,
      JSON.stringify(["2026-04-18T22:15:00.000Z"]),
    );
    await AsyncStorage.setItem(
      legacyStorageKeys.examenDraft,
      JSON.stringify({
        "8-1": { type: "venial", count: 2 },
      }),
    );
    await AsyncStorage.setItem(
      legacyStorageKeys.settings,
      JSON.stringify({
        confession60DayReminder: true,
        mortalSinReminders: true,
        dailyExamenReminder: true,
        dailyExamenTime: { hour: 21, minute: 15 },
      }),
    );

    const firstRun = await migrateLegacyConfessioData();
    expect(firstRun).toBe(true);

    // 1. Last confession date
    expect(await storage.get<string | null>(storageKeys.lastConfessionDate, null)).toBe(
      lastConfessionIso,
    );

    // 2. Sin list mapped type -> severity
    const sins = await storage.get<SinEntry[]>(storageKeys.sinList, []);
    expect(sins).toHaveLength(2);
    expect(sins[0].severity).toBe("venial");
    expect(sins[1].severity).toBe("mortal");

    // 3. Grave sin alert events drop legacy sin_description for privacy
    const graveEvents = await storage.get<GraveSinAlertEvent[]>(storageKeys.graveSinEvents, []);
    expect(graveEvents).toHaveLength(1);
    expect(graveEvents[0].timestamp).toBe("2026-04-16T09:00:00.000Z");
    expect(graveEvents[0].resolved).toBe(false);
    expect(JSON.stringify(graveEvents)).not.toContain("SECRET SENSITIVE SIN TEXT");

    // 4. Journal entries parsed from stringified JSON content -> structured sections
    const journal = await storage.get<JournalEntry[]>(storageKeys.journalEntries, []);
    expect(journal).toHaveLength(1);
    expect(journal[0].mood).toBe("consolation");
    expect(journal[0].sections).toEqual({
      gratitude: "Peaceful morning Mass.",
      review: "Patient during a busy day.",
    });

    // 5. Recurring sins -> habitual sins
    expect(await storage.get<string>(storageKeys.habitualSins, "")).toBe("Impatience at work");

    // 6. Temptation logs upgraded from string[] -> TemptationLog[]
    const temptations = await storage.get<TemptationLog[]>(storageKeys.temptationLogs, []);
    expect(temptations).toHaveLength(1);
    expect(temptations[0].timestamp).toBe("2026-04-18T22:15:00.000Z");
    expect(typeof temptations[0].hour).toBe("number");

    // 7. Examen draft normalized
    const draft = await storage.get<ExamenDraft | null>(storageKeys.examenDraft, null);
    expect(draft?.responses["8-1"]?.severity).toBe("venial");
    expect(draft?.responses["8-1"]?.count).toBe(2);

    // 8. Legacy settings flags mapped
    const migratedSettings = await storage.get<SettingsState | null>(storageKeys.settings, null);
    expect(migratedSettings?.confessionCadenceDays).toBe(60);
    expect(migratedSettings?.confessionReminderEnabled).toBe(true);
    expect(migratedSettings?.graveSinReminderEnabled).toBe(true);
    expect(migratedSettings?.dailyExamenReminder).toBe(true);
    expect(migratedSettings?.dailyExamenTime).toEqual({ hour: 21, minute: 15 });

    // Migration flag recorded & second run is strictly idempotent
    expect(await storage.get<boolean>(storageKeys.migrationV2Done, false)).toBe(true);
    await storage.set(storageKeys.habitualSins, "Updated v2 note");
    const secondRun = await migrateLegacyConfessioData();
    expect(secondRun).toBe(false);
    expect(await storage.get<string>(storageKeys.habitualSins, "")).toBe("Updated v2 note");
  });
});

describe("SecureStore Key Hygiene & Parent Kid-Mode PIN Lifecycle", () => {
  const VALID_SECURE_KEY_REGEX = /^[A-Za-z0-9._-]+$/;

  beforeEach(async () => {
    jest.clearAllMocks();
    await clearKidModePin();
  });

  it("ensures every secureStorageKeys entry strictly satisfies SecureStore regex /^[A-Za-z0-9._-]+$/", () => {
    const keys = Object.values(secureStorageKeys);
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) {
      expect(key).toMatch(VALID_SECURE_KEY_REGEX);
    }
  });

  it("rejects invalid SecureStore keys gracefully without throwing or calling native SecureStore", async () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    const setSpy = SecureStore.setItemAsync as jest.Mock;
    const getSpy = SecureStore.getItemAsync as jest.Mock;
    const delSpy = SecureStore.deleteItemAsync as jest.Mock;
    setSpy.mockClear();
    getSpy.mockClear();
    delSpy.mockClear();

    try {
      await expect(storage.setSecureString("@confessitron/invalid", "val")).resolves.toBeUndefined();
      await expect(storage.getSecureString("@confessitron/invalid")).resolves.toBeNull();
      await expect(storage.removeSecure("bad key/with spaces")).resolves.toBeUndefined();

      expect(setSpy).not.toHaveBeenCalled();
      expect(getSpy).not.toHaveBeenCalled();
      expect(delSpy).not.toHaveBeenCalled();
      expect(warnSpy).toHaveBeenCalledTimes(3);
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("sets, verifies, rejects wrong inputs, and clears the salted Parent Kid-Mode PIN", async () => {
    expect(await hasKidModePin()).toBe(false);
    expect(await verifyKidModePin("4829")).toBe(false);

    // Rejects PIN shorter than 4 characters
    await expect(setKidModePin("123")).rejects.toThrow(/at least 4 characters/i);
    expect(await hasKidModePin()).toBe(false);

    // Sets valid PIN with salted SHA-256 hash stored using WHEN_UNLOCKED_THIS_DEVICE_ONLY
    await setKidModePin("4829");
    expect(await hasKidModePin()).toBe(true);

    const setSpy = SecureStore.setItemAsync as jest.Mock;
    expect(setSpy).toHaveBeenCalledWith(
      secureStorageKeys.kidPinSalt,
      expect.any(String),
      { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
    );
    expect(setSpy).toHaveBeenCalledWith(
      secureStorageKeys.kidPinHash,
      expect.any(String),
      { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
    );

    // Plaintext PIN is never stored directly in SecureStore
    const storedHash = await storage.getSecureString(secureStorageKeys.kidPinHash);
    const storedSalt = await storage.getSecureString(secureStorageKeys.kidPinSalt);
    expect(storedHash).toBeTruthy();
    expect(storedSalt).toBeTruthy();
    expect(storedHash).not.toContain("4829");

    // Verifies matching PIN and rejects non-matching/empty PINs
    expect(await verifyKidModePin("4829")).toBe(true);
    expect(await verifyKidModePin(" 4829 ")).toBe(true);
    expect(await verifyKidModePin("0000")).toBe(false);
    expect(await verifyKidModePin("4828")).toBe(false);
    expect(await verifyKidModePin("")).toBe(false);
    expect(await verifyKidModePin("   ")).toBe(false);

    // Clears PIN completely
    await clearKidModePin();
    expect(await hasKidModePin()).toBe(false);
    expect(await verifyKidModePin("4829")).toBe(false);
  });

  it("wipes EVERY single key in storageKeys, legacyStorageKeys, and secureStorageKeys on clearAllStorage()", async () => {
    await AsyncStorage.clear();
    const allV3Keys = Object.values(storageKeys);
    const allLegacyKeys = Object.values(legacyStorageKeys);
    expect(allV3Keys.length).toBeGreaterThanOrEqual(20);

    // Seed every single storage key and legacy key + SecureStore PIN
    for (const key of [...allV3Keys, ...allLegacyKeys]) {
      await AsyncStorage.setItem(key, JSON.stringify({ seeded: key }));
    }
    await setKidModePin("9412");
    expect(await hasKidModePin()).toBe(true);

    // Confirm all keys are present before wipe
    for (const key of allV3Keys) {
      expect(await AsyncStorage.getItem(key)).not.toBeNull();
    }

    await clearAllStorage();

    // Every single key in storageKeys and legacyStorageKeys must be gone
    for (const key of allV3Keys) {
      expect(await AsyncStorage.getItem(key)).toBeNull();
    }
    for (const key of allLegacyKeys) {
      expect(await AsyncStorage.getItem(key)).toBeNull();
    }

    // SecureStore PIN must also be wiped
    expect(await hasKidModePin()).toBe(false);
    for (const secKey of Object.values(secureStorageKeys)) {
      expect(await storage.getSecureString(secKey)).toBeNull();
    }
  });
});
