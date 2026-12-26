/// <reference types="jest" />
import "@testing-library/react-native";

jest.mock("@react-native-async-storage/async-storage", () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => store.get(key) ?? null),
      setItem: jest.fn(async (key: string, value: string) => {
        store.set(key, value);
      }),
      removeItem: jest.fn(async (key: string) => {
        store.delete(key);
      }),
      multiRemove: jest.fn(async (keys: string[]) => {
        keys.forEach((k) => store.delete(k));
      }),
      clear: jest.fn(async () => {
        store.clear();
      }),
      getAllKeys: jest.fn(async () => Array.from(store.keys())),
    },
  };
});

jest.mock("expo-secure-store", () => {
  const secure = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: "WHEN_UNLOCKED_THIS_DEVICE_ONLY",
    getItemAsync: jest.fn(async (key: string) => secure.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, val: string) => {
      if (!/^[A-Za-z0-9._-]+$/.test(key)) {
        throw new Error(`Invalid key provided to SecureStore: ${key}`);
      }
      secure.set(key, val);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      if (!/^[A-Za-z0-9._-]+$/.test(key)) {
        throw new Error(`Invalid key provided to SecureStore: ${key}`);
      }
      secure.delete(key);
    }),
  };
});

jest.mock("expo-crypto", () => ({
  CryptoDigestAlgorithm: { SHA256: "SHA-256" },
  getRandomBytesAsync: jest.fn(async (length: number) =>
    new Uint8Array(Array.from({ length }, (_, i) => (i + 7) % 256))
  ),
  digestStringAsync: jest.fn(async (_alg: string, input: string) => {
    // Simple deterministic mock digest for tests
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
    }
    return `mocksha256_${hash.toString(16).padStart(8, "0")}_${input.length}`;
  }),
}));

jest.mock("expo-haptics", () => ({
  ImpactFeedbackStyle: { Light: "Light", Medium: "Medium", Heavy: "Heavy" },
  NotificationFeedbackType: { Success: "Success", Warning: "Warning", Error: "Error" },
  selectionAsync: jest.fn(async () => undefined),
  impactAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
}));

jest.mock("expo-local-authentication", () => ({
  AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
  hasHardwareAsync: jest.fn(async () => true),
  isEnrolledAsync: jest.fn(async () => true),
  supportedAuthenticationTypesAsync: jest.fn(async () => [2]),
  authenticateAsync: jest.fn(async () => ({ success: true })),
}));

jest.mock("expo-screen-capture", () => ({
  preventScreenCaptureAsync: jest.fn(async () => undefined),
  allowScreenCaptureAsync: jest.fn(async () => undefined),
}));

jest.mock("expo-brightness", () => ({
  getBrightnessAsync: jest.fn(async () => 0.7),
  setBrightnessAsync: jest.fn(async () => undefined),
}));

jest.mock("expo-keep-awake", () => ({
  activateKeepAwakeAsync: jest.fn(async () => undefined),
  deactivateKeepAwake: jest.fn(async () => undefined),
}));

jest.mock("expo-notifications", () => ({
  AndroidImportance: { DEFAULT: 3, HIGH: 4 },
  AndroidNotificationVisibility: { PRIVATE: 0, PUBLIC: 1, SECRET: -1 },
  SchedulableTriggerInputTypes: { DAILY: "daily", DATE: "date", CALENDAR: "calendar" },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(async () => ({ status: "granted" })),
  requestPermissionsAsync: jest.fn(async () => ({ status: "granted" })),
  scheduleNotificationAsync: jest.fn(async () => "notif-id-1"),
  cancelScheduledNotificationAsync: jest.fn(async () => undefined),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

jest.mock("expo-sharing", () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));

jest.mock("expo-file-system", () => {
  const mockDelete = jest.fn();
  const mockWrite = jest.fn();
  return {
    Paths: { cache: "file:///mock-cache/", document: "file:///mock-doc/" },
    File: jest.fn().mockImplementation((_base: string, name: string) => ({
      uri: `file:///mock-cache/${name}`,
      exists: true,
      write: mockWrite,
      delete: mockDelete,
    })),
  };
});

jest.mock("expo-application", () => ({
  nativeApplicationVersion: "2.0.0",
  nativeBuildVersion: "1",
}));

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: {
    expoConfig: { version: "2.0.0" },
  },
}));
