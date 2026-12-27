import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { format, subDays } from "date-fns";
import {
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Info,
  Sparkles,
  Trash2,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import type {
  MainTabParamList,
  RootStackParamList,
  TodayStackParamList,
} from "@/navigation/types";
import {
  computeIndulgenceWindow,
  getLocalDateKey,
  INDULGENCE_WINDOW_DAYS,
  isWithinIndulgenceWindow,
  parseLocalDateOrIso,
  resolveIndulgenceStatus,
} from "@/services/domain";
import { layout, radii, spacing, useTheme } from "@/theme";
import { DAILY_INDULGENCE_WORKS, getPrayerById } from "@/traditions";
import type { IndulgenceRecord } from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<TodayStackParamList, "Indulgences">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "TodayTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

export function IndulgencesScreen({ navigation, route }: Props) {
  const { colors, type } = useTheme();
  const {
    lastConfessionDate,
    indulgenceRecords,
    prayerIntentions,
    settings,
    addIndulgenceRecord,
    deleteIndulgenceRecordWithUndo,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [selectedWorkId, setSelectedWorkId] = useState<string>(
    DAILY_INDULGENCE_WORKS[0]?.id ?? "eucharistic_adoration",
  );
  const [customWorkTitle, setCustomWorkTitle] = useState("");
  const [appliedTo, setAppliedTo] = useState<"self" | "deceased_soul">("self");
  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [daysAgo, setDaysAgo] = useState(0);
  // Norm 20 §4: default unchecked so the penitent consciously verifies each condition.
  const [eucharistReceived, setEucharistReceived] = useState(false);
  const [prayerForPopeSaid, setPrayerForPopeSaid] = useState(false);
  const [fullDetachment, setFullDetachment] = useState(false);
  const [showPopePrayers, setShowPopePrayers] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const prefillWorkId = route.params?.prefillWorkId;
  const prefillAppliedTo = route.params?.prefillAppliedTo;
  const prefillBeneficiaryName = route.params?.prefillBeneficiaryName;

  useEffect(() => {
    if (
      prefillWorkId &&
      DAILY_INDULGENCE_WORKS.some((item) => item.id === prefillWorkId)
    ) {
      setSelectedWorkId(prefillWorkId);
    }
    if (prefillAppliedTo === "self" || prefillAppliedTo === "deceased_soul") {
      setAppliedTo(prefillAppliedTo);
    } else if (prefillBeneficiaryName) {
      setAppliedTo("deceased_soul");
    }
    if (typeof prefillBeneficiaryName === "string" && prefillBeneficiaryName.trim()) {
      setBeneficiaryName(prefillBeneficiaryName.trim());
    }
  }, [prefillWorkId, prefillAppliedTo, prefillBeneficiaryName]);

  const deceasedIntentions = useMemo(
    () => prayerIntentions.filter((item) => item.category === "deceased"),
    [prayerIntentions],
  );

  const windowState = useMemo(
    () => computeIndulgenceWindow(lastConfessionDate, indulgenceRecords),
    [lastConfessionDate, indulgenceRecords],
  );

  const popePrayer = useMemo(
    () => getPrayerById("catholic_pope_intentions"),
    [],
  );

  const selectedWork = useMemo(
    () =>
      DAILY_INDULGENCE_WORKS.find((item) => item.id === selectedWorkId) ??
      DAILY_INDULGENCE_WORKS[0],
    [selectedWorkId],
  );

  const resolvedTitle = selectedWork?.isCustom
    ? customWorkTitle.trim()
    : (selectedWork?.title ?? "");

  const selectedDate = useMemo(() => subDays(new Date(), daysAgo), [daysAgo]);
  const selectedDateKey = useMemo(
    () => getLocalDateKey(selectedDate),
    [selectedDate],
  );
  const selectedDateLabel = useMemo(() => {
    const formatted = format(selectedDate, "EEE, MMM d");
    if (daysAgo === 0) {
      return `Today · ${formatted}`;
    }
    if (daysAgo === 1) {
      return `Yesterday · ${formatted}`;
    }
    return `${formatted} (${daysAgo} days ago)`;
  }, [daysAgo, selectedDate]);

  const plenaryEarnedOnSelectedDate = useMemo(
    () =>
      indulgenceRecords.some(
        (record) => record.date === selectedDateKey && record.status === "plenary",
      ),
    [indulgenceRecords, selectedDateKey],
  );

  const hasLinkedConfessionForSelectedDate = useMemo(
    () =>
      Boolean(
        lastConfessionDate &&
          isWithinIndulgenceWindow(selectedDateKey, lastConfessionDate),
      ),
    [lastConfessionDate, selectedDateKey],
  );

  const previewStatus = useMemo<IndulgenceRecord["status"]>(
    () =>
      resolveIndulgenceStatus({
        date: selectedDateKey,
        eucharistReceived,
        prayerForPopeSaid,
        fullDetachment,
        hasLinkedConfession: hasLinkedConfessionForSelectedDate,
        existingRecords: indulgenceRecords,
      }),
    [
      selectedDateKey,
      eucharistReceived,
      prayerForPopeSaid,
      fullDetachment,
      hasLinkedConfessionForSelectedDate,
      indulgenceRecords,
    ],
  );

  const canSubmit = resolvedTitle.length > 0 && !isSaving;

  const handleOpenWorkPrayer = (workId: string) => {
    triggerHaptic("selection");
    switch (workId) {
      case "group_rosary":
        navigation.navigate("PrayTab", {
          screen: "PrayerCompanion",
          params: {
            initialMode: settings.kidModeEnabled ? "kid_decade" : "rosary",
          },
        });
        return;
      case "stations_of_cross":
        navigation.navigate("PrayTab", {
          screen: "StationsOfTheCross",
        });
        return;
      case "sacred_scripture":
        navigation.navigate("PrayTab", {
          screen: "LectioDivina",
        });
        return;
      case "eucharistic_adoration":
        navigation.navigate("PrayTab", {
          screen: "Prayers",
          params: { initialCategory: "before_after_mass" },
        });
        return;
      case "first_friday_sacred_heart":
        if (!settings.kidModeEnabled) {
          navigation.navigate("PrayTab", {
            screen: "PrayerCompanion",
            params: { initialMode: "sacred_heart" },
          });
        }
        return;
      default:
        return;
    }
  };

  const canPrayNowForWork = (workId: string): boolean => {
    if (
      workId === "group_rosary" ||
      workId === "stations_of_cross" ||
      workId === "sacred_scripture" ||
      workId === "eucharistic_adoration"
    ) {
      return true;
    }
    return workId === "first_friday_sacred_heart" && !settings.kidModeEnabled;
  };

  const handleSave = async () => {
    if (!canSubmit) {
      return;
    }

    setIsSaving(true);
    try {
      const created = await addIndulgenceRecord({
        date: selectedDateKey,
        workTitle: resolvedTitle,
        appliedTo,
        beneficiaryName:
          appliedTo === "deceased_soul" ? beneficiaryName.trim() : undefined,
        eucharistReceived,
        prayerForPopeSaid,
        fullDetachment,
      });

      triggerHaptic("success");
      const statusLabel =
        created.status === "plenary"
          ? "Plenary indulgence recorded"
          : created.status === "pending_confession"
            ? "Work recorded (pending confession within ~20 days)"
            : "Partial indulgence recorded";
      showToast(statusLabel);

      if (selectedWork?.isCustom) {
        setCustomWorkTitle("");
      }
      setBeneficiaryName("");
      setDaysAgo(0);
      // Reset Norm 20 §4 conditions so the next entry is verified intentionally.
      setEucharistReceived(false);
      setPrayerForPopeSaid(false);
      setFullDetachment(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    triggerHaptic("light");
    await deleteIndulgenceRecordWithUndo(id);
  };

  const renderStatusBadge = (status: IndulgenceRecord["status"]) => {
    switch (status) {
      case "plenary":
        return (
          <Badge
            label="Plenary"
            tone="gold"
            icon={<Sparkles size={13} color={colors.statusGold} strokeWidth={2.2} />}
          />
        );
      case "pending_confession":
        return (
          <Badge
            label="Pending Confession"
            tone="warning"
            icon={<Clock size={13} color={colors.statusWarning} strokeWidth={2.2} />}
          />
        );
      case "partial":
      default:
        return (
          <Badge
            label="Partial"
            tone="primary"
            icon={<Check size={13} color={colors.accentPrimary} strokeWidth={2.4} />}
          />
        );
    }
  };

  return (
    <Screen contentPaddingBottom={spacing.xxl}>
      {/* Confession Window Status Card */}
      <Card
        variant={windowState.hasRecentConfession ? "tintedGold" : "subtle"}
        padding="lg"
      >
        <View style={styles.statusBody}>
          <View style={styles.statusTopRow}>
            <Badge
              label={
                windowState.hasRecentConfession
                  ? "Norm 20 Window Active"
                  : "Norm 20 §3"
              }
              tone={windowState.hasRecentConfession ? "gold" : "neutral"}
              icon={
                windowState.hasRecentConfession ? (
                  <Sparkles size={13} color={colors.statusGold} strokeWidth={2.2} />
                ) : (
                  <Clock size={13} color={colors.textSecondary} strokeWidth={2.2} />
                )
              }
            />
            {windowState.pendingConfessionCount > 0 ? (
              <Badge
                label={`${windowState.pendingConfessionCount} pending`}
                tone="warning"
              />
            ) : null}
          </View>

          <Text
            accessibilityRole="header"
            style={[type.screenTitle, { color: colors.textPrimary }]}
          >
            {windowState.hasRecentConfession
              ? `Confession Window Active · ~${windowState.daysRemaining} ${
                  windowState.daysRemaining === 1 ? "day" : "days"
                } remaining`
              : "No Recent Confession Logged"}
          </Text>

          <Text style={[type.subhead, { color: colors.textSecondary }]}>
            {windowState.hasRecentConfession
              ? "A single sacramental confession suffices for acquiring multiple plenary indulgences (Enchiridion Norm 20 §2), up to one plenary indulgence per day (Norm 18 §1)."
              : "Under Norm 20 §3, you may perform an indulgenced work now and receive sacramental confession within roughly 20 days. Pending works update automatically once you log Confession."}
          </Text>

          {windowState.hasRecentConfession ? (
            <View
              style={[
                styles.statsRow,
                {
                  borderTopColor: colors.borderSubtle,
                },
              ]}
            >
              <View style={styles.statItem}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  {windowState.totalPlenaryInWindow}
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Plenary in window
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  {windowState.totalPartialInWindow}
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Partial in window
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      </Card>

      {/* Interactive Record Indulgenced Work Card */}
      <Card variant="default" padding="md">
        <View style={styles.formBody}>
          <SectionHeader
            title="Record Indulgenced Work"
            subtitle="Enchiridion Indulgentiarum (1999), Norms 3, 18 & 20"
          />

          {plenaryEarnedOnSelectedDate ? (
            <View
              accessibilityLiveRegion="polite"
              style={[
                styles.dailyLimitBanner,
                {
                  backgroundColor: colors.bgTintWarning,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Info
                size={18}
                color={colors.statusWarning}
                strokeWidth={2.2}
                style={styles.topIcon}
              />
              <Text
                style={[
                  type.subhead,
                  styles.flexCol,
                  { color: colors.statusWarning },
                ]}
              >
                {daysAgo === 0
                  ? "Today's plenary indulgence has already been recorded."
                  : `A plenary indulgence has already been recorded for ${format(selectedDate, "MMM d")}.`}{" "}
                Under Norm 18 §1, at most one plenary indulgence may be acquired per
                day — additional devout works on that day earn a Partial Indulgence.
              </Text>
            </View>
          ) : null}

          {/* Work Date Selector (Today up to 20 days back, never future) */}
          <View style={styles.fieldGroup}>
            <View style={styles.dateHeaderRow}>
              <Calendar
                size={16}
                color={colors.accentPrimary}
                strokeWidth={2.1}
              />
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Date of Devout Work
              </Text>
            </View>

            <View style={styles.dateQuickChips}>
              {(
                [
                  { label: "Today", value: 0 },
                  { label: "Yesterday", value: 1 },
                ] as const
              ).map((chip) => {
                const active = daysAgo === chip.value;
                return (
                  <Pressable
                    key={chip.label}
                    accessibilityRole="radio"
                    accessibilityLabel={chip.label}
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      triggerHaptic("selection");
                      setDaysAgo(chip.value);
                    }}
                    style={({ pressed }) => [
                      styles.dateQuickChip,
                      {
                        backgroundColor: active
                          ? colors.accentFill
                          : colors.bgSurfaceSubtle,
                        borderColor: active
                          ? colors.accentFill
                          : colors.borderInteractive,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        type.subhead,
                        {
                          color: active
                            ? colors.onAccentFill
                            : colors.textPrimary,
                          fontWeight: "600",
                        },
                      ]}
                    >
                      {chip.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View
              style={[
                styles.dateStepperRow,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous day"
                accessibilityState={{
                  disabled: daysAgo >= INDULGENCE_WINDOW_DAYS,
                }}
                disabled={daysAgo >= INDULGENCE_WINDOW_DAYS}
                onPress={() => {
                  triggerHaptic("selection");
                  setDaysAgo((prev) =>
                    Math.min(INDULGENCE_WINDOW_DAYS, prev + 1),
                  );
                }}
                style={({ pressed }) => [
                  styles.dateStepButton,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderInteractive,
                    opacity:
                      daysAgo >= INDULGENCE_WINDOW_DAYS
                        ? 0.4
                        : pressed
                          ? 0.78
                          : 1,
                  },
                ]}
              >
                <ChevronLeft
                  size={16}
                  color={colors.textPrimary}
                  strokeWidth={2.2}
                />
                <Text style={[type.caption, { color: colors.textPrimary, fontWeight: "700" }]}>
                  -1 day
                </Text>
              </Pressable>

              <Text
                accessibilityLiveRegion="polite"
                numberOfLines={1}
                style={[
                  type.subhead,
                  styles.dateSelectedLabel,
                  { color: colors.textPrimary, fontWeight: "600" },
                ]}
              >
                {selectedDateLabel}
              </Text>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next day"
                accessibilityState={{ disabled: daysAgo <= 0 }}
                disabled={daysAgo <= 0}
                onPress={() => {
                  triggerHaptic("selection");
                  setDaysAgo((prev) => Math.max(0, prev - 1));
                }}
                style={({ pressed }) => [
                  styles.dateStepButton,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderInteractive,
                    opacity: daysAgo <= 0 ? 0.4 : pressed ? 0.78 : 1,
                  },
                ]}
              >
                <Text style={[type.caption, { color: colors.textPrimary, fontWeight: "700" }]}>
                  +1 day
                </Text>
                <ChevronRight
                  size={16}
                  color={colors.textPrimary}
                  strokeWidth={2.2}
                />
              </Pressable>
            </View>

            <Text style={[type.caption, { color: colors.textTertiary }]}>
              Choose Today or any day within the past {INDULGENCE_WINDOW_DAYS} days (Norm 20 §3).
            </Text>
          </View>

          {/* Work Selector */}
          <View style={styles.fieldGroup}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Choose Devout Work
            </Text>

            <View style={styles.workList}>
              {DAILY_INDULGENCE_WORKS.map((work) => {
                const isSelected = selectedWorkId === work.id;
                const hasPrayNow = canPrayNowForWork(work.id);
                return (
                  <View
                    key={work.id}
                    style={[
                      styles.workOptionContainer,
                      {
                        backgroundColor: isSelected
                          ? colors.bgTintPrimary
                          : colors.bgSurfaceSubtle,
                        borderColor: isSelected
                          ? colors.accentPrimary
                          : colors.borderSubtle,
                      },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityLabel={`${work.title}. ${work.description}`}
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        setSelectedWorkId(work.id);
                      }}
                      style={({ pressed }) => [
                        styles.workOption,
                        { opacity: pressed ? 0.8 : 1 },
                      ]}
                    >
                      <View style={styles.workHeaderRow}>
                        <Text
                          style={[
                            isSelected ? type.bodyStrong : type.body,
                            styles.flexCol,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {work.title}
                        </Text>
                        {work.typicalDuration ? (
                          <Text
                            style={[
                              type.caption,
                              { color: colors.accentPrimary },
                            ]}
                          >
                            {work.typicalDuration}
                          </Text>
                        ) : null}
                      </View>
                      <Text style={[type.caption, { color: colors.textSecondary }]}>
                        {work.description}
                      </Text>
                      <Text style={[type.caption, { color: colors.textTertiary }]}>
                        {work.enchiridionRef}
                      </Text>
                    </Pressable>

                    {hasPrayNow ? (
                      <View
                        style={[
                          styles.workActionBar,
                          { borderTopColor: colors.borderSubtle },
                        ]}
                      >
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Pray Now: ${work.title}`}
                          onPress={() => handleOpenWorkPrayer(work.id)}
                          style={({ pressed }) => [
                            styles.prayNowChip,
                            {
                              backgroundColor: colors.bgSurface,
                              borderColor: colors.accentPrimary,
                              opacity: pressed ? 0.78 : 1,
                            },
                          ]}
                        >
                          <BookOpen
                            size={14}
                            color={colors.accentPrimary}
                            strokeWidth={2.2}
                          />
                          <Text
                            style={[
                              type.caption,
                              {
                                color: colors.accentPrimary,
                                fontWeight: "700",
                              },
                            ]}
                          >
                            Pray Now
                          </Text>
                          <ChevronRight
                            size={14}
                            color={colors.accentPrimary}
                            strokeWidth={2.2}
                          />
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>

            {selectedWork?.isCustom ? (
              <TextInput
                value={customWorkTitle}
                onChangeText={setCustomWorkTitle}
                placeholder="Enter indulgenced work (e.g., Cemetery visit, Te Deum)..."
                placeholderTextColor={colors.textTertiary}
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Custom indulgenced work title"
                style={[
                  type.body,
                  styles.textInput,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />
            ) : null}
          </View>

          {/* Applied To (Norm 3 / CCC 1479) */}
          <View style={styles.fieldGroup}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Applied To (Norm 3 · CCC 1479)
            </Text>

            <View style={styles.segmentedRow}>
              <Pressable
                accessibilityRole="radio"
                accessibilityLabel="Applied to Myself"
                accessibilityState={{ selected: appliedTo === "self" }}
                onPress={() => {
                  triggerHaptic("selection");
                  setAppliedTo("self");
                }}
                style={({ pressed }) => [
                  styles.segmentPill,
                  {
                    backgroundColor:
                      appliedTo === "self"
                        ? colors.accentFill
                        : colors.bgSurfaceSubtle,
                    borderColor:
                      appliedTo === "self"
                        ? colors.accentFill
                        : colors.borderInteractive,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    type.subhead,
                    {
                      color:
                        appliedTo === "self"
                          ? colors.onAccentFill
                          : colors.textPrimary,
                      fontWeight: "600",
                    },
                  ]}
                >
                  Myself
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="radio"
                accessibilityLabel="Applied to a Soul in Purgatory by way of suffrage"
                accessibilityState={{ selected: appliedTo === "deceased_soul" }}
                onPress={() => {
                  triggerHaptic("selection");
                  setAppliedTo("deceased_soul");
                }}
                style={({ pressed }) => [
                  styles.segmentPill,
                  {
                    backgroundColor:
                      appliedTo === "deceased_soul"
                        ? colors.accentFill
                        : colors.bgSurfaceSubtle,
                    borderColor:
                      appliedTo === "deceased_soul"
                        ? colors.accentFill
                        : colors.borderInteractive,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    type.subhead,
                    styles.centeredText,
                    {
                      color:
                        appliedTo === "deceased_soul"
                          ? colors.onAccentFill
                          : colors.textPrimary,
                      fontWeight: "600",
                    },
                  ]}
                >
                  A Soul in Purgatory (Suffrage)
                </Text>
              </Pressable>
            </View>

            {appliedTo === "deceased_soul" ? (
              <View style={styles.beneficiaryGroup}>
                {deceasedIntentions.length > 0 ? (
                  <View style={styles.soulChipsBlock}>
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      Quick-select from Faithful Departed intentions:
                    </Text>
                    <View style={styles.soulChipsRow}>
                      {deceasedIntentions.map((soul) => {
                        const isPicked =
                          beneficiaryName.trim().toLowerCase() ===
                          soul.name.trim().toLowerCase();
                        return (
                          <Pressable
                            key={soul.id}
                            accessibilityRole="button"
                            accessibilityLabel={`Offer indulgence for ${soul.name}`}
                            accessibilityState={{ selected: isPicked }}
                            onPress={() => {
                              triggerHaptic("selection");
                              setBeneficiaryName(soul.name);
                            }}
                            style={({ pressed }) => [
                              styles.soulChip,
                              {
                                backgroundColor: isPicked
                                  ? colors.bgTintGold
                                  : colors.bgSurfaceSubtle,
                                borderColor: isPicked
                                  ? colors.statusGold
                                  : colors.borderInteractive,
                                opacity: pressed ? 0.78 : 1,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: isPicked
                                    ? colors.statusGold
                                    : colors.textPrimary,
                                  fontWeight: "700",
                                },
                              ]}
                            >
                              {soul.name}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                <TextInput
                  value={beneficiaryName}
                  onChangeText={setBeneficiaryName}
                  placeholder="Optional name (e.g., Grandma Mary, or All Souls)"
                  placeholderTextColor={colors.textTertiary}
                  autoCorrect={false}
                  importantForAutofill="no"
                  accessibilityLabel="Optional name of deceased soul"
                  style={[
                    type.body,
                    styles.textInput,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderInteractive,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>
            ) : null}
          </View>

          {/* Usual Conditions Checkboxes */}
          <View style={styles.fieldGroup}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Usual Conditions (Norm 20)
            </Text>

            {/* Condition 1: Eucharist */}
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel="Eucharistic Communion received"
              accessibilityState={{ checked: eucharistReceived }}
              onPress={() => {
                triggerHaptic("selection");
                setEucharistReceived((prev) => !prev);
              }}
              style={({ pressed }) => [
                styles.checkboxRow,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.checkboxBox,
                  {
                    backgroundColor: eucharistReceived
                      ? colors.accentFill
                      : colors.bgSurface,
                    borderColor: eucharistReceived
                      ? colors.accentFill
                      : colors.borderInteractive,
                  },
                ]}
              >
                {eucharistReceived ? (
                  <Check size={15} color={colors.onAccentFill} strokeWidth={2.6} />
                ) : null}
              </View>
              <View style={styles.flexCol}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Eucharistic Communion received
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Sacramental Communion is received for each plenary indulgence (Norm 20 §2).
                </Text>
              </View>
            </Pressable>

            {/* Condition 2: Prayers for the Pope + Expandable Prayer Text */}
            <View
              style={[
                styles.popeContainer,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel="Prayers for the Pope's intentions"
                accessibilityState={{ checked: prayerForPopeSaid }}
                onPress={() => {
                  triggerHaptic("selection");
                  setPrayerForPopeSaid((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.popeCheckRow,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <View
                  style={[
                    styles.checkboxBox,
                    {
                      backgroundColor: prayerForPopeSaid
                        ? colors.accentFill
                        : colors.bgSurface,
                      borderColor: prayerForPopeSaid
                        ? colors.accentFill
                        : colors.borderInteractive,
                    },
                  ]}
                >
                  {prayerForPopeSaid ? (
                    <Check size={15} color={colors.onAccentFill} strokeWidth={2.6} />
                  ) : null}
                </View>
                <View style={styles.flexCol}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Prayers for the Pope's intentions
                  </Text>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    One Our Father and one Hail Mary fully satisfy this condition (Norm 20 §5).
                  </Text>
                </View>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showPopePrayers
                    ? "Hide Our Father and Hail Mary"
                    : "Read Our Father and Hail Mary"
                }
                accessibilityState={{ expanded: showPopePrayers }}
                onPress={() => {
                  triggerHaptic("selection");
                  setShowPopePrayers((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.expandPrayerBtn,
                  {
                    borderTopColor: colors.borderSubtle,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <BookOpen size={15} color={colors.accentPrimary} strokeWidth={2.2} />
                <Text
                  style={[
                    type.caption,
                    { color: colors.accentPrimary, fontWeight: "700", flex: 1 },
                  ]}
                >
                  {showPopePrayers
                    ? "Hide Our Father & Hail Mary"
                    : "Read Our Father & Hail Mary"}
                </Text>
                {showPopePrayers ? (
                  <ChevronUp size={16} color={colors.accentPrimary} strokeWidth={2.2} />
                ) : (
                  <ChevronDown size={16} color={colors.accentPrimary} strokeWidth={2.2} />
                )}
              </Pressable>

              {showPopePrayers && popePrayer ? (
                <View
                  style={[
                    styles.inlinePrayerBox,
                    {
                      backgroundColor: colors.bgSurface,
                      borderTopColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                    {popePrayer.text}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Condition 3: Full Detachment */}
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel="Full detachment from all sin, even venial"
              accessibilityState={{ checked: fullDetachment }}
              onPress={() => {
                triggerHaptic("selection");
                setFullDetachment((prev) => !prev);
              }}
              style={({ pressed }) => [
                styles.checkboxRow,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.checkboxBox,
                  {
                    backgroundColor: fullDetachment
                      ? colors.accentFill
                      : colors.bgSurface,
                    borderColor: fullDetachment
                      ? colors.accentFill
                      : colors.borderInteractive,
                  },
                ]}
              >
                {fullDetachment ? (
                  <Check size={15} color={colors.onAccentFill} strokeWidth={2.6} />
                ) : null}
              </View>
              <View style={styles.flexCol}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Full detachment from all sin (even venial)
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  If detachment is incomplete, the Church grants a{" "}
                  <Text style={{ fontWeight: "700", color: colors.textPrimary }}>
                    Partial Indulgence
                  </Text>{" "}
                  (Norm 20 §4) — never be anxious!
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Preview + Submit */}
          <View style={styles.previewRow}>
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              Recording as:
            </Text>
            {renderStatusBadge(previewStatus)}
          </View>

          <Button
            title="Record Indulgenced Work"
            variant="primary"
            fullWidth
            disabled={!canSubmit}
            loading={isSaving}
            onPress={() => {
              void handleSave();
            }}
          />
        </View>
      </Card>

      {/* History Section */}
      <SectionHeader
        title="Indulgence History"
        subtitle={
          indulgenceRecords.length > 0
            ? `${indulgenceRecords.length} ${
                indulgenceRecords.length === 1 ? "entry" : "entries"
              } recorded`
            : undefined
        }
      />

      {indulgenceRecords.length === 0 ? (
        <EmptyState
          icon={<Sparkles size={28} color={colors.accentPrimary} strokeWidth={1.8} />}
          title="No indulgenced works yet"
          description="Record daily works such as 30 minutes of Eucharistic Adoration, Sacred Scripture reading, the Stations of the Cross, or a family Rosary."
        />
      ) : (
        <View style={styles.historyList}>
          {indulgenceRecords.map((record) => {
            const parsedDate = parseLocalDateOrIso(record.date);
            const dateLabel = parsedDate
              ? format(parsedDate, "MMMM d, yyyy")
              : record.date;

            const recipientLabel =
              record.appliedTo === "deceased_soul"
                ? record.beneficiaryName
                  ? `Suffrage for ${record.beneficiaryName}`
                  : "Suffrage for a Soul in Purgatory"
                : "Applied to Myself";

            return (
              <Card key={record.id} variant="default" padding="md">
                <View style={styles.historyCardBody}>
                  <View style={styles.historyTopRow}>
                    <View style={styles.flexCol}>
                      <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                        {record.workTitle}
                      </Text>
                      <Text style={[type.caption, { color: colors.textSecondary }]}>
                        {dateLabel} · {recipientLabel}
                      </Text>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${record.workTitle}`}
                      onPress={() => {
                        void handleDelete(record.id);
                      }}
                      style={({ pressed }) => [
                        styles.deleteButton,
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

                  <View style={styles.historyBadgeRow}>
                    {renderStatusBadge(record.status)}
                    {record.eucharistReceived ? (
                      <Badge label="Communion" tone="neutral" />
                    ) : null}
                    {record.prayerForPopeSaid ? (
                      <Badge label="Pope's Intentions" tone="neutral" />
                    ) : null}
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusBody: {
    gap: spacing.sm,
  },
  statusTopRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing.xl,
    paddingTop: spacing.md,
    marginTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  statItem: {
    gap: 2,
  },
  formBody: {
    gap: spacing.lg,
  },
  dailyLimitBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  topIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  flexCol: {
    flex: 1,
    gap: 2,
  },
  fieldGroup: {
    gap: spacing.sm,
  },
  dateHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  dateQuickChips: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  dateQuickChip: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  dateStepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    padding: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  dateStepButton: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
    flexShrink: 0,
  },
  dateSelectedLabel: {
    flex: 1,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  workList: {
    gap: spacing.sm,
  },
  workOptionContainer: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    overflow: "hidden",
  },
  workOption: {
    minHeight: layout.minTouchTarget,
    padding: spacing.md,
    gap: spacing.xs,
  },
  workActionBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  prayNowChip: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  workHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  textInput: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  segmentedRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  segmentPill: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  centeredText: {
    textAlign: "center",
  },
  beneficiaryGroup: {
    gap: spacing.sm,
  },
  soulChipsBlock: {
    gap: spacing.xs,
  },
  soulChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  soulChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
    flexShrink: 0,
  },
  popeContainer: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  popeCheckRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.md,
  },
  expandPrayerBtn: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inlinePrayerBox: {
    padding: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  historyList: {
    gap: spacing.sm,
  },
  historyCardBody: {
    gap: spacing.sm,
  },
  historyTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  deleteButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    marginTop: -spacing.xs,
    marginRight: -spacing.xs,
  },
  historyBadgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
});
