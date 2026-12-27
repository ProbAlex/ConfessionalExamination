import React, { useEffect, useRef, useState } from "react";
import {
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  BellOff,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Minus,
  Plus,
  Trash2,
  X,
} from "lucide-react-native";

import { useAppStore } from "@/context/AppStoreContext";
import { formatSlotTime12h } from "@/services/domain";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import { layout, radii, spacing, useTheme } from "@/theme";
import type {
  DevotionBookmarkKind,
  DevotionSchedule,
  DevotionScheduleFrequency,
  ReminderTime,
} from "@/types";

export interface DevotionScheduleModalProps {
  visible: boolean;
  onClose: () => void;
  kind: DevotionBookmarkKind;
  targetId: string;
  title: string;
  subtitle?: string;
  /** When true, pre-selects the Reminder section when opening for an unscheduled bookmark. */
  defaultReminderOn?: boolean;
}

const WEEKDAYS: Array<{ value: 0 | 1 | 2 | 3 | 4 | 5 | 6; label: string }> = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

const TIME_PRESETS: Array<{ label: string; time: ReminderTime }> = [
  { label: "6:00 AM", time: { hour: 6, minute: 0 } },
  { label: "7:30 AM", time: { hour: 7, minute: 30 } },
  { label: "12:00 PM", time: { hour: 12, minute: 0 } },
  { label: "3:00 PM", time: { hour: 15, minute: 0 } },
  { label: "6:00 PM", time: { hour: 18, minute: 0 } },
  { label: "8:30 PM", time: { hour: 20, minute: 30 } },
  { label: "9:30 PM", time: { hour: 21, minute: 30 } },
];

const FREQUENCY_OPTIONS: Array<{ value: DevotionScheduleFrequency; label: string }> = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const MONTHLY_QUICK_DAYS = [1, 15, 28] as const;

function stepTime(time: ReminderTime, deltaMinutes: number): ReminderTime {
  const total = (time.hour * 60 + time.minute + deltaMinutes + 24 * 60) % (24 * 60);
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

function reminderTimeToDate(time: ReminderTime): Date {
  const d = new Date();
  d.setHours(time.hour, time.minute, 0, 0);
  return d;
}

export function formatDevotionScheduleSummary(schedule?: DevotionSchedule): string {
  if (!schedule || !schedule.enabled || schedule.frequency === "none") {
    return "Saved · No reminder";
  }
  const timeLabel = formatSlotTime12h(schedule.time.hour, schedule.time.minute);
  if (schedule.frequency === "daily") {
    return `Daily at ${timeLabel}`;
  }
  if (schedule.frequency === "weekly") {
    const days = (schedule.weekdays ?? [])
      .slice()
      .sort((a, b) => a - b)
      .map((d) => WEEKDAYS[d]?.label ?? "Sun");
    const dayStr = days.length > 0 ? days.join(", ") : "Weekly";
    return `${dayStr} · ${timeLabel}`;
  }
  const day = schedule.dayOfMonth ?? 1;
  return `Monthly (Day ${day}) · ${timeLabel}`;
}

export function DevotionScheduleModal({
  visible,
  onClose,
  kind,
  targetId,
  title,
  subtitle,
  defaultReminderOn = false,
}: DevotionScheduleModalProps) {
  const { colors, type } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    bookmarkedDevotions,
    saveBookmarkedDevotion,
    removeBookmarkWithUndo,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const existing = bookmarkedDevotions.find(
    (b) => b.kind === kind && b.targetId === targetId,
  );

  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [frequency, setFrequency] = useState<DevotionScheduleFrequency>("daily");
  const [weekdays, setWeekdays] = useState<Array<0 | 1 | 2 | 3 | 4 | 5 | 6>>([5]);
  const [dayOfMonth, setDayOfMonth] = useState<number>(1);
  const [time, setTime] = useState<ReminderTime>({ hour: 8, minute: 0 });
  const [showNativePicker, setShowNativePicker] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [saving, setSaving] = useState(false);

  // Only initialize state when modal transitions from closed -> open (or target changes while open)
  const prevOpenKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!visible) {
      prevOpenKeyRef.current = null;
      setShowNativePicker(false);
      return;
    }
    const openKey = `${kind}:${targetId}`;
    if (prevOpenKeyRef.current === openKey) {
      return;
    }
    prevOpenKeyRef.current = openKey;
    setPermissionDenied(false);
    setShowNativePicker(false);

    if (
      existing?.schedule &&
      existing.schedule.enabled &&
      existing.schedule.frequency !== "none"
    ) {
      setReminderEnabled(true);
      setFrequency(existing.schedule.frequency);
      setWeekdays(
        existing.schedule.weekdays && existing.schedule.weekdays.length > 0
          ? existing.schedule.weekdays
          : [5],
      );
      setDayOfMonth(existing.schedule.dayOfMonth ?? 1);
      setTime(existing.schedule.time ?? { hour: 8, minute: 0 });
    } else {
      setReminderEnabled(defaultReminderOn);
      setFrequency("daily");
      setWeekdays([5]);
      setDayOfMonth(1);
      setTime(
        targetId === "divine_mercy"
          ? { hour: 15, minute: 0 }
          : targetId === "compline"
            ? { hour: 21, minute: 30 }
            : targetId === "angelus"
              ? { hour: 12, minute: 0 }
              : { hour: 8, minute: 0 },
      );
    }
  }, [visible, existing, kind, targetId, defaultReminderOn]);

  const handleSelectMode = async (enableReminder: boolean) => {
    triggerHaptic("selection");
    setPermissionDenied(false);
    if (enableReminder) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        setPermissionDenied(true);
        setReminderEnabled(false);
        return;
      }
    }
    setReminderEnabled(enableReminder);
  };

  const toggleWeekday = (day: 0 | 1 | 2 | 3 | 4 | 5 | 6) => {
    triggerHaptic("selection");
    setWeekdays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  };

  const handleNativeTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === "android") {
      setShowNativePicker(false);
    }
    if (event.type === "set" && selected) {
      setTime({ hour: selected.getHours(), minute: selected.getMinutes() });
    }
  };

  const handleSave = async () => {
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      let effectiveEnabled = reminderEnabled;
      if (effectiveEnabled) {
        const granted = await requestNotificationPermissionsOnOptIn();
        if (!granted) {
          setPermissionDenied(true);
          effectiveEnabled = false;
          setReminderEnabled(false);
          return;
        }
      }

      const schedule: DevotionSchedule | undefined = effectiveEnabled
        ? {
            enabled: true,
            frequency,
            weekdays: frequency === "weekly" ? weekdays : undefined,
            dayOfMonth: frequency === "monthly" ? dayOfMonth : undefined,
            time,
          }
        : undefined;

      await saveBookmarkedDevotion({
        kind,
        targetId,
        title,
        subtitle,
        schedule,
      });
      triggerHaptic("success");
      showToast(
        effectiveEnabled
          ? `Saved · ${formatDevotionScheduleSummary(schedule)}`
          : existing?.schedule?.enabled
            ? "Reminder turned off (bookmark kept)"
            : "Saved to My Devotions",
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!existing) {
      onClose();
      return;
    }
    triggerHaptic("light");
    await removeBookmarkWithUndo(existing.id);
    onClose();
  };

  const primaryCtaLabel = reminderEnabled
    ? existing
      ? "Save Reminder & Bookmark"
      : "Bookmark & Set Reminder"
    : existing?.schedule?.enabled
      ? "Turn Off Reminder (Keep Bookmark)"
      : existing
        ? "Keep Bookmark (No Reminder)"
        : "Save Bookmark Only";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      supportedOrientations={[
        "portrait",
        "portrait-upside-down",
        "landscape",
        "landscape-left",
        "landscape-right",
      ]}
    >
      <View style={styles.modalRoot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss bookmark dialog"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlayScrim }]}
        />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.bgSurface,
              borderColor: colors.borderSubtle,
              borderTopLeftRadius: radii.xl,
              borderTopRightRadius: radii.xl,
            },
          ]}
        >
          <View
            style={[
              styles.header,
              {
                borderBottomColor: colors.borderSubtle,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.md,
              },
            ]}
          >
            <View style={styles.headerTitleRow}>
              <Bookmark
                color={colors.accentPrimary}
                fill={existing ? colors.accentPrimary : "none"}
                size={20}
                strokeWidth={2}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    type.cardTitle,
                    { color: colors.textPrimary, fontWeight: "700" },
                  ]}
                  numberOfLines={1}
                >
                  {existing ? "Edit Saved Devotion & Reminder" : "Bookmark & Schedule Reminder"}
                </Text>
                <Text
                  style={[type.caption, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {title}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close bookmark modal"
              style={styles.closeBtn}
            >
              <X color={colors.textSecondary} size={22} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={{
              padding: spacing.lg,
              paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.lg),
              gap: spacing.md,
            }}
            showsVerticalScrollIndicator={false}
          >
            {/* Clear 2-Mode Segmented Control: Bookmark + Reminder | Bookmark Only */}
            <View
              accessibilityRole="tablist"
              style={[
                styles.modeTrack,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                  borderRadius: radii.md,
                },
              ]}
            >
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: reminderEnabled }}
                onPress={() => void handleSelectMode(true)}
                style={[
                  styles.modeTab,
                  {
                    backgroundColor: reminderEnabled
                      ? colors.accentFill
                      : "transparent",
                    borderRadius: radii.sm,
                  },
                ]}
              >
                <Bell
                  size={16}
                  color={reminderEnabled ? colors.onAccentFill : colors.textSecondary}
                />
                <Text
                  style={[
                    type.caption,
                    {
                      color: reminderEnabled ? colors.onAccentFill : colors.textPrimary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  Schedule Reminder
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: !reminderEnabled }}
                onPress={() => void handleSelectMode(false)}
                style={[
                  styles.modeTab,
                  {
                    backgroundColor: !reminderEnabled
                      ? colors.bgSurface
                      : "transparent",
                    borderRadius: radii.sm,
                    borderWidth: !reminderEnabled ? 1 : 0,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <BellOff
                  size={16}
                  color={!reminderEnabled ? colors.accentPrimary : colors.textSecondary}
                />
                <Text
                  style={[
                    type.caption,
                    {
                      color: !reminderEnabled ? colors.textPrimary : colors.textSecondary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  Bookmark Only
                </Text>
              </Pressable>
            </View>

            {permissionDenied ? (
              <View
                style={[
                  styles.permissionBanner,
                  {
                    backgroundColor: colors.bgTintWarning,
                    borderColor: colors.statusWarning,
                    borderRadius: radii.md,
                  },
                ]}
              >
                <Text style={[type.caption, { color: colors.textPrimary, flex: 1 }]}>
                  Notifications are turned off for Confessitron. Enable them in Device
                  Settings to receive prayer reminders.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void Linking.openSettings()}
                  style={[
                    styles.openSettingsBtn,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderInteractive,
                      borderRadius: radii.sm,
                    },
                  ]}
                >
                  <ExternalLink size={14} color={colors.accentPrimary} />
                  <Text
                    style={[
                      type.caption,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    Open Settings
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {reminderEnabled ? (
              <View style={{ gap: spacing.md }}>
                {/* Cadence / Frequency */}
                <View style={{ gap: 8 }}>
                  <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                    CADENCE (FREQUENCY)
                  </Text>
                  <View style={styles.chipRow}>
                    {FREQUENCY_OPTIONS.map((opt) => {
                      const active = frequency === opt.value;
                      return (
                        <Pressable
                          key={opt.value}
                          onPress={() => {
                            triggerHaptic("selection");
                            setFrequency(opt.value);
                          }}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: active
                                ? colors.accentFill
                                : colors.bgSurfaceSubtle,
                              borderColor: active
                                ? colors.accentFill
                                : colors.borderSubtle,
                              borderRadius: radii.md,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              type.caption,
                              {
                                color: active ? colors.onAccentFill : colors.textPrimary,
                                fontWeight: "700",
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

                {/* Weekly Days — single crisp 7-column row (zero Saturday wrap on 375pt) */}
                {frequency === "weekly" ? (
                  <View style={{ gap: 8 }}>
                    <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                      DAYS OF THE WEEK
                    </Text>
                    <View style={styles.weekdayRow}>
                      {WEEKDAYS.map((d) => {
                        const active = weekdays.includes(d.value);
                        return (
                          <Pressable
                            key={d.value}
                            onPress={() => toggleWeekday(d.value)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            accessibilityLabel={d.label}
                            style={[
                              styles.dayChip,
                              {
                                backgroundColor: active
                                  ? colors.accentFill
                                  : colors.bgSurfaceSubtle,
                                borderColor: active
                                  ? colors.accentFill
                                  : colors.borderSubtle,
                                borderRadius: radii.sm,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: active ? colors.onAccentFill : colors.textPrimary,
                                  fontWeight: "700",
                                  fontSize: 11,
                                },
                              ]}
                            >
                              {d.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                {/* Monthly Day Selector + Quick Day Chips */}
                {frequency === "monthly" ? (
                  <View style={{ gap: 8 }}>
                    <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                      DAY OF MONTH (1–28)
                    </Text>
                    <View
                      style={[
                        styles.stepperRow,
                        {
                          backgroundColor: colors.bgSurfaceSubtle,
                          borderColor: colors.borderSubtle,
                          borderRadius: radii.md,
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => {
                          triggerHaptic("selection");
                          setDayOfMonth((d) => (d <= 1 ? 28 : d - 1));
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="Previous day of month"
                        style={styles.stepperBtn}
                      >
                        <Minus color={colors.textPrimary} size={18} />
                      </Pressable>
                      <Text
                        style={[
                          type.cardTitle,
                          { color: colors.textPrimary, fontWeight: "700" },
                        ]}
                      >
                        Day {dayOfMonth} of every month
                      </Text>
                      <Pressable
                        onPress={() => {
                          triggerHaptic("selection");
                          setDayOfMonth((d) => (d >= 28 ? 1 : d + 1));
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="Next day of month"
                        style={styles.stepperBtn}
                      >
                        <Plus color={colors.textPrimary} size={18} />
                      </Pressable>
                    </View>
                    <View style={styles.chipRow}>
                      {MONTHLY_QUICK_DAYS.map((dayOpt) => {
                        const active = dayOfMonth === dayOpt;
                        return (
                          <Pressable
                            key={dayOpt}
                            onPress={() => {
                              triggerHaptic("selection");
                              setDayOfMonth(dayOpt);
                            }}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            style={[
                              styles.presetChip,
                              {
                                backgroundColor: active
                                  ? colors.bgTintPrimary
                                  : colors.bgSurfaceSubtle,
                                borderColor: active
                                  ? colors.accentPrimary
                                  : colors.borderSubtle,
                                borderRadius: radii.md,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: active ? colors.accentPrimary : colors.textSecondary,
                                  fontWeight: "700",
                                },
                              ]}
                            >
                              {dayOpt === 1 ? "1st of Month" : dayOpt === 15 ? "15th" : "28th"}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                {/* Reminder Time — Exact Native Picker + ±5m/±15m Steppers + 44pt Quick Presets */}
                <View style={{ gap: 8 }}>
                  <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                    REMINDER TIME
                  </Text>
                  <View
                    style={[
                      styles.stepperRow,
                      {
                        backgroundColor: colors.bgSurfaceSubtle,
                        borderColor: colors.borderSubtle,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <Pressable
                      onPress={() => {
                        triggerHaptic("selection");
                        setTime((prev) => stepTime(prev, -15));
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="15 minutes earlier"
                      style={styles.stepperBtn}
                    >
                      <Minus color={colors.textPrimary} size={18} />
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Reminder time ${formatSlotTime12h(
                        time.hour,
                        time.minute,
                      )}. Tap to pick exact minute`}
                      onPress={() => {
                        triggerHaptic("selection");
                        setShowNativePicker((prev) => !prev);
                      }}
                      style={styles.timeReadoutBtn}
                    >
                      <Clock color={colors.accentPrimary} size={18} />
                      <Text
                        style={[
                          type.cardTitle,
                          { color: colors.textPrimary, fontWeight: "700" },
                        ]}
                      >
                        {formatSlotTime12h(time.hour, time.minute)}
                      </Text>
                      {Platform.OS !== "web" ? (
                        <Text
                          style={[
                            type.caption,
                            { color: colors.accentPrimary, fontWeight: "600" },
                          ]}
                        >
                          {showNativePicker ? "Hide" : "Pick"}
                        </Text>
                      ) : null}
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        triggerHaptic("selection");
                        setTime((prev) => stepTime(prev, 15));
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="15 minutes later"
                      style={styles.stepperBtn}
                    >
                      <Plus color={colors.textPrimary} size={18} />
                    </Pressable>
                  </View>

                  {Platform.OS !== "web" && showNativePicker ? (
                    <View
                      style={[
                        styles.nativePickerWrap,
                        {
                          backgroundColor: colors.bgSurfaceSubtle,
                          borderColor: colors.borderSubtle,
                          borderRadius: radii.md,
                        },
                      ]}
                    >
                      <DateTimePicker
                        value={reminderTimeToDate(time)}
                        mode="time"
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        onChange={handleNativeTimeChange}
                        themeVariant={colors.scheme}
                      />
                    </View>
                  ) : null}

                  <View style={styles.chipRow}>
                    {TIME_PRESETS.map((preset) => {
                      const active =
                        preset.time.hour === time.hour &&
                        preset.time.minute === time.minute;
                      return (
                        <Pressable
                          key={preset.label}
                          onPress={() => {
                            triggerHaptic("selection");
                            setTime(preset.time);
                          }}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          style={[
                            styles.presetChip,
                            {
                              backgroundColor: active
                                ? colors.bgTintPrimary
                                : colors.bgSurfaceSubtle,
                              borderColor: active
                                ? colors.accentPrimary
                                : colors.borderSubtle,
                              borderRadius: radii.md,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              type.caption,
                              {
                                color: active ? colors.accentPrimary : colors.textSecondary,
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
              </View>
            ) : (
              <View
                style={[
                  styles.bookmarkOnlyHint,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                    borderRadius: radii.md,
                  },
                ]}
              >
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Saved for quick 1-tap access in{" "}
                  <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
                    My Saved Devotions
                  </Text>{" "}
                  without scheduling a notification. Tap{" "}
                  <Text style={{ color: colors.accentPrimary, fontWeight: "600" }}>
                    Schedule Reminder
                  </Text>{" "}
                  above anytime to set a daily, weekly, or monthly prompt.
                </Text>
              </View>
            )}

            <View style={styles.actions}>
              <Pressable
                onPress={() => void handleSave()}
                disabled={saving}
                accessibilityRole="button"
                style={[
                  styles.primaryBtn,
                  {
                    backgroundColor: colors.accentFill,
                    borderRadius: radii.md,
                  },
                ]}
              >
                <Check color={colors.onAccentFill} size={18} />
                <Text style={[type.bodyStrong, { color: colors.onAccentFill }]}>
                  {primaryCtaLabel}
                </Text>
              </Pressable>

              {existing ? (
                <Pressable
                  onPress={() => void handleRemove()}
                  accessibilityRole="button"
                  style={[
                    styles.removeBtn,
                    {
                      borderColor: colors.borderInteractive,
                      borderRadius: radii.md,
                    },
                  ]}
                >
                  <Trash2 color={colors.statusDanger} size={17} />
                  <Text style={[type.bodyStrong, { color: colors.statusDanger }]}>
                    Remove Bookmark
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "90%",
    borderTopWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    gap: 12,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  closeBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  modeTrack: {
    flexDirection: "row",
    padding: 4,
    borderWidth: 1,
    gap: 6,
  },
  modeTab: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 10,
  },
  permissionBanner: {
    padding: 12,
    borderWidth: 1,
    gap: 10,
  },
  openSettingsBtn: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flex: 1,
    minWidth: 92,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  weekdayRow: {
    flexDirection: "row",
    gap: 4,
  },
  dayChip: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingHorizontal: 2,
  },
  presetChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    padding: 6,
  },
  stepperBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  timeReadoutBtn: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nativePickerWrap: {
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
  },
  bookmarkOnlyHint: {
    padding: 14,
    borderWidth: 1,
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  removeBtn: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
});
