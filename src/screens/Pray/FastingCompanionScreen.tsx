import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { format, isSameDay } from "date-fns";
import {
  AlertCircle,
  Bell,
  CalendarClock,
  ChevronRight,
  Clock,
  HeartHandshake,
  Minus,
  Pencil,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  UtensilsCrossed,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { useAppStore } from "@/context/AppStoreContext";
import {
  computeEucharisticFastStatus,
  getLiturgicalDay,
  parseDateKey,
  type FastingLevel,
  type LiturgicalColor,
} from "@/liturgy";
import type { PrayStackParamList, RootStackParamList } from "@/navigation/types";
import {
  FASTING_EVE_TIME,
  formatSlotTime12h,
  getLocalDateKey,
} from "@/services/domain";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";

type FastingCompanionScreenProps = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "FastingCompanion">,
  NativeStackScreenProps<RootStackParamList>
>;

type PlannerMode = "plan_for_mass" | "start_now";

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const COMMON_MASS_TIMES: ReadonlyArray<{
  hour: number;
  minute: number;
  label: string;
}> = [
  { hour: 7, minute: 0, label: "7:00 AM" },
  { hour: 8, minute: 30, label: "8:30 AM" },
  { hour: 10, minute: 0, label: "10:00 AM" },
  { hour: 11, minute: 30, label: "11:30 AM" },
  { hour: 17, minute: 0, label: "5:00 PM Vigil" },
];

const COMMUNION_OFFSET_OPTIONS: ReadonlyArray<{
  minutes: number;
  label: string;
}> = [
  { minutes: 45, label: "Mass + 45 min (typical)" },
  { minutes: 30, label: "Mass + 30 min (weekday)" },
  { minutes: 60, label: "Mass + 60 min (High/Eastern)" },
  { minutes: 0, label: "Set exact Communion time" },
];

const FAST_DURATION_OPTIONS: ReadonlyArray<{
  minutes: 60 | 180 | 360;
  label: string;
  shortLabel: string;
}> = [
  { minutes: 60, label: "1 hr (Latin norm)", shortLabel: "1 hr" },
  { minutes: 180, label: "3 hrs (1957 trad.)", shortLabel: "3 hrs" },
  { minutes: 360, label: "6 hrs (Eastern / Vigil)", shortLabel: "6 hrs" },
];

function getLiturgicalDotColor(color: LiturgicalColor, colors: ColorPalette): string {
  const isLight = colors.scheme === "light";
  switch (color) {
    case "white":
      return isLight ? "#B8860B" : "#F3D27A";
    case "red":
      return isLight ? "#9E1F2B" : "#E86673";
    case "violet":
      return isLight ? "#6B3FA0" : "#B993EC";
    case "rose":
      return isLight ? "#B84A78" : "#E88AB2";
    case "green":
      return isLight ? "#1F5E39" : "#6DC58E";
    case "black":
      return isLight ? "#2E2A27" : "#B6ADA3";
  }
}

function getFastingPillMeta(level: FastingLevel): { label: string; tone: BadgeTone } {
  switch (level) {
    case "fast_and_abstinence":
      return { label: "Fast & Abstinence", tone: "warning" };
    case "abstinence":
      return { label: "Abstinence", tone: "warning" };
    case "strict_fast":
      return { label: "Strict Fast", tone: "danger" };
    case "friday_penance":
      return { label: "Friday Penance", tone: "primary" };
    case "voluntary_devotion":
    case "wine_and_oil":
    case "dairy_or_fish_allowed":
      return { label: "Voluntary Devotion", tone: "gold" };
    case "none":
    default:
      return { label: "No Fasting Prescribed", tone: "neutral" };
  }
}

function formatSmartTime(date: Date, now: Date): string {
  const timeStr = format(date, "h:mm a");
  if (isSameDay(date, now)) {
    return `Today, ${timeStr}`;
  }
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (isSameDay(date, tomorrow)) {
    return `Tomorrow, ${timeStr}`;
  }
  return format(date, "EEE, MMM d · h:mm a");
}

function formatCountdownLong(totalMinutes: number, secondsRemainder: number): string {
  const safeMin = Math.max(0, totalMinutes);
  const safeSec = Math.max(0, secondsRemainder);
  const hours = Math.floor(safeMin / 60);
  const mins = safeMin % 60;
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  if (safeMin >= 2) {
    return `${safeMin}m`;
  }
  return `${safeMin}:${String(safeSec).padStart(2, "0")}`;
}

function computeNextOccurrence(
  dayOfWeek: number,
  hour: number,
  minute: number,
  now: Date,
): Date {
  const dayDiff = (dayOfWeek - now.getDay() + 7) % 7;
  const candidate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + dayDiff,
    hour,
    minute,
    0,
    0,
  );
  if (candidate.getTime() <= now.getTime()) {
    candidate.setDate(candidate.getDate() + 7);
  }
  return candidate;
}

function addCalendarDays(source: Date, days: number): Date {
  const next = new Date(
    source.getFullYear(),
    source.getMonth(),
    source.getDate(),
    source.getHours(),
    source.getMinutes(),
    source.getSeconds(),
    0,
  );
  next.setDate(next.getDate() + days);
  return next;
}

function normalizeFastDuration(minutes: number): 60 | 180 | 360 {
  if (minutes === 180 || minutes === 360) {
    return minutes;
  }
  return 60;
}

export function FastingCompanionScreen({
  navigation,
  route,
}: FastingCompanionScreenProps) {
  const { colors, type } = useTheme();
  const {
    effectiveProfile,
    settings,
    parishSchedules,
    eucharisticFast,
    updateSettings,
    planBackwardEucharisticFast,
    startEucharisticFast,
    updateEucharisticFastAlerts,
    clearEucharisticFast,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [nowTick, setNowTick] = useState<Date>(() => new Date());
  const localTodayKey = getLocalDateKey(nowTick);
  const requestedDateKey = route.params?.initialDateKey?.trim() || null;
  const effectiveDateKey = requestedDateKey ?? localTodayKey;

  const targetDayDate = useMemo(() => {
    if (requestedDateKey) {
      return parseDateKey(requestedDateKey);
    }
    return parseDateKey(localTodayKey);
  }, [requestedDateKey, localTodayKey]);

  const day = useMemo(
    () =>
      getLiturgicalDay(
        targetDayDate,
        settings.riteId,
        settings.calendarConfig,
      ),
    [effectiveDateKey, targetDayDate, settings.riteId, settings.calendarConfig],
  );

  const guidanceDateBadgeLabel = useMemo(() => {
    if (!requestedDateKey || requestedDateKey === localTodayKey) {
      return null;
    }
    const tomorrow = addCalendarDays(parseDateKey(localTodayKey), 1);
    if (isSameDay(targetDayDate, tomorrow)) {
      return "Tomorrow's Fasting Guidance";
    }
    return `${format(targetDayDate, "EEE, MMM d")} Fasting Guidance`;
  }, [requestedDateKey, localTodayKey, targetDayDate]);

  // Planner / Edit form state
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [plannerMode, setPlannerMode] = useState<PlannerMode>("plan_for_mass");
  const [selectedMassDay, setSelectedMassDay] = useState<"today" | "tomorrow">(() => {
    const hour = new Date().getHours();
    return hour >= 18 ? "tomorrow" : "today";
  });
  const [massHour, setMassHour] = useState<number>(() => {
    const hour = new Date().getHours();
    return hour >= 18 ? 9 : Math.min(19, Math.max(7, hour + 2));
  });
  const [massMinute, setMassMinute] = useState<number>(0);
  const [customMassDate, setCustomMassDate] = useState<Date | null>(null);
  const [showMassTimePicker, setShowMassTimePicker] = useState<boolean>(false);
  const [communionOffsetMinutes, setCommunionOffsetMinutes] = useState<number>(45);
  const [fastDurationMinutes, setFastDurationMinutes] = useState<60 | 180 | 360>(
    settings.eucharisticFastDurationMinutes,
  );

  // Alert switches default OFF so OS notification permission is strictly explicit opt-in
  const [notifyBeforeFastStarts, setNotifyBeforeFastStarts] = useState(false);
  const [notifyOnFastStart, setNotifyOnFastStart] = useState(false);
  const [notifyOnComplete, setNotifyOnComplete] = useState(false);
  const [nowModeNotifyComplete, setNowModeNotifyComplete] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setFastDurationMinutes(settings.eucharisticFastDurationMinutes);
    }
  }, [settings.eucharisticFastDurationMinutes, isEditing]);

  // Support prefillMassSlot route param from ParishScheduleScreen
  const prefillSlot = route.params?.prefillMassSlot;
  useEffect(() => {
    if (!prefillSlot) {
      return;
    }
    const now = new Date();
    const occurrence = computeNextOccurrence(
      prefillSlot.dayOfWeek,
      prefillSlot.startHour,
      prefillSlot.startMinute,
      now,
    );
    setPlannerMode("plan_for_mass");
    setCustomMassDate(occurrence);
    setMassHour(prefillSlot.startHour);
    setMassMinute(prefillSlot.startMinute);
    const tomorrow = addCalendarDays(now, 1);
    if (isSameDay(occurrence, now)) {
      setSelectedMassDay("today");
    } else if (isSameDay(occurrence, tomorrow)) {
      setSelectedMassDay("tomorrow");
    }
    setShowMassTimePicker(false);
    if (eucharisticFast) {
      setIsEditing(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    prefillSlot?.dayOfWeek,
    prefillSlot?.startHour,
    prefillSlot?.startMinute,
  ]);

  const fastStatus = useMemo(
    () => computeEucharisticFastStatus(eucharisticFast, nowTick),
    [eucharisticFast, nowTick],
  );

  // Tick every 15s (or 1s when < 2m remaining in active phase)
  useEffect(() => {
    if (!eucharisticFast || fastStatus.phase === "complete") {
      return;
    }
    const isUnderTwoMinutes =
      (fastStatus.phase === "before_fast" &&
        fastStatus.minutesUntilFastStarts < 2) ||
      (fastStatus.phase === "fasting" && fastStatus.remainingMinutes < 2);
    const intervalMs = isUnderTwoMinutes ? 1000 : 15_000;
    const interval = setInterval(() => {
      setNowTick(new Date());
    }, intervalMs);
    return () => clearInterval(interval);
  }, [
    eucharisticFast,
    fastStatus.phase,
    fastStatus.minutesUntilFastStarts,
    fastStatus.remainingMinutes,
  ]);

  // Also refresh preview once per minute when planning
  useEffect(() => {
    if (eucharisticFast) {
      return;
    }
    const interval = setInterval(() => {
      setNowTick(new Date());
    }, 60_000);
    return () => clearInterval(interval);
  }, [eucharisticFast]);

  const massSlots = useMemo(
    () =>
      parishSchedules
        .filter((s) => s.kind === "mass")
        .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startHour - b.startHour),
    [parishSchedules],
  );

  const selectedMassDate = useMemo(() => {
    if (customMassDate) {
      return customMassDate;
    }
    const base = new Date(
      nowTick.getFullYear(),
      nowTick.getMonth(),
      nowTick.getDate(),
      massHour,
      massMinute,
      0,
      0,
    );
    if (selectedMassDay === "tomorrow") {
      base.setDate(base.getDate() + 1);
    }
    return base;
  }, [customMassDate, selectedMassDay, massHour, massMinute, nowTick]);

  const rawTargetCommunionDate = useMemo(
    () =>
      new Date(
        selectedMassDate.getTime() + communionOffsetMinutes * 60_000,
      ),
    [selectedMassDate, communionOffsetMinutes],
  );

  const communionAlreadyPassed =
    rawTargetCommunionDate.getTime() <= nowTick.getTime();

  // Never preview a past Communion time — advance by 1 calendar day (DST-safe) when Today's slot passed
  const effectiveMassDate = useMemo(
    () =>
      communionAlreadyPassed
        ? addCalendarDays(selectedMassDate, 1)
        : selectedMassDate,
    [communionAlreadyPassed, selectedMassDate],
  );

  const targetCommunionDate = useMemo(
    () =>
      new Date(
        effectiveMassDate.getTime() + communionOffsetMinutes * 60_000,
      ),
    [effectiveMassDate, communionOffsetMinutes],
  );

  const previewFastStartDate = useMemo(
    () =>
      new Date(
        targetCommunionDate.getTime() - fastDurationMinutes * 60_000,
      ),
    [targetCommunionDate, fastDurationMinutes],
  );

  const fastWindowUnderway =
    previewFastStartDate.getTime() <= nowTick.getTime() &&
    targetCommunionDate.getTime() > nowTick.getTime();

  const isEasternRite = effectiveProfile.canonicalCode === "cceo_1990";
  const pillMeta = getFastingPillMeta(day.fasting.level);
  const liturgicalDotColor = getLiturgicalDotColor(day.color, colors);

  const calendarReminderSubtitle = useMemo(() => {
    const morningStr = formatSlotTime12h(
      settings.fastingReminderTime.hour,
      settings.fastingReminderTime.minute,
    );
    const eveStr = formatSlotTime12h(
      FASTING_EVE_TIME.hour,
      FASTING_EVE_TIME.minute,
    );
    const scheduleStr = settings.fastingReminderEveEnabled
      ? `Eve ${eveStr} · Morning ${morningStr}`
      : `Morning ${morningStr}`;
    return settings.fastingReminderEnabled
      ? `On · ${scheduleStr}`
      : `Off · ${scheduleStr} (when enabled)`;
  }, [
    settings.fastingReminderEnabled,
    settings.fastingReminderEveEnabled,
    settings.fastingReminderTime,
  ]);

  // Kid Mode safety guard
  if (settings.kidModeEnabled) {
    return (
      <Screen scrollable scrollRef={scrollRef} contentPaddingBottom={spacing.xxl}>
        <Card variant="tintedGold" padding="lg" style={styles.cardGap}>
          <View style={styles.rowCenter}>
            <Sparkles size={24} color={colors.statusGold} />
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              Special Days of Kindness
            </Text>
          </View>
          <Text style={[type.body, { color: colors.textSecondary }]}>
            Fasting rules are for grown-ups. For kids, Jesus loves when you say
            thank you, share kindly, and pray a short prayer from your heart!
          </Text>
          <Button
            title="Back to Pray"
            variant="primary"
            size="lg"
            onPress={() => navigation.goBack()}
            style={styles.kidButton}
          />
        </Card>
      </Screen>
    );
  }

  const handleToggleCalendarFastingReminder = async (nextVal: boolean) => {
    triggerHaptic("selection");
    if (nextVal) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        showToast("Notifications are disabled in system settings.");
        return;
      }
    }
    await updateSettings({ fastingReminderEnabled: nextVal });
    showToast(
      nextVal
        ? "Calendar fasting reminders enabled"
        : "Calendar fasting reminders paused",
    );
  };

  const handleSelectMassDay = (nextDay: "today" | "tomorrow") => {
    triggerHaptic("selection");
    setCustomMassDate(null);
    setSelectedMassDay(nextDay);
  };

  const handleStepMassTime = (deltaMinutes: number) => {
    triggerHaptic("selection");
    const updated = new Date(selectedMassDate.getTime() + deltaMinutes * 60_000);
    const now = new Date();
    const tomorrow = addCalendarDays(now, 1);

    setMassHour(updated.getHours());
    setMassMinute(updated.getMinutes());

    if (isSameDay(updated, now)) {
      setCustomMassDate(null);
      setSelectedMassDay("today");
    } else if (isSameDay(updated, tomorrow)) {
      setCustomMassDate(null);
      setSelectedMassDay("tomorrow");
    } else {
      setCustomMassDate(updated);
    }
  };

  const handleMassTimePickerChange = (
    event: DateTimePickerEvent,
    selected?: Date,
  ) => {
    if (Platform.OS === "android") {
      setShowMassTimePicker(false);
    }
    if (event.type === "set" && selected) {
      const nextHour = selected.getHours();
      const nextMinute = selected.getMinutes();
      setMassHour(nextHour);
      setMassMinute(nextMinute);
      if (customMassDate) {
        const updated = new Date(
          customMassDate.getFullYear(),
          customMassDate.getMonth(),
          customMassDate.getDate(),
          nextHour,
          nextMinute,
          0,
          0,
        );
        setCustomMassDate(updated);
      }
    }
  };

  const handleSelectPresetMassTime = (hour: number, minute: number) => {
    triggerHaptic("selection");
    setCustomMassDate(null);
    setMassHour(hour);
    setMassMinute(minute);
  };

  const handleSelectParishMassSlot = (
    dayOfWeek: number,
    startHour: number,
    startMinute: number,
  ) => {
    triggerHaptic("selection");
    const occurrence = computeNextOccurrence(dayOfWeek, startHour, startMinute, new Date());
    setCustomMassDate(occurrence);
    setMassHour(startHour);
    setMassMinute(startMinute);
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    if (isSameDay(occurrence, now)) {
      setSelectedMassDay("today");
    } else if (isSameDay(occurrence, tomorrow)) {
      setSelectedMassDay("tomorrow");
    }
  };

  const handleToggleSetupAlert = async (
    setter: (value: boolean) => void,
    nextVal: boolean,
  ) => {
    triggerHaptic("selection");
    if (!nextVal) {
      setter(false);
      return;
    }
    const granted = await requestNotificationPermissionsOnOptIn();
    if (granted) {
      setter(true);
    } else {
      setter(false);
      showToast("Notification permission not enabled in system settings");
    }
  };

  const handleScheduleBackwardFast = async () => {
    triggerHaptic("medium");

    const scheduleMassDate = effectiveMassDate;
    const scheduleCommunionDate = targetCommunionDate;

    let finalBefore = notifyBeforeFastStarts;
    let finalStart = notifyOnFastStart;
    let finalComplete = notifyOnComplete;
    let permissionDenied = false;

    if (finalBefore || finalStart || finalComplete) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        finalBefore = false;
        finalStart = false;
        finalComplete = false;
        permissionDenied = true;
      }
    }

    if (fastDurationMinutes !== settings.eucharisticFastDurationMinutes) {
      await updateSettings({ eucharisticFastDurationMinutes: fastDurationMinutes });
    }

    await planBackwardEucharisticFast({
      targetCommunionAt: scheduleCommunionDate,
      durationMinutes: fastDurationMinutes,
      plannedMassAt: communionOffsetMinutes > 0 ? scheduleMassDate : undefined,
      notifyBeforeFastStarts: finalBefore,
      notifyOnFastStart: finalStart,
      notifyOnComplete: finalComplete,
    });
    setIsEditing(false);
    setShowMassTimePicker(false);
    setNowTick(new Date());

    const anyAlert = finalBefore || finalStart || finalComplete;
    if (permissionDenied) {
      showToast(
        "Fast saved without alerts (enable notifications in system settings)",
      );
    } else if (anyAlert) {
      showToast(
        communionAlreadyPassed
          ? "Eucharistic fast scheduled for tomorrow with alerts"
          : "Eucharistic fast scheduled with alerts",
      );
    } else {
      showToast(
        communionAlreadyPassed
          ? "Eucharistic fast scheduled for tomorrow (no alerts — toggle below anytime)"
          : "Eucharistic fast scheduled (no alerts — toggle below anytime)",
      );
    }
  };

  const handleStartFastNow = async () => {
    triggerHaptic("medium");
    let finalNotify = nowModeNotifyComplete;
    let permissionDenied = false;
    if (finalNotify) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        finalNotify = false;
        permissionDenied = true;
      }
    }
    if (fastDurationMinutes !== settings.eucharisticFastDurationMinutes) {
      await updateSettings({ eucharisticFastDurationMinutes: fastDurationMinutes });
    }
    await startEucharisticFast(fastDurationMinutes, finalNotify);
    setIsEditing(false);
    setShowMassTimePicker(false);
    setNowTick(new Date());
    if (permissionDenied) {
      showToast(
        "Fast started without alert (enable notifications in system settings)",
      );
    } else if (finalNotify) {
      showToast("Eucharistic fast started with alert");
    } else {
      showToast(
        "Eucharistic fast started (no alerts — toggle below anytime)",
      );
    }
  };

  const handleLiveAlertToggle = async (
    key: "notifyBeforeFastStarts" | "notifyOnFastStart" | "notifyOnComplete",
    nextVal: boolean,
  ) => {
    triggerHaptic("selection");
    if (nextVal) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        showToast("Notification permission not enabled in system settings");
        return;
      }
    }
    await updateEucharisticFastAlerts({ [key]: nextVal });
  };

  const handleStartEditFast = () => {
    if (!eucharisticFast) {
      return;
    }
    triggerHaptic("selection");
    const dur = normalizeFastDuration(eucharisticFast.durationMinutes);
    setFastDurationMinutes(dur);
    setShowMassTimePicker(false);

    if (eucharisticFast.mode === "start_now") {
      setPlannerMode("start_now");
      setNowModeNotifyComplete(Boolean(eucharisticFast.notifyOnComplete));
    } else {
      setPlannerMode("plan_for_mass");
      const targetComm = new Date(eucharisticFast.targetCommunionAt);
      const plannedMass = eucharisticFast.plannedMassAt
        ? new Date(eucharisticFast.plannedMassAt)
        : null;
      const baseDate = plannedMass ?? targetComm;

      const rawOffset = plannedMass
        ? Math.round((targetComm.getTime() - plannedMass.getTime()) / 60_000)
        : 0;
      const matchedOffset = COMMUNION_OFFSET_OPTIONS.some(
        (opt) => opt.minutes === rawOffset,
      )
        ? rawOffset
        : plannedMass
          ? 45
          : 0;
      setCommunionOffsetMinutes(matchedOffset);

      const now = new Date();
      const tomorrow = addCalendarDays(now, 1);
      setMassHour(baseDate.getHours());
      setMassMinute(baseDate.getMinutes());
      if (isSameDay(baseDate, now)) {
        setCustomMassDate(null);
        setSelectedMassDay("today");
      } else if (isSameDay(baseDate, tomorrow)) {
        setCustomMassDate(null);
        setSelectedMassDay("tomorrow");
      } else {
        setCustomMassDate(baseDate);
      }

      setNotifyBeforeFastStarts(Boolean(eucharisticFast.notifyBeforeFastStarts));
      setNotifyOnFastStart(Boolean(eucharisticFast.notifyOnFastStart));
      setNotifyOnComplete(Boolean(eucharisticFast.notifyOnComplete));
    }
    setIsEditing(true);
  };

  const handleCancelFast = async () => {
    if (!eucharisticFast) {
      return;
    }
    triggerHaptic("light");
    const previousFast = { ...eucharisticFast };
    setIsEditing(false);
    await clearEucharisticFast();
    showToast(
      "Eucharistic fast cancelled",
      () => {
        void planBackwardEucharisticFast({
          targetCommunionAt: new Date(previousFast.targetCommunionAt),
          durationMinutes: previousFast.durationMinutes,
          plannedMassAt: previousFast.plannedMassAt
            ? new Date(previousFast.plannedMassAt)
            : undefined,
          notifyBeforeFastStarts: previousFast.notifyBeforeFastStarts,
          notifyOnFastStart: previousFast.notifyOnFastStart,
          notifyOnComplete: previousFast.notifyOnComplete,
        });
      },
      "Undo",
    );
  };

  const fastStartDisplayDate = eucharisticFast
    ? new Date(eucharisticFast.fastStartAt || eucharisticFast.startedAt)
    : null;
  const communionTargetDisplayDate = eucharisticFast
    ? new Date(eucharisticFast.targetCommunionAt)
    : null;
  const plannedMassDisplayDate =
    eucharisticFast?.plannedMassAt ? new Date(eucharisticFast.plannedMassAt) : null;

  const showActiveFastCard = Boolean(
    eucharisticFast && fastStatus.active && !isEditing,
  );

  const renderFastingRulesSection = () => (
    <Card padding="lg" style={styles.cardGap}>
      <View style={styles.badgeWrapRow}>
        {guidanceDateBadgeLabel ? (
          <Badge label={guidanceDateBadgeLabel} tone="gold" />
        ) : null}
        <Badge
          label={effectiveProfile.rite.shortName}
          tone="primary"
        />
        <Badge
          label={pillMeta.label}
          tone={pillMeta.tone}
          icon={
            <UtensilsCrossed
              size={12}
              color={
                pillMeta.tone === "warning"
                  ? colors.statusWarning
                  : pillMeta.tone === "danger"
                    ? colors.statusDanger
                    : pillMeta.tone === "gold"
                      ? colors.statusGold
                      : pillMeta.tone === "primary"
                        ? colors.accentPrimary
                        : colors.textSecondary
              }
            />
          }
        />
        {day.fasting.isBindingObligation ? (
          <Badge label="Binding Obligation" tone="warning" />
        ) : day.fasting.isVoluntaryTraditionalObservance ? (
          <Badge label="Voluntary Traditional" tone="gold" />
        ) : null}
      </View>

      <View style={styles.liturgicalHeaderRow}>
        <View
          style={[
            styles.liturgicalDot,
            {
              backgroundColor: liturgicalDotColor,
              borderColor: colors.borderInteractive,
            },
          ]}
        />
        <View style={styles.flexCol}>
          <Text
            accessibilityRole="header"
            style={[type.cardTitle, { color: colors.textPrimary }]}
          >
            {day.title}
          </Text>
          <Text style={[type.subhead, { color: colors.textSecondary }]}>
            {day.seasonName} · {day.fasting.label}
          </Text>
        </View>
      </View>

      <Text style={[type.body, { color: colors.textPrimary }]}>
        {day.fasting.summary}
      </Text>

      {day.fasting.regionalNote ? (
        <Text style={[type.subhead, { color: colors.textSecondary }]}>
          {day.fasting.regionalNote}
        </Text>
      ) : null}

      <Text style={[type.caption, { color: colors.textTertiary }]}>
        Canonical basis: {day.fasting.canonicalBasis}
      </Text>

      {/* Always-visible Compassionate Church Exemptions Card */}
      <View
        style={[
          styles.exemptionsBox,
          {
            backgroundColor: colors.bgTintSuccess,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <View style={styles.rowCenter}>
          <HeartHandshake size={18} color={colors.statusSuccess} strokeWidth={2.2} />
          <Text style={[type.bodyStrong, { color: colors.statusSuccess }]}>
            Compassionate Church Exemptions
          </Text>
        </View>
        <Text style={[type.subhead, { color: colors.textPrimary }]}>
          {day.fasting.exemptionsNote}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

      {/* Compact 1-tap toggle for Calendar Fasting Reminders */}
      <View style={styles.reminderToggleBlock}>
        <View style={styles.switchRow}>
          <View style={styles.switchLabelGroup}>
            <Bell size={18} color={colors.accentPrimary} strokeWidth={2.1} />
            <View style={styles.flexCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Calendar Fasting Reminders
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                {calendarReminderSubtitle}
              </Text>
            </View>
          </View>
          <Switch
            value={settings.fastingReminderEnabled}
            onValueChange={(val) => void handleToggleCalendarFastingReminder(val)}
            trackColor={{ false: colors.borderInteractive, true: colors.accentFill }}
            thumbColor={colors.bgSurface}
            accessibilityLabel="Toggle calendar fasting reminders"
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Customize fasting reminder times in Settings"
          onPress={() => {
            triggerHaptic("selection");
            navigation.navigate("Settings", { initialSection: "reminders" });
          }}
          style={({ pressed }) => [
            styles.settingsLinkRow,
            { opacity: pressed ? 0.72 : 1 },
          ]}
        >
          <Text style={[type.subhead, { color: colors.accentPrimary, fontWeight: "600" }]}>
            Customize times in Settings
          </Text>
          <ChevronRight size={16} color={colors.accentPrimary} strokeWidth={2.2} />
        </Pressable>
      </View>
    </Card>
  );

  const renderEucharisticFastSection = () => (
    <Card padding="lg" style={styles.cardGap}>
      <View style={styles.rowCenter}>
        <Timer size={20} color={colors.accentPrimary} strokeWidth={2.2} />
        <View style={styles.flexCol}>
          <Text
            accessibilityRole="header"
            style={[type.cardTitle, { color: colors.textPrimary }]}
          >
            {isEditing ? "Edit Eucharistic Fast" : "Eucharistic Fast Planner"}
          </Text>
          <Text style={[type.caption, { color: colors.textSecondary }]}>
            {isEditing
              ? "Your current fast remains active until you save changes."
              : "Work backward from Mass so you know exactly when to stop eating."}
          </Text>
        </View>
      </View>

      {showActiveFastCard && eucharisticFast ? (
        <View style={styles.activeContainer}>
          {/* Phase A: before_fast */}
          {fastStatus.phase === "before_fast" ? (
            <View
              style={[
                styles.phaseCard,
                {
                  backgroundColor: colors.bgTintGold,
                  borderColor: colors.borderInteractive,
                },
              ]}
            >
              <Badge
                label="Scheduled"
                tone="gold"
                icon={<CalendarClock size={12} color={colors.statusGold} />}
              />
              <Text
                accessibilityLiveRegion="polite"
                style={[type.screenTitle, { color: colors.textPrimary }]}
              >
                Fast begins in{" "}
                {formatCountdownLong(
                  fastStatus.minutesUntilFastStarts,
                  fastStatus.secondsUntilFastStarts,
                )}
              </Text>

              <View style={styles.timeSummaryGrid}>
                <View style={styles.timeSummaryItem}>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    BEGIN FASTING AT
                  </Text>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    {fastStartDisplayDate
                      ? formatSmartTime(fastStartDisplayDate, nowTick)
                      : "—"}
                  </Text>
                </View>
                <View style={styles.timeSummaryItem}>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    COMMUNION TARGET
                  </Text>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    {communionTargetDisplayDate
                      ? formatSmartTime(communionTargetDisplayDate, nowTick)
                      : "—"}
                  </Text>
                </View>
              </View>

              {plannedMassDisplayDate ? (
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Planned Mass start: {formatSmartTime(plannedMassDisplayDate, nowTick)}
                </Text>
              ) : null}

              <Text style={[type.subhead, { color: colors.textPrimary }]}>
                {isEasternRite
                  ? "Water and medicine never break the Eucharistic fast. Observe your Church's particular law with peace (CCEO Can. 713 §2)."
                  : "Water and medicine never break the Eucharistic fast (CIC Can. 919 §1)."}
              </Text>
            </View>
          ) : null}

          {/* Phase B: fasting */}
          {fastStatus.phase === "fasting" ? (
            <View
              style={[
                styles.phaseCard,
                {
                  backgroundColor: colors.bgTintPrimary,
                  borderColor: colors.accentPrimary,
                },
              ]}
            >
              <Badge
                label="Fasting Now"
                tone="primary"
                icon={<Clock size={12} color={colors.accentPrimary} />}
              />
              <Text
                accessibilityLiveRegion="polite"
                style={[type.screenTitle, { color: colors.textPrimary }]}
              >
                Fasting Now ·{" "}
                {formatCountdownLong(
                  fastStatus.remainingMinutes,
                  fastStatus.remainingSeconds,
                )}{" "}
                remaining
              </Text>

              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: colors.bgSurface },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: colors.accentPrimary,
                      width: `${Math.round(fastStatus.progressRatio * 100)}%`,
                    },
                  ]}
                />
              </View>

              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Fast completes at{" "}
                {communionTargetDisplayDate
                  ? format(communionTargetDisplayDate, "h:mm a")
                  : "—"}
              </Text>

              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                {isEasternRite
                  ? "Water and medicine never break the fast. The elderly, sick, and their caregivers are excused with pastoral mercy (economia)."
                  : "Water and medicine never break the Eucharistic fast (CIC Can. 919 §1). The elderly, sick, and their caregivers are exempt (CIC Can. 919 §3)."}
              </Text>
            </View>
          ) : null}

          {/* Phase C: complete */}
          {fastStatus.phase === "complete" ? (
            <View
              style={[
                styles.phaseCard,
                {
                  backgroundColor: colors.bgTintSuccess,
                  borderColor: colors.statusSuccess,
                },
              ]}
            >
              <View style={styles.rowCenter}>
                <ShieldCheck size={22} color={colors.statusSuccess} strokeWidth={2.2} />
                <Text style={[type.cardTitle, { color: colors.statusSuccess }]}>
                  Eucharistic Fast Complete
                </Text>
              </View>
              <Text style={[type.body, { color: colors.textPrimary }]}>
                You are ready to approach Holy Communion in peace.
              </Text>
              {communionTargetDisplayDate ? (
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {eucharisticFast.durationMinutes}-minute fast completed at{" "}
                  {format(communionTargetDisplayDate, "h:mm a")}.
                </Text>
              ) : null}
            </View>
          ) : null}

          {/* Live Alert Toggles while active */}
          {fastStatus.phase !== "complete" ? (
            <View
              style={[
                styles.alertsBox,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                LIVE FAST ALERTS
              </Text>

              {fastStatus.phase === "before_fast" &&
              eucharisticFast.mode !== "start_now" ? (
                <>
                  <View style={styles.switchRow}>
                    <Text style={[type.subhead, styles.flexCol, { color: colors.textPrimary }]}>
                      15-min heads-up before fasting begins
                    </Text>
                    <Switch
                      value={Boolean(eucharisticFast.notifyBeforeFastStarts)}
                      onValueChange={(val) =>
                        void handleLiveAlertToggle("notifyBeforeFastStarts", val)
                      }
                      trackColor={{
                        false: colors.borderInteractive,
                        true: colors.accentFill,
                      }}
                      thumbColor={colors.bgSurface}
                      accessibilityLabel="Toggle 15-minute heads-up before fasting begins"
                    />
                  </View>
                  <View style={styles.switchRow}>
                    <Text style={[type.subhead, styles.flexCol, { color: colors.textPrimary }]}>
                      Alert when it's time to begin fasting
                    </Text>
                    <Switch
                      value={Boolean(eucharisticFast.notifyOnFastStart)}
                      onValueChange={(val) =>
                        void handleLiveAlertToggle("notifyOnFastStart", val)
                      }
                      trackColor={{
                        false: colors.borderInteractive,
                        true: colors.accentFill,
                      }}
                      thumbColor={colors.bgSurface}
                      accessibilityLabel="Toggle alert when it is time to begin fasting"
                    />
                  </View>
                </>
              ) : null}

              <View style={styles.switchRow}>
                <Text style={[type.subhead, styles.flexCol, { color: colors.textPrimary }]}>
                  Alert when fast is complete
                </Text>
                <Switch
                  value={Boolean(eucharisticFast.notifyOnComplete)}
                  onValueChange={(val) =>
                    void handleLiveAlertToggle("notifyOnComplete", val)
                  }
                  trackColor={{
                    false: colors.borderInteractive,
                    true: colors.accentFill,
                  }}
                  thumbColor={colors.bgSurface}
                  accessibilityLabel="Toggle alert when Eucharistic fast is complete"
                />
              </View>
            </View>
          ) : null}

          {/* Two Safe Buttons: Edit Fast vs Cancel Fast */}
          <View style={styles.actionSplitRow}>
            <Button
              title="Edit Fast"
              variant="secondary"
              size="md"
              icon={<Pencil size={16} color={colors.textPrimary} />}
              onPress={handleStartEditFast}
              style={styles.flex}
            />
            <Button
              title="Cancel Fast"
              variant="danger"
              size="md"
              icon={
                <Trash2
                  size={16}
                  color={
                    colors.scheme === "light"
                      ? colors.onAccentFill
                      : colors.statusDanger
                  }
                />
              }
              onPress={() => void handleCancelFast()}
              style={styles.flex}
            />
          </View>
        </View>
      ) : (
        <View style={styles.plannerForm}>
          {/* Mode Segmented Toggle */}
          <View
            accessibilityRole="tablist"
            style={[
              styles.segmentedTrack,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            {(
              [
                { id: "plan_for_mass", label: "Plan for Mass" },
                { id: "start_now", label: "Start Fast Now" },
              ] as const
            ).map((modeOption) => {
              const selected = plannerMode === modeOption.id;
              return (
                <Pressable
                  key={modeOption.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    triggerHaptic("selection");
                    setPlannerMode(modeOption.id);
                  }}
                  style={({ pressed }) => [
                    styles.segmentedTab,
                    selected
                      ? {
                          backgroundColor: colors.bgSurface,
                          borderColor: colors.borderSubtle,
                        }
                      : null,
                    { opacity: pressed ? 0.8 : 1 },
                  ]}
                >
                  <Text
                    style={[
                      type.bodyStrong,
                      {
                        color: selected
                          ? colors.accentPrimary
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {modeOption.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {plannerMode === "plan_for_mass" ? (
            <View style={styles.plannerSectionStack}>
              {/* Saved Parish Mass slots */}
              {massSlots.length > 0 ? (
                <View style={styles.fieldGroup}>
                  <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                    YOUR PARISH MASS TIMES
                  </Text>
                  <View style={styles.chipWrap}>
                    {massSlots.map((slot) => {
                      const slotLabel = `${WEEKDAY_SHORT[slot.dayOfWeek]} ${formatSlotTime12h(
                        slot.startHour,
                        slot.startMinute,
                      )} Mass`;
                      const isSelected =
                        customMassDate !== null &&
                        customMassDate.getDay() === slot.dayOfWeek &&
                        customMassDate.getHours() === slot.startHour &&
                        customMassDate.getMinutes() === slot.startMinute;
                      return (
                        <Pressable
                          key={slot.id}
                          accessibilityRole="button"
                          accessibilityLabel={`Select ${slotLabel}`}
                          onPress={() =>
                            handleSelectParishMassSlot(
                              slot.dayOfWeek,
                              slot.startHour,
                              slot.startMinute,
                            )
                          }
                          style={({ pressed }) => [
                            styles.chip,
                            {
                              backgroundColor: isSelected
                                ? colors.bgTintPrimary
                                : colors.bgSurfaceSubtle,
                              borderColor: isSelected
                                ? colors.accentPrimary
                                : colors.borderSubtle,
                              opacity: pressed ? 0.78 : 1,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              type.subhead,
                              {
                                color: isSelected
                                  ? colors.accentPrimary
                                  : colors.textPrimary,
                                fontWeight: isSelected ? "700" : "500",
                              },
                            ]}
                          >
                            {slotLabel}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {/* Day toggle + Time steppers & exact native picker */}
              <View style={styles.fieldGroup}>
                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  {communionOffsetMinutes === 0
                    ? "EXPECTED COMMUNION TIME"
                    : "MASS START TIME"}
                </Text>

                <View style={styles.dayToggleRow}>
                  {(["today", "tomorrow"] as const).map((dayOpt) => {
                    const active = !customMassDate && selectedMassDay === dayOpt;
                    return (
                      <Pressable
                        key={dayOpt}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                        onPress={() => handleSelectMassDay(dayOpt)}
                        style={({ pressed }) => [
                          styles.dayChip,
                          {
                            backgroundColor: active
                              ? colors.accentFill
                              : colors.bgSurfaceSubtle,
                            borderColor: active
                              ? colors.accentFill
                              : colors.borderSubtle,
                            opacity: pressed ? 0.8 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            type.bodyStrong,
                            {
                              color: active
                                ? colors.onAccentFill
                                : colors.textPrimary,
                            },
                          ]}
                        >
                          {dayOpt === "today" ? "Today" : "Tomorrow"}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {/* +/- 15 min stepper + tap readout for native time picker */}
                <View
                  style={[
                    styles.stepperRow,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="15 minutes earlier"
                    onPress={() => handleStepMassTime(-15)}
                    style={({ pressed }) => [
                      styles.stepperBtn,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderInteractive,
                        opacity: pressed ? 0.72 : 1,
                      },
                    ]}
                  >
                    <Minus size={18} color={colors.textPrimary} strokeWidth={2.2} />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Selected time ${format(
                      selectedMassDate,
                      "h:mm a",
                    )} on ${format(selectedMassDate, "EEEE, MMM d")}. Tap to pick exact minute`}
                    onPress={() => {
                      if (Platform.OS === "web") {
                        return;
                      }
                      triggerHaptic("selection");
                      setShowMassTimePicker((prev) => !prev);
                    }}
                    style={({ pressed }) => [
                      styles.stepperCenter,
                      { opacity: pressed ? 0.72 : 1 },
                    ]}
                  >
                    <Text style={[type.screenTitle, { color: colors.textPrimary }]}>
                      {format(selectedMassDate, "h:mm a")}
                    </Text>
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      {format(selectedMassDate, "EEEE, MMM d")}
                      {Platform.OS !== "web"
                        ? showMassTimePicker
                          ? " · Tap to hide picker"
                          : " · Tap for exact time"
                        : ""}
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="15 minutes later"
                    onPress={() => handleStepMassTime(15)}
                    style={({ pressed }) => [
                      styles.stepperBtn,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderInteractive,
                        opacity: pressed ? 0.72 : 1,
                      },
                    ]}
                  >
                    <Plus size={18} color={colors.textPrimary} strokeWidth={2.2} />
                  </Pressable>
                </View>

                {Platform.OS !== "web" && showMassTimePicker ? (
                  <View
                    style={[
                      styles.nativePickerWrap,
                      {
                        backgroundColor: colors.bgSurfaceSubtle,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <DateTimePicker
                      value={selectedMassDate}
                      mode="time"
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      onChange={handleMassTimePickerChange}
                      themeVariant={colors.scheme}
                    />
                  </View>
                ) : null}

                {/* Quick common Mass times */}
                <View style={styles.chipWrap}>
                  {COMMON_MASS_TIMES.map((preset) => {
                    const active =
                      !customMassDate &&
                      massHour === preset.hour &&
                      massMinute === preset.minute;
                    return (
                      <Pressable
                        key={preset.label}
                        accessibilityRole="button"
                        accessibilityLabel={`Set time to ${preset.label}`}
                        onPress={() =>
                          handleSelectPresetMassTime(preset.hour, preset.minute)
                        }
                        style={({ pressed }) => [
                          styles.chip,
                          {
                            backgroundColor: active
                              ? colors.bgTintPrimary
                              : colors.bgSurfaceSubtle,
                            borderColor: active
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            type.caption,
                            {
                              color: active
                                ? colors.accentPrimary
                                : colors.textSecondary,
                              fontWeight: active ? "700" : "500",
                            },
                          ]}
                        >
                          {preset.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Communion Offset selector */}
              <View style={styles.fieldGroup}>
                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  COMMUNION OFFSET
                </Text>
                <View style={styles.optionList}>
                  {COMMUNION_OFFSET_OPTIONS.map((opt) => {
                    const active = communionOffsetMinutes === opt.minutes;
                    return (
                      <Pressable
                        key={opt.minutes}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                        onPress={() => {
                          triggerHaptic("selection");
                          setCommunionOffsetMinutes(opt.minutes);
                        }}
                        style={({ pressed }) => [
                          styles.optionRow,
                          {
                            backgroundColor: active
                              ? colors.bgTintPrimary
                              : colors.bgSurfaceSubtle,
                            borderColor: active
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                            opacity: pressed ? 0.8 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.radioOuter,
                            {
                              borderColor: active
                                ? colors.accentPrimary
                                : colors.borderInteractive,
                            },
                          ]}
                        >
                          {active ? (
                            <View
                              style={[
                                styles.radioInner,
                                { backgroundColor: colors.accentPrimary },
                              ]}
                            />
                          ) : null}
                        </View>
                        <Text
                          style={[
                            type.subhead,
                            {
                              color: active
                                ? colors.accentPrimary
                                : colors.textPrimary,
                              fontWeight: active ? "700" : "500",
                            },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Fast Length selector */}
              <View style={styles.fieldGroup}>
                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  FAST LENGTH
                </Text>
                <View style={styles.durationRow}>
                  {FAST_DURATION_OPTIONS.map((opt) => {
                    const active = fastDurationMinutes === opt.minutes;
                    return (
                      <Pressable
                        key={opt.minutes}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                        onPress={() => {
                          triggerHaptic("selection");
                          setFastDurationMinutes(opt.minutes);
                        }}
                        style={({ pressed }) => [
                          styles.durationChip,
                          {
                            backgroundColor: active
                              ? colors.bgTintPrimary
                              : colors.bgSurfaceSubtle,
                            borderColor: active
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                            opacity: pressed ? 0.8 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            type.caption,
                            {
                              color: active
                                ? colors.accentPrimary
                                : colors.textPrimary,
                              fontWeight: active ? "700" : "600",
                              textAlign: "center",
                            },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Prominent Preview Callout Box (Never displays a past time!) */}
              <View
                style={[
                  styles.previewBox,
                  {
                    backgroundColor: fastWindowUnderway
                      ? colors.bgTintWarning
                      : colors.bgTintGold,
                    borderColor: fastWindowUnderway
                      ? colors.statusWarning
                      : colors.borderInteractive,
                  },
                ]}
              >
                <View style={styles.previewLine}>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    BEGIN FASTING AT
                  </Text>
                  <Text style={[type.screenTitle, { color: colors.textPrimary }]}>
                    {formatSmartTime(previewFastStartDate, nowTick)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.divider,
                    { backgroundColor: colors.borderSubtle },
                  ]}
                />

                <View style={styles.previewRowBetween}>
                  <Text style={[type.subhead, { color: colors.textSecondary }]}>
                    Expected Communion
                  </Text>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {formatSmartTime(targetCommunionDate, nowTick)}
                  </Text>
                </View>

                {fastWindowUnderway ? (
                  <View style={styles.rowCenter}>
                    <AlertCircle size={16} color={colors.statusWarning} />
                    <Text
                      style={[
                        type.caption,
                        styles.flexCol,
                        { color: colors.statusWarning, fontWeight: "700" },
                      ]}
                    >
                      Only counts if you already stopped eating by{" "}
                      {format(previewFastStartDate, "h:mm a")} — otherwise switch
                      to 'Start Fast Now' for a full fast.
                    </Text>
                  </View>
                ) : communionAlreadyPassed ? (
                  <View style={styles.rowCenter}>
                    <AlertCircle size={16} color={colors.statusGold} />
                    <Text
                      style={[
                        type.caption,
                        styles.flexCol,
                        { color: colors.textSecondary, fontWeight: "600" },
                      ]}
                    >
                      That time has already passed today — automatically previewing
                      for tomorrow.
                    </Text>
                  </View>
                ) : null}

                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Water and medicine never break the Eucharistic fast
                  {isEasternRite ? " (CCEO Can. 713 §2)." : " (CIC Can. 919 §1)."}
                </Text>
              </View>

              {/* Setup Alert switches */}
              <View
                style={[
                  styles.alertsBox,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  FAST ALERTS (OPTIONAL)
                </Text>

                <View style={styles.switchRow}>
                  <Text
                    style={[
                      type.subhead,
                      styles.flexCol,
                      { color: colors.textPrimary },
                    ]}
                  >
                    15-min heads-up before fasting begins
                  </Text>
                  <Switch
                    value={notifyBeforeFastStarts}
                    onValueChange={(val) =>
                      void handleToggleSetupAlert(setNotifyBeforeFastStarts, val)
                    }
                    trackColor={{
                      false: colors.borderInteractive,
                      true: colors.accentFill,
                    }}
                    thumbColor={colors.bgSurface}
                    accessibilityLabel="Enable 15-minute heads-up alert before fasting begins"
                  />
                </View>

                <View style={styles.switchRow}>
                  <Text
                    style={[
                      type.subhead,
                      styles.flexCol,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Alert when it's time to begin fasting
                  </Text>
                  <Switch
                    value={notifyOnFastStart}
                    onValueChange={(val) =>
                      void handleToggleSetupAlert(setNotifyOnFastStart, val)
                    }
                    trackColor={{
                      false: colors.borderInteractive,
                      true: colors.accentFill,
                    }}
                    thumbColor={colors.bgSurface}
                    accessibilityLabel="Enable alert when it is time to begin fasting"
                  />
                </View>

                <View style={styles.switchRow}>
                  <Text
                    style={[
                      type.subhead,
                      styles.flexCol,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Alert when fast is complete
                  </Text>
                  <Switch
                    value={notifyOnComplete}
                    onValueChange={(val) =>
                      void handleToggleSetupAlert(setNotifyOnComplete, val)
                    }
                    trackColor={{
                      false: colors.borderInteractive,
                      true: colors.accentFill,
                    }}
                    thumbColor={colors.bgSurface}
                    accessibilityLabel="Enable alert when Eucharistic fast is complete"
                  />
                </View>
              </View>

              <Button
                title={isEditing ? "Save Changes" : "Schedule Eucharistic Fast"}
                variant="primary"
                size="lg"
                fullWidth
                icon={<CalendarClock size={18} color={colors.onAccentFill} />}
                onPress={() => void handleScheduleBackwardFast()}
              />

              {isEditing ? (
                <Button
                  title="Cancel Edit"
                  variant="secondary"
                  size="md"
                  fullWidth
                  onPress={() => {
                    triggerHaptic("selection");
                    setShowMassTimePicker(false);
                    setIsEditing(false);
                  }}
                />
              ) : null}
            </View>
          ) : (
            /* Start Fast Now Mode */
            <View style={styles.plannerSectionStack}>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Start counting forward from right now toward Holy Communion.
                Water and medicine never break the fast.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  FAST LENGTH
                </Text>
                <View style={styles.durationRow}>
                  {FAST_DURATION_OPTIONS.map((opt) => {
                    const active = fastDurationMinutes === opt.minutes;
                    return (
                      <Pressable
                        key={opt.minutes}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                        onPress={() => {
                          triggerHaptic("selection");
                          setFastDurationMinutes(opt.minutes);
                        }}
                        style={({ pressed }) => [
                          styles.durationChip,
                          {
                            backgroundColor: active
                              ? colors.bgTintPrimary
                              : colors.bgSurfaceSubtle,
                            borderColor: active
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                            opacity: pressed ? 0.8 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            type.bodyStrong,
                            {
                              color: active
                                ? colors.accentPrimary
                                : colors.textPrimary,
                            },
                          ]}
                        >
                          {opt.shortLabel}
                        </Text>
                        <Text
                          style={[
                            type.caption,
                            {
                              color: active
                                ? colors.accentPrimary
                                : colors.textTertiary,
                              textAlign: "center",
                            },
                          ]}
                        >
                          {opt.minutes === 60
                            ? "Latin norm"
                            : opt.minutes === 180
                              ? "1957 trad."
                              : "Eastern"}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View
                style={[
                  styles.alertsBox,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  FAST ALERTS (OPTIONAL)
                </Text>
                <View style={styles.switchRow}>
                  <Text
                    style={[
                      type.subhead,
                      styles.flexCol,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Notify when complete
                  </Text>
                  <Switch
                    value={nowModeNotifyComplete}
                    onValueChange={(val) =>
                      void handleToggleSetupAlert(setNowModeNotifyComplete, val)
                    }
                    trackColor={{
                      false: colors.borderInteractive,
                      true: colors.accentFill,
                    }}
                    thumbColor={colors.bgSurface}
                    accessibilityLabel="Enable notification when Eucharistic fast is complete"
                  />
                </View>
              </View>

              <Button
                title={isEditing ? "Save Changes" : "Begin Fasting Now"}
                variant="primary"
                size="lg"
                fullWidth
                icon={<Play size={18} color={colors.onAccentFill} />}
                onPress={() => void handleStartFastNow()}
              />

              {isEditing ? (
                <Button
                  title="Cancel Edit"
                  variant="secondary"
                  size="md"
                  fullWidth
                  onPress={() => {
                    triggerHaptic("selection");
                    setIsEditing(false);
                  }}
                />
              ) : null}
            </View>
          )}
        </View>
      )}
    </Card>
  );

  return (
    <Screen scrollable scrollRef={scrollRef} contentPaddingBottom={spacing.xxl}>
      {showActiveFastCard ? (
        <>
          {renderEucharisticFastSection()}
          {renderFastingRulesSection()}
        </>
      ) : (
        <>
          {renderFastingRulesSection()}
          {renderEucharisticFastSection()}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  flexCol: {
    flex: 1,
    gap: 2,
  },
  scrollContent: {
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  cardGap: {
    gap: spacing.md,
  },
  badgeWrapRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
  },
  liturgicalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  liturgicalDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    flexShrink: 0,
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  exemptionsBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: "100%",
  },
  reminderToggleBlock: {
    gap: spacing.xs,
  },
  switchRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  switchLabelGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  settingsLinkRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: spacing.xs,
    paddingLeft: 26,
  },
  activeContainer: {
    gap: spacing.md,
  },
  phaseCard: {
    padding: spacing.lg,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.md,
  },
  timeSummaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  timeSummaryItem: {
    flex: 1,
    minWidth: 130,
    gap: 2,
  },
  progressTrack: {
    width: "100%",
    height: 10,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radii.pill,
  },
  alertsBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  plannerForm: {
    gap: spacing.md,
  },
  segmentedTrack: {
    flexDirection: "row",
    padding: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  segmentedTab: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  plannerSectionStack: {
    gap: spacing.md,
  },
  fieldGroup: {
    gap: spacing.sm,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayToggleRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  dayChip: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.sm,
  },
  stepperBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperCenter: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  nativePickerWrap: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
  },
  actionSplitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  optionList: {
    gap: spacing.xs,
  },
  optionRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  durationRow: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  durationChip: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  previewBox: {
    padding: spacing.lg,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.sm,
  },
  previewLine: {
    gap: 2,
  },
  previewRowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  kidButton: {
    minHeight: 56,
  },
});
