import { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AlertCircle, Delete, Lock, ShieldAlert, ShieldCheck, X } from "lucide-react-native";

import { layout, radii, shadows, spacing, useTheme } from "@/theme";

export type PinPromptMode = "set" | "verify" | "confirm_disable";

export interface PinPromptModalProps {
  visible: boolean;
  mode: PinPromptMode;
  title: string;
  subtitle?: string;
  errorMessage?: string | null;
  onSubmit: (pin: string) => void | Promise<void>;
  onCancel: () => void;
  onForgotPin?: () => void | Promise<void>;
  forgotPinLabel?: string;
}

const PIN_LENGTH = 4;
const KEYPAD_ROWS: readonly (readonly string[])[] = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

export function PinPromptModal({
  visible,
  mode,
  title,
  subtitle,
  errorMessage,
  onSubmit,
  onCancel,
  onForgotPin,
  forgotPinLabel = "Forgot PIN? Verify with Device Passcode",
}: PinPromptModalProps) {
  const { colors, type } = useTheme();
  const insets = useSafeAreaInsets();

  const [pin, setPin] = useState("");
  const [firstPin, setFirstPin] = useState<string | null>(null);
  const [step, setStep] = useState<"enter" | "confirm">("enter");
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Reset modal flow whenever visibility or mode changes
  useEffect(() => {
    setPin("");
    setFirstPin(null);
    setStep("enter");
    setLocalError(null);
    setIsSubmitting(false);
  }, [visible, mode]);

  // Clear entered digits and announce whenever parent passes a fresh error
  useEffect(() => {
    if (visible && errorMessage) {
      setPin("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => undefined
      );
      AccessibilityInfo.announceForAccessibility(errorMessage);
    }
  }, [visible, errorMessage]);

  const submitPin = useCallback(
    async (completedPin: string) => {
      setIsSubmitting(true);
      try {
        await onSubmit(completedPin);
      } finally {
        if (mountedRef.current) {
          setIsSubmitting(false);
          setPin("");
        }
      }
    },
    [onSubmit]
  );

  const handleDigitPress = useCallback(
    (digit: string) => {
      if (isSubmitting || pin.length >= PIN_LENGTH) {
        return;
      }

      Haptics.selectionAsync().catch(() => undefined);
      setLocalError(null);

      const nextPin = pin + digit;
      if (nextPin.length < PIN_LENGTH) {
        setPin(nextPin);
        return;
      }

      if (mode === "set" && step === "enter") {
        setFirstPin(nextPin);
        setStep("confirm");
        setPin("");
        AccessibilityInfo.announceForAccessibility("Confirm your 4-digit PIN.");
        return;
      }

      if (mode === "set" && step === "confirm") {
        if (nextPin !== firstPin) {
          const mismatch = "PINs did not match. Enter your new 4-digit PIN again.";
          setLocalError(mismatch);
          setFirstPin(null);
          setStep("enter");
          setPin("");
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
            () => undefined
          );
          AccessibilityInfo.announceForAccessibility(mismatch);
          return;
        }
      }

      setPin(nextPin);
      void submitPin(nextPin);
    },
    [firstPin, isSubmitting, mode, pin, step, submitPin]
  );

  const handleBackspace = useCallback(() => {
    if (isSubmitting || pin.length === 0) {
      return;
    }
    Haptics.selectionAsync().catch(() => undefined);
    setLocalError(null);
    setPin((prev) => prev.slice(0, -1));
  }, [isSubmitting, pin.length]);

  const handleCancel = useCallback(() => {
    if (isSubmitting) {
      return;
    }
    onCancel();
  }, [isSubmitting, onCancel]);

  const isConfirmStep = mode === "set" && step === "confirm";
  const displayTitle = isConfirmStep ? "Confirm PIN" : title;
  const displaySubtitle = isConfirmStep
    ? "Re-enter your 4-digit PIN to confirm."
    : subtitle;
  const activeError = localError ?? errorMessage ?? null;

  const headerIconColor =
    mode === "confirm_disable" ? colors.statusDanger : colors.accentPrimary;
  const headerMedallionBg =
    mode === "confirm_disable" ? colors.bgTintDanger : colors.bgTintPrimary;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleCancel}
      supportedOrientations={[
        "portrait",
        "portrait-upside-down",
        "landscape",
        "landscape-left",
        "landscape-right",
      ]}
    >
      <View
        style={[
          styles.scrim,
          {
            backgroundColor: colors.overlayScrim,
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + spacing.md,
            paddingLeft: insets.left + spacing.md,
            paddingRight: insets.right + spacing.md,
          },
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View
            accessibilityViewIsModal
            style={[
              styles.card,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
                boxShadow: shadows.overlay,
              },
            ]}
          >
            <View style={styles.topRow}>
              {mode === "set" ? (
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {isConfirmStep ? "Step 2 of 2" : "Step 1 of 2"}
                </Text>
              ) : (
                <View />
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close PIN prompt"
                accessibilityState={{ disabled: isSubmitting }}
                disabled={isSubmitting}
                onPress={handleCancel}
                style={({ pressed }) => [
                  styles.closeButton,
                  {
                    backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                    opacity: isSubmitting ? 0.45 : pressed ? 0.72 : 1,
                  },
                ]}
              >
                <X size={20} color={colors.textSecondary} strokeWidth={2.2} />
              </Pressable>
            </View>

            <View style={styles.header}>
              <View
                style={[
                  styles.iconMedallion,
                  {
                    backgroundColor: headerMedallionBg,
                    borderColor: colors.borderSubtle,
                  },
                ]}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {mode === "set" ? (
                  <ShieldCheck size={24} color={headerIconColor} strokeWidth={2} />
                ) : mode === "confirm_disable" ? (
                  <ShieldAlert size={24} color={headerIconColor} strokeWidth={2} />
                ) : (
                  <Lock size={24} color={headerIconColor} strokeWidth={2} />
                )}
              </View>

              <Text
                accessibilityRole="header"
                style={[type.cardTitle, styles.title, { color: colors.textPrimary }]}
              >
                {displayTitle}
              </Text>

              {displaySubtitle ? (
                <Text
                  style={[type.subhead, styles.subtitle, { color: colors.textSecondary }]}
                >
                  {displaySubtitle}
                </Text>
              ) : null}
            </View>

            <View
              accessible
              accessibilityRole="text"
              accessibilityLabel={`${pin.length} of ${PIN_LENGTH} digits entered`}
              accessibilityLiveRegion="polite"
              style={styles.dotsRow}
            >
              {isSubmitting ? (
                <ActivityIndicator
                  size="small"
                  color={colors.accentPrimary}
                  accessibilityLabel="Verifying PIN"
                />
              ) : (
                Array.from({ length: PIN_LENGTH }).map((_, index) => {
                  const filled = index < pin.length;
                  return (
                    <View
                      key={index}
                      style={[
                        styles.dot,
                        {
                          backgroundColor: filled
                            ? colors.accentPrimary
                            : colors.bgSurfaceSubtle,
                          borderColor: activeError
                            ? colors.statusDanger
                            : filled
                              ? colors.accentPrimary
                              : colors.borderInteractive,
                        },
                      ]}
                    />
                  );
                })
              )}
            </View>

            {activeError ? (
              <View
                accessibilityLiveRegion="assertive"
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.bgTintDanger,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <AlertCircle
                  size={16}
                  color={colors.statusDanger}
                  strokeWidth={2.2}
                />
                <Text
                  style={[
                    type.caption,
                    styles.errorText,
                    { color: colors.statusDanger },
                  ]}
                >
                  {activeError}
                </Text>
              </View>
            ) : (
              <View style={styles.errorSpacer} />
            )}

            <View style={styles.keypad}>
              {KEYPAD_ROWS.map((row) => (
                <View key={row.join("-")} style={styles.keypadRow}>
                  {row.map((digit) => (
                    <Pressable
                      key={digit}
                      accessibilityRole="button"
                      accessibilityLabel={digit}
                      accessibilityState={{ disabled: isSubmitting }}
                      disabled={isSubmitting}
                      onPress={() => handleDigitPress(digit)}
                      style={({ pressed }) => [
                        styles.digitKey,
                        {
                          backgroundColor: pressed
                            ? colors.bgTintPrimary
                            : colors.bgSurfaceSubtle,
                          borderColor: colors.borderSubtle,
                          opacity: isSubmitting ? 0.45 : pressed ? 0.8 : 1,
                          transform: [{ scale: pressed && !isSubmitting ? 0.96 : 1 }],
                        },
                      ]}
                    >
                      <Text
                        style={[
                          type.screenTitle,
                          styles.digitText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {digit}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ))}

              <View style={styles.keypadRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                  accessibilityState={{ disabled: isSubmitting }}
                  disabled={isSubmitting}
                  onPress={handleCancel}
                  style={({ pressed }) => [
                    styles.utilityKey,
                    {
                      backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                      opacity: isSubmitting ? 0.45 : pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <Text style={[type.subhead, { color: colors.textSecondary, fontWeight: "600" }]}>
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="0"
                  accessibilityState={{ disabled: isSubmitting }}
                  disabled={isSubmitting}
                  onPress={() => handleDigitPress("0")}
                  style={({ pressed }) => [
                    styles.digitKey,
                    {
                      backgroundColor: pressed
                        ? colors.bgTintPrimary
                        : colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                      opacity: isSubmitting ? 0.45 : pressed ? 0.8 : 1,
                      transform: [{ scale: pressed && !isSubmitting ? 0.96 : 1 }],
                    },
                  ]}
                >
                  <Text
                    style={[
                      type.screenTitle,
                      styles.digitText,
                      { color: colors.textPrimary },
                    ]}
                  >
                    0
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Delete last digit"
                  accessibilityState={{ disabled: isSubmitting || pin.length === 0 }}
                  disabled={isSubmitting || pin.length === 0}
                  onPress={handleBackspace}
                  style={({ pressed }) => [
                    styles.utilityKey,
                    {
                      backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                      opacity:
                        isSubmitting || pin.length === 0 ? 0.35 : pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <Delete size={24} color={colors.textPrimary} strokeWidth={2} />
                </Pressable>
              </View>
            </View>

            {mode !== "set" && onForgotPin ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={forgotPinLabel}
                accessibilityState={{ disabled: isSubmitting }}
                disabled={isSubmitting}
                onPress={() => {
                  void onForgotPin();
                }}
                style={({ pressed }) => [
                  {
                    marginTop: spacing.lg,
                    minHeight: layout.minTouchTarget,
                    paddingHorizontal: spacing.md,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: isSubmitting ? 0.45 : pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    type.subhead,
                    { color: colors.accentPrimary, fontWeight: "600", textAlign: "center" },
                  ]}
                >
                  {forgotPinLabel}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  closeButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    marginRight: -spacing.sm,
  },
  header: {
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  iconMedallion: {
    width: 52,
    height: 52,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  title: {
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    minHeight: 28,
    marginBottom: spacing.md,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  errorText: {
    flexShrink: 1,
    textAlign: "center",
  },
  errorSpacer: {
    height: spacing.md,
  },
  keypad: {
    alignItems: "center",
    gap: spacing.md,
  },
  keypadRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
  },
  digitKey: {
    width: 68,
    height: 68,
    minWidth: 56,
    minHeight: 56,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  digitText: {
    fontVariant: ["tabular-nums"],
  },
  utilityKey: {
    width: 68,
    height: 68,
    minWidth: 56,
    minHeight: 56,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
});
