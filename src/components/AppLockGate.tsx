import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type AppStateStatus,
} from "react-native";
import { BlurView } from "expo-blur";
import { FullWindowOverlay } from "react-native-screens";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Lock, ShieldCheck } from "lucide-react-native";

import { BrandEmblem } from "@/components/BrandEmblem";
import { Button } from "@/components/Button";
import { useAppStore } from "@/context/AppStoreContext";
import { authenticateUser, getBiometricCapability } from "@/services/security";
import { layout, radii, spacing, useTheme } from "@/theme";

export interface AppLockGateProps {
  children: React.ReactNode;
}

function normalizeAppState(state: string | null | undefined): AppStateStatus {
  if (
    state === "active" ||
    state === "background" ||
    state === "inactive" ||
    state === "extension" ||
    state === "unknown"
  ) {
    return state;
  }
  return "active";
}

export function AppLockGate({ children }: AppLockGateProps) {
  const { settings, triggerHaptic } = useAppStore();
  const { colors, type } = useTheme();
  const insets = useSafeAreaInsets();

  const canUseBiometricLock = Platform.OS !== "web";

  const [isLocked, setIsLocked] = useState<boolean>(
    () => canUseBiometricLock && settings.appLockEnabled,
  );
  const [appState, setAppState] = useState<AppStateStatus>(() =>
    normalizeAppState(AppState.currentState),
  );
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [capabilityLabel, setCapabilityLabel] = useState<string>(
    Platform.OS === "ios" ? "Face ID / Passcode" : "Biometrics / Passcode",
  );

  const mountedRef = useRef(true);
  const isAuthenticatingRef = useRef(false);
  const backgroundedAtRef = useRef<number | null>(null);
  const hasAutoPromptedRef = useRef(false);
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Inspect device capability for helpful subtitle copy.
  useEffect(() => {
    if (!canUseBiometricLock) {
      return;
    }
    let active = true;
    void getBiometricCapability().then((cap) => {
      if (active && cap.available && cap.label) {
        setCapabilityLabel(cap.label);
      }
    });
    return () => {
      active = false;
    };
  }, [canUseBiometricLock, settings.appLockEnabled]);

  // If App Lock is turned off in Settings, guarantee the gate unlocks immediately.
  useEffect(() => {
    if (!settings.appLockEnabled) {
      setIsLocked(false);
      setAuthNotice(null);
      hasAutoPromptedRef.current = false;
    }
  }, [settings.appLockEnabled]);

  const handleUnlock = useCallback(async () => {
    if (!canUseBiometricLock || isAuthenticatingRef.current) {
      return;
    }

    isAuthenticatingRef.current = true;
    setIsAuthenticating(true);
    setAuthNotice(null);

    try {
      const result = await authenticateUser("Unlock Confessitron");
      if (!mountedRef.current) {
        return;
      }

      if (result.success) {
        triggerHaptic("success");
        setIsLocked(false);
        setAuthNotice(null);
        hasAutoPromptedRef.current = false;
        AccessibilityInfo.announceForAccessibility("Confessitron unlocked.");
      } else if (
        result.error === "not_enrolled" ||
        result.error === "passcode_not_set" ||
        result.error === "not_available"
      ) {
        setAuthNotice(
          "Device passcode or biometrics are disabled in Device Settings. Re-enable a device passcode in Settings to unlock Confessitron.",
        );
      } else {
        setAuthNotice("Authentication was not completed. Tap below to try again.");
      }
    } finally {
      isAuthenticatingRef.current = false;
      if (mountedRef.current) {
        setIsAuthenticating(false);
      }
    }
  }, [canUseBiometricLock, triggerHaptic]);

  // Auto-prompt once whenever locked while the app is active (cold mount or foreground resume).
  useEffect(() => {
    if (
      canUseBiometricLock &&
      isLocked &&
      appState === "active" &&
      !hasAutoPromptedRef.current
    ) {
      hasAutoPromptedRef.current = true;
      void handleUnlock();
    }
  }, [appState, canUseBiometricLock, handleUnlock, isLocked]);

  // Track background transitions for grace-period relocking and app-switcher shielding.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      setAppState(nextState);

      if (nextState === "background") {
        backgroundedAtRef.current = Date.now();
        const currentSettings = settingsRef.current;
        if (
          canUseBiometricLock &&
          currentSettings.appLockEnabled &&
          currentSettings.appLockGraceSeconds === 0 &&
          !isAuthenticatingRef.current
        ) {
          // Lock immediately on background when grace === 0 so private content never flashes on resume.
          hasAutoPromptedRef.current = false;
          setAuthNotice(null);
          setIsLocked(true);
        }
        return;
      }

      if (nextState === "active" && backgroundedAtRef.current !== null) {
        const bgAt = backgroundedAtRef.current;
        backgroundedAtRef.current = null;

        const currentSettings = settingsRef.current;
        if (
          canUseBiometricLock &&
          currentSettings.appLockEnabled &&
          !isAuthenticatingRef.current
        ) {
          const elapsedSeconds = (Date.now() - bgAt) / 1000;
          if (elapsedSeconds >= currentSettings.appLockGraceSeconds) {
            hasAutoPromptedRef.current = false;
            setAuthNotice(null);
            setIsLocked(true);
          }
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [canUseBiometricLock]);

  const showPrivacyCurtain =
    settings.hideInAppSwitcher &&
    appState !== "active" &&
    !isLocked &&
    !isAuthenticating;

  const isContentObscured = isLocked || showPrivacyCurtain;

  const overlayContent = isLocked ? (
    <View
      accessibilityViewIsModal
      style={[
        StyleSheet.absoluteFill,
        styles.lockScreen,
        {
          backgroundColor: colors.bgCanvas,
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.xl,
          paddingLeft: insets.left + spacing.lg,
          paddingRight: insets.right + spacing.lg,
        },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.lockScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.lockCard}>
          <BrandEmblem size={88} />

        <View style={styles.lockHeaderGroup}>
          <View
            style={[
              styles.lockPill,
              {
                backgroundColor: colors.bgTintPrimary,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Lock size={14} color={colors.accentPrimary} strokeWidth={2.2} />
            <Text style={[type.badge, { color: colors.accentPrimary }]}>
              App Lock Active
            </Text>
          </View>

          <Text
            accessibilityRole="header"
            style={[
              type.screenTitle,
              styles.centeredText,
              { color: colors.textPrimary },
            ]}
          >
            Confessitron is locked
          </Text>

          <Text
            style={[
              type.body,
              styles.centeredText,
              { color: colors.textSecondary },
            ]}
          >
            Authenticate with {capabilityLabel} to access your private examination
            and notes.
          </Text>
        </View>

        {authNotice ? (
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.noticeBox,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text
              style={[
                type.subhead,
                styles.centeredText,
                { color: colors.textSecondary },
              ]}
            >
              {authNotice}
            </Text>
          </View>
        ) : null}

        <View style={styles.actionWrap}>
          <Button
            title={`Unlock with ${capabilityLabel}`}
            variant="primary"
            size="lg"
            fullWidth
            loading={isAuthenticating}
            onPress={() => {
              void handleUnlock();
            }}
            icon={
              <ShieldCheck
                size={20}
                color={colors.onAccentFill}
                strokeWidth={2.2}
              />
            }
            accessibilityLabel={`Unlock with ${capabilityLabel}`}
          />
        </View>
        </View>
      </ScrollView>
    </View>
  ) : showPrivacyCurtain ? (
    <View
      accessibilityViewIsModal
      accessibilityLabel="Confessitron privacy shield active"
      style={[
        StyleSheet.absoluteFill,
        styles.curtainContainer,
        {
          backgroundColor:
            Platform.OS === "ios" ? "transparent" : colors.bgCanvas,
        },
      ]}
    >
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={95}
          tint={colors.scheme === "dark" ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View
        style={[
          styles.curtainBadge,
          {
            backgroundColor: colors.bgSurface,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <BrandEmblem size={72} />
        <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
          Confessitron
        </Text>
        <Text style={[type.caption, { color: colors.textSecondary }]}>
          Private on this device
        </Text>
      </View>
    </View>
  ) : null;

  return (
    <View style={styles.root}>
      <View
        style={styles.root}
        accessibilityElementsHidden={isContentObscured}
        importantForAccessibility={
          isContentObscured ? "no-hide-descendants" : "auto"
        }
      >
        {children}
      </View>

      {Platform.OS === "web" ? (
        overlayContent
      ) : Platform.OS === "ios" && typeof FullWindowOverlay === "function" ? (
        isContentObscured ? (
          <FullWindowOverlay>{overlayContent}</FullWindowOverlay>
        ) : null
      ) : (
        <Modal
          visible={isContentObscured}
          transparent
          animationType="none"
          statusBarTranslucent
          supportedOrientations={[
            "portrait",
            "portrait-upside-down",
            "landscape",
            "landscape-left",
            "landscape-right",
          ]}
          onRequestClose={() => {
            if (isLocked) {
              void handleUnlock();
            }
          }}
        >
          {overlayContent}
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  curtainContainer: {
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  curtainBadge: {
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  lockScreen: {
    zIndex: 1000,
  },
  lockScrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  lockCard: {
    width: "100%",
    maxWidth: Math.min(420, layout.maxContentWidth),
    alignItems: "center",
    gap: spacing.xl,
  },
  lockHeaderGroup: {
    alignItems: "center",
    gap: spacing.sm,
  },
  lockPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    marginBottom: spacing.xs,
  },
  centeredText: {
    textAlign: "center",
  },
  noticeBox: {
    width: "100%",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  actionWrap: {
    width: "100%",
  },
});
