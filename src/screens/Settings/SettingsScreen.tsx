import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  AppState,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { format } from "date-fns";
import * as Application from "expo-application";
import Constants from "expo-constants";
import {
  AlertTriangle,
  Bell,
  BellOff,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  Database,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  MapPin,
  Minus,
  Palette,
  Plus,
  ScrollText,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { BrandEmblem } from "@/components/BrandEmblem";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import {
  DevotionScheduleModal,
  formatDevotionScheduleSummary,
} from "@/components/DevotionScheduleModal";
import { PinPromptModal } from "@/components/PinPromptModal";
import { Screen } from "@/components/Screen";
import {
  useAppStore,
  useEffectiveProfile,
  type GranularClearTarget,
} from "@/context/AppStoreContext";
import type { RootStackParamList } from "@/navigation/types";
import {
  FASTING_EVE_TIME,
  HOLY_DAY_EVE_TIME,
  SUNDAY_MORNING_TIME,
  SUNDAY_VIGIL_TIME,
  exportJournalFile,
  formatSlotTime12h,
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
  AngelusBellsConfig,
  BookmarkedDevotion,
  CommandmentNumbering,
  ConfessionCadenceDays,
  HolyDaysRegion,
  LiturgicalRiteId,
  PaschalionStyle,
  ReadingScale,
  ReminderTime,
  SpiritualityId,
  ThemeMode,
  VocationPackId,
} from "@/types";

const PRIVACY_POLICY_URL =
  "https://probalex.github.io/ConfessionalExamination/privacy.html";
const SUPPORT_FAQ_URL =
  "https://probalex.github.io/ConfessionalExamination/support.html";

type AccordionSectionId =
  | "rite"
  | "spirituality"
  | "devotions"
  | "reminders"
  | "appearance"
  | "privacy"
  | "data";

const VALID_SECTION_IDS: ReadonlyArray<AccordionSectionId> = [
  "rite",
  "spirituality",
  "devotions",
  "reminders",
  "appearance",
  "privacy",
  "data",
];

function isValidSectionId(val: string | undefined): val is AccordionSectionId {
  return Boolean(val && VALID_SECTION_IDS.includes(val as AccordionSectionId));
}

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
  { value: "UNIVERSAL", label: "Universal" },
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
  | "penanceReminderEnabled"
  | "fastingReminderEnabled"
  | "holyDayReminderEnabled"
  | "firstFridayReminderEnabled"
  | "firstSaturdayReminderEnabled"
  | "sundayVigilReminderEnabled"
  | "sundayMorningReminderEnabled";

type ActiveTimePickerKey =
  | "examen"
  | "office_morning"
  | "office_compline"
  | "angelus_morning"
  | "angelus_noon"
  | "angelus_evening"
  | "fasting_morning"
  | "holy_day_morning"
  | null;

function shiftReminderTime(time: ReminderTime, deltaMinutes: number): ReminderTime {
  const total =
    (time.hour * 60 + time.minute + deltaMinutes + 24 * 60) % (24 * 60);
  return {
    hour: Math.floor(total / 60),
    minute: total % 60,
  };
}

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
  highlighted?: boolean;
}

function SwitchRow({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
  highlighted = false,
}: SwitchRowProps) {
  const { colors, type } = useTheme();
  return (
    <View
      style={[
        styles.switchRow,
        highlighted && {
          backgroundColor: colors.bgTintPrimary,
          borderRadius: radii.md,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
          marginHorizontal: -spacing.sm,
        },
      ]}
    >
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

interface DividedItem {
  key: string;
  node: React.ReactNode;
}

function renderDividedItems(
  items: Array<DividedItem | false | null | undefined>,
): React.ReactNode {
  const visible = items.filter((item): item is DividedItem => Boolean(item));
  return visible.map((item, index) => (
    <React.Fragment key={item.key}>
      {index > 0 ? <RowDivider /> : null}
      {item.node}
    </React.Fragment>
  ));
}

interface TimeStepperControlProps {
  label: string;
  time: ReminderTime;
  onStep: (deltaMinutes: number) => void;
  onPressTime?: () => void;
  isPickerOpen?: boolean;
  disabled?: boolean;
}

function TimeStepperControl({
  label,
  time,
  onStep,
  onPressTime,
  isPickerOpen = false,
  disabled = false,
}: TimeStepperControlProps) {
  const { colors, type } = useTheme();
  const formattedTime = formatSlotTime12h(time.hour, time.minute);
  return (
    <View
      style={[
        styles.miniStepperBox,
        {
          backgroundColor: colors.bgSurface,
          borderColor: isPickerOpen ? colors.accentPrimary : colors.borderSubtle,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} 15 minutes earlier`}
        disabled={disabled}
        onPress={() => onStep(-15)}
        style={({ pressed }) => [
          styles.miniStepperBtn,
          {
            backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
          },
        ]}
      >
        <Minus size={15} color={colors.textPrimary} strokeWidth={2.2} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} time ${formattedTime}. Tap to pick exact time`}
        accessibilityState={{ expanded: isPickerOpen, disabled }}
        disabled={disabled || !onPressTime}
        onPress={onPressTime}
        style={({ pressed }) => [
          styles.miniStepperClockBtn,
          {
            backgroundColor:
              pressed || isPickerOpen ? colors.bgTintPrimary : "transparent",
          },
        ]}
      >
        <Text
          style={[
            type.caption,
            styles.miniStepperClock,
            { color: colors.accentPrimary, fontWeight: "700" },
          ]}
        >
          {formattedTime}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} 15 minutes later`}
        disabled={disabled}
        onPress={() => onStep(15)}
        style={({ pressed }) => [
          styles.miniStepperBtn,
          {
            backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
          },
        ]}
      >
        <Plus size={15} color={colors.textPrimary} strokeWidth={2.2} />
      </Pressable>
    </View>
  );
}

interface AccordionCardProps {
  id: AccordionSectionId;
  icon: React.ReactNode;
  title: string;
  summary: string;
  expanded: boolean;
  collapsible?: boolean;
  onToggle: (id: AccordionSectionId) => void;
  onSectionLayout?: (id: AccordionSectionId, y: number) => void;
  children: React.ReactNode;
}

function AccordionCard({
  id,
  icon,
  title,
  summary,
  expanded,
  collapsible = true,
  onToggle,
  onSectionLayout,
  children,
}: AccordionCardProps) {
  const { colors, type } = useTheme();
  return (
    <View
      onLayout={(event) => {
        onSectionLayout?.(id, event.nativeEvent.layout.y);
      }}
    >
      <Card variant="default" padding="sm" style={styles.accordionCard}>
        <Pressable
          accessibilityRole={collapsible ? "button" : "header"}
          accessibilityLabel={`${title}. ${summary}`}
          accessibilityState={collapsible ? { expanded } : undefined}
          disabled={!collapsible}
          onPress={collapsible ? () => onToggle(id) : undefined}
          style={({ pressed }) => [
            styles.accordionHeader,
            {
              backgroundColor:
                collapsible && pressed
                  ? colors.bgSurfaceSubtle
                  : colors.bgSurface,
              borderTopLeftRadius: radii.lg,
              borderTopRightRadius: radii.lg,
              borderBottomLeftRadius: expanded ? 0 : radii.lg,
              borderBottomRightRadius: expanded ? 0 : radii.lg,
            },
          ]}
        >
          <View
            style={[
              styles.accordionIconWrap,
              {
                backgroundColor: expanded
                  ? colors.bgTintPrimary
                  : colors.bgSurfaceSubtle,
              },
            ]}
          >
            {icon}
          </View>
          <View style={styles.accordionTitleCol}>
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              {title}
            </Text>
            <Text
              numberOfLines={1}
              style={[type.caption, { color: colors.textSecondary }]}
            >
              {summary}
            </Text>
          </View>
          {collapsible ? (
            expanded ? (
              <ChevronUp
                size={20}
                color={colors.accentPrimary}
                strokeWidth={2.2}
              />
            ) : (
              <ChevronDown
                size={20}
                color={colors.textTertiary}
                strokeWidth={2.2}
              />
            )
          ) : null}
        </Pressable>

        {expanded ? (
          <View
            style={[
              styles.accordionBody,
              { borderTopColor: colors.borderSubtle },
            ]}
          >
            {children}
          </View>
        ) : null}
      </Card>
    </View>
  );
}

export function SettingsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList, "Settings">>();
  const route = useRoute<RouteProp<RootStackParamList, "Settings">>();
  const { colors, type } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const isNarrowScreen = windowWidth < 390;
  const effectiveProfile = useEffectiveProfile();
  const {
    settings,
    lastConfessionDate,
    sinList,
    temptationLogs,
    examenDraft,
    indulgenceRecords,
    journalEntries,
    parishSchedules,
    prayerSession,
    bookmarkedDevotions,
    eucharisticFast,
    virtueFocus,
    prayerIntentions,
    novenas,
    customMissalNotes,
    updateSettings,
    updateBookmarkSchedule,
    removeBookmarkWithUndo,
    setLastConfessionDate,
    clearGranularData,
    clearAllAppData,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const sectionYRef = useRef<Partial<Record<AccordionSectionId, number>>>({});
  const initialSectionParam = route.params?.initialSection;
  const pendingScrollSectionRef = useRef<AccordionSectionId | null>(
    isValidSectionId(initialSectionParam) ? initialSectionParam : null,
  );
  const defaultOpenSection: AccordionSectionId = isValidSectionId(
    initialSectionParam,
  )
    ? initialSectionParam
    : "rite";

  const [expandedSections, setExpandedSections] = useState<
    Record<AccordionSectionId, boolean>
  >({
    rite: defaultOpenSection === "rite",
    spirituality: defaultOpenSection === "spirituality",
    devotions: defaultOpenSection === "devotions",
    reminders: defaultOpenSection === "reminders",
    appearance: defaultOpenSection === "appearance",
    privacy: defaultOpenSection === "privacy",
    data: defaultOpenSection === "data",
  });

  const scrollToSection = useCallback((id: AccordionSectionId) => {
    const y = sectionYRef.current[id];
    if (typeof y === "number") {
      pendingScrollSectionRef.current = null;
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({
          y: Math.max(0, y - spacing.md),
          animated: true,
        });
      });
    } else {
      pendingScrollSectionRef.current = id;
    }
  }, []);

  useEffect(() => {
    if (isValidSectionId(initialSectionParam)) {
      setExpandedSections({
        rite: initialSectionParam === "rite",
        spirituality: initialSectionParam === "spirituality",
        devotions: initialSectionParam === "devotions",
        reminders: initialSectionParam === "reminders",
        appearance: initialSectionParam === "appearance",
        privacy: initialSectionParam === "privacy",
        data: initialSectionParam === "data",
      });
      scrollToSection(initialSectionParam);
    }
  }, [initialSectionParam, scrollToSection]);

  const [searchQuery, setSearchQuery] = useState("");
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const matches = useCallback(
    (...terms: Array<string | undefined | null>): boolean => {
      if (!isSearching) {
        return true;
      }
      return terms.some(
        (term) => typeof term === "string" && term.toLowerCase().includes(normalizedQuery),
      );
    },
    [isSearching, normalizedQuery],
  );

  const handleToggleSection = useCallback(
    (id: AccordionSectionId) => {
      triggerHaptic("selection");
      setExpandedSections((prev) => ({
        ...prev,
        [id]: !prev[id],
      }));
    },
    [triggerHaptic],
  );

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
      customMissalNotes.length +
      bookmarkedDevotions.length;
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
    bookmarkedDevotions.length,
    customMissalNotes.length,
    eucharisticFast,
    novenas.length,
    parishSchedules.length,
    prayerIntentions.length,
    prayerSession,
    virtueFocus,
  ]);

  const scheduledBookmarks = useMemo(
    () =>
      bookmarkedDevotions.filter(
        (b) => b.schedule && b.schedule.enabled && b.schedule.frequency !== "none",
      ),
    [bookmarkedDevotions],
  );

  const hasAnyEnabledAngelusBell =
    settings.angelusBells.morning.enabled ||
    settings.angelusBells.noon.enabled ||
    settings.angelusBells.evening.enabled;

  const activeRemindersCount = useMemo(() => {
    let count = 0;
    if (settings.dailyExamenReminder) count += 1;
    if (
      settings.penanceReminderEnabled &&
      effectiveProfile.features.showAssignedPenanceTracker
    ) {
      count += 1;
    }
    if (!settings.kidModeEnabled) {
      if (settings.angelusBells.enabled && hasAnyEnabledAngelusBell) count += 1;
      if (settings.fastingReminderEnabled) count += 1;
      if (settings.holyDayReminderEnabled) count += 1;
      if (settings.firstFridayReminderEnabled) count += 1;
      if (settings.firstSaturdayReminderEnabled) count += 1;
      if (settings.sundayVigilReminderEnabled) count += 1;
      if (settings.sundayMorningReminderEnabled) count += 1;
      if (settings.confessionReminderEnabled) count += 1;
      if (settings.graveSinReminderEnabled) count += 1;
      if (settings.dailyOfficeReminderEnabled) count += 1;
      count += scheduledBookmarks.length;
    }
    return count;
  }, [
    effectiveProfile.features.showAssignedPenanceTracker,
    hasAnyEnabledAngelusBell,
    scheduledBookmarks.length,
    settings,
  ]);

  // Live hardware & OS permission states
  const [biometric, setBiometric] = useState<BiometricCapability>({
    available: false,
    label: Platform.OS === "ios" ? "Face ID / Passcode" : "Biometrics / Passcode",
  });
  const [notifPermission, setNotifPermission] =
    useState<NotificationPermissionState>("undetermined");

  // Interactive pickers & devotion schedule editor modal
  const [showConfessionDatePicker, setShowConfessionDatePicker] = useState(false);
  const [activeTimePicker, setActiveTimePicker] =
    useState<ActiveTimePickerKey>(null);
  const [webDateInput, setWebDateInput] = useState("");
  const [editingBookmark, setEditingBookmark] =
    useState<BookmarkedDevotion | null>(null);
  const [editingBookmarkDefaultReminderOn, setEditingBookmarkDefaultReminderOn] =
    useState(false);

  // PIN Guard Modal state
  const [pinFlow, setPinFlow] = useState<PinFlow>({ kind: "none" });
  const [pinError, setPinError] = useState<string | null>(null);
  const [parentSessionUnlocked, setParentSessionUnlocked] = useState(false);

  const isParentControlsLocked =
    settings.kidModeEnabled &&
    settings.hasKidModePin &&
    !parentSessionUnlocked;

  const handleSectionLayout = useCallback(
    (id: AccordionSectionId, y: number) => {
      sectionYRef.current[id] = y;
      if (pendingScrollSectionRef.current === id && !isParentControlsLocked) {
        pendingScrollSectionRef.current = null;
        requestAnimationFrame(() => {
          scrollRef.current?.scrollTo({
            y: Math.max(0, y - spacing.md),
            animated: true,
          });
        });
      }
    },
    [isParentControlsLocked],
  );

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

  // ─── Permission Request Helper (ONLY on explicit opt-in toggle ON) ────────

  const ensureNotificationPermission = useCallback(async (): Promise<boolean> => {
    const currentStatus = await getNotificationPermissionStatus();
    setNotifPermission(currentStatus);

    if (currentStatus === "unavailable") {
      showNotice(
        "Notifications Unavailable",
        "Scheduled local reminders are unavailable on this device right now.",
      );
      return false;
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
        return false;
      }
    }

    return true;
  }, []);

  // ─── Parent PIN Guard Helper ──────────────────────────────────────────────

  const guardWithParentPin = useCallback(
    (title: string, subtitle: string, action: () => void | Promise<void>) => {
      if (
        settings.kidModeEnabled &&
        settings.hasKidModePin &&
        !parentSessionUnlocked
      ) {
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
    [parentSessionUnlocked, settings.hasKidModePin, settings.kidModeEnabled],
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
        setParentSessionUnlocked(true);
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

  // ─── Rite, Charism, Calendar, Vocations Handlers ──────────────────────────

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

  // ─── Kid Mode & Security Handlers ─────────────────────────────────────────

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

  // ─── Notifications, Angelus Bells & Calendar Alert Handlers ───────────────

  const handleToggleReminder = useCallback(
    async (key: ReminderToggleKey, nextValue: boolean) => {
      if (!nextValue) {
        triggerHaptic("selection");
        await updateSettings({ [key]: false });
        return;
      }

      const ok = await ensureNotificationPermission();
      if (!ok) {
        return;
      }

      triggerHaptic("selection");
      await updateSettings({ [key]: true });
    },
    [ensureNotificationPermission, triggerHaptic, updateSettings],
  );

  const handleUpdateAngelus = useCallback(
    async (nextConfig: AngelusBellsConfig, requestPermissionIfEnabling = false) => {
      const anyBellEnabled =
        nextConfig.morning.enabled ||
        nextConfig.noon.enabled ||
        nextConfig.evening.enabled;

      const normalizedConfig: AngelusBellsConfig = !anyBellEnabled
        ? { ...nextConfig, enabled: false }
        : nextConfig;

      if (requestPermissionIfEnabling && normalizedConfig.enabled) {
        const ok = await ensureNotificationPermission();
        if (!ok) {
          return;
        }
      }
      triggerHaptic("selection");
      await updateSettings({ angelusBells: normalizedConfig });
    },
    [ensureNotificationPermission, triggerHaptic, updateSettings],
  );

  const handleToggleBookmarkReminder = useCallback(
    async (bookmark: BookmarkedDevotion, nextEnabled: boolean) => {
      if (
        nextEnabled &&
        (!bookmark.schedule || bookmark.schedule.frequency === "none")
      ) {
        triggerHaptic("selection");
        setEditingBookmarkDefaultReminderOn(true);
        setEditingBookmark(bookmark);
        return;
      }

      if (nextEnabled) {
        const ok = await ensureNotificationPermission();
        if (!ok) {
          return;
        }
      }
      triggerHaptic("selection");
      const currentSchedule = bookmark.schedule;
      await updateBookmarkSchedule(bookmark.id, {
        enabled: nextEnabled,
        frequency:
          currentSchedule?.frequency && currentSchedule.frequency !== "none"
            ? currentSchedule.frequency
            : "daily",
        weekdays: currentSchedule?.weekdays,
        dayOfMonth: currentSchedule?.dayOfMonth,
        time: currentSchedule?.time ?? { hour: 8, minute: 0 },
      });
    },
    [ensureNotificationPermission, triggerHaptic, updateBookmarkSchedule],
  );

  const applyTimeUpdate = useCallback(
    (target: Exclude<ActiveTimePickerKey, null>, nextTime: ReminderTime) => {
      if (target === "examen") {
        void updateSettings({ dailyExamenTime: nextTime });
      } else if (target === "office_morning") {
        void updateSettings({ dailyOfficeMorningTime: nextTime });
      } else if (target === "office_compline") {
        void updateSettings({ dailyOfficeComplineTime: nextTime });
      } else if (target === "angelus_morning") {
        void handleUpdateAngelus({
          ...settings.angelusBells,
          morning: { ...settings.angelusBells.morning, time: nextTime },
        });
      } else if (target === "angelus_noon") {
        void handleUpdateAngelus({
          ...settings.angelusBells,
          noon: { ...settings.angelusBells.noon, time: nextTime },
        });
      } else if (target === "angelus_evening") {
        void handleUpdateAngelus({
          ...settings.angelusBells,
          evening: { ...settings.angelusBells.evening, time: nextTime },
        });
      } else if (target === "fasting_morning") {
        void updateSettings({ fastingReminderTime: nextTime });
      } else if (target === "holy_day_morning") {
        void updateSettings({ holyDayReminderTime: nextTime });
      }
    },
    [handleUpdateAngelus, settings.angelusBells, updateSettings],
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
      applyTimeUpdate(target, nextTime);
    },
    [applyTimeUpdate, triggerHaptic],
  );

  const handleAdjustReminderMinutesWeb = useCallback(
    (target: Exclude<ActiveTimePickerKey, null>, deltaMinutes: number) => {
      const source =
        target === "examen"
          ? settings.dailyExamenTime
          : target === "office_morning"
            ? settings.dailyOfficeMorningTime
            : target === "office_compline"
              ? settings.dailyOfficeComplineTime
              : target === "angelus_morning"
                ? settings.angelusBells.morning.time
                : target === "angelus_noon"
                  ? settings.angelusBells.noon.time
                  : target === "angelus_evening"
                    ? settings.angelusBells.evening.time
                    : target === "fasting_morning"
                      ? settings.fastingReminderTime
                      : settings.holyDayReminderTime;
      const nextTime = shiftReminderTime(source, deltaMinutes);
      applyTimeUpdate(target, nextTime);
    },
    [
      applyTimeUpdate,
      settings.angelusBells.evening.time,
      settings.angelusBells.morning.time,
      settings.angelusBells.noon.time,
      settings.dailyExamenTime,
      settings.dailyOfficeComplineTime,
      settings.dailyOfficeMorningTime,
      settings.fastingReminderTime,
      settings.holyDayReminderTime,
    ],
  );

  const handleJumpToLastConfessionDate = useCallback(() => {
    triggerHaptic("selection");
    setExpandedSections((prev) => ({
      ...prev,
      spirituality: true,
    }));
    if (Platform.OS === "web") {
      setWebDateInput(
        parsedLastConfession
          ? format(parsedLastConfession, "yyyy-MM-dd")
          : format(new Date(), "yyyy-MM-dd"),
      );
    }
    setShowConfessionDatePicker(true);
    scrollToSection("spirituality");
  }, [parsedLastConfession, scrollToSection, triggerHaptic]);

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
    } finally {
      setIsClearingAll(false);
    }
  }, [
    clearAllAppData,
    deleteConfirmText,
    isClearingAll,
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
    "3.1.0";
  const appBuild = Application.nativeBuildVersion;
  const versionDisplay = appBuild
    ? `Version ${appVersion} (${appBuild})`
    : `Version ${appVersion}`;

  const notificationBadge = useMemo(() => {
    switch (notifPermission) {
      case "granted":
        return { label: "Allowed", tone: "success" as const };
      case "denied":
        return { label: "Blocked", tone: "warning" as const };
      case "undetermined":
        return { label: "Not Requested", tone: "neutral" as const };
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

  // ─── Live Section Summaries ────────────────────────────────────────────────

  const themeLabel =
    THEME_OPTIONS.find((t) => t.value === settings.themeMode)?.label ?? "System";
  const readingScaleLabel =
    READING_SCALE_OPTIONS.find((r) => r.value === settings.readingScale)?.label ??
    "Standard";
  const optionalVocationCount = settings.enabledVocations.filter(
    (v) => v !== "general" && v !== "children",
  ).length;
  const fastDurationLabel = isEasternCatholic
    ? `${settings.eucharisticFastDurationMinutes / 60} hr`
    : "1 hr";
  const holyDaysRegionLabel =
    settings.calendarConfig.holyDaysRegion === "UNIVERSAL"
      ? "Universal"
      : settings.calendarConfig.holyDaysRegion;

  const riteSummary = `${effectiveProfile.shortName} · ${holyDaysRegionLabel}`;
  const spiritualitySummary = settings.kidModeEnabled
    ? `${activeSpirituality.shortName} · Kid Mode`
    : optionalVocationCount === 0
      ? `${activeSpirituality.shortName} · General`
      : `${activeSpirituality.shortName} · ${optionalVocationCount} ${
          optionalVocationCount === 1 ? "vocation" : "vocations"
        }`;
  const devotionsSummary = `${
    settings.useTraditional15MysteryRosary ? "15-mystery Rosary" : "20-mystery Rosary"
  } · ${fastDurationLabel} fast`;
  const remindersSummary =
    activeRemindersCount > 0
      ? `${activeRemindersCount} active ${
          activeRemindersCount === 1 ? "reminder" : "reminders"
        }`
      : "All reminders paused";
  const appearanceSummary = `${themeLabel} · ${readingScaleLabel}`;
  const privacySummary = `${
    settings.appLockEnabled ? "App Lock On" : "App Lock Off"
  } · ${settings.kidModeEnabled ? "Kid Mode On" : "Standard Mode"}`;
  const dataSummary = "100% On-Device · Granular clears & Reset";

  // ─── Search Visibility Per Item & Section ─────────────────────────────────

  const matchRitePicker =
    isSearching &&
    matches(
      "catholic rite",
      "sui iuris",
      "roman",
      "byzantine",
      "maronite",
      "syro",
      "ordinariate",
      "1962",
      "latin",
      "eastern",
      "cic",
      "cceo",
    );
  const matchHolyDaysRegion =
    isSearching &&
    matches(
      "holy days of obligation",
      "region",
      "us",
      "ca",
      "uk",
      "au",
      "ie",
      "universal",
      "episcopal",
    );
  const matchEasternCal =
    isSearching &&
    isEasternCatholic &&
    matches(
      "eastern calendar",
      "julian",
      "gregorian",
      "paschalion",
      "easter",
      "pascha",
      "menaion",
    );
  const matchParallelText =
    isSearching &&
    matches(
      "parallel liturgical text",
      "latin",
      "slavonic",
      "greek",
      "syriac",
      "pew mode",
    );
  const matchVoluntaryFasts =
    isSearching &&
    showVoluntaryFastToggle &&
    matches("voluntary traditional fasts", "ember", "vigils", "1962", "ordinariate");
  const matchParishNav =
    isSearching &&
    matches("local parish", "confession times", "mass times", "schedule", "parish");
  const matchRiteScript =
    isSearching &&
    matches("confession rite script", "order of penance", "script", "variant");
  const matchContrition =
    isSearching && matches("act of contrition", "contrition", "prayer");
  const matchDecalogue =
    isSearching &&
    matches(
      "decalogue",
      "commandment numbering",
      "augustinian",
      "septuagint",
      "philonic",
      "2066",
    );

  const headerMatchesRite =
    isSearching && matches("catholic rite", "liturgical calendar");
  const anyItemMatchesRite =
    matchRitePicker ||
    matchHolyDaysRegion ||
    matchEasternCal ||
    matchParallelText ||
    matchVoluntaryFasts ||
    matchParishNav ||
    matchRiteScript ||
    matchContrition ||
    matchDecalogue;
  const showAllRiteItems =
    !isSearching || (headerMatchesRite && !anyItemMatchesRite);

  const showRitePicker = showAllRiteItems || matchRitePicker;
  const showHolyDaysRegion = showAllRiteItems || matchHolyDaysRegion;
  const showEasternCal =
    isEasternCatholic && (showAllRiteItems || matchEasternCal);
  const showParallelText = showAllRiteItems || matchParallelText;
  const showVoluntaryFasts =
    showVoluntaryFastToggle && (showAllRiteItems || matchVoluntaryFasts);
  const showParishNav = showAllRiteItems || matchParishNav;
  const showRiteScript = showAllRiteItems || matchRiteScript;
  const showContrition = showAllRiteItems || matchContrition;
  const showDecalogue = showAllRiteItems || matchDecalogue;

  const showSectionRite = !isSearching || headerMatchesRite || anyItemMatchesRite;

  const matchSpiritualityPicker =
    isSearching &&
    matches(
      "spiritual tradition",
      "charism",
      "ignatian",
      "benedictine",
      "carmelite",
      "dominican",
      "franciscan",
      "salesian",
      "hesychast",
      "scrupulosity",
    );
  const matchVocations =
    isSearching &&
    !settings.kidModeEnabled &&
    matches(
      "state of life",
      "vocation",
      "single",
      "married",
      "parent",
      "teen",
      "student",
      "clergy",
      "religious",
    );
  const matchLastConfession =
    isSearching &&
    matches("last confession date", "backdate", "date", "calendar");
  const matchIndulgenceToggle =
    isSearching &&
    matches("plenary indulgence", "indulgences", "enchiridion", "20-day");
  const matchExamenView =
    isSearching && matches("default view", "checklist", "guided cards", "examen");
  const matchGravityHints =
    isSearching &&
    effectiveProfile.features.showMortalVenialDiscernment &&
    matches("matter-gravity", "gravity hints", "mortal", "venial", "scrupulosity");
  const matchAutoSaveDraft =
    isSearching && matches("auto-save", "examination drafts", "draft");

  const headerMatchesSpirituality =
    isSearching && matches("spirituality", "vocations", "examen");
  const anyItemMatchesSpirituality =
    matchSpiritualityPicker ||
    matchVocations ||
    matchLastConfession ||
    matchIndulgenceToggle ||
    matchExamenView ||
    matchGravityHints ||
    matchAutoSaveDraft;
  const showAllSpiritualityItems =
    !isSearching || (headerMatchesSpirituality && !anyItemMatchesSpirituality);

  const showSpiritualityPicker =
    showAllSpiritualityItems || matchSpiritualityPicker;
  const showVocations =
    !settings.kidModeEnabled && (showAllSpiritualityItems || matchVocations);
  const showLastConfession = showAllSpiritualityItems || matchLastConfession;
  const showIndulgenceToggle =
    showAllSpiritualityItems || matchIndulgenceToggle;
  const showExamenView = showAllSpiritualityItems || matchExamenView;
  const showGravityHints =
    effectiveProfile.features.showMortalVenialDiscernment &&
    (showAllSpiritualityItems || matchGravityHints);
  const showAutoSaveDraft = showAllSpiritualityItems || matchAutoSaveDraft;

  const showSectionSpirituality =
    !isSearching || headerMatchesSpirituality || anyItemMatchesSpirituality;

  const matchRosaryCycle =
    isSearching &&
    matches("rosary", "15-mystery", "20-mystery", "luminous", "traditional");
  const matchLeonine =
    isSearching &&
    settings.riteId === "roman_1962" &&
    matches("leonine", "low mass", "st. michael", "1962");
  const matchFastDuration =
    isSearching &&
    matches("eucharistic fast", "fast duration", "communion", "919", "713");

  const headerMatchesDevotions =
    isSearching && matches("prayer", "fasting", "defaults", "devotions");
  const anyItemMatchesDevotions =
    matchRosaryCycle || matchLeonine || matchFastDuration;
  const showAllDevotionsItems =
    !isSearching || (headerMatchesDevotions && !anyItemMatchesDevotions);

  const showRosaryCycle = showAllDevotionsItems || matchRosaryCycle;
  const showLeonine =
    settings.riteId === "roman_1962" && (showAllDevotionsItems || matchLeonine);
  const showFastDuration = showAllDevotionsItems || matchFastDuration;

  const showSectionDevotions =
    !isSearching || headerMatchesDevotions || anyItemMatchesDevotions;

  const matchDiscreetRow =
    isSearching &&
    matches(
      "discreet notifications",
      "lock screen",
      "neutral",
      "private notifications",
    );
  const matchAngelusBlock =
    isSearching &&
    !settings.kidModeEnabled &&
    matches(
      "angelus",
      "regina caeli",
      "bells",
      "morning bell",
      "midday bell",
      "evening bell",
      "eastertide",
    );
  const matchFastingRemBlock =
    isSearching &&
    !settings.kidModeEnabled &&
    matches(
      "fasting",
      "abstinence",
      "ash wednesday",
      "good friday",
      "lenten",
      "friday",
      "great fast",
      "paramony",
      "voluntary fasts",
      "tradition",
    );
  const matchHolyDayRemBlock =
    isSearching &&
    !settings.kidModeEnabled &&
    matches("holy days of obligation", "vigil eve", "obligation", "feast");
  const matchRhythmsBlock =
    isSearching &&
    !settings.kidModeEnabled &&
    matches(
      "first friday",
      "sacred heart",
      "first saturday",
      "immaculate heart",
      "sunday vigil",
      "sunday morning",
      "mass prep",
    );
  const canShowSacramentalBlock =
    !settings.kidModeEnabled ||
    effectiveProfile.features.showAssignedPenanceTracker;
  const matchSacramentalBlock =
    isSearching &&
    canShowSacramentalBlock &&
    (settings.kidModeEnabled
      ? matches("penance reminder", "penance")
      : matches(
          "confession cadence",
          "confession reminder",
          "grave matter",
          "follow-up",
          "penance reminder",
          "penance",
          "cadence",
        ));
  const matchDailyExamenRem =
    isSearching &&
    matches("daily examen", "examen reminder", "evening", "goodnight");
  const matchDailyOfficeRem =
    isSearching &&
    !settings.kidModeEnabled &&
    matches(
      "daily office",
      "lauds",
      "compline",
      "morning offering",
      "night prayer",
    );
  const matchBookmarksSummary =
    isSearching &&
    !settings.kidModeEnabled &&
    matches(
      "bookmarked devotions",
      "saved devotions",
      "scheduled",
      "chaplet",
      "bookmark",
    );

  const headerMatchesReminders =
    isSearching &&
    matches("reminders", "notifications", "alerts", "bells", "schedule");
  const anyItemMatchesReminders =
    matchDiscreetRow ||
    matchAngelusBlock ||
    matchFastingRemBlock ||
    matchHolyDayRemBlock ||
    matchRhythmsBlock ||
    matchSacramentalBlock ||
    matchDailyExamenRem ||
    matchDailyOfficeRem ||
    matchBookmarksSummary;
  const showAllRemindersItems =
    !isSearching || (headerMatchesReminders && !anyItemMatchesReminders);

  const showDiscreetRow = showAllRemindersItems || matchDiscreetRow;
  const showAngelusBlock =
    !settings.kidModeEnabled && (showAllRemindersItems || matchAngelusBlock);
  const showFastingRemBlock =
    !settings.kidModeEnabled && (showAllRemindersItems || matchFastingRemBlock);
  const showHolyDayRemBlock =
    !settings.kidModeEnabled && (showAllRemindersItems || matchHolyDayRemBlock);
  const showRhythmsBlock =
    !settings.kidModeEnabled && (showAllRemindersItems || matchRhythmsBlock);
  const showSacramentalBlock =
    canShowSacramentalBlock && (showAllRemindersItems || matchSacramentalBlock);
  const showDailyExamenRem = showAllRemindersItems || matchDailyExamenRem;
  const showDailyOfficeRem =
    !settings.kidModeEnabled && (showAllRemindersItems || matchDailyOfficeRem);
  const showBookmarksSummary =
    !settings.kidModeEnabled && (showAllRemindersItems || matchBookmarksSummary);

  const showSectionReminders =
    !isSearching || headerMatchesReminders || anyItemMatchesReminders;

  const matchThemeRow =
    isSearching &&
    matches("theme", "system", "light", "dark", "pure black", "oled");
  const matchReadingScaleRow =
    isSearching && matches("reading text size", "font", "large", "extra large");
  const matchBoothToggles =
    isSearching &&
    matches(
      "booth mode",
      "oled black",
      "auto-dim",
      "brightness",
      "keep screen awake",
      "confessional",
    );
  const matchHapticsRow =
    isSearching && matches("haptic feedback", "haptics", "vibration");

  const headerMatchesAppearance =
    isSearching && matches("appearance", "accessibility", "booth");
  const anyItemMatchesAppearance =
    matchThemeRow || matchReadingScaleRow || matchBoothToggles || matchHapticsRow;
  const showAllAppearanceItems =
    !isSearching || (headerMatchesAppearance && !anyItemMatchesAppearance);

  const showThemeRow = showAllAppearanceItems || matchThemeRow;
  const showReadingScaleRow = showAllAppearanceItems || matchReadingScaleRow;
  const showBoothToggles = showAllAppearanceItems || matchBoothToggles;
  const showHapticsRow = showAllAppearanceItems || matchHapticsRow;

  const showSectionAppearance =
    !isSearching || headerMatchesAppearance || anyItemMatchesAppearance;

  const matchAppLockBlock =
    isSearching &&
    matches(
      "app lock",
      "face id",
      "touch id",
      "biometric",
      "passcode",
      "auto-lock delay",
      "grace",
    );
  const matchPrivacySwitches =
    isSearching &&
    matches(
      "hide screen",
      "app switcher",
      "prevent screenshots",
      "screenshot",
      "auto-clear sin list",
    );
  const matchKidModeBlock =
    isSearching &&
    matches(
      "kid mode",
      "children",
      "first confession",
      "parent pin",
      "family lock",
      "pin",
    );

  const headerMatchesPrivacy =
    isSearching && matches("privacy", "security", "lock", "kid mode");
  const anyItemMatchesPrivacy =
    matchAppLockBlock || matchPrivacySwitches || matchKidModeBlock;
  const showAllPrivacyItems =
    !isSearching || (headerMatchesPrivacy && !anyItemMatchesPrivacy);

  const showAppLockBlock = showAllPrivacyItems || matchAppLockBlock;
  const showPrivacySwitches = showAllPrivacyItems || matchPrivacySwitches;
  const showKidModeBlock = showAllPrivacyItems || matchKidModeBlock;

  const showSectionPrivacy =
    !isSearching || headerMatchesPrivacy || anyItemMatchesPrivacy;

  const matchExportCard =
    isSearching && matches("export", "spiritual journal", "markdown", ".md");
  const matchDangerCard =
    isSearching &&
    matches(
      "manage local data",
      "danger zone",
      "clear",
      "erase",
      "delete",
      "reset",
      "indulgences",
    );
  const matchSourcesCard =
    isSearching &&
    matches(
      "scripture",
      "liturgical text",
      "attributions",
      "copyright",
      "about",
      "version",
      "privacy policy",
      "support",
      "faq",
      "authoritative",
      "sources",
      "disclaimer",
      "988",
    );

  const headerMatchesData =
    isSearching && matches("data", "privacy", "sources", "about");
  const anyItemMatchesData =
    matchExportCard || matchDangerCard || matchSourcesCard;
  const showAllDataItems =
    !isSearching || (headerMatchesData && !anyItemMatchesData);

  const showExportCard = showAllDataItems || matchExportCard;
  const showDangerCard = showAllDataItems || matchDangerCard;
  const showSourcesCard = showAllDataItems || matchSourcesCard;

  const showSectionData =
    !isSearching || headerMatchesData || anyItemMatchesData;

  const anySectionMatches =
    showSectionRite ||
    showSectionSpirituality ||
    showSectionDevotions ||
    showSectionReminders ||
    showSectionAppearance ||
    showSectionPrivacy ||
    showSectionData;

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
      scrollRef={scrollRef}
      scrollable={true}
      edges={["top", "bottom", "left", "right"]}
      keyboardAvoiding={true}
      keyboardVerticalOffset={Platform.OS === "ios" ? 56 : 0}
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
              style={[
                type.screenTitle,
                styles.parentLockCentered,
                { color: colors.textPrimary },
              ]}
            >
              Parent Controls Locked
            </Text>
            <Text
              style={[
                type.body,
                styles.parentLockCentered,
                { color: colors.textSecondary },
              ]}
            >
              Adult settings, security switches, parish schedules, and external links are hidden
              while Kid Mode is protected by a Parent PIN.
            </Text>
            {pinError ? (
              <Text
                style={[
                  type.caption,
                  styles.parentLockCentered,
                  { color: colors.statusDanger },
                ]}
              >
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
          {/* ─── INSTANT SETTINGS SEARCH BAR ──────────────────────────────────── */}
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: colors.bgSurface,
                borderColor: isSearching
                  ? colors.accentPrimary
                  : colors.borderInteractive,
              },
            ]}
          >
            <Search size={18} color={colors.textTertiary} strokeWidth={2} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search settings, bells, rite, privacy..."
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              autoCapitalize="none"
              importantForAutofill="no"
              accessibilityLabel="Search settings"
              returnKeyType="search"
              style={[type.body, styles.searchInput, { color: colors.textPrimary }]}
            />
            {searchQuery.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => {
                  triggerHaptic("selection");
                  setSearchQuery("");
                }}
                style={({ pressed }) => [
                  styles.searchClearBtn,
                  { opacity: pressed ? 0.65 : 1 },
                ]}
              >
                <X size={18} color={colors.textSecondary} strokeWidth={2.2} />
              </Pressable>
            ) : null}
          </View>

          {!anySectionMatches ? (
            <Card variant="default" padding="lg">
              <View style={styles.emptySearch}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  No settings match &ldquo;{searchQuery.trim()}&rdquo;
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Try searching for &ldquo;Angelus&rdquo;, &ldquo;fasting&rdquo;,
                  &ldquo;rite&rdquo;, &ldquo;PIN&rdquo;, or &ldquo;theme&rdquo;.
                </Text>
                <Button
                  title="Clear Search"
                  variant="secondary"
                  size="sm"
                  onPress={() => setSearchQuery("")}
                />
              </View>
            </Card>
          ) : null}

          {/* ─── 1. CATHOLIC RITE & LITURGICAL CALENDAR ───────────────────────── */}
          {showSectionRite ? (
            <AccordionCard
              id="rite"
              icon={
                <Compass
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                />
              }
              title="Catholic Rite & Liturgical Calendar"
              summary={riteSummary}
              expanded={isSearching || expandedSections.rite}
              collapsible={!isSearching}
              onToggle={handleToggleSection}
              onSectionLayout={handleSectionLayout}
            >
              <View style={styles.cardStack}>
                {renderDividedItems([
                  showRitePicker && {
                    key: "rite_picker",
                    node: (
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
                                    style={[
                                      type.caption,
                                      { color: colors.textSecondary },
                                    ]}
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
                    ),
                  },
                  showHolyDaysRegion && {
                    key: "holy_days_region",
                    node: (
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
                    ),
                  },
                  showEasternCal && {
                    key: "eastern_cal",
                    node: (
                      <View style={styles.cardStack}>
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
                      </View>
                    ),
                  },
                  showParallelText && {
                    key: "parallel_text",
                    node: (
                      <SwitchRow
                        label="Parallel Liturgical Text"
                        description="Displays Latin, Church Slavonic, Greek, or Syriac alongside English in Pew Mode and Booth Mode where available."
                        value={settings.calendarConfig.showParallelLiturgicalText}
                        highlighted={matchParallelText}
                        onValueChange={(value) =>
                          handleUpdateCalendarConfig({
                            showParallelLiturgicalText: value,
                          })
                        }
                      />
                    ),
                  },
                  showVoluntaryFasts && {
                    key: "voluntary_fasts",
                    node: (
                      <SwitchRow
                        label="Show Voluntary Traditional Fasts (Ember & Vigils)"
                        description="Marks traditional Ember Days and Vigils on the calendar as optional, voluntary devotions (not binding under CIC 1983)."
                        value={settings.calendarConfig.showVoluntaryTraditionalFasts}
                        highlighted={matchVoluntaryFasts}
                        onValueChange={(value) =>
                          handleUpdateCalendarConfig({
                            showVoluntaryTraditionalFasts: value,
                          })
                        }
                      />
                    ),
                  },
                  showParishNav && {
                    key: "parish_nav",
                    node: (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Local Parish Confession & Mass Times. ${
                          parishSchedules.length > 0
                            ? `${parishSchedules.length} saved`
                            : "None saved yet"
                        }`}
                        accessibilityHint="Opens Local Parish Schedule manager"
                        accessibilityState={{ disabled: false }}
                        onPress={handleOpenParishSchedule}
                        style={({ pressed }) => [
                          styles.navRow,
                          {
                            backgroundColor: pressed
                              ? colors.bgSurfaceSubtle
                              : colors.bgCanvas,
                            borderColor: matchParishNav
                              ? colors.accentPrimary
                              : colors.borderSubtle,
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
                            <Text
                              style={[type.bodyStrong, { color: colors.textPrimary }]}
                            >
                              Local Parish Confession &amp; Mass Times
                            </Text>
                            <Text
                              style={[
                                type.caption,
                                { color: colors.textSecondary },
                              ]}
                            >
                              {parishSchedules.length > 0
                                ? `${parishSchedules.length} weekly ${
                                    parishSchedules.length === 1 ? "slot" : "slots"
                                  } saved on device`
                                : "Add your parish's weekly schedule"}
                            </Text>
                          </View>
                        </View>
                        <ChevronRight
                          size={18}
                          color={colors.textTertiary}
                          strokeWidth={2}
                        />
                      </Pressable>
                    ),
                  },
                  showRiteScript && {
                    key: "rite_script",
                    node: (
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
                                    style={[
                                      type.caption,
                                      { color: colors.textSecondary },
                                    ]}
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
                    ),
                  },
                  showContrition && {
                    key: "contrition",
                    node: (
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
                            const selected =
                              settings.actOfContritionId === prayer.id;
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
                                  void updateSettings({
                                    actOfContritionId: prayer.id,
                                  });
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
                    ),
                  },
                  showDecalogue && {
                    key: "decalogue",
                    node: (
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
                    ),
                  },
                ])}
              </View>
            </AccordionCard>
          ) : null}

          {/* ─── 2. SPIRITUALITY, VOCATIONS & EXAMEN ──────────────────────────── */}
          {showSectionSpirituality ? (
            <AccordionCard
              id="spirituality"
              icon={
                <Sparkles
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                />
              }
              title="Spirituality, Vocations & Examen"
              summary={spiritualitySummary}
              expanded={isSearching || expandedSections.spirituality}
              collapsible={!isSearching}
              onToggle={handleToggleSection}
              onSectionLayout={handleSectionLayout}
            >
              <View style={styles.cardStack}>
                {renderDividedItems([
                  showSpiritualityPicker && {
                    key: "spirituality_picker",
                    node: (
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
                          <Text
                            style={[type.prayerQuote, { color: colors.textPrimary }]}
                          >
                            &ldquo;{activeSpirituality.antiScrupulosityMaxim}&rdquo;
                          </Text>
                          <Text
                            style={[type.caption, { color: colors.textSecondary }]}
                          >
                            — {activeSpirituality.antiScrupulositySource}
                          </Text>
                        </View>
                      </View>
                    ),
                  },
                  showVocations && {
                    key: "vocations",
                    node: (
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
                            const checked = settings.enabledVocations.includes(
                              vocation.id,
                            );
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
                    ),
                  },
                  showLastConfession && {
                    key: "last_confession",
                    node: (
                      <View style={styles.subGroup}>
                        <View style={styles.inlineRow}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Last Confession Date: ${formattedLastConfession}`}
                            accessibilityHint="Opens date picker to set or backdate your last confession"
                            accessibilityState={{
                              expanded: showConfessionDatePicker,
                            }}
                            onPress={() => {
                              triggerHaptic("selection");
                              if (
                                Platform.OS === "web" &&
                                !showConfessionDatePicker
                              ) {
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
                              <Text
                                style={[
                                  type.bodyStrong,
                                  { color: colors.textPrimary },
                                ]}
                              >
                                Last Confession Date
                              </Text>
                              <Text
                                style={[
                                  type.subhead,
                                  { color: colors.accentPrimary },
                                ]}
                              >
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
                              <Text
                                style={[
                                  type.caption,
                                  { color: colors.textSecondary },
                                ]}
                              >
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
                              <Text
                                style={[
                                  type.caption,
                                  { color: colors.textSecondary },
                                ]}
                              >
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
                                display={
                                  Platform.OS === "ios" ? "inline" : "default"
                                }
                                themeVariant={colors.scheme}
                                accentColor={colors.accentPrimary}
                                onChange={handleConfessionDateChange}
                              />
                              {Platform.OS === "ios" ? (
                                <Button
                                  title="Done"
                                  size="sm"
                                  variant="secondary"
                                  onPress={() =>
                                    setShowConfessionDatePicker(false)
                                  }
                                />
                              ) : null}
                            </View>
                          )
                        ) : null}
                      </View>
                    ),
                  },
                  showIndulgenceToggle && {
                    key: "indulgence_toggle",
                    node: (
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
                        highlighted={matchIndulgenceToggle}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ showIndulgences: value });
                        }}
                      />
                    ),
                  },
                  showExamenView && {
                    key: "examen_view",
                    node: (
                      <View style={styles.subGroup}>
                        <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                          Default Examination View
                        </Text>
                        <View
                          accessibilityRole="radiogroup"
                          accessibilityLabel="Default examination view"
                          style={styles.segmentedRow}
                        >
                          {EXAMEN_VIEW_OPTIONS.map((option) => {
                            const selected =
                              settings.defaultExamenView === option.value;
                            return (
                              <Pressable
                                key={option.value}
                                accessibilityRole="radio"
                                accessibilityLabel={option.label}
                                accessibilityState={{ selected }}
                                onPress={() => {
                                  triggerHaptic("selection");
                                  void updateSettings({
                                    defaultExamenView: option.value,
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
                    ),
                  },
                  showGravityHints && {
                    key: "gravity_hints",
                    node: (
                      <SwitchRow
                        label="Show Matter-Gravity Hints"
                        description="Displays traditional grave/light matter guidance during examination. Turn off for a simpler, calmer reflection if you struggle with scrupulosity."
                        value={settings.showGravityHints}
                        highlighted={matchGravityHints}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ showGravityHints: value });
                        }}
                      />
                    ),
                  },
                  showAutoSaveDraft && {
                    key: "auto_save_draft",
                    node: (
                      <SwitchRow
                        label="Auto-Save Examination Drafts"
                        description="Saves your progress automatically so you can pause and finish preparing later."
                        value={settings.autoSaveExamenDraft}
                        highlighted={matchAutoSaveDraft}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ autoSaveExamenDraft: value });
                        }}
                      />
                    ),
                  },
                ])}
              </View>
            </AccordionCard>
          ) : null}

          {/* ─── 3. PRAYER & FASTING DEFAULTS ─────────────────────────────────── */}
          {showSectionDevotions ? (
            <AccordionCard
              id="devotions"
              icon={
                <BookOpen
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                />
              }
              title="Prayer & Fasting Defaults"
              summary={devotionsSummary}
              expanded={isSearching || expandedSections.devotions}
              collapsible={!isSearching}
              onToggle={handleToggleSection}
              onSectionLayout={handleSectionLayout}
            >
              <View style={styles.cardStack}>
                {renderDividedItems([
                  showRosaryCycle && {
                    key: "rosary_cycle",
                    node: (
                      <SwitchRow
                        label="Traditional 15-Mystery Rosary Cycle"
                        description="Uses Joyful (Mon/Thu), Sorrowful (Tue/Fri), and Glorious (Wed/Sat/Sun) mysteries instead of the 20-mystery cycle with Luminous on Thursday."
                        value={settings.useTraditional15MysteryRosary}
                        highlighted={matchRosaryCycle}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({
                            useTraditional15MysteryRosary: value,
                          });
                        }}
                      />
                    ),
                  },
                  showLeonine && {
                    key: "leonine",
                    node: (
                      <SwitchRow
                        label="1962 Leonine Prayers After Low Mass"
                        description="Includes the three Hail Marys, Hail Holy Queen, and St. Michael Prayer at the close of Pew Mode."
                        value={settings.showLeoninePrayers1962}
                        highlighted={matchLeonine}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ showLeoninePrayers1962: value });
                        }}
                      />
                    ),
                  },
                  showFastDuration && {
                    key: "fast_duration",
                    node: (
                      <View style={styles.subGroup}>
                        <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                          Eucharistic Fast Duration
                        </Text>
                        {isEasternCatholic ? (
                          <>
                            <Text
                              style={[
                                type.caption,
                                { color: colors.textTertiary },
                              ]}
                            >
                              Set according to your eparchy&apos;s particular law
                              (CCEO Can. 713 §2).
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
                                        eucharisticFastDurationMinutes:
                                          option.value,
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
                            <Text
                              style={[
                                type.bodyStrong,
                                { color: colors.accentPrimary },
                              ]}
                            >
                              1 Hour (CIC Can. 919 §1)
                            </Text>
                            <Text
                              style={[
                                type.caption,
                                { color: colors.textSecondary },
                              ]}
                            >
                              Latin Church discipline: abstain from food and drink
                              for 1 hour before Holy Communion (water and medicine
                              excepted).
                            </Text>
                          </View>
                        )}
                      </View>
                    ),
                  },
                ])}
              </View>
            </AccordionCard>
          ) : null}

          {/* ─── 4. REMINDERS, ANGELUS BELLS & CALENDAR ALERTS ────────────────── */}
          {showSectionReminders ? (
            <AccordionCard
              id="reminders"
              icon={
                <Bell
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                />
              }
              title="Reminders, Angelus Bells & Calendar Alerts"
              summary={remindersSummary}
              expanded={isSearching || expandedSections.reminders}
              collapsible={!isSearching}
              onToggle={handleToggleSection}
              onSectionLayout={handleSectionLayout}
            >
              <View style={styles.cardStack}>
                {/* Denied permission warning */}
                {notifPermission === "denied" ? (
                  <View
                    style={[
                      styles.warningInlineBox,
                      {
                        backgroundColor: colors.bgTintWarning,
                        borderColor: colors.statusWarning,
                      },
                    ]}
                  >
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
                    <Text
                      style={[type.caption, { color: colors.textSecondary }]}
                    >
                      Allow notifications for Confessitron in system settings so
                      your Angelus bells, fasting reminders, and prayer cues can
                      arrive on time.
                    </Text>
                    <Button
                      title="Open Device Settings"
                      variant="secondary"
                      size="sm"
                      onPress={() => void handleOpenSystemSettings()}
                    />
                  </View>
                ) : null}

                {/* Permission Status Bar */}
                <View style={styles.inlineRow}>
                  <View style={styles.iconLabelRow}>
                    <Bell
                      size={16}
                      color={colors.textSecondary}
                      strokeWidth={2}
                      accessibilityElementsHidden
                    />
                    <Text
                      style={[type.subhead, { color: colors.textSecondary }]}
                    >
                      Permission Status · 100% Local
                    </Text>
                  </View>
                  <Badge
                    label={notificationBadge.label}
                    tone={notificationBadge.tone}
                  />
                </View>

                {/* Kid Mode calm notice */}
                {settings.kidModeEnabled ? (
                  <View
                    style={[
                      styles.kidModeNoticeBox,
                      {
                        backgroundColor: colors.bgTintGold,
                        borderColor: colors.statusGold,
                      },
                    ]}
                  >
                    <Sparkles
                      size={16}
                      color={colors.statusGold}
                      strokeWidth={2.1}
                    />
                    <Text
                      style={[
                        type.caption,
                        { color: colors.textPrimary, flex: 1 },
                      ]}
                    >
                      Adult liturgical, fasting, Angelus, and bookmark reminders
                      are paused while Kid Mode is active.
                    </Text>
                  </View>
                ) : null}

                {renderDividedItems([
                  showDiscreetRow && {
                    key: "discreet_row",
                    node: (
                      <SwitchRow
                        label="Discreet Notifications"
                        description={
                          settings.discreetNotifications
                            ? 'Zero personal info ever appears on your lock screen. Alerts use calm wording like "Grace & Peace — Pause for a quiet moment of prayer."'
                            : 'Uses dignified Catholic titles like "The Angelus Bells" or "Holy Day of Obligation". Zero sin details or names ever appear on your lock screen.'
                        }
                        value={settings.discreetNotifications}
                        highlighted={matchDiscreetRow}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ discreetNotifications: value });
                        }}
                      />
                    ),
                  },
                  showAngelusBlock && {
                    key: "angelus_block",
                    node: (
                      <View
                        style={[
                          styles.subCardBox,
                          {
                            backgroundColor: colors.bgSurfaceSubtle,
                            borderColor: matchAngelusBlock
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                          },
                        ]}
                      >
                        <SwitchRow
                          label="Angelus / Regina Caeli Bells"
                          description="Three daily call-to-prayer bells. Automatically switches to the Regina Caeli during Eastertide!"
                          value={settings.angelusBells.enabled}
                          onValueChange={(next) => {
                            const nextConfig: AngelusBellsConfig =
                              next && !hasAnyEnabledAngelusBell
                                ? {
                                    enabled: true,
                                    morning: {
                                      ...settings.angelusBells.morning,
                                      enabled: true,
                                    },
                                    noon: {
                                      ...settings.angelusBells.noon,
                                      enabled: true,
                                    },
                                    evening: {
                                      ...settings.angelusBells.evening,
                                      enabled: true,
                                    },
                                  }
                                : { ...settings.angelusBells, enabled: next };
                            void handleUpdateAngelus(nextConfig, next);
                          }}
                        />

                        {settings.angelusBells.enabled ? (
                          <View style={styles.bellList}>
                            {(
                              [
                                {
                                  key: "morning",
                                  label: "Morning Bell",
                                  pickerKey: "angelus_morning" as const,
                                },
                                {
                                  key: "noon",
                                  label: "Midday Bell",
                                  pickerKey: "angelus_noon" as const,
                                },
                                {
                                  key: "evening",
                                  label: "Evening Bell",
                                  pickerKey: "angelus_evening" as const,
                                },
                              ] as const
                            ).map((bell) => {
                              const slot = settings.angelusBells[bell.key];
                              const formattedBellClock = formatSlotTime12h(
                                slot.time.hour,
                                slot.time.minute,
                              );
                              return (
                                <View
                                  key={bell.key}
                                  style={[
                                    styles.bellRow,
                                    { borderTopColor: colors.borderSubtle },
                                  ]}
                                >
                                  <View style={styles.bellTopRow}>
                                    <Text
                                      style={[
                                        type.bodyStrong,
                                        {
                                          color: slot.enabled
                                            ? colors.textPrimary
                                            : colors.textTertiary,
                                          flex: 1,
                                        },
                                      ]}
                                    >
                                      {bell.label}
                                    </Text>
                                    <Switch
                                      accessibilityLabel={`${bell.label} enabled`}
                                      value={slot.enabled}
                                      onValueChange={(val) => {
                                        if (
                                          !val &&
                                          activeTimePicker === bell.pickerKey
                                        ) {
                                          setActiveTimePicker(null);
                                        }
                                        void handleUpdateAngelus(
                                          {
                                            ...settings.angelusBells,
                                            [bell.key]: {
                                              ...slot,
                                              enabled: val,
                                            },
                                          },
                                          val,
                                        );
                                      }}
                                      trackColor={{
                                        false: colors.borderInteractive,
                                        true: colors.accentFill,
                                      }}
                                      thumbColor={
                                        Platform.OS === "ios"
                                          ? undefined
                                          : colors.onAccentFill
                                      }
                                      ios_backgroundColor={colors.bgSurface}
                                    />
                                  </View>
                                  <TimeStepperControl
                                    label={bell.label}
                                    time={slot.time}
                                    disabled={!slot.enabled}
                                    isPickerOpen={
                                      activeTimePicker === bell.pickerKey
                                    }
                                    onPressTime={() => {
                                      triggerHaptic("selection");
                                      setActiveTimePicker((prev) =>
                                        prev === bell.pickerKey
                                          ? null
                                          : bell.pickerKey,
                                      );
                                    }}
                                    onStep={(delta) => {
                                      void handleUpdateAngelus({
                                        ...settings.angelusBells,
                                        [bell.key]: {
                                          ...slot,
                                          time: shiftReminderTime(
                                            slot.time,
                                            delta,
                                          ),
                                        },
                                      });
                                    }}
                                  />
                                  {slot.enabled
                                    ? renderInlineTimePicker(
                                        bell.pickerKey,
                                        bell.label,
                                        slot.time.hour,
                                        slot.time.minute,
                                        formattedBellClock,
                                      )
                                    : null}
                                </View>
                              );
                            })}
                          </View>
                        ) : null}
                      </View>
                    ),
                  },
                  showFastingRemBlock && {
                    key: "fasting_rem_block",
                    node: (
                      <View
                        style={[
                          styles.subCardBox,
                          {
                            backgroundColor: colors.bgSurfaceSubtle,
                            borderColor: matchFastingRemBlock
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                          },
                        ]}
                      >
                        <SwitchRow
                          label="Required Fasting & Abstinence"
                          description={`Adapts automatically to ${effectiveProfile.shortName} (${holyDaysRegionLabel}) — e.g., Ash Wednesday, Good Friday, Lenten Fridays, England & Wales Friday abstinence, Byzantine Great Fast & Paramony, Maronite, or Syro-Malabar days.`}
                          value={settings.fastingReminderEnabled}
                          onValueChange={(next) =>
                            void handleToggleReminder(
                              "fastingReminderEnabled",
                              next,
                            )
                          }
                        />

                        {settings.fastingReminderEnabled ? (
                          <View style={styles.nestedControls}>
                            <RowDivider />
                            <SwitchRow
                              label={`Evening-before heads-up (${formatSlotTime12h(
                                FASTING_EVE_TIME.hour,
                                FASTING_EVE_TIME.minute,
                              )})`}
                              description="A calm reminder the evening prior so you can plan meals peacefully."
                              value={settings.fastingReminderEveEnabled}
                              onValueChange={(val) => {
                                triggerHaptic("selection");
                                void updateSettings({
                                  fastingReminderEveEnabled: val,
                                });
                              }}
                            />
                            <SwitchRow
                              label="Include voluntary traditional fasts"
                              description="Also notify for optional Ember Days, Vigils, and customary fasts."
                              value={settings.includeVoluntaryFastingReminders}
                              onValueChange={(val) => {
                                triggerHaptic("selection");
                                void updateSettings({
                                  includeVoluntaryFastingReminders: val,
                                });
                              }}
                            />
                            <View
                              style={[
                                styles.inlineStepperLabelRow,
                                isNarrowScreen &&
                                  styles.inlineStepperLabelRowStacked,
                              ]}
                            >
                              <Text
                                style={[
                                  type.subhead,
                                  {
                                    color: colors.textSecondary,
                                    flex: isNarrowScreen ? undefined : 1,
                                  },
                                ]}
                              >
                                Morning reminder time
                              </Text>
                              <TimeStepperControl
                                label="Fasting morning reminder"
                                time={settings.fastingReminderTime}
                                isPickerOpen={
                                  activeTimePicker === "fasting_morning"
                                }
                                onPressTime={() => {
                                  triggerHaptic("selection");
                                  setActiveTimePicker((prev) =>
                                    prev === "fasting_morning"
                                      ? null
                                      : "fasting_morning",
                                  );
                                }}
                                onStep={(delta) => {
                                  triggerHaptic("selection");
                                  void updateSettings({
                                    fastingReminderTime: shiftReminderTime(
                                      settings.fastingReminderTime,
                                      delta,
                                    ),
                                  });
                                }}
                              />
                            </View>
                            {renderInlineTimePicker(
                              "fasting_morning",
                              "Fasting morning reminder",
                              settings.fastingReminderTime.hour,
                              settings.fastingReminderTime.minute,
                              formatSlotTime12h(
                                settings.fastingReminderTime.hour,
                                settings.fastingReminderTime.minute,
                              ),
                            )}
                          </View>
                        ) : null}
                      </View>
                    ),
                  },
                  showHolyDayRemBlock && {
                    key: "holy_day_rem_block",
                    node: (
                      <View
                        style={[
                          styles.subCardBox,
                          {
                            backgroundColor: colors.bgSurfaceSubtle,
                            borderColor: matchHolyDayRemBlock
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                          },
                        ]}
                      >
                        <SwitchRow
                          label="Holy Days of Obligation"
                          description={`Follows ${effectiveProfile.shortName} & ${holyDaysRegionLabel} episcopal transfer rules (US, CA, UK, AU, IE, Universal).`}
                          value={settings.holyDayReminderEnabled}
                          onValueChange={(next) =>
                            void handleToggleReminder(
                              "holyDayReminderEnabled",
                              next,
                            )
                          }
                        />

                        {settings.holyDayReminderEnabled ? (
                          <View style={styles.nestedControls}>
                            <RowDivider />
                            <SwitchRow
                              label={`Vigil Eve reminder (${formatSlotTime12h(
                                HOLY_DAY_EVE_TIME.hour,
                                HOLY_DAY_EVE_TIME.minute,
                              )})`}
                              description="Reminds you the evening before for anticipated Vigil Masses."
                              value={settings.holyDayReminderEveEnabled}
                              onValueChange={(val) => {
                                triggerHaptic("selection");
                                void updateSettings({
                                  holyDayReminderEveEnabled: val,
                                });
                              }}
                            />
                            <View
                              style={[
                                styles.inlineStepperLabelRow,
                                isNarrowScreen &&
                                  styles.inlineStepperLabelRowStacked,
                              ]}
                            >
                              <Text
                                style={[
                                  type.subhead,
                                  {
                                    color: colors.textSecondary,
                                    flex: isNarrowScreen ? undefined : 1,
                                  },
                                ]}
                              >
                                Morning reminder time
                              </Text>
                              <TimeStepperControl
                                label="Holy Day morning reminder"
                                time={settings.holyDayReminderTime}
                                isPickerOpen={
                                  activeTimePicker === "holy_day_morning"
                                }
                                onPressTime={() => {
                                  triggerHaptic("selection");
                                  setActiveTimePicker((prev) =>
                                    prev === "holy_day_morning"
                                      ? null
                                      : "holy_day_morning",
                                  );
                                }}
                                onStep={(delta) => {
                                  triggerHaptic("selection");
                                  void updateSettings({
                                    holyDayReminderTime: shiftReminderTime(
                                      settings.holyDayReminderTime,
                                      delta,
                                    ),
                                  });
                                }}
                              />
                            </View>
                            {renderInlineTimePicker(
                              "holy_day_morning",
                              "Holy Day morning reminder",
                              settings.holyDayReminderTime.hour,
                              settings.holyDayReminderTime.minute,
                              formatSlotTime12h(
                                settings.holyDayReminderTime.hour,
                                settings.holyDayReminderTime.minute,
                              ),
                            )}
                          </View>
                        ) : null}
                      </View>
                    ),
                  },
                  showRhythmsBlock && {
                    key: "rhythms_block",
                    node: (
                      <View style={styles.subGroup}>
                        <Text
                          style={[
                            type.sectionHeader,
                            { color: colors.textSecondary },
                          ]}
                        >
                          MONTHLY &amp; WEEKLY RHYTHMS
                        </Text>
                        <SwitchRow
                          label="First Friday (Sacred Heart)"
                          description="Monthly morning cue on the first Friday of each month."
                          value={settings.firstFridayReminderEnabled}
                          highlighted={matchRhythmsBlock}
                          onValueChange={(next) =>
                            void handleToggleReminder(
                              "firstFridayReminderEnabled",
                              next,
                            )
                          }
                        />
                        <SwitchRow
                          label="First Saturday (Immaculate Heart)"
                          description="Monthly morning cue on the first Saturday of each month."
                          value={settings.firstSaturdayReminderEnabled}
                          highlighted={matchRhythmsBlock}
                          onValueChange={(next) =>
                            void handleToggleReminder(
                              "firstSaturdayReminderEnabled",
                              next,
                            )
                          }
                        />
                        <SwitchRow
                          label={`Sunday Vigil Prep (Sat ${formatSlotTime12h(
                            SUNDAY_VIGIL_TIME.hour,
                            SUNDAY_VIGIL_TIME.minute,
                          )})`}
                          description="Preview Sunday readings and plan your Eucharistic fast."
                          value={settings.sundayVigilReminderEnabled}
                          highlighted={matchRhythmsBlock}
                          onValueChange={(next) =>
                            void handleToggleReminder(
                              "sundayVigilReminderEnabled",
                              next,
                            )
                          }
                        />
                        <SwitchRow
                          label={`Sunday Morning Mass Prep (Sun ${formatSlotTime12h(
                            SUNDAY_MORNING_TIME.hour,
                            SUNDAY_MORNING_TIME.minute,
                          )})`}
                          description="Gentle Lord's Day morning cue before Holy Mass."
                          value={settings.sundayMorningReminderEnabled}
                          highlighted={matchRhythmsBlock}
                          onValueChange={(next) =>
                            void handleToggleReminder(
                              "sundayMorningReminderEnabled",
                              next,
                            )
                          }
                        />
                      </View>
                    ),
                  },
                  showSacramentalBlock && {
                    key: "sacramental_block",
                    node: (
                      <View style={styles.subGroup}>
                        <Text
                          style={[
                            type.sectionHeader,
                            { color: colors.textSecondary },
                          ]}
                        >
                          SACRAMENTAL &amp; DAILY
                        </Text>
                        {!settings.kidModeEnabled ? (
                          <>
                            <View style={styles.subGroup}>
                              <Text
                                style={[
                                  type.bodyStrong,
                                  { color: colors.textPrimary },
                                ]}
                              >
                                Confession Cadence
                              </Text>
                              <View
                                accessibilityRole="radiogroup"
                                accessibilityLabel="Confession cadence interval"
                                style={styles.pillWrap}
                              >
                                {CADENCE_OPTIONS.map((option) => {
                                  const selected =
                                    settings.confessionCadenceDays ===
                                    option.value;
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

                            <SwitchRow
                              label="Confession Cadence Reminder"
                              description={
                                lastConfessionDate
                                  ? "Sends a gentle nudge when your chosen confession cadence approaches."
                                  : "Set your Last Confession Date so cadence reminders can be scheduled."
                              }
                              value={settings.confessionReminderEnabled}
                              highlighted={matchSacramentalBlock}
                              onValueChange={(next) =>
                                void handleToggleReminder(
                                  "confessionReminderEnabled",
                                  next,
                                )
                              }
                            />

                            {settings.confessionReminderEnabled &&
                            lastConfessionDate === null ? (
                              <View
                                style={[
                                  styles.confessionDateHintBox,
                                  {
                                    backgroundColor: colors.bgTintPrimary,
                                    borderColor: colors.borderSubtle,
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    type.caption,
                                    { color: colors.textSecondary },
                                  ]}
                                >
                                  Your Last Confession Date isn&apos;t set yet,
                                  so cadence reminders won&apos;t fire until a
                                  starting date is recorded.
                                </Text>
                                <Button
                                  title="Set Last Confession Date"
                                  variant="secondary"
                                  size="sm"
                                  icon={
                                    <Calendar
                                      size={15}
                                      color={colors.accentPrimary}
                                      strokeWidth={2.1}
                                    />
                                  }
                                  onPress={handleJumpToLastConfessionDate}
                                />
                              </View>
                            ) : null}

                            <SwitchRow
                              label="Grave Matter Gentle Follow-up"
                              description="Sends a quiet, discreet reminder to make time for prayer and reconciliation when grave matter is on your list."
                              value={settings.graveSinReminderEnabled}
                              highlighted={matchSacramentalBlock}
                              onValueChange={(next) =>
                                void handleToggleReminder(
                                  "graveSinReminderEnabled",
                                  next,
                                )
                              }
                            />
                          </>
                        ) : null}

                        {effectiveProfile.features.showAssignedPenanceTracker ? (
                          <SwitchRow
                            label="Assigned Penance Reminder"
                            description={`Gentle reminder while ${effectiveProfile.terminology.penanceLabel.toLowerCase()} is still pending.`}
                            value={settings.penanceReminderEnabled}
                            highlighted={matchSacramentalBlock}
                            onValueChange={(next) =>
                              void handleToggleReminder(
                                "penanceReminderEnabled",
                                next,
                              )
                            }
                          />
                        ) : null}
                      </View>
                    ),
                  },
                  showDailyExamenRem && {
                    key: "daily_examen_rem",
                    node: (
                      <View style={styles.subGroup}>
                        <SwitchRow
                          label={
                            settings.kidModeEnabled
                              ? "Goodnight Examen Reminder"
                              : "Daily Examen Reminder"
                          }
                          description={
                            settings.kidModeEnabled
                              ? "Daily evening invitation for a short, gentle Goodnight Examen together."
                              : "Daily evening invitation to pause for prayerful review."
                          }
                          value={settings.dailyExamenReminder}
                          highlighted={matchDailyExamenRem}
                          onValueChange={(next) =>
                            void handleToggleReminder(
                              "dailyExamenReminder",
                              next,
                            )
                          }
                        />

                        {settings.dailyExamenReminder ? (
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
                                />
                                <Text
                                  style={[
                                    type.bodyStrong,
                                    { color: colors.textPrimary },
                                  ]}
                                >
                                  Examen Reminder Time
                                </Text>
                              </View>
                              <Text
                                style={[
                                  type.bodyStrong,
                                  { color: colors.accentPrimary },
                                ]}
                              >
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
                        ) : null}
                      </View>
                    ),
                  },
                  showDailyOfficeRem && {
                    key: "daily_office_rem",
                    node: (
                      <View style={styles.subGroup}>
                        <SwitchRow
                          label="Daily Office (Lauds & Compline)"
                          description="Gentle daily cues for Morning Offering and Night Prayer (Compline)."
                          value={settings.dailyOfficeReminderEnabled}
                          highlighted={matchDailyOfficeRem}
                          onValueChange={(next) =>
                            void handleToggleReminder(
                              "dailyOfficeReminderEnabled",
                              next,
                            )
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
                                  prev === "office_morning"
                                    ? null
                                    : "office_morning",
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
                                  style={[
                                    type.bodyStrong,
                                    { color: colors.textPrimary },
                                  ]}
                                >
                                  Morning Offering Time
                                </Text>
                              </View>
                              <Text
                                style={[
                                  type.bodyStrong,
                                  { color: colors.accentPrimary },
                                ]}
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
                                expanded:
                                  activeTimePicker === "office_compline",
                              }}
                              onPress={() => {
                                triggerHaptic("selection");
                                setActiveTimePicker((prev) =>
                                  prev === "office_compline"
                                    ? null
                                    : "office_compline",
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
                                  style={[
                                    type.bodyStrong,
                                    { color: colors.textPrimary },
                                  ]}
                                >
                                  Night Prayer (Compline) Time
                                </Text>
                              </View>
                              <Text
                                style={[
                                  type.bodyStrong,
                                  { color: colors.accentPrimary },
                                ]}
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
                      </View>
                    ),
                  },
                  showBookmarksSummary && {
                    key: "bookmarks_summary",
                    node: (
                      <View style={styles.subGroup}>
                        <View style={styles.inlineRow}>
                          <View style={styles.iconLabelRow}>
                            <Bookmark
                              size={16}
                              color={colors.accentPrimary}
                              strokeWidth={2.1}
                            />
                            <Text
                              style={[
                                type.bodyStrong,
                                { color: colors.textPrimary },
                              ]}
                            >
                              Saved Devotions Reminders
                            </Text>
                          </View>
                          <Badge
                            label={`${scheduledBookmarks.length} scheduled`}
                            tone={
                              scheduledBookmarks.length > 0
                                ? "primary"
                                : "neutral"
                            }
                          />
                        </View>
                        <Text
                          style={[type.caption, { color: colors.textTertiary }]}
                        >
                          {bookmarkedDevotions.length === 0
                            ? "Bookmark any Rosary, chaplet, or prayer in the Pray tab to set custom daily, weekly, or monthly reminders."
                            : "Tap any saved devotion below to edit its schedule, days, or exact reminder time."}
                        </Text>

                        {bookmarkedDevotions.length > 0 ? (
                          <View style={styles.bookmarkList}>
                            {bookmarkedDevotions.map((item) => {
                              const hasActiveSchedule = Boolean(
                                item.schedule?.enabled &&
                                  item.schedule.frequency !== "none",
                              );
                              return (
                                <View
                                  key={item.id}
                                  style={[
                                    styles.bookmarkRow,
                                    {
                                      backgroundColor: colors.bgCanvas,
                                      borderColor: colors.borderSubtle,
                                    },
                                  ]}
                                >
                                  <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={`Edit reminder schedule for ${item.title}. ${formatDevotionScheduleSummary(item.schedule)}`}
                                    accessibilityHint="Opens schedule editor for cadence, days, and time"
                                    onPress={() => {
                                      triggerHaptic("selection");
                                      setEditingBookmarkDefaultReminderOn(false);
                                      setEditingBookmark(item);
                                    }}
                                    style={({ pressed }) => [
                                      styles.bookmarkEditPress,
                                      { opacity: pressed ? 0.72 : 1 },
                                    ]}
                                  >
                                    <View style={styles.radioTextCol}>
                                      <Text
                                        numberOfLines={1}
                                        style={[
                                          type.subhead,
                                          {
                                            color: colors.textPrimary,
                                            fontWeight: "600",
                                          },
                                        ]}
                                      >
                                        {item.title}
                                      </Text>
                                      <Text
                                        numberOfLines={1}
                                        style={[
                                          type.caption,
                                          { color: colors.textSecondary },
                                        ]}
                                      >
                                        {formatDevotionScheduleSummary(
                                          item.schedule,
                                        )}
                                      </Text>
                                    </View>
                                    <View style={styles.bookmarkEditHint}>
                                      <Text
                                        style={[
                                          type.caption,
                                          {
                                            color: colors.accentPrimary,
                                            fontWeight: "600",
                                          },
                                        ]}
                                      >
                                        Edit
                                      </Text>
                                      <ChevronRight
                                        size={15}
                                        color={colors.accentPrimary}
                                        strokeWidth={2.2}
                                      />
                                    </View>
                                  </Pressable>

                                  <Switch
                                    accessibilityLabel={`Toggle reminder for ${item.title}`}
                                    value={hasActiveSchedule}
                                    onValueChange={(nextVal) => {
                                      void handleToggleBookmarkReminder(
                                        item,
                                        nextVal,
                                      );
                                    }}
                                    trackColor={{
                                      false: colors.borderInteractive,
                                      true: colors.accentFill,
                                    }}
                                    thumbColor={
                                      Platform.OS === "ios"
                                        ? undefined
                                        : colors.onAccentFill
                                    }
                                    ios_backgroundColor={colors.bgSurfaceSubtle}
                                  />

                                  <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={`Remove saved devotion ${item.title}`}
                                    onPress={() => {
                                      triggerHaptic("light");
                                      void removeBookmarkWithUndo(item.id);
                                    }}
                                    style={({ pressed }) => [
                                      styles.miniIconBtn,
                                      {
                                        backgroundColor: pressed
                                          ? colors.bgTintDanger
                                          : "transparent",
                                      },
                                    ]}
                                  >
                                    <Trash2
                                      size={16}
                                      color={colors.textSecondary}
                                      strokeWidth={2}
                                    />
                                  </Pressable>
                                </View>
                              );
                            })}
                          </View>
                        ) : null}
                      </View>
                    ),
                  },
                ])}
              </View>
            </AccordionCard>
          ) : null}

          {/* ─── 5. APPEARANCE, BOOTH & ACCESSIBILITY ─────────────────────────── */}
          {showSectionAppearance ? (
            <AccordionCard
              id="appearance"
              icon={
                <Palette
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                />
              }
              title="Appearance, Booth & Accessibility"
              summary={appearanceSummary}
              expanded={isSearching || expandedSections.appearance}
              collapsible={!isSearching}
              onToggle={handleToggleSection}
              onSectionLayout={handleSectionLayout}
            >
              <View style={styles.cardStack}>
                {renderDividedItems([
                  showThemeRow && {
                    key: "theme_row",
                    node: (
                      <View style={styles.subGroup}>
                        <Text
                          style={[
                            type.bodyStrong,
                            { color: colors.textPrimary },
                          ]}
                        >
                          Theme
                        </Text>
                        <View
                          accessibilityRole="radiogroup"
                          accessibilityLabel="App color theme"
                          style={styles.pillWrap}
                        >
                          {THEME_OPTIONS.map((option) => {
                            const selected =
                              settings.themeMode === option.value;
                            return (
                              <Pressable
                                key={option.value}
                                accessibilityRole="radio"
                                accessibilityLabel={option.label}
                                accessibilityState={{ selected }}
                                onPress={() => {
                                  triggerHaptic("selection");
                                  void updateSettings({
                                    themeMode: option.value,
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
                    ),
                  },
                  showReadingScaleRow && {
                    key: "reading_scale_row",
                    node: (
                      <View style={styles.subGroup}>
                        <Text
                          style={[
                            type.bodyStrong,
                            { color: colors.textPrimary },
                          ]}
                        >
                          Reading Text Size
                        </Text>
                        <View
                          accessibilityRole="radiogroup"
                          accessibilityLabel="Reading text size"
                          style={styles.segmentedRow}
                        >
                          {READING_SCALE_OPTIONS.map((option) => {
                            const selected =
                              settings.readingScale === option.value;
                            return (
                              <Pressable
                                key={option.value}
                                accessibilityRole="radio"
                                accessibilityLabel={option.label}
                                accessibilityState={{ selected }}
                                onPress={() => {
                                  triggerHaptic("selection");
                                  void updateSettings({
                                    readingScale: option.value,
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
                    ),
                  },
                  showBoothToggles && {
                    key: "booth_oled",
                    node: (
                      <SwitchRow
                        label="Always Use OLED Black in Booth"
                        description="Uses a pure black background in Booth Mode to avoid screen glare in a dim confessional."
                        value={settings.boothAlwaysOled}
                        highlighted={matchBoothToggles}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ boothAlwaysOled: value });
                        }}
                      />
                    ),
                  },
                  showBoothToggles && {
                    key: "booth_dim",
                    node: (
                      <SwitchRow
                        label="Auto-Dim Brightness in Booth"
                        description="Softly lowers display brightness in Booth Mode and restores it when you exit."
                        value={settings.boothAutoDim}
                        highlighted={matchBoothToggles}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ boothAutoDim: value });
                        }}
                      />
                    ),
                  },
                  showBoothToggles && {
                    key: "booth_awake",
                    node: (
                      <SwitchRow
                        label="Keep Screen Awake in Booth"
                        description="Prevents your device from sleeping while reading your confession list and prayers."
                        value={settings.boothKeepAwake}
                        highlighted={matchBoothToggles}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ boothKeepAwake: value });
                        }}
                      />
                    ),
                  },
                  showHapticsRow && {
                    key: "haptics_row",
                    node: (
                      <SwitchRow
                        label="Haptic Feedback"
                        description="Subtle tactile responses for taps and confirmations."
                        value={settings.hapticsEnabled}
                        highlighted={matchHapticsRow}
                        onValueChange={(value) => {
                          void updateSettings({ hapticsEnabled: value });
                        }}
                      />
                    ),
                  },
                ])}
              </View>
            </AccordionCard>
          ) : null}

          {/* ─── 6. PRIVACY, APP LOCK & KID MODE ──────────────────────────────── */}
          {showSectionPrivacy ? (
            <AccordionCard
              id="privacy"
              icon={
                <Shield
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                />
              }
              title="Privacy, App Lock & Kid Mode"
              summary={privacySummary}
              expanded={isSearching || expandedSections.privacy}
              collapsible={!isSearching}
              onToggle={handleToggleSection}
              onSectionLayout={handleSectionLayout}
            >
              <View style={styles.cardStack}>
                {renderDividedItems([
                  showAppLockBlock && {
                    key: "app_lock_switch",
                    node: (
                      <SwitchRow
                        label={`App Lock (${biometric.label})`}
                        description="Require biometric or device passcode authentication to open Confessitron."
                        value={settings.appLockEnabled}
                        highlighted={matchAppLockBlock}
                        onValueChange={(next) => void handleToggleAppLock(next)}
                      />
                    ),
                  },
                  showAppLockBlock &&
                    settings.appLockEnabled && {
                      key: "app_lock_delay",
                      node: (
                        <View style={styles.subGroup}>
                          <Text
                            style={[
                              type.bodyStrong,
                              { color: colors.textPrimary },
                            ]}
                          >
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
                      ),
                    },
                  showPrivacySwitches && {
                    key: "hide_switcher",
                    node: (
                      <SwitchRow
                        label="Hide Screen in App Switcher"
                        description="Masks private confession lists and journal entries when switching apps."
                        value={settings.hideInAppSwitcher}
                        highlighted={matchPrivacySwitches}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ hideInAppSwitcher: value });
                        }}
                      />
                    ),
                  },
                  showPrivacySwitches && {
                    key: "prevent_screenshots",
                    node: (
                      <SwitchRow
                        label="Prevent Screenshots"
                        description="Blocks screenshots and screen recording while Confessitron is open."
                        value={settings.preventScreenshots}
                        highlighted={matchPrivacySwitches}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({ preventScreenshots: value });
                        }}
                      />
                    ),
                  },
                  showPrivacySwitches && {
                    key: "auto_clear_sins",
                    node: (
                      <SwitchRow
                        label="Auto-Clear Sin List After Confession"
                        description="Automatically clears your prepared list once you record a confession (always reversible with Undo)."
                        value={settings.autoClearSinListOnConfession}
                        highlighted={matchPrivacySwitches}
                        onValueChange={(value) => {
                          triggerHaptic("selection");
                          void updateSettings({
                            autoClearSinListOnConfession: value,
                          });
                        }}
                      />
                    ),
                  },
                  showKidModeBlock && {
                    key: "kid_mode_switch",
                    node: (
                      <SwitchRow
                        label="Children / First Confession Mode"
                        description="Simplifies Examinations for ages 7–12 and hides adult 6th and 9th commandment questions."
                        value={settings.kidModeEnabled}
                        highlighted={matchKidModeBlock}
                        onValueChange={handleToggleKidMode}
                      />
                    ),
                  },
                  showKidModeBlock && {
                    key: "parent_pin_block",
                    node: (
                      <View style={styles.subGroup}>
                        <View style={styles.inlineRow}>
                          <View style={styles.radioTextCol}>
                            <Text
                              style={[
                                type.bodyStrong,
                                { color: colors.textPrimary },
                              ]}
                            >
                              Parent PIN Lock
                            </Text>
                            <Text
                              style={[
                                type.caption,
                                { color: colors.textTertiary },
                              ]}
                            >
                              Requires a 4-digit PIN before turning off Kid
                              Mode, changing Catholic Rite, or erasing data.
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
                    ),
                  },
                ])}
              </View>
            </AccordionCard>
          ) : null}

          {/* ─── 7. DATA MANAGEMENT, PRIVACY & SOURCES ────────────────────────── */}
          {showSectionData ? (
            <AccordionCard
              id="data"
              icon={
                <Database
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                />
              }
              title="Data Management, Privacy & Sources"
              summary={dataSummary}
              expanded={isSearching || expandedSections.data}
              collapsible={!isSearching}
              onToggle={handleToggleSection}
              onSectionLayout={handleSectionLayout}
            >
              <View style={styles.cardStack}>
                {renderDividedItems([
                  showExportCard && {
                    key: "export_card",
                    node: (
                      <View style={styles.subGroup}>
                        <Text
                          style={[
                            type.bodyStrong,
                            { color: colors.textPrimary },
                          ]}
                        >
                          Export Spiritual Journal (.md)
                        </Text>
                        <Text
                          style={[type.caption, { color: colors.textTertiary }]}
                        >
                          {journalEntries.length === 0
                            ? "No journal entries recorded yet. Exports cleanly formatted Markdown when entries exist."
                            : `Export ${journalEntries.length} ${
                                journalEntries.length === 1
                                  ? "reflection"
                                  : "reflections"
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
                    ),
                  },
                  showDangerCard && {
                    key: "danger_card",
                    node: (
                      <View style={styles.subGroup}>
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
                            />
                            <View style={styles.radioTextCol}>
                              <Text
                                style={[
                                  type.bodyStrong,
                                  { color: colors.textPrimary },
                                ]}
                              >
                                Manage Local Data
                              </Text>
                              <Text
                                style={[
                                  type.caption,
                                  { color: colors.textTertiary },
                                ]}
                              >
                                Clear individual sections or erase all local app
                                data
                              </Text>
                            </View>
                          </View>
                          {dangerZoneExpanded ? (
                            <ChevronUp
                              size={20}
                              color={colors.textSecondary}
                              strokeWidth={2}
                            />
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
                            <Text
                              style={[
                                type.sectionHeader,
                                { color: colors.textSecondary },
                              ]}
                            >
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
                                title={`Clear Indulgence Records (${indulgenceRecords.length})`}
                                variant="secondary"
                                size="sm"
                                fullWidth
                                disabled={indulgenceRecords.length === 0}
                                onPress={() =>
                                  handleGranularClear(
                                    "indulgences",
                                    "Clear Indulgence Records",
                                    "Permanently removes all logged indulgence records from this device.",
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
                                    "Clears saved prayer companion progress, bookmarks, Eucharistic fast timer, Virtue focus, parish schedules, prayer intentions, novenas, and missal notes.",
                                  )
                                }
                              />
                            </View>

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
                                  style={[
                                    type.bodyStrong,
                                    { color: colors.statusDanger },
                                  ]}
                                >
                                  Erase All Local Data
                                </Text>
                              </View>

                              <Text
                                style={[
                                  type.caption,
                                  { color: colors.textSecondary },
                                ]}
                              >
                                Permanently deletes your confession list,
                                confession history, penances, indulgences,
                                spiritual journal, devotions, parish schedules,
                                Parent PIN, and settings from this device. Type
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
                                  deleteConfirmText.trim() !== "DELETE" ||
                                  isClearingAll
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
                    ),
                  },
                  showSourcesCard && {
                    key: "sources_attributions",
                    node: (
                      <View style={styles.subGroup}>
                        <View style={styles.iconLabelRow}>
                          <ScrollText
                            size={18}
                            color={colors.accentPrimary}
                            strokeWidth={2.1}
                            accessibilityElementsHidden
                          />
                          <Text
                            accessibilityRole="header"
                            style={[
                              type.sectionHeader,
                              { color: colors.textSecondary },
                            ]}
                          >
                            Scripture &amp; Liturgical Text Attributions
                          </Text>
                        </View>

                        <View style={styles.sourcesList}>
                          {LITURGICAL_ATTRIBUTIONS.map((item) => (
                            <View
                              key={item.title}
                              style={styles.attributionItem}
                            >
                              <Text
                                style={[
                                  type.bodyStrong,
                                  { color: colors.textPrimary },
                                ]}
                              >
                                {item.title}
                              </Text>
                              <Text
                                style={[
                                  type.caption,
                                  { color: colors.textSecondary },
                                ]}
                              >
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
                          <Text
                            style={[
                              type.caption,
                              { color: colors.textSecondary },
                            ]}
                          >
                            Copyright Integrity Note: Modern copyrighted parish
                            missal and lectionary translations (such as ICEL
                            2011 Roman Missal, NABRE, and official modern Divine
                            Worship, Maronite, Syro-Malabar, or Ruthenian 2007
                            liturgical books) are intentionally NOT bulk-bundled
                            in this app out of respect for Church copyright.
                            Follow along with your parish pew missal or link out
                            to official readings when desired.
                          </Text>
                        </View>
                      </View>
                    ),
                  },
                  showSourcesCard && {
                    key: "sources_about",
                    node: (
                      <View style={styles.aboutStack}>
                        <View style={styles.aboutHeader}>
                          <BrandEmblem size={56} />
                          <Text
                            accessibilityRole="header"
                            style={[
                              type.screenTitle,
                              { color: colors.textPrimary },
                            ]}
                          >
                            Confessitron
                          </Text>
                          <Text
                            style={[
                              type.caption,
                              { color: colors.textTertiary },
                            ]}
                          >
                            {versionDisplay}
                          </Text>
                          <Badge
                            label="Local-Only · Private · Zero Data Collected"
                            tone="primary"
                          />
                        </View>

                        <View style={styles.linksStack}>
                          <Pressable
                            accessibilityRole="link"
                            accessibilityLabel="Privacy Policy, opens in browser"
                            accessibilityState={{ disabled: false }}
                            onPress={() =>
                              void handleOpenExternalUrl(
                                PRIVACY_POLICY_URL,
                                "Privacy Policy",
                              )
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
                            <Text
                              style={[
                                type.bodyStrong,
                                { color: colors.accentPrimary },
                              ]}
                            >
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
                              void handleOpenExternalUrl(
                                SUPPORT_FAQ_URL,
                                "Support & FAQ",
                              )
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
                            <Text
                              style={[
                                type.bodyStrong,
                                { color: colors.accentPrimary },
                              ]}
                            >
                              Support &amp; FAQ
                            </Text>
                            <ExternalLink
                              size={17}
                              color={colors.accentPrimary}
                              strokeWidth={2}
                            />
                          </Pressable>
                        </View>

                        <View style={styles.subGroup}>
                          <View style={styles.iconLabelRow}>
                            <BookOpen
                              size={16}
                              color={colors.accentPrimary}
                              strokeWidth={2.1}
                              accessibilityElementsHidden
                            />
                            <Text
                              accessibilityRole="header"
                              style={[
                                type.sectionHeader,
                                { color: colors.textSecondary },
                              ]}
                            >
                              Authoritative Catholic Sources (
                              {effectiveProfile.shortName})
                            </Text>
                          </View>

                          <View style={styles.sourcesList}>
                            {effectiveProfile.authoritativeSources.map(
                              (source) => (
                                <View
                                  key={source}
                                  style={styles.sourceBulletRow}
                                >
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
                              ),
                            )}
                          </View>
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
                          <Text
                            style={[
                              type.sectionHeader,
                              { color: colors.textSecondary },
                            ]}
                          >
                            Pastoral &amp; Wellness Disclaimer
                          </Text>
                          <Text
                            style={[
                              type.caption,
                              { color: colors.textSecondary },
                            ]}
                          >
                            Confessitron is a private Catholic devotional aid
                            for preparing for the Sacrament of Reconciliation,
                            following the liturgy, and praying daily. It does
                            not replace sacramental confession with a Catholic
                            priest, nor does it provide medical, psychiatric, or
                            crisis intervention services. If you are in
                            distress, call or text 988 (US/Canada) or visit
                            findahelpline.com.
                          </Text>
                        </View>
                      </View>
                    ),
                  },
                ])}
              </View>
            </AccordionCard>
          ) : null}
        </>
      )}

      {/* Saved Devotion Reminder Schedule Editor Modal */}
      {editingBookmark ? (
        <DevotionScheduleModal
          visible={true}
          onClose={() => {
            setEditingBookmark(null);
            setEditingBookmarkDefaultReminderOn(false);
          }}
          kind={editingBookmark.kind}
          targetId={editingBookmark.targetId}
          title={editingBookmark.title}
          subtitle={editingBookmark.subtitle}
          defaultReminderOn={editingBookmarkDefaultReminderOn}
        />
      ) : null}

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
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: 48,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingVertical: 0,
  },
  searchClearBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    marginRight: -spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  emptySearch: {
    alignItems: "center",
    gap: spacing.sm,
  },
  accordionCard: {
    padding: 0,
    overflow: "hidden",
  },
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 68,
  },
  accordionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  accordionTitleCol: {
    flex: 1,
    gap: 2,
  },
  accordionBody: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
  },
  cardStack: {
    gap: spacing.md,
  },
  subGroup: {
    gap: spacing.sm,
  },
  subCardBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  nestedControls: {
    gap: spacing.sm,
  },
  bellList: {
    gap: spacing.xs,
  },
  bellRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  bellTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  inlineStepperLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  inlineStepperLabelRowStacked: {
    flexDirection: "column",
    alignItems: "stretch",
  },
  miniStepperBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    minHeight: layout.minTouchTarget,
    overflow: "hidden",
  },
  miniStepperBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  miniStepperClockBtn: {
    flex: 1,
    minWidth: 78,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  miniStepperClock: {
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  kidModeNoticeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
  },
  confessionDateHintBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  bookmarkList: {
    gap: spacing.xs,
  },
  bookmarkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingLeft: spacing.sm,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    minHeight: 54,
  },
  bookmarkEditPress: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.xs,
  },
  bookmarkEditHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    flexShrink: 0,
  },
  miniIconBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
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
  warningInlineBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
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
