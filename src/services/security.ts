import { Platform } from "react-native";
import * as Crypto from "expo-crypto";
import * as LocalAuthentication from "expo-local-authentication";
import * as ScreenCapture from "expo-screen-capture";

import { secureStorageKeys, storage } from "@/services/storage";

const isWeb = Platform.OS === "web";
const SCREEN_CAPTURE_KEY = "confessitron_privacy_shield";
const KID_PIN_HASH_PREFIX = "confessitron:kid-pin:v1";

const warnDev = (context: string, error: unknown): void => {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn(`[Confessitron:security] ${context}`, error);
  }
};

export interface BiometricCapability {
  available: boolean;
  label: string;
}

export interface AuthenticationResult {
  success: boolean;
  error?: string;
}

/**
 * Inspects device biometric and passcode capabilities.
 * Returns a user-facing label such as "Face ID", "Touch ID", "Biometrics", or "Device Passcode".
 */
export async function getBiometricCapability(): Promise<BiometricCapability> {
  if (isWeb) {
    return { available: false, label: "Device Passcode" };
  }

  try {
    const [hasHardware, isEnrolled, supportedTypes] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);

    if (hasHardware && isEnrolled) {
      if (Platform.OS === "ios") {
        if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          return { available: true, label: "Face ID" };
        }
        if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          return { available: true, label: "Touch ID" };
        }
      }
      return { available: true, label: "Biometrics" };
    }

    if (typeof LocalAuthentication.getEnrolledLevelAsync === "function") {
      const level = await LocalAuthentication.getEnrolledLevelAsync();
      const noneLevel = LocalAuthentication.SecurityLevel?.NONE ?? 0;
      if (level > noneLevel) {
        return { available: true, label: "Device Passcode" };
      }
    }

    return { available: false, label: "Device Passcode" };
  } catch (error) {
    warnDev("getBiometricCapability failed", error);
    return { available: false, label: "Biometrics" };
  }
}

/**
 * Prompts biometric authentication with automatic device passcode fallback
 * (`disableDeviceFallback: false`).
 */
export async function authenticateUser(promptMessage: string): Promise<AuthenticationResult> {
  if (isWeb) {
    return { success: false, error: "not_available" };
  }

  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: promptMessage.trim() || "Unlock Confessitron",
      cancelLabel: "Cancel",
      fallbackLabel: "Use Passcode",
      disableDeviceFallback: false,
    });

    if (result.success) {
      return { success: true };
    }
    return { success: false, error: result.error };
  } catch (error) {
    warnDev("authenticateUser failed", error);
    return { success: false, error: "unknown" };
  }
}

// ─── Parent Kid-Mode PIN (Salted SHA-256 Hash in SecureStore) ────────────────
// Uses one-way SHA-256 hashing (NOT encryption), keeping the app 100% exempt
// under Apple's ITSAppUsesNonExemptEncryption = false declaration.

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hashPin(pin: string, saltHex: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${KID_PIN_HASH_PREFIX}:${saltHex}:${pin}`,
  );
}

/** Stores a salted SHA-256 hash of the Parent Kid-Mode PIN in SecureStore. */
export async function setKidModePin(pin: string): Promise<void> {
  const normalized = pin.trim();
  if (normalized.length < 4) {
    throw new Error("PIN must be at least 4 characters.");
  }

  const saltBytes = await Crypto.getRandomBytesAsync(16);
  const saltHex = bytesToHex(saltBytes);
  const digest = await hashPin(normalized, saltHex);

  await Promise.all([
    storage.setSecureString(secureStorageKeys.kidPinSalt, saltHex),
    storage.setSecureString(secureStorageKeys.kidPinHash, digest),
  ]);
}

/** Verifies a candidate PIN against the salted SHA-256 digest in SecureStore. */
export async function verifyKidModePin(pin: string): Promise<boolean> {
  const normalized = pin.trim();
  if (!normalized) {
    return false;
  }

  try {
    const [saltHex, storedHash] = await Promise.all([
      storage.getSecureString(secureStorageKeys.kidPinSalt),
      storage.getSecureString(secureStorageKeys.kidPinHash),
    ]);

    if (!saltHex || !storedHash) {
      return false;
    }

    const candidateHash = await hashPin(normalized, saltHex);
    return constantTimeEqual(candidateHash, storedHash);
  } catch (error) {
    warnDev("verifyKidModePin failed", error);
    return false;
  }
}

/** Removes the stored Parent Kid-Mode PIN hash and salt from SecureStore. */
export async function clearKidModePin(): Promise<void> {
  await Promise.all([
    storage.removeSecure(secureStorageKeys.kidPinHash),
    storage.removeSecure(secureStorageKeys.kidPinSalt),
  ]);
}

/** Returns true if a Parent Kid-Mode PIN is configured on this device. */
export async function hasKidModePin(): Promise<boolean> {
  try {
    const [saltHex, storedHash] = await Promise.all([
      storage.getSecureString(secureStorageKeys.kidPinSalt),
      storage.getSecureString(secureStorageKeys.kidPinHash),
    ]);
    return Boolean(saltHex && storedHash);
  } catch (error) {
    warnDev("hasKidModePin failed", error);
    return false;
  }
}

// ─── Screenshot & App Switcher Protection ────────────────────────────────────

/**
 * Enables or disables OS-level screenshot and screen recording prevention.
 * Graceful no-op on web.
 */
export async function applyScreenshotProtection(enabled: boolean): Promise<void> {
  if (isWeb) {
    return;
  }

  try {
    if (enabled) {
      await ScreenCapture.preventScreenCaptureAsync(SCREEN_CAPTURE_KEY);
    } else {
      await ScreenCapture.allowScreenCaptureAsync(SCREEN_CAPTURE_KEY);
    }
  } catch (error) {
    warnDev(`applyScreenshotProtection(${String(enabled)}) failed`, error);
  }
}

/**
 * Enables or disables the iOS native app-switcher privacy blur overlay when supported.
 * Graceful no-op on Android (which uses FLAG_SECURE via preventScreenCaptureAsync) and web.
 */
export async function applyAppSwitcherProtection(enabled: boolean): Promise<void> {
  if (Platform.OS !== "ios") {
    return;
  }

  try {
    if (enabled && typeof ScreenCapture.enableAppSwitcherProtectionAsync === "function") {
      await ScreenCapture.enableAppSwitcherProtectionAsync(0.85);
    } else if (!enabled && typeof ScreenCapture.disableAppSwitcherProtectionAsync === "function") {
      await ScreenCapture.disableAppSwitcherProtectionAsync();
    }
  } catch (error) {
    warnDev(`applyAppSwitcherProtection(${String(enabled)}) failed`, error);
  }
}
