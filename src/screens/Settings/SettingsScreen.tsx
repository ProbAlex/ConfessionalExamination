import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  AppState,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { format } from "date-fns";
import * as Application from "expo-application";
import Constants from "expo-constants";
import {
  AlertTriangle,
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { BrandEmblem } from "@/components/BrandEmblem";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { PinPromptModal } from "@/components/PinPromptModal";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import {
  useAppStore,
  type GranularClearTarget,
} from "@/context/AppStoreContext";
import type { RootStackParamList } from "@/navigation/types";
import {
  exportJournalFile,
  parseLocalDateOrIso,
} from "@/services/domain";
import {
  getNotificationPermissionStatus,
  requestNotificationPermissionsOnOptIn,
  type NotificationPermissionState,
} from "@/services/notifications";
import {
  authenticateUser,
  clearKidModePin,
  getBiometricCapability,
  setKidModePin,
  verifyKidModePin,
  type BiometricCapability,
} from "@/services/security";
import { layout, radii, spacing, useTheme } from "@/theme";
import {
  TRADITION_LIST,
  getActOfContritionVariants,
  getRitesForTradition,
  getTraditionProfile,
} from "@/traditions";
import type {
  ConfessionCadenceDays,
  ReadingScale,
  ThemeMode,
  TraditionId,
  VocationPackId,
} from "@/types";

const PRIVACY_POLICY_URL =
  "https://probalex.github.io/ConfessionalExamination/privacy.html";
const SUPPORT_FAQ_URL =
  "https://probalex.github.io/ConfessionalExamination/support.html";

const VOCATION_OPTIONS: ReadonlyArray<{ id: VocationPackId; label: string }> = [
  { id: "single", label: "Single" },
  { id: "married", label: "Married" },
  { id: "parent", label: "Parent" },
  { id: "teen_student", label: "Teen / Student" },
  { id: "clergy_religious", label: "Clergy / Religious" },
];

const AUTO_LOCK_DELAY_OPTIONS: ReadonlyArray<{
  value: 0 | 60 | 300;
  label: string;
}> = [
  { value: 0, label: "Immediately" },
  { value: 60, label: "1 min" },
  { value: 300, label: "5 min" },
];

const CADENCE_OPTIONS: ReadonlyArray<{
  value: ConfessionCadenceDays;
  label: string;
}> = [
  { value: 14, label: "14d" },
  { value: 30, label: "30d" },
  { value: 45, label: "45d" },
  { value: 60, label: "60d" },
  { value: 365, label: "1 yr" },
];

const THEME_OPTIONS: ReadonlyArray<{ value: ThemeMode; label: string }> = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "oled", label: "Pure Black" },
];

const READING_SCALE_OPTIONS: ReadonlyArray<{
  value: ReadingScale;
  label: string;
}> = [
  { value: "standard", label: "Standard" },
  { value: "large", label: "Large" },
  { value: "extra_large", label: "Extra Large" },
];

const EXAMEN_VIEW_OPTIONS: ReadonlyArray<{
  value: "checklist" | "cards";
  label: string;
}> = [
  { value: "checklist", label: "Checklist" },
  { value: "cards", label: "Guided Cards" },
];

type PinFlow =
  | { kind: "none" }
  | { kind: "set_new"; title: string; subtitle: string }
  | { kind: "verify_for_change" }
  | { kind: "verify_for_remove" }
  | {
      kind: "verify_for_action";
      title: string;
      subtitle: string;
      onVerified: () => void | Promise<void>;
    };

type ReminderToggleKey =
  | "confessionReminderEnabled"
  | "graveSinReminderEnabled"
  | "dailyExamenReminder"
  | "penanceReminderEnabled";

function showConfirmation(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void | Promise<void>,
  destructive = false,
): void {
  if (Platform.OS === "web") {
    const confirmed =
      typeof window !== "undefined" && typeof window.confirm === "function"
        ? window.confirm(`${title}\n\n${message}`)
        : true;
    if (confirmed) {
      void onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    {
      text: confirmLabel,
      style: destructive ? "destructive" : "default",
      onPress: () => {
        void onConfirm();
      },
    },
  ]);
}

function showNotice(title: string, message: string): void {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && typeof window.alert === "function") {
      window.alert(`${title}\n\n${message}`);
    }
    return;
  }
  Alert.alert(title, message);
}

function formatReminderClock(hour: number, minute: number): string {
  const sample = new Date();
  sample.setHours(
    Math.max(0, Math.min(23, Math.floor(hour))),
    Math.max(0, Math.min(59, Math.floor(minute))),
    0,
    0,
  );
  return format(sample, "h:mm a");
}

function buildTimeDate(hour: number, minute: number): Date {
  const date = new Date();
  date.setHours(
    Math.max(0, Math.min(23, Math.floor(hour))),
    Math.max(0, Math.min(59, Math.floor(minute))),
    0,
    0,
  );
  return date;
}

interface SwitchRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
}

function SwitchRow({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
}: SwitchRowProps) {
  const { colors, type } = useTheme();
  return (
    <View style={styles.switchRow}>
      <View style={styles.switchTextCol}>
        <Text
          style={[
            type.bodyStrong,
            { color: disabled ? colors.textTertiary : colors.textPrimary },
          ]}
        >
          {label}
        </Text>
        {description ? (
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            {description}
          </Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        accessibilityLabel={label}
        trackColor={{
          false: colors.borderInteractive,
          true: colors.accentFill,
        }}
        thumbColor={Platform.OS === "ios" ? undefined : colors.onAccentFill}
        ios_backgroundColor={colors.bgSurfaceSubtle}
      />
    </View>
  );
}

function RowDivider() {
  const { colors } = useTheme();
  return (
    <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
  );
}

export function SettingsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList, "Settings">>();
  const { colors, type } = useTheme();
  const {
    settings,
    lastConfessionDate,
    sinList,
    temptationLogs,
    examenDraft,
    journalEntries,
    updateSettings,
    setLastConfessionDate,
    clearGranularData,
    clearAllAppData,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const profile = useMemo(
    () => getTraditionProfile(settings.tradition),
    [settings.tradition],
  );
  const availableRites = useMemo(
    () => getRitesForTradition(settings.tradition),
    [settings.tradition],
  );
  const availableContritionPrayers = useMemo(
    () => getActOfContritionVariants(settings.tradition),
    [settings.tradition],
  );

  // Live hardware & OS permission states
  const [biometric, setBiometric] = useState<BiometricCapability>({
    available: false,
    label: Platform.OS === "ios" ? "Face ID / Passcode" : "Biometrics / Passcode",
  });
  const [notifPermission, setNotifPermission] =
    useState<NotificationPermissionState>("undetermined");

  // Interactive pickers
  const [showConfessionDatePicker, setShowConfessionDatePicker] = useState(false);
  const [showExamenTimePicker, setShowExamenTimePicker] = useState(false);
  const [webDateInput, setWebDateInput] = useState("");

  // PIN Guard Modal state
  const [pinFlow, setPinFlow] = useState<PinFlow>({ kind: "none" });
  const [pinError, setPinError] = useState<string | null>(null);

  // Export & Danger Zone state
  const [isExporting, setIsExporting] = useState(false);
  const [dangerZoneExpanded, setDangerZoneExpanded] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isClearingAll, setIsClearingAll] = useState(false);

  const refreshSystemCapabilities = useCallback(async () => {
    const [bio, perm] = await Promise.all([
      getBiometricCapability(),
      getNotificationPermissionStatus(),
    ]);
    setBiometric(bio);
    setNotifPermission(perm);
  }, []);

  useEffect(() => {
    void refreshSystemCapabilities();

    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void refreshSystemCapabilities();
      }
    });

    return () => {
      sub.remove();
    };
  }, [refreshSystemCapabilities]);

  // ─── Parent PIN Guard Helper ──────────────────────────────────────────────

  const guardWithParentPin = useCallback(
    (title: string, subtitle: string, action: () => void | Promise<void>) => {
      if (settings.kidModeEnabled && settings.hasKidModePin) {
        setPinError(null);
        setPinFlow({
          kind: "verify_for_action",
          title,
          subtitle,
          onVerified: action,
        });
        return;
      }
      void action();
    },
    [settings.hasKidModePin, settings.kidModeEnabled],
  );

  const handlePinSubmit = useCallback(
    async (enteredPin: string) => {
      setPinError(null);

      if (pinFlow.kind === "set_new") {
        try {
          await setKidModePin(enteredPin);
          await updateSettings({ hasKidModePin: true });
          setPinFlow({ kind: "none" });
          triggerHaptic("success");
          showToast("Parent PIN saved");
        } catch {
          setPinError("Could not save PIN. Please try again.");
        }
        return;
      }

      const valid = await verifyKidModePin(enteredPin);
      if (!valid) {
        setPinError("Incorrect PIN. Please try again.");
        return;
      }

      if (pinFlow.kind === "verify_for_change") {
        triggerHaptic("selection");
        setPinFlow({
          kind: "set_new",
          title: "Set New Parent PIN",
          subtitle: "Choose a new 4-digit PIN for parent controls.",
        });
        return;
      }

      if (pinFlow.kind === "verify_for_remove") {
        await clearKidModePin();
        await updateSettings({ hasKidModePin: false });
        setPinFlow({ kind: "none" });
        triggerHaptic("success");
        showToast("Parent PIN removed");
        return;
      }

      if (pinFlow.kind === "verify_for_action") {
        const nextAction = pinFlow.onVerified;
        setPinFlow({ kind: "none" });
        triggerHaptic("success");
        await nextAction();
      }
    },
    [pinFlow, showToast, triggerHaptic, updateSettings],
  );

  const handleForgotPin = useCallback(async () => {
    setPinError(null);
    const auth = await authenticateUser("Verify your identity to reset the Parent PIN");
    if (!auth.success) {
      setPinError(auth.error ?? "Device authentication was not completed.");
      return;
    }

    await clearKidModePin();
    await updateSettings({ hasKidModePin: false });
    triggerHaptic("success");

    if (pinFlow.kind === "verify_for_change") {
      setPinFlow({
        kind: "set_new",
        title: "Set New Parent PIN",
        subtitle: "Your previous PIN was reset. Choose a new 4-digit PIN.",
      });
      return;
    }

    if (pinFlow.kind === "verify_for_action") {
      const nextAction = pinFlow.onVerified;
      setPinFlow({ kind: "none" });
      showToast("Parent PIN reset via device authentication");
      await nextAction();
      return;
    }

    setPinFlow({ kind: "none" });
    showToast("Parent PIN removed via device authentication");
  }, [pinFlow, showToast, triggerHaptic, updateSettings]);

  // ─── Section 1 Handlers: Tradition, Rite, Contrition, Vocations, Date ─────

  const handleSelectTradition = useCallback(
    (traditionId: TraditionId) => {
      if (traditionId === settings.tradition) {
        return;
      }
      guardWithParentPin(
        "Parent PIN Required",
        "Enter your Parent PIN to switch liturgical tradition.",
        async () => {
          const nextProfile = getTraditionProfile(traditionId);
          triggerHaptic("selection");
          await updateSettings({
            tradition: traditionId,
            riteVariantId: nextProfile.defaultRiteVariantId,
            actOfContritionId: nextProfile.defaultActOfContritionId,
          });
          showToast(`Switched to ${nextProfile.name}`);
        },
      );
    },
    [guardWithParentPin, settings.tradition, showToast, triggerHaptic, updateSettings],
  );

  const handleToggleVocation = useCallback(
    (vocationId: VocationPackId) => {
      triggerHaptic("selection");
      const currentSet = new Set<VocationPackId>(settings.enabledVocations);
      currentSet.add("general");
      if (currentSet.has(vocationId)) {
        currentSet.delete(vocationId);
      } else {
        currentSet.add(vocationId);
      }
      void updateSettings({ enabledVocations: Array.from(currentSet) });
    },
    [settings.enabledVocations, triggerHaptic, updateSettings],
  );

  const parsedLastConfession = useMemo(
    () => parseLocalDateOrIso(lastConfessionDate),
    [lastConfessionDate],
  );

  const handleConfessionDateChange = useCallback(
    (event: DateTimePickerEvent, selectedDate?: Date) => {
      if (Platform.OS === "android") {
        setShowConfessionDatePicker(false);
      }
      if (event.type === "dismissed" || !selectedDate) {
        return;
      }
      const clamped =
        selectedDate.getTime() > Date.now() ? new Date() : selectedDate;
      triggerHaptic("selection");
      void setLastConfessionDate(clamped.toISOString());
    },
    [setLastConfessionDate, triggerHaptic],
  );

  const handleWebApplyConfessionDate = useCallback(() => {
    const parsed = parseLocalDateOrIso(webDateInput.trim());
    if (!parsed) {
      showNotice("Invalid Date", "Please enter a valid date in YYYY-MM-DD format.");
      return;
    }
    if (parsed.getTime() > Date.now()) {
      showNotice("Future Date", "Last confession date cannot be in the future.");
      return;
    }
    void setLastConfessionDate(parsed.toISOString());
    setShowConfessionDatePicker(false);
    showToast("Last confession date updated");
  }, [setLastConfessionDate, showToast, webDateInput]);

  const handleClearLastConfession = useCallback(() => {
    triggerHaptic("selection");
    setShowConfessionDatePicker(false);
    void setLastConfessionDate(null);
    showToast("Last confession date cleared");
  }, [setLastConfessionDate, showToast, triggerHaptic]);

  // ─── Section 2 Handlers: Kid Mode & Parent PIN ────────────────────────────

  const handleToggleKidMode = useCallback(
    (nextValue: boolean) => {
      if (nextValue) {
        triggerHaptic("selection");
        void updateSettings({ kidModeEnabled: true });
        return;
      }
      guardWithParentPin(
        "Parent PIN Required",
        "Enter your Parent PIN to turn off Children / First Confession Mode.",
        async () => {
          triggerHaptic("selection");
          await updateSettings({ kidModeEnabled: false });
        },
      );
    },
    [guardWithParentPin, triggerHaptic, updateSettings],
  );

  // ─── Section 3 Handlers: Security & App Lock ──────────────────────────────

  const handleToggleAppLock = useCallback(
    async (nextValue: boolean) => {
      const capability = await getBiometricCapability();
      setBiometric(capability);

      if (!capability.available) {
        showNotice(
          "Device Lock Unavailable",
          Platform.OS === "web"
            ? "Biometric and passcode app lock is available on iOS and Android devices."
            : "Set up Face ID, Touch ID, biometrics, or a device passcode in your device settings to enable App Lock.",
        );
        return;
      }

      const authResult = await authenticateUser(
        nextValue
          ? "Verify your identity to enable App Lock"
          : "Verify your identity to turn off App Lock",
      );

      if (!authResult.success) {
        return;
      }

      triggerHaptic("success");
      await updateSettings({ appLockEnabled: nextValue });
    },
    [triggerHaptic, updateSettings],
  );

  // ─── Section 4 Handlers: Notifications & Examen Time ──────────────────────

  const handleToggleReminder = useCallback(
    async (key: ReminderToggleKey, nextValue: boolean) => {
      if (!nextValue) {
        triggerHaptic("selection");
        await updateSettings({ [key]: false });
        return;
      }

      const currentStatus = await getNotificationPermissionStatus();
      setNotifPermission(currentStatus);

      if (currentStatus === "unavailable") {
        showNotice(
          "Notifications Unavailable",
          "Scheduled local reminders are unavailable on this device right now.",
        );
        return;
      }

      if (currentStatus !== "granted") {
        const granted = await requestNotificationPermissionsOnOptIn();
        const refreshed = await getNotificationPermissionStatus();
        setNotifPermission(refreshed);
        if (!granted) {
          showNotice(
            "Notifications Disabled",
            "Enable notifications in your device settings to receive gentle prayer reminders.",
          );
          return;
        }
      }

      triggerHaptic("selection");
      await updateSettings({ [key]: true });
    },
    [triggerHaptic, updateSettings],
  );

  const handleExamenTimeChange = useCallback(
    (event: DateTimePickerEvent, selectedDate?: Date) => {
      if (Platform.OS === "android") {
        setShowExamenTimePicker(false);
      }
      if (event.type === "dismissed" || !selectedDate) {
        return;
      }
      triggerHaptic("selection");
      void updateSettings({
        dailyExamenTime: {
          hour: selectedDate.getHours(),
          minute: selectedDate.getMinutes(),
        },
      });
    },
    [triggerHaptic, updateSettings],
  );

  const handleAdjustExamenMinutesWeb = useCallback(
    (deltaMinutes: number) => {
      const total =
        (settings.dailyExamenTime.hour * 60 +
          settings.dailyExamenTime.minute +
          deltaMinutes +
          1440) %
        1440;
      const hour = Math.floor(total / 60);
      const minute = total % 60;
      void updateSettings({ dailyExamenTime: { hour, minute } });
    },
    [settings.dailyExamenTime.hour, settings.dailyExamenTime.minute, updateSettings],
  );

  // ─── Section 7 Handlers: Export, Danger Zone, External Links ──────────────

  const handleExportJournal = useCallback(() => {
    showConfirmation(
      "Export Spiritual Journal?",
      "This creates a readable Markdown (.md) copy of your private reflections and opens your device's share sheet or download dialog. Only save or share it somewhere you trust.",
      "Export (.md)",
      async () => {
        setIsExporting(true);
        try {
          const result = await exportJournalFile(journalEntries);
          if (result.ok) {
            triggerHaptic("success");
            showToast("Journal exported as Markdown");
          } else {
            showNotice(
              "Export Unavailable",
              result.reason ?? "Could not export journal right now.",
            );
          }
        } finally {
          setIsExporting(false);
        }
      },
    );
  }, [journalEntries, showToast, triggerHaptic]);

  const handleToggleDangerZone = useCallback(() => {
    if (dangerZoneExpanded) {
      triggerHaptic("selection");
      setDangerZoneExpanded(false);
      return;
    }
    guardWithParentPin(
      "Parent PIN Required",
      "Enter your Parent PIN to open Manage Local Data.",
      () => {
        triggerHaptic("selection");
        setDangerZoneExpanded(true);
      },
    );
  }, [dangerZoneExpanded, guardWithParentPin, triggerHaptic]);

  const handleGranularClear = useCallback(
    (target: GranularClearTarget, label: string, detail: string) => {
      showConfirmation(
        `${label}?`,
        detail,
        label,
        async () => {
          await clearGranularData(target);
          triggerHaptic("warning");
          showToast(`${label} completed`);
        },
        true,
      );
    },
    [clearGranularData, showToast, triggerHaptic],
  );

  const handleEraseAllData = useCallback(async () => {
    if (deleteConfirmText.trim() !== "DELETE" || isClearingAll) {
      return;
    }
    setIsClearingAll(true);
    try {
      await clearAllAppData();
      setDeleteConfirmText("");
      setDangerZoneExpanded(false);
      triggerHaptic("warning");
      showToast("All local data erased");
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } finally {
      setIsClearingAll(false);
    }
  }, [
    clearAllAppData,
    deleteConfirmText,
    isClearingAll,
    navigation,
    showToast,
    triggerHaptic,
  ]);

  const handleOpenExternalUrl = useCallback(async (url: string, label: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      showNotice("Could Not Open Link", `Unable to open ${label} right now.`);
    }
  }, []);

  const handleOpenSystemSettings = useCallback(async () => {
    try {
      await Linking.openSettings();
    } catch {
      showNotice(
        "Open Device Settings",
        "Open your device Settings app and enable notifications for Confessitron.",
      );
    }
  }, []);

  // Version & build metadata
  const appVersion =
    Application.nativeApplicationVersion ??
    Constants.expoConfig?.version ??
    "2.0.0";
  const appBuild = Application.nativeBuildVersion;
  const versionDisplay = appBuild
    ? `Version ${appVersion} (${appBuild})`
    : `Version ${appVersion}`;

  const notificationBadge = useMemo(() => {
    switch (notifPermission) {
      case "granted":
        return { label: "Notifications Allowed", tone: "success" as const };
      case "denied":
        return { label: "Blocked in Device Settings", tone: "warning" as const };
      case "undetermined":
        return { label: "Permission Not Requested", tone: "neutral" as const };
      case "unavailable":
        return { label: "Mobile Only", tone: "neutral" as const };
    }
  }, [notifPermission]);

  const formattedLastConfession = parsedLastConfession
    ? format(parsedLastConfession, "MMMM d, yyyy")
    : "Not set";

  const formattedExamenTime = formatReminderClock(
    settings.dailyExamenTime.hour,
    settings.dailyExamenTime.minute,
  );

  const modalHeader = (
    <View
      style={[
        styles.modalHeader,
        {
          borderBottomColor: colors.borderSubtle,
          backgroundColor: colors.bgCanvas,
        },
      ]}
    >
      <Text
        accessibilityRole="header"
        style={[type.screenTitle, { color: colors.textPrimary }]}
      >
        Settings
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close Settings"
        accessibilityState={{ disabled: false }}
        onPress={() => {
          triggerHaptic("selection");
          navigation.goBack();
        }}
        style={({ pressed }) => [
          styles.closeButton,
          {
            backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
            opacity: pressed ? 0.72 : 1,
          },
        ]}
      >
        <X size={22} color={colors.textPrimary} strokeWidth={2.2} />
      </Pressable>
    </View>
  );

  const pinModalProps = useMemo(() => {
    switch (pinFlow.kind) {
      case "set_new":
        return {
          visible: true,
          mode: "set" as const,
          title: pinFlow.title,
          subtitle: pinFlow.subtitle,
        };
      case "verify_for_change":
        return {
          visible: true,
          mode: "verify" as const,
          title: "Enter Current PIN",
          subtitle: "Verify your current Parent PIN before choosing a new one.",
        };
      case "verify_for_remove":
        return {
          visible: true,
          mode: "confirm_disable" as const,
          title: "Remove Parent PIN",
          subtitle: "Enter your current PIN to remove the parent lock.",
        };
      case "verify_for_action":
        return {
          visible: true,
          mode: "verify" as const,
          title: pinFlow.title,
          subtitle: pinFlow.subtitle,
        };
      case "none":
        return {
          visible: false,
          mode: "verify" as const,
          title: "",
          subtitle: undefined,
        };
    }
  }, [pinFlow]);

  return (
    <Screen
      scrollable={true}
      edges={["top", "bottom", "left", "right"]}
      keyboardAvoiding={true}
      contentPaddingBottom={spacing.xxl * 2}
      header={modalHeader}
    >
      {/* ─── SECTION 1: TRADITION & LITURGICAL PROFILE ──────────────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Tradition & Liturgical Profile"
          subtitle={profile.subtitle}
        />

        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            {/* Tradition Selector Pills */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Christian Tradition
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Christian tradition"
                style={styles.pillWrap}
              >
                {TRADITION_LIST.map((tradition) => {
                  const selected = settings.tradition === tradition.id;
                  return (
                    <Pressable
                      key={tradition.id}
                      accessibilityRole="radio"
                      accessibilityLabel={tradition.name}
                      accessibilityState={{ selected }}
                      onPress={() => handleSelectTradition(tradition.id)}
                      style={({ pressed }) => [
                        styles.pillOption,
                        {
                          backgroundColor: selected
                            ? colors.accentFill
                            : colors.bgSurfaceSubtle,
                          borderColor: selected
                            ? colors.accentFill
                            : colors.borderSubtle,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          type.subhead,
                          {
                            color: selected
                              ? colors.onAccentFill
                              : colors.textPrimary,
                            fontWeight: selected ? "700" : "500",
                          },
                        ]}
                      >
                        {tradition.shortName}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <RowDivider />

            {/* Rite / Absolution Form Selector */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Rite / Absolution Form
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Rite or absolution form"
                style={styles.radioList}
              >
                {availableRites.map((rite) => {
                  const selected = settings.riteVariantId === rite.id;
                  return (
                    <Pressable
                      key={rite.id}
                      accessibilityRole="radio"
                      accessibilityLabel={`${rite.title}. ${rite.subtitle}`}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        void updateSettings({ riteVariantId: rite.id });
                      }}
                      style={({ pressed }) => [
                        styles.radioRow,
                        {
                          backgroundColor: selected
                            ? colors.bgTintPrimary
                            : colors.bgCanvas,
                          borderColor: selected
                            ? colors.accentPrimary
                            : colors.borderSubtle,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <View style={styles.radioTextCol}>
                        <Text
                          style={[
                            type.bodyStrong,
                            {
                              color: selected
                                ? colors.accentPrimary
                                : colors.textPrimary,
                            },
                          ]}
                        >
                          {rite.title}
                        </Text>
                        <Text style={[type.caption, { color: colors.textSecondary }]}>
                          {rite.subtitle}
                        </Text>
                      </View>
                      {selected ? (
                        <Check
                          size={18}
                          color={colors.accentPrimary}
                          strokeWidth={2.4}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <RowDivider />

            {/* Preferred Act of Contrition Selector */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Preferred Act of Contrition
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Preferred Act of Contrition"
                style={styles.radioList}
              >
                {availableContritionPrayers.map((prayer) => {
                  const selected = settings.actOfContritionId === prayer.id;
                  return (
                    <Pressable
                      key={prayer.id}
                      accessibilityRole="radio"
                      accessibilityLabel={
                        prayer.subtitle
                          ? `${prayer.title}. ${prayer.subtitle}`
                          : prayer.title
                      }
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        void updateSettings({ actOfContritionId: prayer.id });
                      }}
                      style={({ pressed }) => [
                        styles.radioRow,
                        {
                          backgroundColor: selected
                            ? colors.bgTintPrimary
                            : colors.bgCanvas,
                          borderColor: selected
                            ? colors.accentPrimary
                            : colors.borderSubtle,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <View style={styles.radioTextCol}>
                        <Text
                          style={[
                            type.bodyStrong,
                            {
                              color: selected
                                ? colors.accentPrimary
                                : colors.textPrimary,
                            },
                          ]}
                        >
                          {prayer.title}
                        </Text>
                        {prayer.subtitle ? (
                          <Text
                            style={[type.caption, { color: colors.textSecondary }]}
                          >
                            {prayer.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      {selected ? (
                        <Check
                          size={18}
                          color={colors.accentPrimary}
                          strokeWidth={2.4}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <RowDivider />

            {/* State of Life / Vocation Packs Multi-Select Chips */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                State of Life / Vocation Packs
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Select any vocation packs to tailor your Examination of Conscience.
              </Text>
              <View style={styles.pillWrap}>
                {VOCATION_OPTIONS.map((vocation) => {
                  const checked = settings.enabledVocations.includes(vocation.id);
                  return (
                    <Pressable
                      key={vocation.id}
                      accessibilityRole="checkbox"
                      accessibilityLabel={vocation.label}
                      accessibilityState={{ checked }}
                      onPress={() => handleToggleVocation(vocation.id)}
                      style={({ pressed }) => [
                        styles.pillOption,
                        {
                          backgroundColor: checked
                            ? colors.bgTintPrimary
                            : colors.bgSurfaceSubtle,
                          borderColor: checked
                            ? colors.accentPrimary
                            : colors.borderSubtle,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      {checked ? (
                        <Check
                          size={14}
                          color={colors.accentPrimary}
                          strokeWidth={2.4}
                        />
                      ) : null}
                      <Text
                        style={[
                          type.subhead,
                          {
                            color: checked
                              ? colors.accentPrimary
                              : colors.textPrimary,
                            fontWeight: checked ? "600" : "500",
                          },
                        ]}
                      >
                        {vocation.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <RowDivider />

            {/* Last Confession Date Row with DateTimePicker + Clear */}
            <View style={styles.subGroup}>
              <View style={styles.inlineRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Last Confession Date: ${formattedLastConfession}`}
                  accessibilityHint="Opens date picker to set or backdate your last confession"
                  accessibilityState={{ expanded: showConfessionDatePicker }}
                  onPress={() => {
                    triggerHaptic("selection");
                    if (Platform.OS === "web" && !showConfessionDatePicker) {
                      setWebDateInput(
                        parsedLastConfession
                          ? format(parsedLastConfession, "yyyy-MM-dd")
                          : format(new Date(), "yyyy-MM-dd"),
                      );
                    }
                    setShowConfessionDatePicker((prev) => !prev);
                  }}
                  style={({ pressed }) => [
                    styles.interactiveValueRow,
                    { opacity: pressed ? 0.72 : 1 },
                  ]}
                >
                  <Calendar
                    size={18}
                    color={colors.accentPrimary}
                    strokeWidth={2}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  />
                  <View style={styles.radioTextCol}>
                    <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                      Last Confession Date
                    </Text>
                    <Text style={[type.subhead, { color: colors.accentPrimary }]}>
                      {formattedLastConfession}
                    </Text>
                  </View>
                </Pressable>

                {lastConfessionDate ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Clear last confession date"
                    accessibilityState={{ disabled: false }}
                    onPress={handleClearLastConfession}
                    style={({ pressed }) => [
                      styles.clearPillButton,
                      {
                        backgroundColor: colors.bgSurfaceSubtle,
                        borderColor: colors.borderSubtle,
                        opacity: pressed ? 0.72 : 1,
                      },
                    ]}
                  >
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      Clear
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              {showConfessionDatePicker ? (
                Platform.OS === "web" ? (
                  <View
                    style={[
                      styles.pickerBox,
                      {
                        backgroundColor: colors.bgCanvas,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      Enter date (YYYY-MM-DD):
                    </Text>
                    <View style={styles.webInputRow}>
                      <TextInput
                        value={webDateInput}
                        onChangeText={setWebDateInput}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={colors.textTertiary}
                        autoCorrect={false}
                        importantForAutofill="no"
                        accessibilityLabel="Last confession date in YYYY-MM-DD format"
                        style={[
                          type.body,
                          styles.webInput,
                          {
                            backgroundColor: colors.bgSurface,
                            borderColor: colors.borderSubtle,
                            color: colors.textPrimary,
                          },
                        ]}
                      />
                      <Button
                        title="Apply"
                        size="sm"
                        onPress={handleWebApplyConfessionDate}
                      />
                    </View>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.pickerBox,
                      {
                        backgroundColor: colors.bgCanvas,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <DateTimePicker
                      value={parsedLastConfession ?? new Date()}
                      mode="date"
                      maximumDate={new Date()}
                      display={Platform.OS === "ios" ? "inline" : "default"}
                      themeVariant={colors.scheme}
                      accentColor={colors.accentPrimary}
                      onChange={handleConfessionDateChange}
                    />
                    {Platform.OS === "ios" ? (
                      <Button
                        title="Done"
                        size="sm"
                        variant="secondary"
                        onPress={() => setShowConfessionDatePicker(false)}
                      />
                    ) : null}
                  </View>
                )
              ) : null}
            </View>

            {/* Plenary Indulgence Tracking Toggle (CATHOLIC ONLY) */}
            {settings.tradition === "catholic" ? (
              <>
                <RowDivider />
                <SwitchRow
                  label="Plenary Indulgence Tracking"
                  description="Tracks daily indulgenced works and the 20-day confession window (Enchiridion Norms 18 & 20)."
                  value={settings.showIndulgences}
                  onValueChange={(value) => {
                    triggerHaptic("selection");
                    void updateSettings({ showIndulgences: value });
                  }}
                />
              </>
            ) : null}
          </View>
        </Card>
      </View>

      {/* ─── SECTION 2: KID MODE & IPAD FAMILY LOCK ─────────────────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Kid Mode & Family Lock"
          subtitle="Age-appropriate guidance for First Confession and family devices"
        />

        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            <SwitchRow
              label="Children / First Confession Mode"
              description="Simplifies Examinations for ages 7–12 and hides adult 6th and 9th commandment questions."
              value={settings.kidModeEnabled}
              onValueChange={handleToggleKidMode}
            />

            <RowDivider />

            <View style={styles.subGroup}>
              <View style={styles.inlineRow}>
                <View style={styles.radioTextCol}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Parent PIN Lock
                  </Text>
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    Requires a 4-digit PIN before turning off Kid Mode, changing
                    Tradition, or erasing data.
                  </Text>
                </View>
                {settings.hasKidModePin ? (
                  <Badge
                    label="PIN Active"
                    tone="success"
                    icon={
                      <Lock
                        size={12}
                        color={colors.statusSuccess}
                        strokeWidth={2.2}
                      />
                    }
                  />
                ) : null}
              </View>

              {!settings.hasKidModePin ? (
                <Button
                  title="Set 4-Digit Parent PIN"
                  variant="secondary"
                  size="sm"
                  icon={
                    <KeyRound
                      size={16}
                      color={colors.textPrimary}
                      strokeWidth={2.1}
                    />
                  }
                  onPress={() => {
                    triggerHaptic("selection");
                    setPinError(null);
                    setPinFlow({
                      kind: "set_new",
                      title: "Set Parent PIN",
                      subtitle:
                        "Create a 4-digit PIN to protect Kid Mode and family settings.",
                    });
                  }}
                />
              ) : (
                <View style={styles.buttonRow}>
                  <Button
                    title="Change PIN"
                    variant="secondary"
                    size="sm"
                    style={styles.flexButton}
                    onPress={() => {
                      triggerHaptic("selection");
                      setPinError(null);
                      setPinFlow({ kind: "verify_for_change" });
                    }}
                  />
                  <Button
                    title="Remove PIN"
                    variant="danger"
                    size="sm"
                    style={styles.flexButton}
                    onPress={() => {
                      triggerHaptic("selection");
                      setPinError(null);
                      setPinFlow({ kind: "verify_for_remove" });
                    }}
                  />
                </View>
              )}
            </View>
          </View>
        </Card>
      </View>

      {/* ─── SECTION 3: SECURITY & PRIVACY LOCK ─────────────────────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Security & Privacy Lock"
          subtitle="All reflections and lists stay strictly local on this device"
        />

        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            <SwitchRow
              label={`App Lock (${biometric.label})`}
              description="Require biometric or device passcode authentication to open Confessitron."
              value={settings.appLockEnabled}
              onValueChange={(next) => void handleToggleAppLock(next)}
            />

            {settings.appLockEnabled ? (
              <>
                <RowDivider />
                <View style={styles.subGroup}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Auto-Lock Delay
                  </Text>
                  <View
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Auto-lock delay"
                    style={styles.segmentedRow}
                  >
                    {AUTO_LOCK_DELAY_OPTIONS.map((option) => {
                      const selected =
                        settings.appLockGraceSeconds === option.value;
                      return (
                        <Pressable
                          key={option.value}
                          accessibilityRole="radio"
                          accessibilityLabel={option.label}
                          accessibilityState={{ selected }}
                          onPress={() => {
                            triggerHaptic("selection");
                            void updateSettings({
                              appLockGraceSeconds: option.value,
                            });
                          }}
                          style={({ pressed }) => [
                            styles.segmentedPill,
                            {
                              backgroundColor: selected
                                ? colors.accentFill
                                : colors.bgSurfaceSubtle,
                              borderColor: selected
                                ? colors.accentFill
                                : colors.borderSubtle,
                              opacity: pressed ? 0.78 : 1,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              type.caption,
                              {
                                color: selected
                                  ? colors.onAccentFill
                                  : colors.textPrimary,
                                fontWeight: selected ? "700" : "600",
                              },
                            ]}
                          >
                            {option.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </>
            ) : null}

            <RowDivider />

            <SwitchRow
              label="Hide Screen in App Switcher"
              description="Masks private confession lists and journal entries when switching apps."
              value={settings.hideInAppSwitcher}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ hideInAppSwitcher: value });
              }}
            />

            <RowDivider />

            <SwitchRow
              label="Prevent Screenshots"
              description="Blocks screenshots and screen recording while Confessitron is open."
              value={settings.preventScreenshots}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ preventScreenshots: value });
              }}
            />

            <RowDivider />

            <SwitchRow
              label="Discreet Notifications"
              description={
                settings.discreetNotifications
                  ? 'Lock screen shows: "Take a quiet moment for prayer and reflection." Never includes sin details.'
                  : 'Lock screen uses gentle titles like "Daily Examen" or "Sacrament of Reconciliation". Never includes sin details.'
              }
              value={settings.discreetNotifications}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ discreetNotifications: value });
              }}
            />

            <RowDivider />

            <SwitchRow
              label="Auto-Clear Sin List After Confession"
              description="Automatically clears your prepared list once you record a confession (always reversible with Undo)."
              value={settings.autoClearSinListOnConfession}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ autoClearSinListOnConfession: value });
              }}
            />
          </View>
        </Card>
      </View>

      {/* ─── SECTION 4: REMINDERS & NOTIFICATIONS ───────────────────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Reminders & Notifications"
          subtitle="Opt-in local reminders · never sent through external servers"
        />

        {/* Denied Notification Permission Warning Card */}
        {notifPermission === "denied" ? (
          <Card
            variant="tintedWarning"
            padding="md"
            style={{ borderColor: colors.statusWarning }}
          >
            <View style={styles.warningCardStack}>
              <View style={styles.inlineRow}>
                <BellOff
                  size={18}
                  color={colors.statusWarning}
                  strokeWidth={2.2}
                />
                <Text
                  style={[
                    type.bodyStrong,
                    { color: colors.statusWarning, flex: 1 },
                  ]}
                >
                  Notifications Are Turned Off in Device Settings
                </Text>
              </View>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Allow notifications for Confessitron in system settings so your
                confession and Daily Examen reminders can arrive on time.
              </Text>
              <Button
                title="Open Device Settings"
                variant="secondary"
                size="sm"
                onPress={() => void handleOpenSystemSettings()}
              />
            </View>
          </Card>
        ) : null}

        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            <View style={styles.inlineRow}>
              <View style={styles.iconLabelRow}>
                <Bell
                  size={16}
                  color={colors.textSecondary}
                  strokeWidth={2}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Permission Status
                </Text>
              </View>
              <Badge
                label={notificationBadge.label}
                tone={notificationBadge.tone}
              />
            </View>

            <RowDivider />

            {/* Confession Cadence Selector */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Confession Cadence
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Confession cadence interval"
                style={styles.pillWrap}
              >
                {CADENCE_OPTIONS.map((option) => {
                  const selected = settings.confessionCadenceDays === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="radio"
                      accessibilityLabel={`Every ${option.label}`}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        void updateSettings({
                          confessionCadenceDays: option.value,
                        });
                      }}
                      style={({ pressed }) => [
                        styles.pillOption,
                        {
                          backgroundColor: selected
                            ? colors.accentFill
                            : colors.bgSurfaceSubtle,
                          borderColor: selected
                            ? colors.accentFill
                            : colors.borderSubtle,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          type.subhead,
                          {
                            color: selected
                              ? colors.onAccentFill
                              : colors.textPrimary,
                            fontWeight: selected ? "700" : "500",
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <RowDivider />

            <SwitchRow
              label="Confession Reminder"
              description={
                lastConfessionDate
                  ? "Sends a gentle nudge when your chosen confession cadence approaches."
                  : "Set your Last Confession Date above so cadence reminders can be scheduled."
              }
              value={settings.confessionReminderEnabled}
              onValueChange={(next) =>
                void handleToggleReminder("confessionReminderEnabled", next)
              }
            />

            <RowDivider />

            <SwitchRow
              label="Gentle Follow-Up Reminder"
              description="Sends a quiet, discreet reminder to make time for prayer and reconciliation when something weighty is on your list."
              value={settings.graveSinReminderEnabled}
              onValueChange={(next) =>
                void handleToggleReminder("graveSinReminderEnabled", next)
              }
            />

            <RowDivider />

            <SwitchRow
              label="Daily Examen Reminder"
              description="Daily evening invitation to pause for prayerful review."
              value={settings.dailyExamenReminder}
              onValueChange={(next) =>
                void handleToggleReminder("dailyExamenReminder", next)
              }
            />

            {/* Interactive Time Row for Daily Examen Reminder */}
            <View style={styles.subGroup}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Daily Examen Reminder Time: ${formattedExamenTime}`}
                accessibilityHint="Opens time picker to change your daily reminder time"
                accessibilityState={{ expanded: showExamenTimePicker }}
                onPress={() => {
                  triggerHaptic("selection");
                  setShowExamenTimePicker((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.timeRow,
                  {
                    backgroundColor: colors.bgCanvas,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.76 : 1,
                  },
                ]}
              >
                <View style={styles.iconLabelRow}>
                  <Clock
                    size={17}
                    color={colors.accentPrimary}
                    strokeWidth={2}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  />
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Reminder Time
                  </Text>
                </View>
                <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                  {formattedExamenTime}
                </Text>
              </Pressable>

              {showExamenTimePicker ? (
                Platform.OS === "web" ? (
                  <View
                    style={[
                      styles.pickerBox,
                      {
                        backgroundColor: colors.bgCanvas,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      Adjust Daily Examen time ({formattedExamenTime}):
                    </Text>
                    <View style={styles.buttonRow}>
                      <Button
                        title="-1 hr"
                        size="sm"
                        variant="secondary"
                        style={styles.flexButton}
                        onPress={() => handleAdjustExamenMinutesWeb(-60)}
                      />
                      <Button
                        title="-15 min"
                        size="sm"
                        variant="secondary"
                        style={styles.flexButton}
                        onPress={() => handleAdjustExamenMinutesWeb(-15)}
                      />
                      <Button
                        title="+15 min"
                        size="sm"
                        variant="secondary"
                        style={styles.flexButton}
                        onPress={() => handleAdjustExamenMinutesWeb(15)}
                      />
                      <Button
                        title="+1 hr"
                        size="sm"
                        variant="secondary"
                        style={styles.flexButton}
                        onPress={() => handleAdjustExamenMinutesWeb(60)}
                      />
                    </View>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.pickerBox,
                      {
                        backgroundColor: colors.bgCanvas,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <DateTimePicker
                      value={buildTimeDate(
                        settings.dailyExamenTime.hour,
                        settings.dailyExamenTime.minute,
                      )}
                      mode="time"
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      themeVariant={colors.scheme}
                      accentColor={colors.accentPrimary}
                      onChange={handleExamenTimeChange}
                    />
                    {Platform.OS === "ios" ? (
                      <Button
                        title="Done"
                        size="sm"
                        variant="secondary"
                        onPress={() => setShowExamenTimePicker(false)}
                      />
                    ) : null}
                  </View>
                )
              ) : null}
            </View>

            {/* Penance Completion Nudge (Shown when tradition tracks assigned penance) */}
            {profile.features.showAssignedPenanceTracker ? (
              <>
                <RowDivider />
                <SwitchRow
                  label="Penance Completion Nudge"
                  description={`Gentle reminder while ${profile.terminology.penanceLabel.toLowerCase()} is still pending.`}
                  value={settings.penanceReminderEnabled}
                  onValueChange={(next) =>
                    void handleToggleReminder("penanceReminderEnabled", next)
                  }
                />
              </>
            ) : null}
          </View>
        </Card>
      </View>

      {/* ─── SECTION 5: APPEARANCE, ACCESSIBILITY & BOOTH MODE ──────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Appearance, Accessibility & Booth Mode"
          subtitle="Comfortable typography and low-glare confessional reading"
        />

        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            {/* Theme Segmented Pills */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Theme
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="App color theme"
                style={styles.pillWrap}
              >
                {THEME_OPTIONS.map((option) => {
                  const selected = settings.themeMode === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        void updateSettings({ themeMode: option.value });
                      }}
                      style={({ pressed }) => [
                        styles.pillOption,
                        {
                          backgroundColor: selected
                            ? colors.accentFill
                            : colors.bgSurfaceSubtle,
                          borderColor: selected
                            ? colors.accentFill
                            : colors.borderSubtle,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          type.subhead,
                          {
                            color: selected
                              ? colors.onAccentFill
                              : colors.textPrimary,
                            fontWeight: selected ? "700" : "500",
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <RowDivider />

            {/* Reading Text Size Pills */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Reading Text Size
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Reading text size"
                style={styles.segmentedRow}
              >
                {READING_SCALE_OPTIONS.map((option) => {
                  const selected = settings.readingScale === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        void updateSettings({ readingScale: option.value });
                      }}
                      style={({ pressed }) => [
                        styles.segmentedPill,
                        {
                          backgroundColor: selected
                            ? colors.accentFill
                            : colors.bgSurfaceSubtle,
                          borderColor: selected
                            ? colors.accentFill
                            : colors.borderSubtle,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          type.caption,
                          {
                            color: selected
                              ? colors.onAccentFill
                              : colors.textPrimary,
                            fontWeight: selected ? "700" : "600",
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <RowDivider />

            <SwitchRow
              label="Always Use OLED Black in Booth"
              description="Uses a pure black background in Booth Mode to avoid screen glare in a dim confessional."
              value={settings.boothAlwaysOled}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ boothAlwaysOled: value });
              }}
            />

            <RowDivider />

            <SwitchRow
              label="Auto-Dim Brightness in Booth"
              description="Softly lowers display brightness in Booth Mode and restores it when you exit."
              value={settings.boothAutoDim}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ boothAutoDim: value });
              }}
            />

            <RowDivider />

            <SwitchRow
              label="Keep Screen Awake in Booth"
              description="Prevents your device from sleeping while reading your confession list and prayers."
              value={settings.boothKeepAwake}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ boothKeepAwake: value });
              }}
            />

            <RowDivider />

            <SwitchRow
              label="Haptic Feedback"
              description="Subtle tactile responses for taps and confirmations."
              value={settings.hapticsEnabled}
              onValueChange={(value) => {
                void updateSettings({ hapticsEnabled: value });
              }}
            />
          </View>
        </Card>
      </View>

      {/* ─── SECTION 6: EXAMINATION PREFERENCES ─────────────────────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Examination Preferences"
          subtitle="Customize how you prepare for confession"
        />

        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Default View
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Default examination view"
                style={styles.segmentedRow}
              >
                {EXAMEN_VIEW_OPTIONS.map((option) => {
                  const selected = settings.defaultExamenView === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        void updateSettings({ defaultExamenView: option.value });
                      }}
                      style={({ pressed }) => [
                        styles.segmentedPill,
                        {
                          backgroundColor: selected
                            ? colors.accentFill
                            : colors.bgSurfaceSubtle,
                          borderColor: selected
                            ? colors.accentFill
                            : colors.borderSubtle,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          type.subhead,
                          {
                            color: selected
                              ? colors.onAccentFill
                              : colors.textPrimary,
                            fontWeight: selected ? "700" : "500",
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {profile.features.showMortalVenialDiscernment ? (
              <>
                <RowDivider />
                <SwitchRow
                  label="Show Matter-Gravity Hints"
                  description="Displays traditional grave/light matter guidance during examination. Turn off for a simpler, calmer reflection if you struggle with scrupulosity."
                  value={settings.showGravityHints}
                  onValueChange={(value) => {
                    triggerHaptic("selection");
                    void updateSettings({ showGravityHints: value });
                  }}
                />
              </>
            ) : null}

            <RowDivider />

            <SwitchRow
              label="Auto-Save Examination Drafts"
              description="Saves your progress automatically so you can pause and finish preparing later."
              value={settings.autoSaveExamenDraft}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ autoSaveExamenDraft: value });
              }}
            />
          </View>
        </Card>
      </View>

      {/* ─── SECTION 7: DATA, EXPORT, DANGER ZONE & ABOUT ───────────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Data, Export & About"
          subtitle="You remain in full control of everything stored on this device"
        />

        {/* Export Spiritual Journal (.md) */}
        <Card variant="default" padding="md">
          <View style={styles.subGroup}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Export Spiritual Journal (.md)
            </Text>
            <Text style={[type.caption, { color: colors.textTertiary }]}>
              {journalEntries.length === 0
                ? "No journal entries recorded yet. Exports cleanly formatted Markdown when entries exist."
                : `Export ${journalEntries.length} ${
                    journalEntries.length === 1 ? "reflection" : "reflections"
                  } as readable Markdown. Temporary cache files are deleted right after sharing.`}
            </Text>
            <Button
              title="Export Spiritual Journal (.md)"
              variant="secondary"
              size="md"
              fullWidth
              loading={isExporting}
              disabled={journalEntries.length === 0 || isExporting}
              icon={
                <Download
                  size={18}
                  color={colors.textPrimary}
                  strokeWidth={2}
                />
              }
              onPress={handleExportJournal}
            />
          </View>
        </Card>

        {/* Collapsible Manage Local Data (Danger Zone) */}
        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Manage Local Data"
              accessibilityHint="Expands options to clear individual lists or erase all local data"
              accessibilityState={{ expanded: dangerZoneExpanded }}
              onPress={handleToggleDangerZone}
              style={({ pressed }) => [
                styles.disclosureHeader,
                { opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <View style={styles.iconLabelRow}>
                <ShieldAlert
                  size={20}
                  color={colors.statusDanger}
                  strokeWidth={2.1}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
                <View style={styles.radioTextCol}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Manage Local Data
                  </Text>
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    Clear individual sections or erase all local app data
                  </Text>
                </View>
              </View>
              {dangerZoneExpanded ? (
                <ChevronUp size={20} color={colors.textSecondary} strokeWidth={2} />
              ) : (
                <ChevronDown
                  size={20}
                  color={colors.textSecondary}
                  strokeWidth={2}
                />
              )}
            </Pressable>

            {dangerZoneExpanded ? (
              <View style={styles.dangerBody}>
                <RowDivider />

                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  Granular Clear
                </Text>

                <View style={styles.granularStack}>
                  <Button
                    title={`Clear Confession List (${sinList.length})`}
                    variant="secondary"
                    size="sm"
                    fullWidth
                    disabled={sinList.length === 0}
                    onPress={() =>
                      handleGranularClear(
                        "sins",
                        "Clear Confession List",
                        "Removes all entries currently on your prepared confession list.",
                      )
                    }
                  />
                  <Button
                    title={`Clear Temptation History (${temptationLogs.length})`}
                    variant="secondary"
                    size="sm"
                    fullWidth
                    disabled={temptationLogs.length === 0}
                    onPress={() =>
                      handleGranularClear(
                        "temptations",
                        "Clear Temptation History",
                        "Deletes all logged temptation timestamps and pattern notes.",
                      )
                    }
                  />
                  <Button
                    title={
                      examenDraft
                        ? "Clear Examen Draft (1 Saved)"
                        : "Clear Examen Draft (None)"
                    }
                    variant="secondary"
                    size="sm"
                    fullWidth
                    disabled={!examenDraft}
                    onPress={() =>
                      handleGranularClear(
                        "draft",
                        "Clear Examen Draft",
                        "Discards your paused Examination of Conscience draft.",
                      )
                    }
                  />
                  <Button
                    title={`Clear Journal (${journalEntries.length})`}
                    variant="secondary"
                    size="sm"
                    fullWidth
                    disabled={journalEntries.length === 0}
                    onPress={() =>
                      handleGranularClear(
                        "journal",
                        "Clear Journal",
                        "Permanently removes all Spiritual Journal entries from this device.",
                      )
                    }
                  />
                </View>

                <RowDivider />

                {/* Full Erase All Local Data */}
                <View
                  style={[
                    styles.eraseBox,
                    {
                      backgroundColor: colors.bgTintDanger,
                      borderColor: colors.statusDanger,
                    },
                  ]}
                >
                  <View style={styles.iconLabelRow}>
                    <AlertTriangle
                      size={18}
                      color={colors.statusDanger}
                      strokeWidth={2.2}
                    />
                    <Text
                      style={[type.bodyStrong, { color: colors.statusDanger }]}
                    >
                      Erase All Local Data
                    </Text>
                  </View>

                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    Permanently deletes your confession list, confession history,
                    penances, indulgences, spiritual journal, Parent PIN, and
                    settings from this device. Type DELETE below to confirm.
                  </Text>

                  <TextInput
                    value={deleteConfirmText}
                    onChangeText={setDeleteConfirmText}
                    placeholder="Type DELETE to confirm"
                    placeholderTextColor={colors.textTertiary}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    importantForAutofill="no"
                    accessibilityLabel="Type DELETE to confirm erasing all local data"
                    style={[
                      type.body,
                      styles.deleteInput,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderInteractive,
                        color: colors.textPrimary,
                      },
                    ]}
                  />

                  <Button
                    title="Erase All Local Data"
                    variant="danger"
                    size="md"
                    fullWidth
                    loading={isClearingAll}
                    disabled={
                      deleteConfirmText.trim() !== "DELETE" || isClearingAll
                    }
                    icon={
                      <Trash2
                        size={17}
                        color={
                          colors.scheme === "light"
                            ? colors.onAccentFill
                            : colors.statusDanger
                        }
                        strokeWidth={2.1}
                      />
                    }
                    onPress={() => void handleEraseAllData()}
                  />
                </View>
              </View>
            ) : null}
          </View>
        </Card>

        {/* About Confessitron & Authoritative Sources */}
        <Card variant="default" padding="lg">
          <View style={styles.aboutStack}>
            <View style={styles.aboutHeader}>
              <BrandEmblem size={56} />
              <Text
                accessibilityRole="header"
                style={[type.screenTitle, { color: colors.textPrimary }]}
              >
                Confessitron
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                {versionDisplay}
              </Text>
              <Badge
                label="Local-Only · Private · Zero Data Collected"
                tone="primary"
              />
            </View>

            <RowDivider />

            {/* External Links */}
            <View style={styles.linksStack}>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Privacy Policy, opens in browser"
                accessibilityState={{ disabled: false }}
                onPress={() =>
                  void handleOpenExternalUrl(PRIVACY_POLICY_URL, "Privacy Policy")
                }
                style={({ pressed }) => [
                  styles.linkRow,
                  {
                    backgroundColor: pressed
                      ? colors.bgSurfaceSubtle
                      : colors.bgCanvas,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                  Privacy Policy
                </Text>
                <ExternalLink
                  size={17}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                />
              </Pressable>

              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Support and FAQ, opens in browser"
                accessibilityState={{ disabled: false }}
                onPress={() =>
                  void handleOpenExternalUrl(SUPPORT_FAQ_URL, "Support & FAQ")
                }
                style={({ pressed }) => [
                  styles.linkRow,
                  {
                    backgroundColor: pressed
                      ? colors.bgSurfaceSubtle
                      : colors.bgCanvas,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                  Support & FAQ
                </Text>
                <ExternalLink
                  size={17}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                />
              </Pressable>
            </View>

            <RowDivider />

            {/* Authoritative Sources (Dynamically Driven by Active Tradition) */}
            <View style={styles.subGroup}>
              <View style={styles.iconLabelRow}>
                <BookOpen
                  size={16}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
                <Text
                  accessibilityRole="header"
                  style={[type.sectionHeader, { color: colors.textSecondary }]}
                >
                  Authoritative Sources ({profile.shortName})
                </Text>
              </View>

              <View style={styles.sourcesList}>
                {profile.authoritativeSources.map((source) => (
                  <View key={source} style={styles.sourceBulletRow}>
                    <View
                      style={[
                        styles.sourceDot,
                        { backgroundColor: colors.accentPrimary },
                      ]}
                    />
                    <Text
                      style={[
                        type.subhead,
                        styles.sourceText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {source}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <RowDivider />

            {/* Pastoral & Wellness Disclaimer */}
            <View
              style={[
                styles.disclaimerBox,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                Pastoral & Wellness Disclaimer
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                Confessitron is a private devotional aid for preparing for
                confession and spiritual reflection. It does not replace
                sacramental confession with a priest or pastor, nor does it
                provide medical, psychiatric, or crisis intervention services. If
                you are in distress, call or text 988 (US/Canada) or visit
                findahelpline.com.
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Parent PIN Modal */}
      <PinPromptModal
        visible={pinModalProps.visible}
        mode={pinModalProps.mode}
        title={pinModalProps.title}
        subtitle={pinModalProps.subtitle}
        errorMessage={pinError}
        onSubmit={handlePinSubmit}
        onForgotPin={
          biometric.available && Platform.OS !== "web"
            ? handleForgotPin
            : undefined
        }
        forgotPinLabel={`Forgot PIN? Verify with ${biometric.label}`}
        onCancel={() => {
          setPinError(null);
          setPinFlow({ kind: "none" });
        }}
      />
    </Screen>
  );
}

export default SettingsScreen;

const styles = StyleSheet.create({
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    minHeight: 56,
  },
  closeButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  cardStack: {
    gap: spacing.md,
  },
  subGroup: {
    gap: spacing.sm,
  },
  divider: {
    height: 1,
    width: "100%",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    minHeight: layout.minTouchTarget,
  },
  switchTextCol: {
    flex: 1,
    gap: spacing.xs,
  },
  pillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  pillOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  segmentedRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  segmentedPill: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  radioList: {
    gap: spacing.sm,
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  radioTextCol: {
    flex: 1,
    gap: 2,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  iconLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  interactiveValueRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: layout.minTouchTarget,
  },
  clearPillButton: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  pickerBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  webInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  webInput: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  flexButton: {
    flex: 1,
  },
  warningCardStack: {
    gap: spacing.sm,
  },
  disclosureHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    gap: spacing.sm,
  },
  dangerBody: {
    gap: spacing.md,
  },
  granularStack: {
    gap: spacing.sm,
  },
  eraseBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  deleteInput: {
    minHeight: 48,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  aboutStack: {
    gap: spacing.md,
  },
  aboutHeader: {
    alignItems: "center",
    gap: spacing.xs,
  },
  linksStack: {
    gap: spacing.sm,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  sourcesList: {
    gap: spacing.xs,
  },
  sourceBulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  sourceDot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
    marginTop: 7,
  },
  sourceText: {
    flex: 1,
  },
  disclaimerBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
});
