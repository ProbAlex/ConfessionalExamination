import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { File, Paths } from "expo-file-system";
import * as SecureStore from "expo-secure-store";

import { createId, defaultSettings } from "@/services/domain";
import type {
  ConsolationState,
  ExamenDraft,
  ExamenResponse,
  GraveSinAlertEvent,
  JournalEntry,
  JournalMode,
  SettingsState,
  SinEntry,
  SinSeverityKey,
  TemptationLog,
} from "@/types";

const isWeb = Platform.OS === "web";

/** Strict validation regex required by expo-secure-store on iOS and Android. */
const VALID_SECURE_STORE_KEY = /^[A-Za-z0-9._-]+$/;

const SECURE_WEB_PREFIX = "@confessitron/secure.";

const warnDev = (context: string, error: unknown): void => {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn(`[Confessitron:storage] ${context}`, error);
  }
};

export const storageKeys = {
  lastConfessionDate: "@confessitron/last_confession_date",
  sinList: "@confessitron/sin_list",
  graveSinEvents: "@confessitron/grave_sin_events",
  penances: "@confessitron/penances",
  confessionHistory: "@confessitron/confession_history",
  indulgenceRecords: "@confessitron/indulgence_records",
  journalEntries: "@confessitron/journal_entries",
  examenDraft: "@confessitron/examen_draft",
  habitualSins: "@confessitron/habitual_sins",
  temptationLogs: "@confessitron/temptation_logs",
  prayerSession: "@confessitron/prayer_session",
  prayerSessionsByMode: "@confessitron/prayer_sessions_by_mode",
  bookmarkedDevotions: "@confessitron/bookmarked_devotions",
  stationsIndex: "@confessitron/stations_index",
  lectioDraft: "@confessitron/lectio_draft",
  eucharisticFast: "@confessitron/eucharistic_fast",
  virtueFocus: "@confessitron/virtue_focus",
  parishSchedules: "@confessitron/parish_schedules",
  prayerIntentions: "@confessitron/prayer_intentions",
  novenas: "@confessitron/novenas",
  customMissalNotes: "@confessitron/custom_missal_notes",
  settings: "@confessitron/settings",
  migrationV2Done: "@confessitron/migration_v2_done",
  scheduledNotifications: "@confessitron/scheduled_notifications",
} as const;

export const legacyStorageKeys = {
  lastConfessionDate: "@confessio/last_confession_date",
  confessionConditions: "@confessio/confession_conditions",
  indulgenceConditions: "@confessio/indulgence_conditions",
  sinList: "@confessio/sin_list",
  mortalSinEvents: "@confessio/mortal_sin_events",
  journalEntries: "@confessio/journal_entries",
  scheduledNotifications: "@confessio/scheduled_notifications",
  examenHistory: "@confessio/examen_history",
  examenDraft: "@confessio/examen_draft",
  settings: "@confessio/settings",
  recurringSinsNote: "@confessio/recurring_sins",
  temptationLogs: "@confessio/temptation_logs",
} as const;

/**
 * Valid SecureStore keys strictly matching /^[A-Za-z0-9._-]+$/.
 * Stored with SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY on iOS/Android.
 */
export const secureStorageKeys = {
  kidPinHash: "confessitron.kid_pin_hash",
  kidPinSalt: "confessitron.kid_pin_salt",
} as const;

const assertValidSecureKey = (key: string): boolean => {
  if (!VALID_SECURE_STORE_KEY.test(key)) {
    warnDev(
      `Invalid SecureStore key "${key}". Keys must match ${VALID_SECURE_STORE_KEY.source}.`,
      new Error("Invalid SecureStore key"),
    );
    return false;
  }
  return true;
};

const nativeSecureOptions = (): SecureStore.SecureStoreOptions => ({
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
});

const secureGetRaw = async (key: string): Promise<string | null> => {
  if (!assertValidSecureKey(key)) {
    return null;
  }
  if (isWeb) {
    return AsyncStorage.getItem(`${SECURE_WEB_PREFIX}${key}`);
  }
  return SecureStore.getItemAsync(key, nativeSecureOptions());
};

const secureSetRaw = async (key: string, value: string): Promise<void> => {
  if (!assertValidSecureKey(key)) {
    return;
  }
  if (isWeb) {
    await AsyncStorage.setItem(`${SECURE_WEB_PREFIX}${key}`, value);
    return;
  }
  await SecureStore.setItemAsync(key, value, nativeSecureOptions());
};

const secureDeleteRaw = async (key: string): Promise<void> => {
  if (!assertValidSecureKey(key)) {
    return;
  }
  if (isWeb) {
    await AsyncStorage.removeItem(`${SECURE_WEB_PREFIX}${key}`);
    return;
  }
  await SecureStore.deleteItemAsync(key, nativeSecureOptions());
};

const jsonParse = <T,>(key: string, value: string | null, fallback: T): T => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }
  try {
    return JSON.parse(value) as T;
  } catch (error) {
    warnDev(`Failed to parse JSON for key "${key}"`, error);
    return fallback;
  }
};

export const storage = {
  async get<T>(key: string, fallback: T): Promise<T> {
    try {
      const rawValue = await AsyncStorage.getItem(key);
      return jsonParse(key, rawValue, fallback);
    } catch (error) {
      warnDev(`AsyncStorage.getItem failed for "${key}"`, error);
      return fallback;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      warnDev(`AsyncStorage.setItem failed for "${key}"`, error);
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      warnDev(`AsyncStorage.removeItem failed for "${key}"`, error);
    }
  },

  async getSecureString(key: string): Promise<string | null> {
    try {
      return await secureGetRaw(key);
    } catch (error) {
      warnDev(`SecureStore.getItemAsync failed for "${key}"`, error);
      return null;
    }
  },

  async setSecureString(key: string, value: string): Promise<void> {
    try {
      await secureSetRaw(key, value);
    } catch (error) {
      warnDev(`SecureStore.setItemAsync failed for "${key}"`, error);
    }
  },

  async getSecure<T>(key: string, fallback: T): Promise<T> {
    try {
      const rawValue = await secureGetRaw(key);
      return jsonParse(key, rawValue, fallback);
    } catch (error) {
      warnDev(`SecureStore.getSecure failed for "${key}"`, error);
      return fallback;
    }
  },

  async setSecure<T>(key: string, value: T): Promise<void> {
    try {
      await secureSetRaw(key, JSON.stringify(value));
    } catch (error) {
      warnDev(`SecureStore.setSecure failed for "${key}"`, error);
    }
  },

  async removeSecure(key: string): Promise<void> {
    try {
      await secureDeleteRaw(key);
    } catch (error) {
      warnDev(`SecureStore.deleteItemAsync failed for "${key}"`, error);
    }
  },

  async clearAll(): Promise<void> {
    await clearAllStorage();
  },
};

// ─── Legacy v1 (@confessio/*) -> v2 (@confessitron/*) Migration ───────────────

const VALID_SEVERITIES = new Set<SinSeverityKey>([
  "mortal",
  "venial",
  "unsure",
  "weighty_burden",
  "ongoing_passion",
  "general_failing",
  "omission",
]);

const VALID_JOURNAL_MODES = new Set<JournalMode>([
  "examen",
  "ignatian_discernment",
  "spiritual_direction",
  "lectio_divina",
  "mental_prayer",
  "particular_examen",
  "salesian_bouquet",
  "nepsis_watchfulness",
]);

const VALID_MOODS = new Set<ConsolationState>(["consolation", "desolation", "neutral"]);

function normalizeLegacySeverity(raw: unknown): SinSeverityKey {
  if (typeof raw === "string" && VALID_SEVERITIES.has(raw as SinSeverityKey)) {
    return raw as SinSeverityKey;
  }
  return "unsure";
}

function normalizeLegacySinEntry(raw: unknown): SinEntry | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const item = raw as Record<string, unknown>;
  const description = typeof item.description === "string" ? item.description.trim() : "";
  if (!description) {
    return null;
  }

  const rawCount = typeof item.count === "number" && Number.isFinite(item.count)
    ? Math.max(1, Math.round(item.count))
    : null;

  const phraseStyle =
    item.phraseStyle === "countable" ||
    item.phraseStyle === "state" ||
    item.phraseStyle === "custom"
      ? item.phraseStyle
      : rawCount !== null
        ? "countable"
        : "custom";

  return {
    id: typeof item.id === "string" && item.id ? item.id : createId("sin"),
    category: typeof item.category === "string" && item.category ? item.category : "General",
    description,
    severity: normalizeLegacySeverity(item.severity ?? item.type),
    count: rawCount,
    frequencyNote: typeof item.frequencyNote === "string" ? item.frequencyNote : undefined,
    circumstances: typeof item.circumstances === "string" ? item.circumstances : undefined,
    phraseStyle,
    questionId: typeof item.questionId === "string" ? item.questionId : undefined,
    timestamp:
      typeof item.timestamp === "string" && !Number.isNaN(Date.parse(item.timestamp))
        ? item.timestamp
        : new Date().toISOString(),
    spokenInBooth: Boolean(item.spokenInBooth),
  };
}

function normalizeLegacyJournalEntry(raw: unknown): JournalEntry | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const item = raw as Record<string, unknown>;
  const sections: Record<string, string> = {};

  if (item.sections && typeof item.sections === "object" && !Array.isArray(item.sections)) {
    for (const [k, v] of Object.entries(item.sections as Record<string, unknown>)) {
      if (typeof v === "string" && v.trim()) {
        sections[k] = v.trim();
      }
    }
  } else if (typeof item.content === "string" && item.content.trim()) {
    try {
      const parsed = JSON.parse(item.content) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
          if (typeof v === "string" && v.trim()) {
            sections[k] = v.trim();
          }
        }
      } else {
        sections.note = item.content.trim();
      }
    } catch {
      sections.note = item.content.trim();
    }
  }

  const mode: JournalMode =
    typeof item.mode === "string" && VALID_JOURNAL_MODES.has(item.mode as JournalMode)
      ? (item.mode as JournalMode)
      : "examen";

  const rawMood = item.mood ?? item.consolation_desolation;
  const mood: ConsolationState | undefined =
    typeof rawMood === "string" && VALID_MOODS.has(rawMood as ConsolationState)
      ? (rawMood as ConsolationState)
      : undefined;

  const date =
    typeof item.date === "string" && !Number.isNaN(Date.parse(item.date))
      ? item.date
      : new Date().toISOString();

  const directorGuidance =
    typeof item.directorGuidance === "string" && item.directorGuidance.trim()
      ? item.directorGuidance.trim()
      : sections.guidance;

  return {
    id: typeof item.id === "string" && item.id ? item.id : createId("journal"),
    date,
    updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : undefined,
    mode,
    title: typeof item.title === "string" && item.title.trim() ? item.title.trim() : undefined,
    mood,
    sections,
    directorGuidance,
    followsDirectionSession: Boolean(item.followsDirectionSession ?? item.sessionDate),
  };
}

function normalizeLegacyTemptationLogs(raw: unknown): TemptationLog[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const results: TemptationLog[] = [];
  for (const item of raw) {
    if (typeof item === "string") {
      const parsed = new Date(item);
      if (!Number.isNaN(parsed.getTime())) {
        results.push({
          id: createId("tempt"),
          timestamp: item,
          hour: parsed.getHours(),
        });
      }
    } else if (item && typeof item === "object") {
      const rec = item as Record<string, unknown>;
      const ts = typeof rec.timestamp === "string" ? rec.timestamp : null;
      const parsed = ts ? new Date(ts) : null;
      if (ts && parsed && !Number.isNaN(parsed.getTime())) {
        results.push({
          id: typeof rec.id === "string" && rec.id ? rec.id : createId("tempt"),
          timestamp: ts,
          hour: typeof rec.hour === "number" ? rec.hour : parsed.getHours(),
          note: typeof rec.note === "string" && rec.note.trim() ? rec.note.trim() : undefined,
        });
      }
    }
  }
  return results;
}

function normalizeLegacyGraveEvents(raw: unknown): GraveSinAlertEvent[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const results: GraveSinAlertEvent[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") {
      continue;
    }
    const rec = item as Record<string, unknown>;
    const ts =
      typeof rec.committed_at === "string"
        ? rec.committed_at
        : typeof rec.timestamp === "string"
          ? rec.timestamp
          : new Date().toISOString();

    results.push({
      id: typeof rec.id === "string" && rec.id ? rec.id : createId("grave"),
      sinId: typeof rec.sinId === "string" ? rec.sinId : undefined,
      timestamp: ts,
      resolved: Boolean(rec.resolved),
    });
  }
  return results;
}

function normalizeLegacyExamenDraft(raw: unknown): ExamenDraft | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const rec = raw as Record<string, unknown>;
  const responses: Record<string, ExamenResponse> = {};

  for (const [questionId, value] of Object.entries(rec)) {
    if (!value || typeof value !== "object") {
      continue;
    }
    const entry = value as Record<string, unknown>;
    const rawSeverity = entry.severity ?? entry.type;
    if (!rawSeverity) {
      continue;
    }
    responses[questionId] = {
      questionId,
      severity: normalizeLegacySeverity(rawSeverity),
      count:
        typeof entry.count === "number" && Number.isFinite(entry.count)
          ? Math.max(1, Math.round(entry.count))
          : 1,
      frequencyNote: typeof entry.frequencyNote === "string" ? entry.frequencyNote : undefined,
      circumstances: typeof entry.circumstances === "string" ? entry.circumstances : undefined,
      note: typeof entry.note === "string" ? entry.note : undefined,
    };
  }

  if (Object.keys(responses).length === 0) {
    return null;
  }

  return {
    updatedAt: new Date().toISOString(),
    presetId: "full",
    responses,
  };
}

function normalizeLegacySettings(raw: unknown): SettingsState | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const legacy = raw as Record<string, unknown>;
  const has30 = Boolean(legacy.confession30DayReminder);
  const has60 = Boolean(legacy.confession60DayReminder);

  const rawTime = legacy.dailyExamenTime as Record<string, unknown> | undefined;
  const hour =
    rawTime && typeof rawTime.hour === "number" && rawTime.hour >= 0 && rawTime.hour <= 23
      ? Math.floor(rawTime.hour)
      : defaultSettings.dailyExamenTime.hour;
  const minute =
    rawTime && typeof rawTime.minute === "number" && rawTime.minute >= 0 && rawTime.minute <= 59
      ? Math.floor(rawTime.minute)
      : defaultSettings.dailyExamenTime.minute;

  return {
    ...defaultSettings,
    confessionCadenceDays: has30 ? 30 : has60 ? 60 : defaultSettings.confessionCadenceDays,
    confessionReminderEnabled:
      typeof legacy.confessionReminderEnabled === "boolean"
        ? legacy.confessionReminderEnabled
        : has30 || has60,
    graveSinReminderEnabled:
      typeof legacy.graveSinReminderEnabled === "boolean"
        ? legacy.graveSinReminderEnabled
        : Boolean(legacy.mortalSinReminders),
    dailyExamenReminder: Boolean(legacy.dailyExamenReminder),
    dailyExamenTime: { hour, minute },
  };
}

/**
 * Automatic, idempotent one-time migration from v1 `@confessio/*` AsyncStorage keys
 * into v2 `@confessitron/*` keys. Returns true if legacy data was migrated.
 */
export async function migrateLegacyConfessioData(): Promise<boolean> {
  try {
    const alreadyDone = await storage.get<boolean>(storageKeys.migrationV2Done, false);
    if (alreadyDone) {
      return false;
    }

    const [
      rawLastConfession,
      legacySins,
      legacyGraveEvents,
      legacyJournal,
      legacyRecurringSins,
      legacyTemptations,
      legacyDraft,
      legacySettings,
    ] = await Promise.all([
      AsyncStorage.getItem(legacyStorageKeys.lastConfessionDate),
      storage.get<unknown[] | null>(legacyStorageKeys.sinList, null),
      storage.get<unknown[] | null>(legacyStorageKeys.mortalSinEvents, null),
      storage.get<unknown[] | null>(legacyStorageKeys.journalEntries, null),
      storage.get<string | null>(legacyStorageKeys.recurringSinsNote, null),
      storage.get<unknown[] | null>(legacyStorageKeys.temptationLogs, null),
      storage.get<Record<string, unknown> | null>(legacyStorageKeys.examenDraft, null),
      storage.get<Record<string, unknown> | null>(legacyStorageKeys.settings, null),
    ]);

    const writes: Promise<void>[] = [];
    let migratedAny = false;

    // 1. Last confession date (handle both JSON-quoted ISO string and raw ISO string)
    if (rawLastConfession) {
      let parsedDate: string | null = null;
      try {
        const parsed = JSON.parse(rawLastConfession) as unknown;
        if (typeof parsed === "string" && !Number.isNaN(Date.parse(parsed))) {
          parsedDate = parsed;
        }
      } catch {
        if (!Number.isNaN(Date.parse(rawLastConfession))) {
          parsedDate = rawLastConfession;
        }
      }

      if (parsedDate) {
        const existing = await storage.get<string | null>(storageKeys.lastConfessionDate, null);
        if (!existing) {
          writes.push(storage.set(storageKeys.lastConfessionDate, parsedDate));
          migratedAny = true;
        }
      }
    }

    // 2. Sin list (`type -> severity`)
    if (Array.isArray(legacySins) && legacySins.length > 0) {
      const existing = await storage.get<SinEntry[]>(storageKeys.sinList, []);
      if (existing.length === 0) {
        const migratedSins = legacySins
          .map(normalizeLegacySinEntry)
          .filter((entry): entry is SinEntry => entry !== null);
        if (migratedSins.length > 0) {
          writes.push(storage.set(storageKeys.sinList, migratedSins));
          migratedAny = true;
        }
      }
    }

    // 3. Grave sin alert events (drops legacy sin_description for privacy)
    if (Array.isArray(legacyGraveEvents) && legacyGraveEvents.length > 0) {
      const existing = await storage.get<GraveSinAlertEvent[]>(storageKeys.graveSinEvents, []);
      if (existing.length === 0) {
        const migratedEvents = normalizeLegacyGraveEvents(legacyGraveEvents);
        if (migratedEvents.length > 0) {
          writes.push(storage.set(storageKeys.graveSinEvents, migratedEvents));
          migratedAny = true;
        }
      }
    }

    // 4. Journal entries (stringified JSON `content` -> structured `sections`)
    if (Array.isArray(legacyJournal) && legacyJournal.length > 0) {
      const existing = await storage.get<JournalEntry[]>(storageKeys.journalEntries, []);
      if (existing.length === 0) {
        const migratedJournal = legacyJournal
          .map(normalizeLegacyJournalEntry)
          .filter((entry): entry is JournalEntry => entry !== null);
        if (migratedJournal.length > 0) {
          writes.push(storage.set(storageKeys.journalEntries, migratedJournal));
          migratedAny = true;
        }
      }
    }

    // 5. Habitual sins note (`recurring_sins -> habitual_sins`)
    if (typeof legacyRecurringSins === "string" && legacyRecurringSins.trim().length > 0) {
      const existing = await storage.get<string>(storageKeys.habitualSins, "");
      if (!existing) {
        writes.push(storage.set(storageKeys.habitualSins, legacyRecurringSins));
        migratedAny = true;
      }
    }

    // 6. Temptation logs (`string[] -> TemptationLog[]`)
    if (Array.isArray(legacyTemptations) && legacyTemptations.length > 0) {
      const existing = await storage.get<TemptationLog[]>(storageKeys.temptationLogs, []);
      if (existing.length === 0) {
        const migratedLogs = normalizeLegacyTemptationLogs(legacyTemptations);
        if (migratedLogs.length > 0) {
          writes.push(storage.set(storageKeys.temptationLogs, migratedLogs));
          migratedAny = true;
        }
      }
    }

    // 7. Examen draft
    if (legacyDraft) {
      const existing = await storage.get<ExamenDraft | null>(storageKeys.examenDraft, null);
      if (!existing) {
        const migratedDraft = normalizeLegacyExamenDraft(legacyDraft);
        if (migratedDraft) {
          writes.push(storage.set(storageKeys.examenDraft, migratedDraft));
          migratedAny = true;
        }
      }
    }

    // 8. Settings flags
    if (legacySettings) {
      const existing = await storage.get<Partial<SettingsState> | null>(storageKeys.settings, null);
      if (!existing) {
        const migratedSettings = normalizeLegacySettings(legacySettings);
        if (migratedSettings) {
          writes.push(storage.set(storageKeys.settings, migratedSettings));
          migratedAny = true;
        }
      }
    }

    await Promise.all(writes);
    await storage.set(storageKeys.migrationV2Done, true);
    return migratedAny;
  } catch (error) {
    warnDev("Legacy @confessio migration failed", error);
    return false;
  }
}

function cleanupStrayExportFiles(): void {
  if (isWeb) {
    return;
  }
  const candidates: Array<{ dir: typeof Paths.document | typeof Paths.cache; name: string }> = [
    { dir: Paths.document, name: "confessio-journal.txt" },
    { dir: Paths.cache, name: "confessio-journal.txt" },
    { dir: Paths.cache, name: "confessitron-journal.md" },
  ];

  for (const candidate of candidates) {
    try {
      const file = new File(candidate.dir, candidate.name);
      if (file.exists) {
        file.delete();
      }
    } catch (error) {
      warnDev(`Failed to clean up stray export file "${candidate.name}"`, error);
    }
  }
}

/**
 * Permanently removes all `@confessitron/*` keys, legacy `@confessio/*` keys,
 * all valid SecureStore keys, and any stray exported journal files on disk.
 */
export async function clearAllStorage(): Promise<void> {
  const keysToRemove = [
    ...Object.values(storageKeys),
    ...Object.values(legacyStorageKeys),
  ];

  try {
    await AsyncStorage.multiRemove(keysToRemove);
  } catch (error) {
    warnDev("AsyncStorage.multiRemove failed during clearAllStorage", error);
  }

  await Promise.all(
    Object.values(secureStorageKeys).map((key) => storage.removeSecure(key)),
  );

  cleanupStrayExportFiles();
}
