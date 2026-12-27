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
  SecurityLevel: { NONE: 0, SECRET: 1, BIOMETRIC_WEAK: 2, BIOMETRIC_STRONG: 3 },
  hasHardwareAsync: jest.fn(async () => true),
  isEnrolledAsync: jest.fn(async () => true),
  getEnrolledLevelAsync: jest.fn(async () => 3),
  supportedAuthenticationTypesAsync: jest.fn(async () => [2]),
  authenticateAsync: jest.fn(async () => ({ success: true })),
}));

jest.mock("expo-screen-capture", () => ({
  preventScreenCaptureAsync: jest.fn(async () => undefined),
  allowScreenCaptureAsync: jest.fn(async () => undefined),
  enableAppSwitcherProtectionAsync: jest.fn(async () => undefined),
  disableAppSwitcherProtectionAsync: jest.fn(async () => undefined),
}));

jest.mock("expo-blur", () => {
  const ReactActual = require("react") as typeof import("react");
  const { View } = require("react-native") as typeof import("react-native");
  return {
    BlurView: ({ children, ...props }: { children?: React.ReactNode }) =>
      ReactActual.createElement(View, props, children),
  };
});

jest.mock("expo-brightness", () => ({
  isAvailableAsync: jest.fn(async () => true),
  getBrightnessAsync: jest.fn(async () => 0.7),
  setBrightnessAsync: jest.fn(async () => undefined),
  restoreSystemBrightnessAsync: jest.fn(async () => undefined),
}));

jest.mock("react-native-reanimated", () => {
  const { View, Text, ScrollView } = require("react-native") as typeof import("react-native");
  return {
    __esModule: true,
    default: {
      View,
      Text,
      ScrollView,
      createAnimatedComponent: (Comp: unknown) => Comp,
    },
    View,
    Text,
    ScrollView,
    Easing: {
      linear: (t: number) => t,
      ease: (t: number) => t,
      sin: (t: number) => t,
      inOut: (fn: (t: number) => number) => fn,
      in: (fn: (t: number) => number) => fn,
      out: (fn: (t: number) => number) => fn,
    },
    useSharedValue: <T,>(initial: T) => ({ value: initial }),
    useAnimatedStyle: (updater: () => Record<string, unknown>) => updater(),
    withTiming: <T,>(toValue: T) => toValue,
    withSpring: <T,>(toValue: T) => toValue,
    withRepeat: <T,>(val: T) => val,
    withSequence: <T,>(...vals: T[]) => vals[vals.length - 1],
    cancelAnimation: jest.fn(),
  };
});

jest.mock("expo-keep-awake", () => ({
  activateKeepAwakeAsync: jest.fn(async () => undefined),
  deactivateKeepAwake: jest.fn(async () => undefined),
}));

jest.mock("expo-notifications", () => ({
  AndroidImportance: { DEFAULT: 3, HIGH: 4 },
  AndroidNotificationVisibility: { PRIVATE: 0, PUBLIC: 1, SECRET: -1 },
  IosAuthorizationStatus: {
    NOT_DETERMINED: 0,
    DENIED: 1,
    AUTHORIZED: 2,
    PROVISIONAL: 3,
    EPHEMERAL: 4,
  },
  SchedulableTriggerInputTypes: {
    DAILY: "daily",
    WEEKLY: "weekly",
    DATE: "date",
    CALENDAR: "calendar",
  },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(async () => ({ status: "granted" })),
  requestPermissionsAsync: jest.fn(async () => ({ status: "granted" })),
  scheduleNotificationAsync: jest.fn(async () => "notif-id-1"),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  cancelScheduledNotificationAsync: jest.fn(async () => undefined),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  getLastNotificationResponse: jest.fn(() => null),
  clearLastNotificationResponse: jest.fn(),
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
  nativeApplicationVersion: "3.1.1",
  nativeBuildVersion: "1",
}));

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: {
    expoConfig: { version: "3.1.1" },
  },
}));

jest.mock("expo-status-bar", () => ({
  StatusBar: () => null,
}));

jest.mock("@react-native-community/datetimepicker", () => {
  const ReactActual = require("react") as typeof import("react");
  const { View } = require("react-native") as typeof import("react-native");
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) =>
      ReactActual.createElement(View, { testID: "mock-datetimepicker", ...props }),
  };
});
