import React, { useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Bell,
  Calendar,
  Check,
  Church,
  Clock,
  Lock,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  Timer,
  Trash2,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import type { MainTabParamList, TodayStackParamList } from "@/navigation/types";
import {
  computeNextParishConfessionSlot,
  formatSlotTime12h,
} from "@/services/domain";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import { layout, radii, spacing, useTheme } from "@/theme";
import type { ParishConfessionSlot, ParishSlotKind } from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<TodayStackParamList, "ParishSchedule">,
  BottomTabScreenProps<MainTabParamList, "TodayTab">
>;

type SlotFilter = "all" | ParishSlotKind;
type LeadMinutes = 15 | 30 | 60 | 120;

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

const LEAD_TIME_OPTIONS: ReadonlyArray<{
  value: LeadMinutes;
  label: string;
  compactLabel: string;
}> = [
  { value: 15, label: "15 min", compactLabel: "15m" },
  { value: 30, label: "30 min", compactLabel: "30m" },
  { value: 60, label: "1 hr", compactLabel: "1h" },
  { value: 120, label: "2 hrs", compactLabel: "2h" },
];

function formatLeadTimeLabel(lead?: number): string {
  switch (lead) {
    case 15:
      return "15 min before";
    case 60:
      return "1 hr before";
    case 120:
      return "2 hrs before";
    case 30:
    default:
      return "30 min before";
  }
}

interface TimePreset {
  label: string;
  kind: ParishSlotKind;
  dayOfWeek: ParishConfessionSlot["dayOfWeek"];
  startMinutes: number;
  endMinutes: number;
  note: string;
}

const CONFESSION_PRESETS: readonly TimePreset[] = [
  {
    label: "Sat 3:30 – 4:30 PM",
    kind: "confession",
    dayOfWeek: 6,
    startMinutes: 15 * 60 + 30,
    endMinutes: 16 * 60 + 30,
    note: "Before 5 PM Vigil Mass",
  },
  {
    label: "Wed 5:00 – 6:00 PM",
    kind: "confession",
    dayOfWeek: 3,
    startMinutes: 17 * 60,
    endMinutes: 18 * 60,
    note: "Midweek evening hours",
  },
  {
    label: "Sun 8:00 – 8:45 AM",
    kind: "confession",
    dayOfWeek: 0,
    startMinutes: 8 * 60,
    endMinutes: 8 * 60 + 45,
    note: "Before Sunday Mass",
  },
];

const MASS_PRESETS: readonly TimePreset[] = [
  {
    label: "Sat 5:00 – 6:00 PM",
    kind: "mass",
    dayOfWeek: 6,
    startMinutes: 17 * 60,
    endMinutes: 18 * 60,
    note: "Sunday Vigil Mass",
  },
  {
    label: "Sun 9:00 – 10:00 AM",
    kind: "mass",
    dayOfWeek: 0,
    startMinutes: 9 * 60,
    endMinutes: 10 * 60,
    note: "Sunday Parish Mass",
  },
  {
    label: "Sun 11:00 AM – 12:00 PM",
    kind: "mass",
    dayOfWeek: 0,
    startMinutes: 11 * 60,
    endMinutes: 12 * 60,
    note: "Late morning Mass",
  },
  {
    label: "Mon 8:00 – 8:30 AM",
    kind: "mass",
    dayOfWeek: 1,
    startMinutes: 8 * 60,
    endMinutes: 8 * 60 + 30,
    note: "Daily Mass",
  },
];

const MAX_SLOTS = 12;
const MAX_ACTIVE_REMINDERS = 6;
const MIN_DAY_MINUTES = 5 * 60; // 5:00 AM
const MAX_DAY_MINUTES = 23 * 60 + 45; // 11:45 PM (supports Midnight Mass)

function minutesToHourMin(totalMinutes: number): { hour: number; minute: number } {
  const clamped = Math.max(0, Math.min(23 * 60 + 45, totalMinutes));
  return {
    hour: Math.floor(clamped / 60),
    minute: clamped % 60,
  };
}

export function ParishScheduleScreen({ navigation }: Props) {
  const { colors, type } = useTheme();
  const {
    parishSchedules,
    saveParishSlot,
    deleteParishSlotWithUndo,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const formYRef = useRef(0);

  const [slotFilter, setSlotFilter] = useState<SlotFilter>("all");
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [kind, setKind] = useState<ParishSlotKind>("confession");
  const [parishName, setParishName] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState<ParishConfessionSlot["dayOfWeek"]>(6);
  const [startMinutes, setStartMinutes] = useState(15 * 60 + 30); // 3:30 PM
  const [endMinutes, setEndMinutes] = useState(16 * 60 + 30); // 4:30 PM
  const [note, setNote] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderLeadMinutes, setReminderLeadMinutes] = useState<LeadMinutes>(30);
  const [isSaving, setIsSaving] = useState(false);

  const nextConfession = useMemo(
    () => computeNextParishConfessionSlot(parishSchedules, new Date(), "confession"),
    [parishSchedules],
  );
  const nextMass = useMemo(
    () => computeNextParishConfessionSlot(parishSchedules, new Date(), "mass"),
    [parishSchedules],
  );

  const confessionCount = useMemo(
    () => parishSchedules.filter((s) => (s.kind ?? "confession") === "confession").length,
    [parishSchedules],
  );
  const massCount = useMemo(
    () => parishSchedules.filter((s) => s.kind === "mass").length,
    [parishSchedules],
  );
  const activeReminderCount = useMemo(
    () => parishSchedules.filter((s) => s.reminderEnabled).length,
    [parishSchedules],
  );

  const startHM = minutesToHourMin(startMinutes);
  const endHM = minutesToHourMin(endMinutes);

  const isStartMinDisabled = startMinutes <= MIN_DAY_MINUTES;
  const isStartMaxDisabled = startMinutes >= MAX_DAY_MINUTES - 15;
  const isEndMinDisabled = endMinutes <= startMinutes + 15;
  const isEndMaxDisabled = endMinutes >= MAX_DAY_MINUTES;

  const atLimit = !editingSlotId && parishSchedules.length >= MAX_SLOTS;
  const activePresets = kind === "mass" ? MASS_PRESETS : CONFESSION_PRESETS;

  const resetForm = (nextKind: ParishSlotKind = kind, clearParish = false) => {
    setEditingSlotId(null);
    setKind(nextKind);
    if (clearParish) {
      setParishName("");
    }
    setNote("");
    setReminderEnabled(false);
    setReminderLeadMinutes(30);
    if (nextKind === "mass") {
      setDayOfWeek(0);
      setStartMinutes(9 * 60);
      setEndMinutes(10 * 60);
    } else {
      setDayOfWeek(6);
      setStartMinutes(15 * 60 + 30);
      setEndMinutes(16 * 60 + 30);
    }
  };

  const handleSelectKind = (nextKind: ParishSlotKind) => {
    if (nextKind === kind) {
      return;
    }
    triggerHaptic("selection");
    setKind(nextKind);
    if (!editingSlotId) {
      if (nextKind === "mass") {
        setDayOfWeek(0);
        setStartMinutes(9 * 60);
        setEndMinutes(10 * 60);
      } else {
        setDayOfWeek(6);
        setStartMinutes(15 * 60 + 30);
        setEndMinutes(16 * 60 + 30);
      }
    }
  };

  const handleStartEdit = (slot: ParishConfessionSlot) => {
    triggerHaptic("selection");
    setEditingSlotId(slot.id);
    setKind(slot.kind ?? "confession");
    setParishName(slot.parishName);
    setDayOfWeek(slot.dayOfWeek);
    setStartMinutes(slot.startHour * 60 + slot.startMinute);
    setEndMinutes(slot.endHour * 60 + slot.endMinute);
    setNote(slot.note ?? "");
    setReminderEnabled(Boolean(slot.reminderEnabled));
    setReminderLeadMinutes(slot.reminderLeadMinutes ?? 30);
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, formYRef.current - spacing.md),
        animated: true,
      });
    });
  };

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
    setKind(preset.kind);
    setDayOfWeek(preset.dayOfWeek);
    setStartMinutes(preset.startMinutes);
    setEndMinutes(preset.endMinutes);
    if (!note.trim()) {
      setNote(preset.note);
    }
  };

  const handleToggleFormReminder = async (nextEnabled: boolean) => {
    if (nextEnabled) {
      const editingSlot = editingSlotId
        ? parishSchedules.find((s) => s.id === editingSlotId)
        : undefined;
      const alreadyCounted = Boolean(editingSlot?.reminderEnabled);
      if (!alreadyCounted && activeReminderCount >= MAX_ACTIVE_REMINDERS) {
        triggerHaptic("warning");
        showToast(
          "Up to 6 weekly parish reminders can be active at once — disable one first.",
        );
        return;
      }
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
    setReminderEnabled(nextEnabled);
  };

  const handleSaveSlot = async () => {
    if (isSaving || atLimit) {
      return;
    }

    const editingSlot = editingSlotId
      ? parishSchedules.find((s) => s.id === editingSlotId)
      : undefined;
    const wouldExceedReminderLimit =
      reminderEnabled &&
      !editingSlot?.reminderEnabled &&
      activeReminderCount >= MAX_ACTIVE_REMINDERS;

    if (wouldExceedReminderLimit) {
      triggerHaptic("warning");
      showToast(
        "Up to 6 weekly parish reminders can be active at once — disable one first.",
      );
      return;
    }

    setIsSaving(true);
    try {
      await saveParishSlot({
        id: editingSlotId ?? undefined,
        kind,
        parishName: parishName.trim() || "My Parish",
        dayOfWeek,
        startHour: startHM.hour,
        startMinute: startHM.minute,
        endHour: endHM.hour,
        endMinute: endHM.minute,
        note: note.trim() || undefined,
        reminderEnabled,
        reminderLeadMinutes,
      });
      triggerHaptic("success");
      const label = kind === "mass" ? "Mass" : "Confession";
      showToast(
        editingSlotId
          ? `Parish ${label} slot updated`
          : `Parish ${label} schedule saved`,
      );
      resetForm(kind);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleCardReminder = async (
    slot: ParishConfessionSlot,
    nextEnabled: boolean,
  ) => {
    if (nextEnabled) {
      if (!slot.reminderEnabled && activeReminderCount >= MAX_ACTIVE_REMINDERS) {
        triggerHaptic("warning");
        showToast(
          "Up to 6 weekly parish reminders can be active at once — disable one first.",
        );
        return;
      }
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        triggerHaptic("warning");
        showToast(
          "Enable notifications in device settings to receive discreet reminders",
        );
        return;
      }
    }

    const lead = slot.reminderLeadMinutes ?? 30;
    triggerHaptic("selection");
    await saveParishSlot({
      ...slot,
      reminderEnabled: nextEnabled,
      reminderLeadMinutes: lead,
    });
    showToast(
      nextEnabled
        ? `Discreet reminder set (${formatLeadTimeLabel(lead)})`
        : "Parish reminder turned off",
    );
  };

  const handleChangeCardLeadTime = async (
    slot: ParishConfessionSlot,
    nextLead: LeadMinutes,
  ) => {
    if ((slot.reminderLeadMinutes ?? 30) === nextLead) {
      return;
    }
    triggerHaptic("selection");
    await saveParishSlot({
      ...slot,
      reminderLeadMinutes: nextLead,
    });
    showToast(`Reminder updated (${formatLeadTimeLabel(nextLead)})`);
  };

  const handleDeleteSlot = async (id: string) => {
    triggerHaptic("light");
    if (editingSlotId === id) {
      resetForm(kind, true);
    }
    await deleteParishSlotWithUndo(id);
  };

  const handlePlanEucharisticFast = (slot: ParishConfessionSlot) => {
    triggerHaptic("selection");
    navigation.navigate("PrayTab", {
      screen: "FastingCompanion",
      params: {
        prefillMassSlot: {
          dayOfWeek: slot.dayOfWeek,
          startHour: slot.startHour,
          startMinute: slot.startMinute,
        },
      },
      initial: false,
    });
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

  const visibleSchedules = useMemo(() => {
    if (slotFilter === "all") {
      return sortedSchedules;
    }
    return sortedSchedules.filter(
      (slot) => (slot.kind ?? "confession") === slotFilter,
    );
  }, [slotFilter, sortedSchedules]);

  return (
    <Screen
      scrollRef={scrollRef}
      keyboardVerticalOffset={96}
      contentPaddingBottom={spacing.xxl}
    >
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
              Your parish Confession and Mass hours stay strictly on this device.
              Confessitron never requests GPS location or contacts any external
              parish directory.
            </Text>
          </View>
        </View>
      </Card>

      {/* Next Upcoming Confession & Mass Highlights */}
      {nextConfession || nextMass ? (
        <View style={styles.upcomingStack}>
          {nextConfession ? (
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
                  <Text
                    style={[
                      type.caption,
                      { color: colors.statusGold, fontWeight: "700" },
                    ]}
                  >
                    NEXT PARISH CONFESSION
                  </Text>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    {nextConfession.summaryLabel}
                  </Text>
                  {nextConfession.slot.note ? (
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      {nextConfession.slot.note}
                    </Text>
                  ) : null}
                </View>
              </View>
            </Card>
          ) : null}

          {nextMass ? (
            <Card variant="tintedPrimary" padding="md">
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
                  <Church size={18} color={colors.accentPrimary} strokeWidth={2.2} />
                </View>
                <View style={styles.flexCol}>
                  <Text
                    style={[
                      type.caption,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    NEXT PARISH MASS
                  </Text>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    {nextMass.summaryLabel}
                  </Text>
                  {nextMass.slot.note ? (
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      {nextMass.slot.note}
                    </Text>
                  ) : null}
                </View>
              </View>
            </Card>
          ) : null}
        </View>
      ) : null}

      {/* Saved Parish Slots */}
      <SectionHeader
        title="Saved Parish Hours"
        subtitle={
          sortedSchedules.length > 0
            ? `${sortedSchedules.length} of ${MAX_SLOTS} weekly slots · ${activeReminderCount} of ${MAX_ACTIVE_REMINDERS} weekly reminders active`
            : "Add your parish's regular Confession or Mass schedule below"
        }
      />

      {/* Filter Pills when slots exist */}
      {sortedSchedules.length > 0 ? (
        <View style={styles.filterRow}>
          {(
            [
              { id: "all", label: `All (${sortedSchedules.length})` },
              { id: "confession", label: `Confession (${confessionCount})` },
              { id: "mass", label: `Mass (${massCount})` },
            ] as const
          ).map((chip) => {
            const selected = slotFilter === chip.id;
            return (
              <Pressable
                key={chip.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  triggerHaptic("selection");
                  setSlotFilter(chip.id);
                }}
                style={({ pressed }) => [
                  styles.filterChip,
                  {
                    backgroundColor: selected
                      ? colors.bgTintPrimary
                      : colors.bgSurface,
                    borderColor: selected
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
                      color: selected
                        ? colors.accentPrimary
                        : colors.textSecondary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {sortedSchedules.length === 0 ? (
        <EmptyState
          icon={<Calendar size={26} color={colors.accentPrimary} strokeWidth={1.9} />}
          title="No parish hours saved yet"
          description="Save up to 12 weekly Confession and Mass times to see your next window on the Today screen, set discreet reminders, and plan your Eucharistic fast."
        />
      ) : visibleSchedules.length === 0 ? (
        <Card variant="default" padding="md">
          <Text style={[type.subhead, { color: colors.textSecondary }]}>
            No {slotFilter === "mass" ? "Mass" : "Confession"} slots saved yet.
            Add one using the form below.
          </Text>
        </Card>
      ) : (
        <View style={styles.slotList}>
          {visibleSchedules.map((slot) => {
            const effectiveKind: ParishSlotKind = slot.kind ?? "confession";
            const isMass = effectiveKind === "mass";
            const weekdayLabel =
              WEEKDAYS.find((w) => w.day === slot.dayOfWeek)?.full ?? "Saturday";
            const timeRange = `${formatSlotTime12h(
              slot.startHour,
              slot.startMinute,
            )} – ${formatSlotTime12h(slot.endHour, slot.endMinute)}`;
            const isEditing = editingSlotId === slot.id;

            return (
              <Card
                key={slot.id}
                variant={isEditing ? "tintedPrimary" : "default"}
                padding="md"
              >
                <View style={styles.slotCardBody}>
                  <View style={styles.slotHeaderRow}>
                    <View style={styles.flexCol}>
                      <View style={styles.slotTitleBadgeRow}>
                        <Badge
                          label={isMass ? "Mass" : "Confession"}
                          tone={isMass ? "primary" : "gold"}
                          icon={
                            isMass ? (
                              <Church
                                size={12}
                                color={colors.accentPrimary}
                                strokeWidth={2.2}
                              />
                            ) : (
                              <Clock
                                size={12}
                                color={colors.statusGold}
                                strokeWidth={2.2}
                              />
                            )
                          }
                        />
                        {isEditing ? (
                          <Badge label="Editing" tone="neutral" />
                        ) : null}
                      </View>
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

                    <View style={styles.cardActionBtns}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${slot.parishName} ${weekdayLabel} ${effectiveKind} slot`}
                        onPress={() => handleStartEdit(slot)}
                        style={({ pressed }) => [
                          styles.iconBtn,
                          {
                            backgroundColor: pressed
                              ? colors.bgTintPrimary
                              : "transparent",
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <Pencil
                          size={17}
                          color={colors.textSecondary}
                          strokeWidth={2}
                        />
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${slot.parishName} ${weekdayLabel} schedule`}
                        onPress={() => {
                          void handleDeleteSlot(slot.id);
                        }}
                        style={({ pressed }) => [
                          styles.iconBtn,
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
                  </View>

                  {isMass ? (
                    <Button
                      title="Plan Eucharistic Fast"
                      variant="secondary"
                      size="sm"
                      onPress={() => handlePlanEucharisticFast(slot)}
                      icon={
                        <Timer
                          size={16}
                          color={colors.accentPrimary}
                          strokeWidth={2.2}
                        />
                      }
                    />
                  ) : null}

                  <View
                    style={[
                      styles.reminderSection,
                      { borderTopColor: colors.borderSubtle },
                    ]}
                  >
                    <View style={styles.reminderRow}>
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
                            Discreet reminder ({formatLeadTimeLabel(slot.reminderLeadMinutes)})
                          </Text>
                          <Text style={[type.caption, { color: colors.textTertiary }]}>
                            Private, neutral wording on your lock screen
                          </Text>
                        </View>
                      </View>

                      <Switch
                        accessibilityLabel={`Discreet reminder for ${slot.parishName} ${weekdayLabel}`}
                        value={slot.reminderEnabled}
                        onValueChange={(nextValue) => {
                          void handleToggleCardReminder(slot, nextValue);
                        }}
                        trackColor={{
                          false: colors.borderSubtle,
                          true: colors.accentFill,
                        }}
                        thumbColor={colors.bgSurface}
                      />
                    </View>

                    {slot.reminderEnabled ? (
                      <View
                        accessibilityRole="radiogroup"
                        accessibilityLabel={`Reminder lead time for ${slot.parishName}`}
                        style={styles.cardLeadChipRow}
                      >
                        {LEAD_TIME_OPTIONS.map((opt) => {
                          const selected = (slot.reminderLeadMinutes ?? 30) === opt.value;
                          return (
                            <Pressable
                              key={opt.value}
                              accessibilityRole="radio"
                              accessibilityLabel={`${opt.label} before`}
                              accessibilityState={{ selected }}
                              onPress={() => {
                                void handleChangeCardLeadTime(slot, opt.value);
                              }}
                              style={({ pressed }) => [
                                styles.cardLeadChip,
                                {
                                  backgroundColor: selected
                                    ? colors.accentFill
                                    : colors.bgSurfaceSubtle,
                                  borderColor: selected
                                    ? colors.accentFill
                                    : colors.borderInteractive,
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
                                    fontWeight: "700",
                                  },
                                ]}
                              >
                                {opt.compactLabel}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : null}
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      )}

      {/* Add / Edit Parish Slot Inline Form */}
      <View
        onLayout={(event) => {
          formYRef.current = event.nativeEvent.layout.y;
        }}
      >
      <Card variant="default" padding="md">
        <View style={styles.formBody}>
          <View style={styles.formHeaderRow}>
            <View style={styles.flexCol}>
              <SectionHeader
                title={
                  editingSlotId
                    ? "Edit Parish Schedule Slot"
                    : "Add Parish Schedule Time"
                }
                subtitle={
                  atLimit
                    ? `Maximum of ${MAX_SLOTS} weekly slots reached — remove one above to add another.`
                    : "Choose Confession or Mass, set the weekly window, and pick reminder options"
                }
              />
            </View>
            {editingSlotId ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel editing"
                onPress={() => {
                  triggerHaptic("selection");
                  resetForm(kind, true);
                }}
                style={({ pressed }) => [
                  styles.iconBtn,
                  {
                    backgroundColor: pressed
                      ? colors.bgSurfaceSubtle
                      : "transparent",
                  },
                ]}
              >
                <X size={20} color={colors.textSecondary} strokeWidth={2.2} />
              </Pressable>
            ) : null}
          </View>

          {/* Kind Segmented Toggle: Confession | Mass */}
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Schedule slot type"
            style={[
              styles.segmentedTrack,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel="Confession hours"
              accessibilityState={{ selected: kind === "confession" }}
              onPress={() => handleSelectKind("confession")}
              style={({ pressed }) => [
                styles.segmentBtn,
                {
                  backgroundColor:
                    kind === "confession" ? colors.accentFill : "transparent",
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Clock
                size={16}
                color={
                  kind === "confession" ? colors.onAccentFill : colors.textPrimary
                }
                strokeWidth={2.1}
              />
              <Text
                style={[
                  type.bodyStrong,
                  {
                    color:
                      kind === "confession"
                        ? colors.onAccentFill
                        : colors.textPrimary,
                  },
                ]}
              >
                Confession
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="radio"
              accessibilityLabel="Mass times"
              accessibilityState={{ selected: kind === "mass" }}
              onPress={() => handleSelectKind("mass")}
              style={({ pressed }) => [
                styles.segmentBtn,
                {
                  backgroundColor:
                    kind === "mass" ? colors.accentFill : "transparent",
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Church
                size={16}
                color={
                  kind === "mass" ? colors.onAccentFill : colors.textPrimary
                }
                strokeWidth={2.1}
              />
              <Text
                style={[
                  type.bodyStrong,
                  {
                    color:
                      kind === "mass" ? colors.onAccentFill : colors.textPrimary,
                  },
                ]}
              >
                Mass
              </Text>
            </Pressable>
          </View>

          {/* Quick Presets */}
          <View style={styles.fieldGroup}>
            <Text
              style={[
                type.caption,
                { color: colors.textSecondary, fontWeight: "700" },
              ]}
            >
              QUICK PRESETS
            </Text>
            <View style={styles.presetRow}>
              {activePresets.map((preset) => (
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
                  <Text
                    style={[
                      type.caption,
                      { color: colors.textPrimary, fontWeight: "600" },
                    ]}
                  >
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
              <Text
                style={[
                  type.caption,
                  { color: colors.textSecondary, fontWeight: "700" },
                ]}
              >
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
                  accessibilityState={{ disabled: isStartMinDisabled }}
                  disabled={isStartMinDisabled}
                  onPress={() => adjustStart(-15)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      backgroundColor:
                        !isStartMinDisabled && pressed
                          ? colors.bgSurface
                          : "transparent",
                      opacity: isStartMinDisabled ? 0.35 : 1,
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
                  accessibilityState={{ disabled: isStartMaxDisabled }}
                  disabled={isStartMaxDisabled}
                  onPress={() => adjustStart(15)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      backgroundColor:
                        !isStartMaxDisabled && pressed
                          ? colors.bgSurface
                          : "transparent",
                      opacity: isStartMaxDisabled ? 0.35 : 1,
                    },
                  ]}
                >
                  <Plus size={16} color={colors.textPrimary} strokeWidth={2.2} />
                </Pressable>
              </View>
            </View>

            <View style={styles.timeStepperCol}>
              <Text
                style={[
                  type.caption,
                  { color: colors.textSecondary, fontWeight: "700" },
                ]}
              >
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
                  accessibilityState={{ disabled: isEndMinDisabled }}
                  disabled={isEndMinDisabled}
                  onPress={() => adjustEnd(-15)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      backgroundColor:
                        !isEndMinDisabled && pressed
                          ? colors.bgSurface
                          : "transparent",
                      opacity: isEndMinDisabled ? 0.35 : 1,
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
                  accessibilityState={{ disabled: isEndMaxDisabled }}
                  disabled={isEndMaxDisabled}
                  onPress={() => adjustEnd(15)}
                  style={({ pressed }) => [
                    styles.stepperBtn,
                    {
                      backgroundColor:
                        !isEndMaxDisabled && pressed
                          ? colors.bgSurface
                          : "transparent",
                      opacity: isEndMaxDisabled ? 0.35 : 1,
                    },
                  ]}
                >
                  <Plus size={16} color={colors.textPrimary} strokeWidth={2.2} />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Inline Reminder Toggle & Lead-Time Chips */}
          <View
            style={[
              styles.inlineReminderBox,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <View style={styles.inlineReminderSwitchRow}>
              <View style={styles.reminderLabelGroup}>
                <Bell
                  size={16}
                  color={
                    reminderEnabled ? colors.accentPrimary : colors.textTertiary
                  }
                  strokeWidth={2}
                />
                <View style={styles.flexCol}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Discreet Weekly Reminder
                  </Text>
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    {activeReminderCount} of {MAX_ACTIVE_REMINDERS} weekly reminders active · neutral wording
                  </Text>
                </View>
              </View>
              <Switch
                accessibilityLabel="Enable discreet weekly reminder for this parish slot"
                value={reminderEnabled}
                onValueChange={(nextValue) => {
                  void handleToggleFormReminder(nextValue);
                }}
                trackColor={{
                  false: colors.borderInteractive,
                  true: colors.accentFill,
                }}
                thumbColor={colors.bgSurface}
              />
            </View>

            {reminderEnabled ? (
              <View style={styles.leadTimeGroup}>
                <Text
                  style={[
                    type.caption,
                    { color: colors.textSecondary, fontWeight: "700" },
                  ]}
                >
                  NOTIFY ME BEFORE
                </Text>
                <View
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Reminder lead time"
                  style={styles.leadChipRow}
                >
                  {LEAD_TIME_OPTIONS.map((opt) => {
                    const selected = reminderLeadMinutes === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        accessibilityRole="radio"
                        accessibilityLabel={`${opt.label} before`}
                        accessibilityState={{ selected }}
                        onPress={() => {
                          triggerHaptic("selection");
                          setReminderLeadMinutes(opt.value);
                        }}
                        style={({ pressed }) => [
                          styles.leadChip,
                          {
                            backgroundColor: selected
                              ? colors.accentFill
                              : colors.bgSurface,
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
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>

          {/* Optional Note */}
          <View style={styles.fieldGroup}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Optional Note
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder={
                kind === "mass"
                  ? "e.g., Choir Mass, side chapel, incense"
                  : "e.g., Before 5 PM Vigil Mass, or Confessionals by side chapel"
              }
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
            title={
              editingSlotId
                ? `Update ${kind === "mass" ? "Mass" : "Confession"} Slot`
                : `Save ${kind === "mass" ? "Mass" : "Confession"} Schedule`
            }
            variant="primary"
            fullWidth
            disabled={atLimit || isSaving}
            loading={isSaving}
            onPress={() => {
              void handleSaveSlot();
            }}
            icon={
              editingSlotId ? (
                <Check size={18} color={colors.onAccentFill} strokeWidth={2.4} />
              ) : (
                <Plus size={18} color={colors.onAccentFill} strokeWidth={2.2} />
              )
            }
          />
        </View>
      </Card>
      </View>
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
  upcomingStack: {
    gap: spacing.sm,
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
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  filterChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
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
  slotTitleBadgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: 4,
  },
  cardActionBtns: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: -spacing.xs,
    marginRight: -spacing.xs,
  },
  iconBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  reminderSection: {
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  cardLeadChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  cardLeadChip: {
    flex: 1,
    minWidth: 56,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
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
  formHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  segmentedTrack: {
    flexDirection: "row",
    padding: spacing.xs,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  segmentBtn: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    gap: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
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
  inlineReminderBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  inlineReminderSwitchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  leadTimeGroup: {
    gap: spacing.xs,
  },
  leadChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  leadChip: {
    flex: 1,
    minWidth: 68,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
});
