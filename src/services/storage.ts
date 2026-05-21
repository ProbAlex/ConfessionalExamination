import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const isWeb = Platform.OS === "web";

const secureGet = async (key: string): Promise<string | null> => {
  if (isWeb) {
    return AsyncStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
};

const secureSet = async (key: string, value: string): Promise<void> => {
  if (isWeb) {
    await AsyncStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
};

const secureDelete = async (key: string): Promise<void> => {
  if (isWeb) {
    await AsyncStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
};

const jsonParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export const storage = {
  async get<T>(key: string, fallback: T): Promise<T> {
    try {
      const rawValue = await AsyncStorage.getItem(key);
      return jsonParse(rawValue, fallback);
    } catch {
      return fallback;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      return;
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      return;
    }
  },

  async getSecure<T>(key: string, fallback: T): Promise<T> {
    try {
      const rawValue = await secureGet(key);
      return jsonParse(rawValue, fallback);
    } catch {
      return fallback;
    }
  },

  async setSecure<T>(key: string, value: T): Promise<void> {
    try {
      await secureSet(key, JSON.stringify(value));
    } catch {
      return;
    }
  },

  async removeSecure(key: string): Promise<void> {
    try {
      await secureDelete(key);
    } catch {
      return;
    }
  },

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
      await secureDelete("@confessio/journal_entries");
    } catch {
      return;
    }
  },
};

export const storageKeys = {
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