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
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  MapPin,
  ScrollText,
  ShieldAlert,
  Sparkles,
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
  useEffectiveProfile,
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
  RITE_LIST,
  SPIRITUALITY_LIST,
  SPIRITUALITY_OVERLAYS,
  getActOfContritionVariantsForRite,
  getRiteProfile,
  getRitesForRite,
} from "@/traditions";
import type {
  CommandmentNumbering,
  ConfessionCadenceDays,
  HolyDaysRegion,
  LiturgicalRiteId,
  PaschalionStyle,
  ReadingScale,
  SpiritualityId,
  ThemeMode,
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

const HOLY_DAYS_REGION_OPTIONS: ReadonlyArray<{
  value: HolyDaysRegion;
  label: string;
}> = [
  { value: "US", label: "US" },
  { value: "CA", label: "CA" },
  { value: "UK", label: "UK" },
  { value: "AU", label: "AU" },
  { value: "IE", label: "IE" },
  { value: "UNIVERSAL", label: "UNIVERSAL" },
];

const DECALOGUE_NUMBERING_OPTIONS: ReadonlyArray<{
  value: CommandmentNumbering | null;
  label: string;
}> = [
  { value: null, label: "Rite Default" },
  { value: "augustinian", label: "Augustinian" },
  { value: "septuagint_philonic", label: "Septuagint / Philonic" },
];

const EASTERN_FAST_OPTIONS: ReadonlyArray<{
  value: 60 | 180 | 360;
  label: string;
}> = [
  { value: 60, label: "1 hr" },
  { value: 180, label: "3 hr" },
  { value: 360, label: "6 hr" },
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

const LITURGICAL_ATTRIBUTIONS: ReadonlyArray<{
  title: string;
  detail: string;
}> = [
  {
    title: "World English Bible — Catholic Edition (WEB-CE)",
    detail: "100% Public Domain (ebible.org) — used for Scripture & Lectio Divina.",
  },
  {
    title: "Missale Romanum & Rituale Romanum",
    detail: "Latin & pre-1931 Public Domain English translations.",
  },
  {
    title: "Isabel Hapgood (1922) — Byzantine Service Book",
    detail:
      "Service Book of the Holy Orthodox-Catholic Apostolic Church (1922), Public Domain — used for Byzantine Divine Liturgy & Trebnik prayers.",
  },
  {
    title: "Book of Common Prayer (1662 / 1928)",
    detail:
      "Public Domain English Prayer Book patrimonial prayers for Personal Ordinariate Catholics.",
  },
  {
    title: "Order of Penance (2023) Brief Excerpts",
    detail:
      "Brief single-prayer liturgical excerpts © 2023 International Commission on English in the Liturgy, Inc. (ICEL). All rights reserved.",
  },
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
  | "dailyOfficeReminderEnabled"
  | "penanceReminderEnabled";

type ActiveTimePickerKey = "examen" | "office_morning" | "office_compline" | null;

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
  const effectiveProfile = useEffectiveProfile();
  const {
    settings,
    lastConfessionDate,
    sinList,
    temptationLogs,
    examenDraft,
    journalEntries,
    parishSchedules,
    prayerSession,
    eucharisticFast,
    virtueFocus,
    prayerIntentions,
    novenas,
    customMissalNotes,
    updateSettings,
    setLastConfessionDate,
    clearGranularData,
    clearAllAppData,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const availableRites = useMemo(
    () => getRitesForRite(settings.riteId),
    [settings.riteId],
  );
  const availableContritionPrayers = useMemo(
    () => getActOfContritionVariantsForRite(settings.riteId),
    [settings.riteId],
  );
  const activeSpirituality = useMemo(
    () =>
      SPIRITUALITY_OVERLAYS[settings.spiritualityId] ??
      SPIRITUALITY_OVERLAYS.none,
    [settings.spiritualityId],
  );

  const isEasternCatholic = effectiveProfile.canonicalCode === "cceo_1990";
  const showVoluntaryFastToggle =
    settings.riteId === "roman_1962" || settings.riteId === "ordinariate_dw";

  const devotionsDataCount = useMemo(() => {
    let count =
      parishSchedules.length +
      prayerIntentions.length +
      novenas.length +
      customMissalNotes.length;
    if (prayerSession) {
      count += 1;
    }
    if (eucharisticFast) {
      count += 1;
    }
    if (virtueFocus) {
      count += 1;
    }
    return count;
  }, [
    customMissalNotes.length,
    eucharisticFast,
    novenas.length,
    parishSchedules.length,
    prayerIntentions.length,
    prayerSession,
    virtueFocus,
  ]);

  // Live hardware & OS permission states
  const [biometric, setBiometric] = useState<BiometricCapability>({
    available: false,
    label: Platform.OS === "ios" ? "Face ID / Passcode" : "Biometrics / Passcode",
  });
  const [notifPermission, setNotifPermission] =
    useState<NotificationPermissionState>("undetermined");

  // Interactive pickers
  const [showConfessionDatePicker, setShowConfessionDatePicker] = useState(false);
  const [activeTimePicker, setActiveTimePicker] =
    useState<ActiveTimePickerKey>(null);
  const [webDateInput, setWebDateInput] = useState("");

  // PIN Guard Modal state
  const [pinFlow, setPinFlow] = useState<PinFlow>({ kind: "none" });
  const [pinError, setPinError] = useState<string | null>(null);
  const [parentSessionUnlocked, setParentSessionUnlocked] = useState(false);

  const isParentControlsLocked =
    settings.kidModeEnabled &&
    settings.hasKidModePin &&
    !parentSessionUnlocked;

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

  const handleUnlockSettingsBiometric = useCallback(async () => {
    setPinError(null);
    const auth = await authenticateUser("Verify your identity to unlock Parent Controls");
    if (!auth.success) {
      setPinError(auth.error ?? "Device authentication was not completed.");
      return;
    }
    await clearKidModePin();
    await updateSettings({ hasKidModePin: false });
    setParentSessionUnlocked(true);
    triggerHaptic("success");
    showToast("Parent PIN reset via device authentication");
  }, [showToast, triggerHaptic, updateSettings]);

  // ─── Section 1 Handlers: Catholic Rite, Charism, Scripts, Vocations, Date ─

  const handleSelectRite = useCallback(
    (nextRiteId: LiturgicalRiteId) => {
      if (nextRiteId === settings.riteId) {
        return;
      }
      guardWithParentPin(
        "Parent PIN Required",
        "Enter your Parent PIN to switch Catholic liturgical rite.",
        async () => {
          const nextRite = getRiteProfile(nextRiteId);
          triggerHaptic("selection");
          await updateSettings({
            communion: "catholic",
            tradition: "catholic",
            riteId: nextRiteId,
            calendarConfig: {
              ...nextRite.defaultCalendarConfig,
              holyDaysRegion: settings.calendarConfig.holyDaysRegion,
            },
            riteVariantId: nextRite.defaultRiteVariantId,
            actOfContritionId: settings.kidModeEnabled
              ? "catholic_contrition_children"
              : nextRite.defaultActOfContritionId,
            eucharisticFastDurationMinutes:
              nextRite.defaultEucharisticFastMinutes,
            showIndulgences: nextRite.features.defaultShowIndulgences,
          });
          showToast(`Switched to ${nextRite.name}`);
        },
      );
    },
    [
      guardWithParentPin,
      settings.calendarConfig.holyDaysRegion,
      settings.kidModeEnabled,
      settings.riteId,
      showToast,
      triggerHaptic,
      updateSettings,
    ],
  );

  const handleSelectSpirituality = useCallback(
    (nextId: SpiritualityId) => {
      if (nextId === settings.spiritualityId) {
        return;
      }
      triggerHaptic("selection");
      void updateSettings({ spiritualityId: nextId });
    },
    [settings.spiritualityId, triggerHaptic, updateSettings],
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

  // ─── Liturgical Calendar & Devotions Handlers ─────────────────────────────

  const handleUpdateCalendarConfig = useCallback(
    (patch: Partial<typeof settings.calendarConfig>) => {
      triggerHaptic("selection");
      void updateSettings({
        calendarConfig: {
          ...settings.calendarConfig,
          ...patch,
        },
      });
    },
    [settings.calendarConfig, triggerHaptic, updateSettings],
  );

  const handleOpenParishSchedule = useCallback(() => {
    triggerHaptic("selection");
    navigation.navigate(
      "MainTabs",
      {
        screen: "TodayTab",
        params: { screen: "ParishSchedule" },
      },
      { pop: true },
    );
  }, [navigation, triggerHaptic]);

  // ─── Kid Mode & Parent PIN Handlers ───────────────────────────────────────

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

  // ─── Security & App Lock Handlers ─────────────────────────────────────────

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

  // ─── Notifications & Reminder Time Handlers ───────────────────────────────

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

  const handleTimePickerChange = useCallback(
    (
      target: Exclude<ActiveTimePickerKey, null>,
      event: DateTimePickerEvent,
      selectedDate?: Date,
    ) => {
      if (Platform.OS === "android") {
        setActiveTimePicker(null);
      }
      if (event.type === "dismissed" || !selectedDate) {
        return;
      }
      const nextTime = {
        hour: selectedDate.getHours(),
        minute: selectedDate.getMinutes(),
      };
      triggerHaptic("selection");
      if (target === "examen") {
        void updateSettings({ dailyExamenTime: nextTime });
      } else if (target === "office_morning") {
        void updateSettings({ dailyOfficeMorningTime: nextTime });
      } else {
        void updateSettings({ dailyOfficeComplineTime: nextTime });
      }
    },
    [triggerHaptic, updateSettings],
  );

  const handleAdjustReminderMinutesWeb = useCallback(
    (target: Exclude<ActiveTimePickerKey, null>, deltaMinutes: number) => {
      const source =
        target === "examen"
          ? settings.dailyExamenTime
          : target === "office_morning"
            ? settings.dailyOfficeMorningTime
            : settings.dailyOfficeComplineTime;
      const total =
        (source.hour * 60 + source.minute + deltaMinutes + 1440) % 1440;
      const nextTime = {
        hour: Math.floor(total / 60),
        minute: total % 60,
      };
      if (target === "examen") {
        void updateSettings({ dailyExamenTime: nextTime });
      } else if (target === "office_morning") {
        void updateSettings({ dailyOfficeMorningTime: nextTime });
      } else {
        void updateSettings({ dailyOfficeComplineTime: nextTime });
      }
    },
    [
      settings.dailyExamenTime,
      settings.dailyOfficeComplineTime,
      settings.dailyOfficeMorningTime,
      updateSettings,
    ],
  );

  // ─── Export, Danger Zone & External Link Handlers ─────────────────────────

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
    "3.0.0";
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
  const formattedOfficeMorningTime = formatReminderClock(
    settings.dailyOfficeMorningTime.hour,
    settings.dailyOfficeMorningTime.minute,
  );
  const formattedOfficeComplineTime = formatReminderClock(
    settings.dailyOfficeComplineTime.hour,
    settings.dailyOfficeComplineTime.minute,
  );

  const riteDefaultDecalogueLabel =
    effectiveProfile.rite.commandmentNumbering === "augustinian"
      ? "Augustinian"
      : "Septuagint / Philonic";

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

  const renderInlineTimePicker = (
    target: Exclude<ActiveTimePickerKey, null>,
    label: string,
    hour: number,
    minute: number,
    formattedClock: string,
  ) => {
    if (activeTimePicker !== target) {
      return null;
    }

    if (Platform.OS === "web") {
      return (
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
            Adjust {label} ({formattedClock}):
          </Text>
          <View style={styles.buttonRow}>
            <Button
              title="-1 hr"
              size="sm"
              variant="secondary"
              style={styles.flexButton}
              onPress={() => handleAdjustReminderMinutesWeb(target, -60)}
            />
            <Button
              title="-15 min"
              size="sm"
              variant="secondary"
              style={styles.flexButton}
              onPress={() => handleAdjustReminderMinutesWeb(target, -15)}
            />
            <Button
              title="+15 min"
              size="sm"
              variant="secondary"
              style={styles.flexButton}
              onPress={() => handleAdjustReminderMinutesWeb(target, 15)}
            />
            <Button
              title="+1 hr"
              size="sm"
              variant="secondary"
              style={styles.flexButton}
              onPress={() => handleAdjustReminderMinutesWeb(target, 60)}
            />
          </View>
        </View>
      );
    }

    return (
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
          value={buildTimeDate(hour, minute)}
          mode="time"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          themeVariant={colors.scheme}
          accentColor={colors.accentPrimary}
          onChange={(event, selectedDate) =>
            handleTimePickerChange(target, event, selectedDate)
          }
        />
        {Platform.OS === "ios" ? (
          <Button
            title="Done"
            size="sm"
            variant="secondary"
            onPress={() => setActiveTimePicker(null)}
          />
        ) : null}
      </View>
    );
  };

  return (
    <Screen
      scrollable={true}
      edges={["top", "bottom", "left", "right"]}
      keyboardAvoiding={true}
      contentPaddingBottom={spacing.xxl * 2}
      header={modalHeader}
    >
      {/* ─── PARENT CONTROLS LOCKED GATE (KID MODE + PIN) ───────────────────── */}
      {isParentControlsLocked ? (
        <Card variant="tintedGold" padding="lg">
          <View style={styles.parentLockCard}>
            <View
              style={[
                styles.parentLockIconWrap,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.statusGold,
                },
              ]}
            >
              <Lock size={28} color={colors.statusGold} strokeWidth={2.2} />
            </View>
            <Text
              accessibilityRole="header"
              style={[type.screenTitle, styles.parentLockCentered, { color: colors.textPrimary }]}
            >
              Parent Controls Locked
            </Text>
            <Text
              style={[type.body, styles.parentLockCentered, { color: colors.textSecondary }]}
            >
              Adult settings, security switches, parish schedules, and external links are hidden
              while Kid Mode is protected by a Parent PIN.
            </Text>
            {pinError ? (
              <Text style={[type.caption, styles.parentLockCentered, { color: colors.statusDanger }]}>
                {pinError}
              </Text>
            ) : null}
            <Button
              title="Unlock with Parent PIN"
              variant="primary"
              size="lg"
              fullWidth
              icon={<KeyRound size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
              onPress={() => {
                triggerHaptic("selection");
                setPinError(null);
                setPinFlow({
                  kind: "verify_for_action",
                  title: "Unlock Parent Controls",
                  subtitle: "Enter your 4-digit Parent PIN to view and edit Settings.",
                  onVerified: () => setParentSessionUnlocked(true),
                });
              }}
            />
            {biometric.available && Platform.OS !== "web" ? (
              <Button
                title={`Forgot PIN? Verify with ${biometric.label}`}
                variant="secondary"
                size="md"
                fullWidth
                onPress={() => {
                  void handleUnlockSettingsBiometric();
                }}
              />
            ) : null}
          </View>
        </Card>
      ) : (
        <>
      {/* ─── SECTION 1: CATHOLIC RITE, SPIRITUALITY & PROFILE ───────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Catholic Rite & Spirituality"
          subtitle={effectiveProfile.subtitle}
        />

        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            {/* Catholic Rite (Sui Iuris & Uses) Picker */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Catholic Rite (Sui Iuris &amp; Uses)
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Select your Catholic Church sui iuris or liturgical use in full
                communion with the Bishop of Rome.
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Catholic liturgical rite"
                style={styles.radioList}
              >
                {RITE_LIST.map((rite) => {
                  const selected = settings.riteId === rite.id;
                  const codeLabel =
                    rite.canonicalCode === "cic_1983"
                      ? "CIC 1983"
                      : "CCEO 1990";
                  return (
                    <Pressable
                      key={rite.id}
                      accessibilityRole="radio"
                      accessibilityLabel={`${rite.name}. ${codeLabel}. ${rite.subtitle}`}
                      accessibilityState={{ selected }}
                      onPress={() => handleSelectRite(rite.id)}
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
                        <View style={styles.riteRowHeader}>
                          <Text
                            style={[
                              type.bodyStrong,
                              styles.riteRowTitle,
                              {
                                color: selected
                                  ? colors.accentPrimary
                                  : colors.textPrimary,
                              },
                            ]}
                          >
                            {rite.name}
                          </Text>
                          <Badge
                            label={codeLabel}
                            tone={
                              rite.canonicalCode === "cic_1983"
                                ? "primary"
                                : "gold"
                            }
                          />
                        </View>
                        <Text
                          style={[type.caption, { color: colors.textSecondary }]}
                        >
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

            {/* Spiritual Tradition / Charism Picker */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Spiritual Tradition / Charism
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Adds charism-specific daily prompts, journal modes, and
                anti-scrupulosity wisdom.
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Catholic spiritual tradition or charism"
                style={styles.pillWrap}
              >
                {SPIRITUALITY_LIST.map((charism) => {
                  const selected = settings.spiritualityId === charism.id;
                  return (
                    <Pressable
                      key={charism.id}
                      accessibilityRole="radio"
                      accessibilityLabel={`${charism.name}. ${charism.subtitle}`}
                      accessibilityState={{ selected }}
                      onPress={() => handleSelectSpirituality(charism.id)}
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
                        {charism.shortName}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Anti-Scrupulosity Maxim Preview */}
              <View
                style={[
                  styles.charismPreviewBox,
                  {
                    backgroundColor: colors.bgTintPrimary,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.iconLabelRow}>
                  <Sparkles
                    size={15}
                    color={colors.accentPrimary}
                    strokeWidth={2}
                    accessibilityElementsHidden
                  />
                  <Text
                    style={[type.caption, { color: colors.accentPrimary }]}
                  >
                    {activeSpirituality.name} · Peace &amp; Anti-Scrupulosity
                  </Text>
                </View>
                <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
                  &ldquo;{activeSpirituality.antiScrupulosityMaxim}&rdquo;
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  — {activeSpirituality.antiScrupulositySource}
                </Text>
              </View>
            </View>

            <RowDivider />

            {/* Confession Rite Script Selector */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Confession Rite Script
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Confession rite script"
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
                        <Text
                          style={[type.caption, { color: colors.textSecondary }]}
                        >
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

            {/* Default Act of Contrition Selector */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Default Act of Contrition
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Default Act of Contrition"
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
                            style={[
                              type.caption,
                              { color: colors.textSecondary },
                            ]}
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

            {/* Optional Decalogue Numbering Toggle (CCC §2066) */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Decalogue Numbering (CCC §2066)
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Both Augustinian (Latin) and Septuagint / Philonic (Eastern
                Catholic) divisions of the Ten Commandments are authentic
                Catholic usage. Rite Default: {riteDefaultDecalogueLabel}.
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Decalogue commandment numbering"
                style={styles.pillWrap}
              >
                {DECALOGUE_NUMBERING_OPTIONS.map((option) => {
                  const selected =
                    settings.commandmentNumberingOverride === option.value;
                  return (
                    <Pressable
                      key={option.label}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        void updateSettings({
                          commandmentNumberingOverride: option.value,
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

            {/* State of Life / Vocation Packs Multi-Select Chips */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                State of Life / Vocation Packs
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Select any vocation packs to tailor your Examination of
                Conscience.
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

            <RowDivider />

            {/* Plenary Indulgence Tracking Toggle (ALL Catholic rites per CCC §§1471–1479; Enchiridion Indulgentiarum (1999)) */}
            <SwitchRow
              label={
                isEasternCatholic
                  ? "Optional Catholic Indulgence Tracking"
                  : "Plenary Indulgence Tracking"
              }
              description={
                isEasternCatholic
                  ? "Catholic indulgences are valid across all Catholic rites (CCC §§1471–1479; Enchiridion Indulgentiarum (1999)). Enable to track daily works and the 20-day confession window."
                  : "Tracks daily indulgenced works and the 20-day confession window (CCC §§1471–1479; Enchiridion Norms 18 & 20)."
              }
              value={settings.showIndulgences}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ showIndulgences: value });
              }}
            />
          </View>
        </Card>
      </View>

      {/* ─── SECTION 2: LITURGICAL CALENDAR, MASS & DEVOTIONS ───────────────── */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Liturgical Calendar, Mass & Devotions"
          subtitle="Holy Days of Obligation, Eucharistic fast, parallel texts, and local parish times"
        />

        <Card variant="default" padding="md">
          <View style={styles.cardStack}>
            {/* Holy Days Region */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Holy Days of Obligation Region
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Adjusts Holy Days of Obligation and transfer rules for your
                episcopal conference.
              </Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Holy Days of Obligation region"
                style={styles.pillWrap}
              >
                {HOLY_DAYS_REGION_OPTIONS.map((option) => {
                  const selected =
                    settings.calendarConfig.holyDaysRegion === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label}
                      accessibilityState={{ selected }}
                      onPress={() =>
                        handleUpdateCalendarConfig({
                          holyDaysRegion: option.value,
                        })
                      }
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

            {/* Eastern Calendar Style (Byzantine, Maronite, Syro-Malabar) */}
            {isEasternCatholic ? (
              <>
                <RowDivider />
                <View style={styles.subGroup}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Eastern Fixed Calendar
                  </Text>
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    Choose whether fixed Menaion feasts follow the Gregorian /
                    Revised Julian or Julian calendar.
                  </Text>
                  <View
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Eastern fixed calendar style"
                    style={styles.segmentedRow}
                  >
                    {(
                      [
                        {
                          value: "gregorian",
                          label: "Gregorian / Revised Julian",
                          isSelected:
                            settings.calendarConfig.calendarStyle !== "julian",
                        },
                        {
                          value: "julian",
                          label: "Julian",
                          isSelected:
                            settings.calendarConfig.calendarStyle === "julian",
                        },
                      ] as const
                    ).map((option) => (
                      <Pressable
                        key={option.value}
                        accessibilityRole="radio"
                        accessibilityLabel={option.label}
                        accessibilityState={{ selected: option.isSelected }}
                        onPress={() =>
                          handleUpdateCalendarConfig({
                            calendarStyle: option.value,
                          })
                        }
                        style={({ pressed }) => [
                          styles.segmentedPill,
                          {
                            backgroundColor: option.isSelected
                              ? colors.accentFill
                              : colors.bgSurfaceSubtle,
                            borderColor: option.isSelected
                              ? colors.accentFill
                              : colors.borderSubtle,
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <Text
                          numberOfLines={2}
                          style={[
                            type.caption,
                            styles.centeredPillLabel,
                            {
                              color: option.isSelected
                                ? colors.onAccentFill
                                : colors.textPrimary,
                              fontWeight: option.isSelected ? "700" : "600",
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={styles.subGroup}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Paschalion (Date of Pascha / Easter)
                  </Text>
                  <View
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Paschalion computation"
                    style={styles.segmentedRow}
                  >
                    {(
                      [
                        { value: "gregorian", label: "Gregorian" },
                        { value: "julian", label: "Julian" },
                      ] as ReadonlyArray<{
                        value: PaschalionStyle;
                        label: string;
                      }>
                    ).map((option) => {
                      const selected =
                        settings.calendarConfig.paschalion === option.value;
                      return (
                        <Pressable
                          key={option.value}
                          accessibilityRole="radio"
                          accessibilityLabel={option.label}
                          accessibilityState={{ selected }}
                          onPress={() =>
                            handleUpdateCalendarConfig({
                              paschalion: option.value,
                            })
                          }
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

            {/* Parallel Liturgical Text */}
            <SwitchRow
              label="Parallel Liturgical Text"
              description="Displays Latin, Church Slavonic, Greek, or Syriac alongside English in Pew Mode and Booth Mode where available."
              value={settings.calendarConfig.showParallelLiturgicalText}
              onValueChange={(value) =>
                handleUpdateCalendarConfig({
                  showParallelLiturgicalText: value,
                })
              }
            />

            <RowDivider />

            {/* Traditional 15-Mystery Rosary Cycle */}
            <SwitchRow
              label="Traditional 15-Mystery Rosary Cycle"
              description="Uses Joyful (Mon/Thu), Sorrowful (Tue/Fri), and Glorious (Wed/Sat/Sun) mysteries instead of the 20-mystery cycle with Luminous on Thursday."
              value={settings.useTraditional15MysteryRosary}
              onValueChange={(value) => {
                triggerHaptic("selection");
                void updateSettings({ useTraditional15MysteryRosary: value });
              }}
            />

            {/* 1962 Leonine Prayers after Low Mass */}
            {settings.riteId === "roman_1962" ? (
              <>
                <RowDivider />
                <SwitchRow
                  label="1962 Leonine Prayers After Low Mass"
                  description="Includes the three Hail Marys, Hail Holy Queen, and St. Michael Prayer at the close of Pew Mode."
                  value={settings.showLeoninePrayers1962}
                  onValueChange={(value) => {
                    triggerHaptic("selection");
                    void updateSettings({ showLeoninePrayers1962: value });
                  }}
                />
              </>
            ) : null}

            {/* Voluntary Traditional Fasts (roman_1962 & ordinariate_dw) */}
            {showVoluntaryFastToggle ? (
              <>
                <RowDivider />
                <SwitchRow
                  label="Show Voluntary Traditional Fasts (Ember & Vigils)"
                  description="Marks traditional Ember Days and Vigils on the calendar as optional, voluntary devotions (not binding under CIC 1983)."
                  value={settings.calendarConfig.showVoluntaryTraditionalFasts}
                  onValueChange={(value) =>
                    handleUpdateCalendarConfig({
                      showVoluntaryTraditionalFasts: value,
                    })
                  }
                />
              </>
            ) : null}

            <RowDivider />

            {/* Eucharistic Fast Duration */}
            <View style={styles.subGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Eucharistic Fast Duration
              </Text>
              {isEasternCatholic ? (
                <>
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    Set according to your eparchy&apos;s particular law (CCEO
                    Can. 713 §2).
                  </Text>
                  <View
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Eucharistic fast duration"
                    style={styles.segmentedRow}
                  >
                    {EASTERN_FAST_OPTIONS.map((option) => {
                      const selected =
                        settings.eucharisticFastDurationMinutes ===
                        option.value;
                      return (
                        <Pressable
                          key={option.value}
                          accessibilityRole="radio"
                          accessibilityLabel={option.label}
                          accessibilityState={{ selected }}
                          onPress={() => {
                            triggerHaptic("selection");
                            void updateSettings({
                              eucharisticFastDurationMinutes: option.value,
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
                </>
              ) : (
                <View
                  style={[
                    styles.infoRowBox,
                    {
                      backgroundColor: colors.bgCanvas,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                    1 Hour (CIC Can. 919 §1)
                  </Text>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    Latin Church discipline: abstain from food and drink for 1
                    hour before Holy Communion (water and medicine excepted).
                  </Text>
                </View>
              )}
            </View>

            <RowDivider />

            {/* Local Parish Confession Times Row */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Local Parish Confession Times. ${
                parishSchedules.length > 0
                  ? `${parishSchedules.length} saved`
                  : "None saved yet"
              }`}
              accessibilityHint="Opens Local Parish Confession Times manager"
              accessibilityState={{ disabled: false }}
              onPress={handleOpenParishSchedule}
              style={({ pressed }) => [
                styles.navRow,
                {
                  backgroundColor: pressed
                    ? colors.bgSurfaceSubtle
                    : colors.bgCanvas,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <View style={styles.iconLabelRow}>
                <MapPin
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                  accessibilityElementsHidden
                />
                <View style={styles.radioTextCol}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Local Parish Confession Times
                  </Text>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {parishSchedules.length > 0
                      ? `${parishSchedules.length} weekly ${
                          parishSchedules.length === 1 ? "slot" : "slots"
                        } saved on device`
                      : "Add your parish's weekly confession schedule"}
                  </Text>
                </View>
              </View>
              <ChevronRight
                size={18}
                color={colors.textTertiary}
                strokeWidth={2}
              />
            </Pressable>
          </View>
        </Card>
      </View>

      {/* ─── SECTION 3: KID MODE & IPAD FAMILY LOCK ─────────────────────────── */}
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
                    Catholic Rite, or erasing data.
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

      {/* ─── SECTION 4: SECURITY & PRIVACY LOCK ─────────────────────────────── */}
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

      {/* ─── SECTION 5: REMINDERS & NOTIFICATIONS ───────────────────────────── */}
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
                confession, Daily Office, and Examen reminders can arrive on
                time.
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
              description="Sends a quiet, discreet reminder to make time for prayer and reconciliation when grave matter is on your list."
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
                accessibilityHint="Opens time picker to change your daily examen reminder time"
                accessibilityState={{
                  expanded: activeTimePicker === "examen",
                }}
                onPress={() => {
                  triggerHaptic("selection");
                  setActiveTimePicker((prev) =>
                    prev === "examen" ? null : "examen",
                  );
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
                    Examen Reminder Time
                  </Text>
                </View>
                <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                  {formattedExamenTime}
                </Text>
              </Pressable>

              {renderInlineTimePicker(
                "examen",
                "Daily Examen time",
                settings.dailyExamenTime.hour,
                settings.dailyExamenTime.minute,
                formattedExamenTime,
              )}
            </View>

            <RowDivider />

            {/* Daily Office Reminders (Morning & Compline) */}
            <SwitchRow
              label="Daily Office Reminders (Morning & Compline)"
              description="Gentle daily cues for Morning Offering and Night Prayer (Compline)."
              value={settings.dailyOfficeReminderEnabled}
              onValueChange={(next) =>
                void handleToggleReminder("dailyOfficeReminderEnabled", next)
              }
            />

            {settings.dailyOfficeReminderEnabled ? (
              <View style={styles.subGroup}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Morning Offering Time: ${formattedOfficeMorningTime}`}
                  accessibilityHint="Opens time picker for Morning Offering reminder"
                  accessibilityState={{
                    expanded: activeTimePicker === "office_morning",
                  }}
                  onPress={() => {
                    triggerHaptic("selection");
                    setActiveTimePicker((prev) =>
                      prev === "office_morning" ? null : "office_morning",
                    );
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
                    />
                    <Text
                      style={[type.bodyStrong, { color: colors.textPrimary }]}
                    >
                      Morning Offering Time
                    </Text>
                  </View>
                  <Text
                    style={[type.bodyStrong, { color: colors.accentPrimary }]}
                  >
                    {formattedOfficeMorningTime}
                  </Text>
                </Pressable>

                {renderInlineTimePicker(
                  "office_morning",
                  "Morning Offering time",
                  settings.dailyOfficeMorningTime.hour,
                  settings.dailyOfficeMorningTime.minute,
                  formattedOfficeMorningTime,
                )}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Night Prayer Compline Time: ${formattedOfficeComplineTime}`}
                  accessibilityHint="Opens time picker for Compline reminder"
                  accessibilityState={{
                    expanded: activeTimePicker === "office_compline",
                  }}
                  onPress={() => {
                    triggerHaptic("selection");
                    setActiveTimePicker((prev) =>
                      prev === "office_compline" ? null : "office_compline",
                    );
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
                    />
                    <Text
                      style={[type.bodyStrong, { color: colors.textPrimary }]}
                    >
                      Night Prayer (Compline) Time
                    </Text>
                  </View>
                  <Text
                    style={[type.bodyStrong, { color: colors.accentPrimary }]}
                  >
                    {formattedOfficeComplineTime}
                  </Text>
                </Pressable>

                {renderInlineTimePicker(
                  "office_compline",
                  "Compline time",
                  settings.dailyOfficeComplineTime.hour,
                  settings.dailyOfficeComplineTime.minute,
                  formattedOfficeComplineTime,
                )}
              </View>
            ) : null}

            {/* Penance Completion Nudge */}
            {effectiveProfile.features.showAssignedPenanceTracker ? (
              <>
                <RowDivider />
                <SwitchRow
                  label="Penance Completion Nudge"
                  description={`Gentle reminder while ${effectiveProfile.terminology.penanceLabel.toLowerCase()} is still pending.`}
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

      {/* ─── SECTION 6: APPEARANCE, ACCESSIBILITY & BOOTH MODE ──────────────── */}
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

      {/* ─── SECTION 7: EXAMINATION PREFERENCES ─────────────────────────────── */}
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

            {effectiveProfile.features.showMortalVenialDiscernment ? (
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

      {/* ─── SECTION 8: DATA, EXPORT, DANGER ZONE & ABOUT ───────────────────── */}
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
                  <Button
                    title={`Clear Devotions & Schedules (${devotionsDataCount})`}
                    variant="secondary"
                    size="sm"
                    fullWidth
                    disabled={devotionsDataCount === 0}
                    onPress={() =>
                      handleGranularClear(
                        "devotions",
                        "Clear Devotions & Schedules",
                        "Clears saved prayer companion progress, Eucharistic fast timer, Virtue focus, parish confession times, prayer intentions, novenas, and missal notes.",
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
                    penances, indulgences, spiritual journal, devotions, parish
                    schedules, Parent PIN, and settings from this device. Type
                    DELETE below to confirm.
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

        {/* Scripture & Liturgical Text Attributions Card */}
        <Card variant="default" padding="lg">
          <View style={styles.cardStack}>
            <View style={styles.iconLabelRow}>
              <ScrollText
                size={18}
                color={colors.accentPrimary}
                strokeWidth={2.1}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
              <Text
                accessibilityRole="header"
                style={[type.sectionHeader, { color: colors.textSecondary }]}
              >
                Scripture &amp; Liturgical Text Attributions
              </Text>
            </View>

            <View style={styles.sourcesList}>
              {LITURGICAL_ATTRIBUTIONS.map((item) => (
                <View key={item.title} style={styles.attributionItem}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {item.detail}
                  </Text>
                </View>
              ))}
            </View>

            <View
              style={[
                styles.disclaimerBox,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                Copyright Integrity Note: Modern copyrighted parish missal and
                lectionary translations (such as ICEL 2011 Roman Missal, NABRE,
                and official modern Divine Worship, Maronite, Syro-Malabar, or
                Ruthenian 2007 liturgical books) are intentionally NOT
                bulk-bundled in this app out of respect for Church copyright.
                Follow along with your parish pew missal or link out to
                official readings when desired.
              </Text>
            </View>
          </View>
        </Card>

        {/* About Confessitron & Authoritative Catholic Sources */}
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
                  Support &amp; FAQ
                </Text>
                <ExternalLink
                  size={17}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                />
              </Pressable>
            </View>

            <RowDivider />

            {/* Authoritative Catholic Sources (Dynamically Driven by Active Rite) */}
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
                  Authoritative Catholic Sources ({effectiveProfile.shortName})
                </Text>
              </View>

              <View style={styles.sourcesList}>
                {effectiveProfile.authoritativeSources.map((source) => (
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
                Pastoral &amp; Wellness Disclaimer
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                Confessitron is a private Catholic devotional aid for preparing
                for the Sacrament of Reconciliation, following the liturgy, and
                praying daily. It does not replace sacramental confession with a
                Catholic priest, nor does it provide medical, psychiatric, or
                crisis intervention services. If you are in distress, call or
                text 988 (US/Canada) or visit findahelpline.com.
              </Text>
            </View>
          </View>
        </Card>
      </View>
        </>
      )}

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
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  centeredPillLabel: {
    textAlign: "center",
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
  riteRowHeader: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  riteRowTitle: {
    flexShrink: 1,
  },
  charismPreviewBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  infoRowBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.sm,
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
    gap: spacing.sm,
  },
  attributionItem: {
    gap: 2,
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
  parentLockCard: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  parentLockIconWrap: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  parentLockCentered: {
    textAlign: "center",
  },
});
