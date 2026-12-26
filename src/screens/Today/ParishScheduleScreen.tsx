import React, { useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Bell,
  Calendar,
  Clock,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import type { TodayStackParamList } from "@/navigation/types";
import {
  computeNextParishConfessionSlot,
  formatSlotTime12h,
} from "@/services/domain";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import { layout, radii, spacing, useTheme } from "@/theme";
import type { ParishConfessionSlot } from "@/types";

type Props = NativeStackScreenProps<TodayStackParamList, "ParishSchedule">;

const WEEKDAYS: ReadonlyArray<{
  day: ParishConfessionSlot["dayOfWeek"];
  short: string;
  full: string;
}> = [
  { day: 0, short: "Sun", full: "Sunday" },
  { day: 1, short: "Mon", full: "Monday" },
  { day: 2, short: "Tue", full: "Tuesday" },
  { day: 3, short: "Wed", full: "Wednesday" },
  { day: 4, short: "Thu", full: "Thursday" },
  { day: 5, short: "Fri", full: "Friday" },
  { day: 6, short: "Sat", full: "Saturday" },
];

interface TimePreset {
  label: string;
  dayOfWeek: ParishConfessionSlot["dayOfWeek"];
  startMinutes: number;
  endMinutes: number;
  note: string;
}

const TIME_PRESETS: readonly TimePreset[] = [
  {
    label: "Sat 3:30 – 4:30 PM",
    dayOfWeek: 6,
    startMinutes: 15 * 60 + 30,
    endMinutes: 16 * 60 + 30,
    note: "Before 5 PM Vigil Mass",
  },
  {
    label: "Wed 5:00 – 6:00 PM",
    dayOfWeek: 3,
    startMinutes: 17 * 60,
    endMinutes: 18 * 60,
    note: "Midweek evening hours",
  },
  {
    label: "Sun 8:00 – 8:45 AM",
    dayOfWeek: 0,
    startMinutes: 8 * 60,
    endMinutes: 8 * 60 + 45,
    note: "Before Sunday Mass",
  },
];

const MAX_SLOTS = 6;
const MIN_DAY_MINUTES = 5 * 60; // 5:00 AM
const MAX_DAY_MINUTES = 22 * 60 + 45; // 10:45 PM

function minutesToHourMin(totalMinutes: number): { hour: number; minute: number } {
  const clamped = Math.max(0, Math.min(23 * 60 + 45, totalMinutes));
  return {
    hour: Math.floor(clamped / 60),
    minute: clamped % 60,
  };
}

export function ParishScheduleScreen(_props: Props) {
  const { colors, type } = useTheme();
  const {
    parishSchedules,
    saveParishSlot,
    deleteParishSlotWithUndo,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [parishName, setParishName] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState<ParishConfessionSlot["dayOfWeek"]>(6);
  const [startMinutes, setStartMinutes] = useState(15 * 60 + 30); // 3:30 PM
  const [endMinutes, setEndMinutes] = useState(16 * 60 + 30); // 4:30 PM
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const nextUpcoming = useMemo(
    () => computeNextParishConfessionSlot(parishSchedules),
    [parishSchedules],
  );

  const startHM = minutesToHourMin(startMinutes);
  const endHM = minutesToHourMin(endMinutes);

  const atLimit = parishSchedules.length >= MAX_SLOTS;

  const adjustStart = (delta: number) => {
    triggerHaptic("selection");
    setStartMinutes((prev) => {
      const next = Math.max(
        MIN_DAY_MINUTES,
        Math.min(MAX_DAY_MINUTES - 15, prev + delta),
      );
      if (next >= endMinutes) {
        setEndMinutes(Math.min(MAX_DAY_MINUTES, next + 30));
      }
      return next;
    });
  };

  const adjustEnd = (delta: number) => {
    triggerHaptic("selection");
    setEndMinutes((prev) =>
      Math.max(startMinutes + 15, Math.min(MAX_DAY_MINUTES, prev + delta)),
    );
  };

  const applyPreset = (preset: TimePreset) => {
    triggerHaptic("selection");
    setDayOfWeek(preset.dayOfWeek);
    setStartMinutes(preset.startMinutes);
    setEndMinutes(preset.endMinutes);
    if (!note.trim()) {
      setNote(preset.note);
    }
  };

  const handleAddSlot = async () => {
    if (isSaving || atLimit) {
      return;
    }

    setIsSaving(true);
    try {
      await saveParishSlot({
        parishName: parishName.trim() || "My Parish",
        dayOfWeek,
        startHour: startHM.hour,
        startMinute: startHM.minute,
        endHour: endHM.hour,
        endMinute: endHM.minute,
        note: note.trim() || undefined,
        reminderEnabled: false,
      });
      triggerHaptic("success");
      showToast("Parish Confession schedule saved");
      setNote("");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleReminder = async (
    slot: ParishConfessionSlot,
    nextEnabled: boolean,
  ) => {
    if (nextEnabled) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        triggerHaptic("warning");
        showToast(
          "Enable notifications in device settings to receive discreet reminders",
        );
        return;
      }
    }

    triggerHaptic("selection");
    await saveParishSlot({
      ...slot,
      reminderEnabled: nextEnabled,
    });
    showToast(
      nextEnabled
        ? "Discreet reminder set (30 min before)"
        : "Parish reminder turned off",
    );
  };

  const handleDeleteSlot = async (id: string) => {
    triggerHaptic("light");
    await deleteParishSlotWithUndo(id);
  };

  const sortedSchedules = useMemo(
    () =>
      [...parishSchedules].sort((a, b) => {
        if (a.dayOfWeek !== b.dayOfWeek) {
          return a.dayOfWeek - b.dayOfWeek;
        }
        return a.startHour * 60 + a.startMinute - (b.startHour * 60 + b.startMinute);
      }),
    [parishSchedules],
  );

  return (
    <Screen contentPaddingBottom={spacing.xxl}>
      {/* Explicit Local-Only Privacy Banner */}
      <Card variant="tintedSuccess" padding="md">
        <View style={styles.privacyBody}>
          <Badge
            label="100% On-Device · No Location Tracking"
            tone="success"
            icon={<Lock size={13} color={colors.statusSuccess} strokeWidth={2.2} />}
          />
          <View style={styles.rowStart}>
            <ShieldCheck
              size={20}
              color={colors.statusSuccess}
              strokeWidth={2}
              style={styles.topIcon}
            />
            <Text style={[type.subhead, styles.flexCol, { color: colors.textSecondary }]}>
              Your parish Confession hours stay strictly on this device. Confessitron
              never requests GPS location or contacts any external parish directory.
            </Text>
          </View>
        </View>
      </Card>

      {/* Next Upcoming Slot Highlight */}
      {nextUpcoming ? (
        <Card variant="tintedGold" padding="md">
          <View style={styles.upcomingRow}>
            <View
              style={[
                styles.iconMedallion,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Clock size={18} color={colors.statusGold} strokeWidth={2.2} />
            </View>
            <View style={styles.flexCol}>
              <Text style={[type.caption, { color: colors.statusGold, fontWeight: "700" }]}>
                NEXT PARISH CONFESSION
              </Text>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                {nextUpcoming.summaryLabel}
              </Text>
              {nextUpcoming.slot.note ? (
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {nextUpcoming.slot.note}
                </Text>
              ) : null}
            </View>
          </View>
        </Card>
      ) : null}

      {/* Saved Parish Slots */}
      <SectionHeader
        title="Saved Confession Hours"
        subtitle={
          sortedSchedules.length > 0
            ? `${sortedSchedules.length} of ${MAX_SLOTS} weekly windows saved`
            : "Add your parish's regular weekly hours below"
        }
      />

      {sortedSchedules.length === 0 ? (
        <EmptyState
          icon={<Calendar size={26} color={colors.accentPrimary} strokeWidth={1.9} />}
          title="No parish hours saved yet"
          description="Save your parish's weekly Confession times to see the next upcoming window on your Today screen and optionally set a discreet 30-minute reminder."
        />
      ) : (
        <View style={styles.slotList}>
          {sortedSchedules.map((slot) => {
            const weekdayLabel =
              WEEKDAYS.find((w) => w.day === slot.dayOfWeek)?.full ?? "Saturday";
            const timeRange = `${formatSlotTime12h(
              slot.startHour,
              slot.startMinute,
            )} – ${formatSlotTime12h(slot.endHour, slot.endMinute)}`;

            return (
              <Card key={slot.id} variant="default" padding="md">
                <View style={styles.slotCardBody}>
                  <View style={styles.slotHeaderRow}>
                    <View style={styles.flexCol}>
                      <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                        {slot.parishName}
                      </Text>
                      <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                        {weekdayLabel} · {timeRange}
                      </Text>
                      {slot.note ? (
                        <Text style={[type.caption, { color: colors.textSecondary }]}>
                          {slot.note}
                        </Text>
                      ) : null}
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${slot.parishName} ${weekdayLabel} schedule`}
                      onPress={() => {
                        void handleDeleteSlot(slot.id);
                      }}
                      style={({ pressed }) => [
                        styles.deleteBtn,
                        {
                          backgroundColor: pressed
                            ? colors.bgTintDanger
                            : "transparent",
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      <Trash2
                        size={18}
                        color={colors.textSecondary}
                        strokeWidth={2}
                      />
                    </Pressable>
                  </View>

                  <View
                    style={[
                      styles.reminderRow,
                      { borderTopColor: colors.borderSubtle },
                    ]}
                  >
                    <View style={styles.reminderLabelGroup}>
                      <Bell
                        size={16}
                        color={
                          slot.reminderEnabled
                            ? colors.accentPrimary
                            : colors.textTertiary
                        }
                        strokeWidth={2}
                      />
                      <View style={styles.flexCol}>
                        <Text style={[type.subhead, { color: colors.textPrimary }]}>
                          Discreet reminder (30 min before)
                        </Text>
                        <Text style={[type.caption, { color: colors.textTertiary }]}>
                          Uses private, neutral wording on your lock screen
                        </Text>
                      </View>
                    </View>

                    <Switch
                      accessibilityLabel={`Discreet reminder 30 minutes before ${slot.parishName} ${weekdayLabel}`}
                      value={slot.reminderEnabled}
                      onValueChange={(nextValue) => {
                        void handleToggleReminder(slot, nextValue);
                      }}
                      trackColor={{
                        false: colors.borderSubtle,
                        true: colors.accentFill,
                      }}
                      thumbColor={colors.bgSurface}
                    />
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      )}

      {/* Add Parish Slot Inline Form */}
      <Card variant="default" padding="md">
        <View style={styles.formBody}>
          <SectionHeader
            title="Add Parish Confession Time"
            subtitle={
              atLimit
                ? `Maximum of ${MAX_SLOTS} weekly slots reached — remove one above to add another.`
                : "Tap a quick preset or adjust the weekday and times below"
            }
          />

          {/* Quick Presets */}
          <View style={styles.fieldGroup}>
            <Text style={[type.caption, { color: colors.textSecondary, fontWeight: "700" }]}>
              QUICK PRESETS
            </Text>
            <View style={styles.presetRow}>
              {TIME_PRESETS.map((preset) => (
                <Pressable
                  key={preset.label}
                  accessibilityRole="button"
                  accessibilityLabel={`Apply preset ${preset.label}`}
                  onPress={() => applyPreset(preset)}
                  style={({ pressed }) => [
                    styles.presetChip,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderInteractive,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Text style={[type.caption, { color: colors.textPrimary, fontWeight: "600" }]}>
                    {preset.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Parish Name */}
          <View style={styles.fieldGroup}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Parish Name
            </Text>
            <TextInput
              value={parishName}
              onChangeText={setParishName}
              placeholder="e.g., St. Mary Catholic Church"
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              importantForAutofill="no"
              accessibilityLabel="Parish name"
              style={[
                type.body,
                styles.textInput,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderInteractive,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>

          {/* Weekday Pills */}
          <View style={styles.fieldGroup}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Day of the Week
            </Text>
            <View style={styles.weekdayRow}>
              {WEEKDAYS.map((w) => {
                const selected = dayOfWeek === w.day;
                return (
                  <Pressable
                    key={w.day}
                    accessibilityRole="radio"
                    accessibilityLabel={w.full}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      triggerHaptic("selection");
                      setDayOfWeek(w.day);
                    }}
                    style={({ pressed }) => [
                      styles.weekdayPill,
                      {
                        backgroundColor: selected
                          ? colors.accentFill
                          : colors.bgSurfaceSubtle,
                        borderColor: selected
                          ? colors.accentFill
                          : colors.borderInteractive,
                        opacity: pressed ? 0.8 : 1,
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
                          fontWeight: "700",
                        },
                      ]}
                    >
                      {w.short}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Start & End Time Steppers (±15 min) */}
          <View style={styles.timeSteppersRow}>
            <View style={styles.timeStepperCol}>
              <Text style={[type.caption, { color: colors.textSecondary, fontWeight: "700" }]}>
                START TIME
              </Text>
              <View
                style={[
                  styles.stepperBox,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Move start time 15 minutes earlier"
                  onPress={() => adjustStart(-15)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      backgroundColor: pressed
                        ? colors.bgSurface
                        : "transparent",
                    },
                  ]}
                >
                  <Minus size={16} color={colors.textPrimary} strokeWidth={2.2} />
                </Pressable>

                <Text
                  style={[
                    type.bodyStrong,
                    styles.timeReadout,
                    { color: colors.textPrimary },
                  ]}
                >
                  {formatSlotTime12h(startHM.hour, startHM.minute)}
                </Text>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Move start time 15 minutes later"
                  onPress={() => adjustStart(15)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      backgroundColor: pressed
                        ? colors.bgSurface
                        : "transparent",
                    },
                  ]}
                >
                  <Plus size={16} color={colors.textPrimary} strokeWidth={2.2} />
                </Pressable>
              </View>
            </View>

            <View style={styles.timeStepperCol}>
              <Text style={[type.caption, { color: colors.textSecondary, fontWeight: "700" }]}>
                END TIME
              </Text>
              <View
                style={[
                  styles.stepperBox,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Move end time 15 minutes earlier"
                  onPress={() => adjustEnd(-15)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      backgroundColor: pressed
                        ? colors.bgSurface
                        : "transparent",
                    },
                  ]}
                >
                  <Minus size={16} color={colors.textPrimary} strokeWidth={2.2} />
                </Pressable>

                <Text
                  style={[
                    type.bodyStrong,
                    styles.timeReadout,
                    { color: colors.textPrimary },
                  ]}
                >
                  {formatSlotTime12h(endHM.hour, endHM.minute)}
                </Text>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Move end time 15 minutes later"
                  onPress={() => adjustEnd(15)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      backgroundColor: pressed
                        ? colors.bgSurface
                        : "transparent",
                    },
                  ]}
                >
                  <Plus size={16} color={colors.textPrimary} strokeWidth={2.2} />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Optional Note */}
          <View style={styles.fieldGroup}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Optional Note
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="e.g., Before 5 PM Vigil Mass, or Confessionals by side chapel"
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              importantForAutofill="no"
              accessibilityLabel="Optional parish schedule note"
              style={[
                type.body,
                styles.textInput,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderInteractive,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>

          <Button
            title="Save Parish Schedule"
            variant="primary"
            fullWidth
            disabled={atLimit || isSaving}
            loading={isSaving}
            onPress={() => {
              void handleAddSlot();
            }}
            icon={<Plus size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  privacyBody: {
    gap: spacing.sm,
  },
  rowStart: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  topIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  flexCol: {
    flex: 1,
    gap: 2,
  },
  upcomingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  iconMedallion: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  slotList: {
    gap: spacing.sm,
  },
  slotCardBody: {
    gap: spacing.md,
  },
  slotHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  deleteBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    marginTop: -spacing.xs,
    marginRight: -spacing.xs,
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  reminderLabelGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  formBody: {
    gap: spacing.md,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  presetChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  textInput: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  weekdayRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  weekdayPill: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    flexGrow: 1,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  timeSteppersRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  timeStepperCol: {
    flex: 1,
    minWidth: 148,
    gap: spacing.xs,
  },
  stepperBox: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  stepperBtn: {
    width: layout.minTouchTarget,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  timeReadout: {
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
});
