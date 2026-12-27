import React, { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import {
  Bell,
  Bookmark,
  Check,
  Clock,
  Minus,
  Plus,
  Trash2,
  X,
} from "lucide-react-native";

import { useAppStore } from "@/context/AppStoreContext";
import { formatSlotTime12h } from "@/services/domain";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import { radii, spacing, useTheme } from "@/theme";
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

function stepTime(time: ReminderTime, deltaMinutes: number): ReminderTime {
  const total = (time.hour * 60 + time.minute + deltaMinutes + 24 * 60) % (24 * 60);
  return { hour: Math.floor(total / 60), minute: total % 60 };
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
}: DevotionScheduleModalProps) {
  const { colors, type } = useTheme();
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
  const [permissionNotice, setPermissionNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) {
      return;
    }
    setPermissionNotice(null);
    if (existing?.schedule && existing.schedule.enabled && existing.schedule.frequency !== "none") {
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
      setReminderEnabled(false);
      setFrequency("daily");
      setWeekdays([5]);
      setDayOfMonth(1);
      setTime(
        targetId === "divine_mercy"
          ? { hour: 15, minute: 0 }
          : targetId === "compline"
            ? { hour: 21, minute: 30 }
            : { hour: 8, minute: 0 },
      );
    }
  }, [visible, existing, targetId]);

  const handleToggleReminder = async (nextVal: boolean) => {
    triggerHaptic("selection");
    setPermissionNotice(null);
    if (nextVal) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        setPermissionNotice(
          "Notification permission was not granted. You can enable notifications in your device settings at any time.",
        );
        setReminderEnabled(false);
        return;
      }
    }
    setReminderEnabled(nextVal);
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

  const handleSave = async () => {
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      const schedule: DevotionSchedule | undefined = reminderEnabled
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
        reminderEnabled
          ? `Saved & scheduled (${formatDevotionScheduleSummary(schedule)})`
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
      <View style={[styles.backdrop, { backgroundColor: colors.overlayScrim }]}>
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
              <Bookmark color={colors.accentPrimary} size={20} strokeWidth={2} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    type.cardTitle,
                    { color: colors.textPrimary, fontWeight: "700" },
                  ]}
                  numberOfLines={1}
                >
                  {existing ? "Saved Devotion & Reminder" : "Bookmark Devotion"}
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
              gap: spacing.md,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.rowCard,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                  borderRadius: radii.md,
                },
              ]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                <Bell color={colors.accentPrimary} size={18} />
                <View style={{ flex: 1 }}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Schedule Local Reminder
                  </Text>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    Gentle on-device prompt (daily, weekly, or monthly).
                  </Text>
                </View>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={(val) => void handleToggleReminder(val)}
                trackColor={{ false: colors.borderInteractive, true: colors.accentPrimary }}
                thumbColor={colors.bgSurface}
              />
            </View>

            {permissionNotice ? (
              <Text style={[type.caption, { color: colors.statusWarning }]}>
                {permissionNotice}
              </Text>
            ) : null}

            {reminderEnabled ? (
              <View style={{ gap: spacing.md }}>
                <View style={{ gap: 8 }}>
                  <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                    FREQUENCY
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
                                fontWeight: "600",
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

                {frequency === "weekly" ? (
                  <View style={{ gap: 8 }}>
                    <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                      DAYS OF THE WEEK
                    </Text>
                    <View style={styles.chipRow}>
                      {WEEKDAYS.map((d) => {
                        const active = weekdays.includes(d.value);
                        return (
                          <Pressable
                            key={d.value}
                            onPress={() => toggleWeekday(d.value)}
                            accessibilityRole="button"
                            style={[
                              styles.dayChip,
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
                                  fontWeight: "600",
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
                  </View>
                ) : null}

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
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <Clock color={colors.accentPrimary} size={18} />
                      <Text
                        style={[
                          type.cardTitle,
                          { color: colors.textPrimary, fontWeight: "700" },
                        ]}
                      >
                        {formatSlotTime12h(time.hour, time.minute)}
                      </Text>
                    </View>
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
            ) : null}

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
                <Text
                  style={[
                    type.bodyStrong,
                    { color: colors.onAccentFill },
                  ]}
                >
                  {existing ? "Update Saved Devotion" : "Save to My Devotions"}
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
                  <Text
                    style={[
                      type.bodyStrong,
                      { color: colors.statusDanger },
                    ]}
                  >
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
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "88%",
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
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderWidth: 1,
    gap: 12,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flex: 1,
    minWidth: 92,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  dayChip: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  presetChip: {
    minHeight: 38,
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
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  actions: {
    gap: 10,
    marginTop: 4,
    paddingBottom: 16,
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
