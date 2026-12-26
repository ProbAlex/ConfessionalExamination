import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { differenceInCalendarDays, format, startOfYear } from "date-fns";
import {
  Activity,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  Moon,
  Plus,
  ScrollText,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  Sunrise,
  Timer,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { QuickLogSinModal } from "@/components/QuickLogSinModal";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { useLiturgicalDay, type LiturgicalColor } from "@/liturgy";
import type {
  MainTabParamList,
  RootStackParamList,
  TodayStackParamList,
} from "@/navigation/types";
import {
  computeConfessionElapsed,
  computeIndulgenceWindow,
  computeNextParishConfessionSlot,
  parseLocalDateOrIso,
} from "@/services/domain";
import { layout, radii, spacing, useTheme } from "@/theme";
import { DAILY_EXAMEN_PROMPTS } from "@/traditions";
import type { PrayerCompanionMode } from "@/types";

type TodayScreenProps = CompositeScreenProps<
  NativeStackScreenProps<TodayStackParamList, "TodayHome">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "TodayTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

function getLiturgicalSwatchColor(
  color: LiturgicalColor,
  scheme: "light" | "dark",
): string {
  switch (color) {
    case "white":
      return scheme === "light" ? "#D4AF37" : "#F3E5AB";
    case "red":
      return scheme === "light" ? "#A32127" : "#E05A5F";
    case "violet":
      return scheme === "light" ? "#5F3478" : "#A77BC4";
    case "rose":
      return scheme === "light" ? "#B85C7A" : "#E38EAA";
    case "green":
      return scheme === "light" ? "#256D41" : "#5BB87D";
    case "black":
      return scheme === "light" ? "#2B2523" : "#7A716C";
  }
}

type PenancePrayerAction =
  | { kind: "companion"; mode: PrayerCompanionMode }
  | { kind: "prayers" };

function resolvePenancePrayerAction(
  description: string,
  isKidMode: boolean,
): PenancePrayerAction | null {
  const lower = description.toLowerCase();
  if (lower.includes("chotki")) {
    return { kind: "companion", mode: "chotki" };
  }
  if (lower.includes("mercy")) {
    return { kind: "companion", mode: "divine_mercy" };
  }
  if (lower.includes("michael") && lower.includes("chaplet")) {
    return { kind: "companion", mode: "st_michael" };
  }
  if (lower.includes("chaplet")) {
    return { kind: "companion", mode: "divine_mercy" };
  }
  if (lower.includes("rosary") || lower.includes("decade")) {
    return { kind: "companion", mode: isKidMode ? "kid_decade" : "rosary" };
  }
  if (lower.includes("psalm")) {
    return { kind: "prayers" };
  }
  return null;
}

export function TodayScreen({ navigation }: TodayScreenProps) {
  const { colors, type } = useTheme();
  const effectiveProfile = useEffectiveProfile();
  const day = useLiturgicalDay();
  const {
    lastConfessionDate,
    sinList,
    penances,
    indulgenceRecords,
    eucharisticFast,
    parishSchedules,
    settings,
    hasUnresolvedGraveSin,
    togglePenanceComplete,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Tick every 30s only when an active Eucharistic Fast countdown is running
  useEffect(() => {
    if (!eucharisticFast) {
      return;
    }
    setNowMs(Date.now());
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => clearInterval(interval);
  }, [eucharisticFast]);

  const elapsed = useMemo(
    () =>
      computeConfessionElapsed(
        lastConfessionDate,
        settings.confessionCadenceDays,
      ),
    [lastConfessionDate, settings.confessionCadenceDays],
  );

  const indulgenceWindow = useMemo(
    () => computeIndulgenceWindow(lastConfessionDate, indulgenceRecords),
    [lastConfessionDate, indulgenceRecords],
  );

  const pendingPenances = useMemo(
    () => penances.filter((penance) => !penance.completed),
    [penances],
  );

  const nextParishSlot = useMemo(
    () =>
      !settings.kidModeEnabled && parishSchedules.length > 0
        ? computeNextParishConfessionSlot(parishSchedules)
        : null,
    [parishSchedules, settings.kidModeEnabled],
  );

  const dailyPromptInfo = useMemo(() => {
    const now = new Date();
    const dayOfYear = Math.max(0, differenceInCalendarDays(now, startOfYear(now)));
    const charismPrompts = effectiveProfile.spirituality?.dailyPrompts;
    if (
      !settings.kidModeEnabled &&
      charismPrompts &&
      charismPrompts.length > 0
    ) {
      return {
        text: charismPrompts[dayOfYear % charismPrompts.length],
        sourceLabel: effectiveProfile.spirituality?.shortName ?? null,
      };
    }
    return {
      text: DAILY_EXAMEN_PROMPTS[dayOfYear % DAILY_EXAMEN_PROMPTS.length],
      sourceLabel: null,
    };
  }, [effectiveProfile.spirituality, settings.kidModeEnabled]);

  const timeOfDayCue = useMemo(() => {
    const hour = new Date(nowMs).getHours();
    if (hour < 11) {
      return {
        hourKey: "morning" as const,
        label: "Morning Offering & Today's Gospel",
        actionTitle: "Morning Offering",
        secondaryLectio: true,
        icon: <Sunrise size={16} color={colors.statusGold} strokeWidth={2.2} />,
      };
    }
    if (hour < 18) {
      const middayTitle = day.isEastertide ? "Regina Caeli" : "The Angelus";
      return {
        hourKey: "midday" as const,
        label: day.isEastertide
          ? "Midday Prayer · Regina Caeli (Eastertide)"
          : "Midday Prayer · The Angelus",
        actionTitle: middayTitle,
        secondaryLectio: false,
        icon: <Sun size={16} color={colors.statusGold} strokeWidth={2.2} />,
      };
    }
    return {
      hourKey: "compline" as const,
      label: "Night Prayer (Compline) & Daily Examen",
      actionTitle: "Night Prayer",
      secondaryLectio: false,
      icon: <Moon size={16} color={colors.accentPrimary} strokeWidth={2.1} />,
    };
  }, [colors.accentPrimary, colors.statusGold, day.isEastertide, nowMs]);

  const fastCountdownSummary = useMemo(() => {
    if (!eucharisticFast) {
      return null;
    }
    const targetDate = parseLocalDateOrIso(eucharisticFast.targetCommunionAt);
    if (!targetDate) {
      return null;
    }
    const remainingMs = targetDate.getTime() - nowMs;
    if (remainingMs <= 0) {
      return {
        isComplete: true,
        subtitle: "Fast complete · Ready for Holy Communion",
      };
    }
    const totalMinutes = Math.ceil(remainingMs / 60_000);
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const durationLabel =
      hrs > 0
        ? mins > 0
          ? `${hrs}h ${mins}m remaining`
          : `${hrs}h remaining`
        : `${mins}m remaining`;
    return {
      isComplete: false,
      subtitle: `${durationLabel} · until ${format(targetDate, "h:mm a")}`,
    };
  }, [eucharisticFast, nowMs]);

  const showEucharisticBanner =
    hasUnresolvedGraveSin &&
    effectiveProfile.features.showEucharisticAbstentionNotice &&
    !settings.kidModeEnabled;

  const isIndulgenceFeatureEligible =
    effectiveProfile.features.supportsIndulgences &&
    settings.showIndulgences &&
    !settings.kidModeEnabled;

  const showIndulgenceSummaryCard =
    isIndulgenceFeatureEligible &&
    (Boolean(lastConfessionDate) || indulgenceWindow.pendingConfessionCount > 0);

  const showFastRow = Boolean(fastCountdownSummary) && !settings.kidModeEnabled;

  const showContextualCard =
    pendingPenances.length > 0 || showFastRow || showIndulgenceSummaryCard;

  const showFastingChip =
    !settings.kidModeEnabled && day.fasting.level !== "none";

  const heroHeadline = useMemo(() => {
    if (!elapsed.hasConfession) {
      return "Begin when you're ready";
    }
    if (elapsed.days === 0) {
      return "Confessed today";
    }
    if (elapsed.days === 1) {
      return "1 day since confession";
    }
    return `${elapsed.days} days since confession`;
  }, [elapsed]);

  const lastDateLabel = useMemo(() => {
    const parsed = parseLocalDateOrIso(lastConfessionDate);
    if (!parsed) {
      return effectiveProfile.terminology.sacramentName;
    }
    return `Last recorded ${format(parsed, "MMMM d, yyyy")}`;
  }, [lastConfessionDate, effectiveProfile.terminology.sacramentName]);

  const statusBadge = useMemo<{
    label: string;
    tone: BadgeTone;
    icon: React.ReactNode;
  }>(() => {
    switch (elapsed.status) {
      case "recent":
        return {
          label: "Recently reconciled",
          tone: "success",
          icon: <CheckCircle2 size={14} color={colors.statusSuccess} strokeWidth={2.2} />,
        };
      case "approaching":
        return {
          label: "Approaching cadence",
          tone: "gold",
          icon: <Clock size={14} color={colors.statusGold} strokeWidth={2.2} />,
        };
      case "consider":
        return {
          label: "Time for renewal",
          tone: "primary",
          icon: <Heart size={14} color={colors.accentPrimary} strokeWidth={2.2} />,
        };
      case "unset":
      default:
        return {
          label: "Ready to begin",
          tone: "neutral",
          icon: <Compass size={14} color={colors.textSecondary} strokeWidth={2.2} />,
        };
    }
  }, [colors, elapsed.status]);

  const handleCompletePenance = async (id: string) => {
    triggerHaptic("success");
    await togglePenanceComplete(id);
    showToast("Penance marked complete");
  };

  const handlePenancePrayNow = (action: PenancePrayerAction) => {
    triggerHaptic("selection");
    if (action.kind === "companion") {
      navigation.navigate("PrayTab", {
        screen: "PrayerCompanion",
        params: { initialMode: action.mode },
      });
    } else {
      navigation.navigate("PrayTab", {
        screen: "Prayers",
      });
    }
  };

  const indulgenceSummarySubtitle = indulgenceWindow.hasRecentConfession
    ? `Active · ~${indulgenceWindow.daysRemaining} ${
        indulgenceWindow.daysRemaining === 1 ? "day" : "days"
      } remaining${
        indulgenceWindow.plenaryEarnedToday ? " · Today's plenary recorded" : ""
      }`
    : indulgenceWindow.pendingConfessionCount > 0
      ? `${indulgenceWindow.pendingConfessionCount} ${
          indulgenceWindow.pendingConfessionCount === 1 ? "work" : "works"
        } pending confession`
      : "Confess within ~20 days of an indulgenced work";

  const showIndulgenceInLinks =
    isIndulgenceFeatureEligible && !showIndulgenceSummaryCard;

  return (
    <Screen edges={["top", "left", "right"]} contentPaddingBottom={spacing.xxl}>
      {/* Top Header Row */}
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <Text
            accessibilityRole="header"
            style={[type.displayTitle, { color: colors.textPrimary }]}
          >
            Confessitron
          </Text>
          <Badge
            label={
              settings.kidModeEnabled
                ? "Kid Mode"
                : effectiveProfile.rite.shortName
            }
            tone={settings.kidModeEnabled ? "gold" : "primary"}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Settings"
          onPress={() => {
            triggerHaptic("selection");
            navigation.navigate("Settings");
          }}
          style={({ pressed }) => [
            styles.settingsButton,
            {
              backgroundColor: pressed ? colors.bgSurfaceSubtle : colors.bgSurface,
              borderColor: colors.borderSubtle,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <Settings size={20} color={colors.textPrimary} strokeWidth={2} />
        </Pressable>
      </View>

      {/* Compact Tappable Liturgical Day Strip */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Today's liturgy: ${day.title}, ${day.seasonName}${
          showFastingChip ? `. ${day.fasting.label}` : ""
        }. Opens Liturgy & Devotions.`}
        onPress={() => {
          triggerHaptic("selection");
          navigation.navigate("PrayTab", {
            screen: "PrayHub",
            params: { initialSegment: "liturgy" },
          });
        }}
        style={({ pressed }) => [
          styles.liturgicalStrip,
          {
            backgroundColor: pressed ? colors.bgSurfaceSubtle : colors.bgSurface,
            borderColor: colors.borderSubtle,
            opacity: pressed ? 0.82 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.liturgicalDot,
            {
              backgroundColor: getLiturgicalSwatchColor(day.color, colors.scheme),
              borderColor: colors.borderInteractive,
            },
          ]}
        />
        <View style={styles.liturgicalTextCol}>
          <Text
            numberOfLines={1}
            style={[type.subhead, { color: colors.textPrimary, fontWeight: "600" }]}
          >
            {day.title}
          </Text>
          <Text
            numberOfLines={1}
            style={[type.caption, { color: colors.textSecondary }]}
          >
            {day.seasonName}
          </Text>
        </View>

        {showFastingChip ? (
          <Badge
            label={day.fasting.label}
            tone={day.fasting.isBindingObligation ? "warning" : "neutral"}
          />
        ) : null}

        <ChevronRight size={16} color={colors.textTertiary} strokeWidth={2} />
      </Pressable>

      {/* Card 1: Confession Cadence Hero Card */}
      <Card variant="default" padding="lg">
        <View style={styles.heroBody}>
          <Badge
            label={statusBadge.label}
            tone={statusBadge.tone}
            icon={statusBadge.icon}
          />

          <View style={styles.heroTextGroup}>
            <Text
              accessibilityRole="header"
              style={[type.screenTitle, { color: colors.textPrimary }]}
            >
              {heroHeadline}
            </Text>
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {lastDateLabel}
            </Text>
          </View>

          {sinList.length > 0 ? (
            <View style={styles.heroActions}>
              <Button
                title={`Enter Booth Mode (${sinList.length})`}
                variant="primary"
                size="lg"
                fullWidth
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("BoothMode");
                }}
                icon={
                  <ScrollText
                    size={19}
                    color={colors.onAccentFill}
                    strokeWidth={2.2}
                  />
                }
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View Confession List"
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("ConfessTab", { screen: "ConfessHome" });
                }}
                style={({ pressed }) => [
                  styles.secondaryLink,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                  View Confession List
                </Text>
                <ChevronRight
                  size={18}
                  color={colors.accentPrimary}
                  strokeWidth={2.2}
                />
              </Pressable>
            </View>
          ) : (
            <Button
              title="Begin Examination"
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => {
                triggerHaptic("light");
                navigation.navigate("ExamineTab", { screen: "ExamineHub" });
              }}
              icon={
                <Compass size={19} color={colors.onAccentFill} strokeWidth={2.2} />
              }
            />
          )}

          {nextParishSlot ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Next Parish Confession: ${nextParishSlot.summaryLabel}. Manage parish schedule.`}
              onPress={() => {
                triggerHaptic("selection");
                navigation.navigate("ParishSchedule");
              }}
              style={({ pressed }) => [
                styles.parishSubline,
                {
                  borderTopColor: colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Calendar size={14} color={colors.accentPrimary} strokeWidth={2.1} />
              <Text
                numberOfLines={1}
                style={[
                  type.caption,
                  styles.flexCol,
                  { color: colors.textSecondary },
                ]}
              >
                Next Parish Confession:{" "}
                <Text style={{ color: colors.textPrimary, fontWeight: "700" }}>
                  {nextParishSlot.summaryLabel}
                </Text>
              </Text>
              <ChevronRight size={15} color={colors.textTertiary} strokeWidth={2} />
            </Pressable>
          ) : null}
        </View>
      </Card>

      {/* Conditional Pastoral Banner (Eucharistic Abstention Notice) */}
      {showEucharisticBanner ? (
        <Card variant="tintedDanger" padding="md">
          <View style={styles.pastoralBody}>
            <View style={styles.rowStart}>
              <ShieldAlert
                size={20}
                color={colors.statusDanger}
                strokeWidth={2.2}
                style={styles.topIcon}
              />
              <View style={styles.flexCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  {effectiveProfile.terminology.eucharisticNoticeTitle ??
                    "Before Receiving Holy Communion"}
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {effectiveProfile.terminology.eucharisticNoticeBody}
                </Text>
                {effectiveProfile.terminology.eucharisticNoticeRef ? (
                  <Text style={[type.caption, { color: colors.statusDanger }]}>
                    {effectiveProfile.terminology.eucharisticNoticeRef}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.pastoralButtonRow}>
              <Button
                title="Act of Spiritual Communion"
                variant="secondary"
                size="sm"
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("PrayTab", {
                    screen: "Prayers",
                    params: { initialPrayerId: "catholic_spiritual_communion" },
                  });
                }}
                style={styles.flexButton}
              />
              <Button
                title="Perfect Contrition"
                variant="secondary"
                size="sm"
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("PrayTab", {
                    screen: "Prayers",
                    params: { initialPrayerId: "catholic_perfect_contrition" },
                  });
                }}
                style={styles.flexButton}
              />
            </View>
          </View>
        </Card>
      ) : null}

      {/* Card 2: Contextual Active Card (Penances, Eucharistic Fast, Indulgences) */}
      {showContextualCard ? (
        <Card variant="default" padding="md">
          <View style={styles.contextualBody}>
            {pendingPenances.length > 0 ? (
              <View style={styles.penanceSection}>
                <View style={styles.penanceHeader}>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    {effectiveProfile.terminology.penanceLabel}
                  </Text>
                  <Badge
                    label={`${pendingPenances.length} pending`}
                    tone="warning"
                  />
                </View>

                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Absolution is already complete; fulfill your penance with gratitude.
                </Text>

                <View style={styles.penanceList}>
                  {pendingPenances.map((penance) => {
                    const prayAction = resolvePenancePrayerAction(
                      penance.description,
                      settings.kidModeEnabled,
                    );
                    return (
                      <View
                        key={penance.id}
                        style={[
                          styles.penanceRow,
                          {
                            backgroundColor: colors.bgSurfaceSubtle,
                            borderColor: colors.borderSubtle,
                          },
                        ]}
                      >
                        <Pressable
                          accessibilityRole="checkbox"
                          accessibilityLabel={`Mark penance complete: ${penance.description}`}
                          accessibilityState={{ checked: false }}
                          onPress={() => {
                            void handleCompletePenance(penance.id);
                          }}
                          style={({ pressed }) => [
                            styles.penanceCheckTap,
                            { opacity: pressed ? 0.72 : 1 },
                          ]}
                        >
                          <View
                            style={[
                              styles.penanceCheck,
                              {
                                borderColor: colors.borderInteractive,
                                backgroundColor: colors.bgSurface,
                              },
                            ]}
                          >
                            <Check
                              size={14}
                              color={colors.textTertiary}
                              strokeWidth={2.2}
                            />
                          </View>
                          <View style={styles.flexCol}>
                            <Text style={[type.body, { color: colors.textPrimary }]}>
                              {penance.description}
                            </Text>
                            {penance.counselNotes ? (
                              <Text
                                style={[
                                  type.caption,
                                  { color: colors.textSecondary },
                                ]}
                              >
                                {penance.counselNotes}
                              </Text>
                            ) : null}
                          </View>
                        </Pressable>

                        {prayAction ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Pray now for penance: ${penance.description}`}
                            onPress={() => handlePenancePrayNow(prayAction)}
                            style={({ pressed }) => [
                              styles.prayNowPill,
                              {
                                backgroundColor: colors.bgTintPrimary,
                                borderColor: colors.accentPrimary,
                                opacity: pressed ? 0.78 : 1,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                type.caption,
                                { color: colors.accentPrimary, fontWeight: "700" },
                              ]}
                            >
                              Pray Now
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {pendingPenances.length > 0 && showFastRow ? (
              <View
                style={[styles.hairline, { backgroundColor: colors.borderSubtle }]}
              />
            ) : null}

            {showFastRow && fastCountdownSummary ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Eucharistic Fast. ${fastCountdownSummary.subtitle}`}
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("PrayTab", {
                    screen: "PrayHub",
                    params: { initialSegment: "liturgy" },
                  });
                }}
                style={({ pressed }) => [
                  styles.contextualRowLink,
                  { opacity: pressed ? 0.74 : 1 },
                ]}
              >
                <View
                  style={[
                    styles.iconMedallion,
                    {
                      backgroundColor: fastCountdownSummary.isComplete
                        ? colors.bgTintSuccess
                        : colors.bgTintPrimary,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Timer
                    size={18}
                    color={
                      fastCountdownSummary.isComplete
                        ? colors.statusSuccess
                        : colors.accentPrimary
                    }
                    strokeWidth={2.1}
                  />
                </View>

                <View style={styles.flexCol}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Eucharistic Fast
                  </Text>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {fastCountdownSummary.subtitle}
                  </Text>
                </View>

                <ChevronRight
                  size={18}
                  color={colors.textTertiary}
                  strokeWidth={2}
                />
              </Pressable>
            ) : null}

            {(pendingPenances.length > 0 || showFastRow) &&
            showIndulgenceSummaryCard ? (
              <View
                style={[styles.hairline, { backgroundColor: colors.borderSubtle }]}
              />
            ) : null}

            {showIndulgenceSummaryCard ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Plenary Indulgence Window. ${indulgenceSummarySubtitle}`}
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("Indulgences");
                }}
                style={({ pressed }) => [
                  styles.contextualRowLink,
                  { opacity: pressed ? 0.74 : 1 },
                ]}
              >
                <View
                  style={[
                    styles.iconMedallion,
                    {
                      backgroundColor: colors.bgTintGold,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Sparkles size={18} color={colors.statusGold} strokeWidth={2.1} />
                </View>

                <View style={styles.flexCol}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Plenary Indulgence Window
                  </Text>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {indulgenceSummarySubtitle}
                  </Text>
                </View>

                <ChevronRight
                  size={18}
                  color={colors.textTertiary}
                  strokeWidth={2}
                />
              </Pressable>
            ) : null}
          </View>
        </Card>
      ) : null}

      {/* Card 3: Time-of-Day Rhythm & Reflection Card */}
      <Card variant="subtle" padding="md">
        <View style={styles.reflectionBody}>
          {/* Time-of-Day Catholic Hour Cue */}
          {!settings.kidModeEnabled ? (
            <View style={styles.hourCueContainer}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${timeOfDayCue.label}. Open Daily Office.`}
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("PrayTab", {
                    screen: "DailyOffice",
                    params: { initialHour: timeOfDayCue.hourKey },
                  });
                }}
                style={({ pressed }) => [
                  styles.hourCueRow,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                {timeOfDayCue.icon}
                <Text
                  numberOfLines={1}
                  style={[
                    type.subhead,
                    styles.flexCol,
                    { color: colors.textPrimary, fontWeight: "600" },
                  ]}
                >
                  {timeOfDayCue.label}
                </Text>
                <ChevronRight
                  size={16}
                  color={colors.textTertiary}
                  strokeWidth={2}
                />
              </Pressable>

              {timeOfDayCue.secondaryLectio ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pray Lectio Divina with Today's Gospel"
                  onPress={() => {
                    triggerHaptic("selection");
                    navigation.navigate("PrayTab", {
                      screen: "LectioDivina",
                      params: { dateKey: day.dateKey },
                    });
                  }}
                  style={({ pressed }) => [
                    styles.lectioMiniLink,
                    { opacity: pressed ? 0.72 : 1 },
                  ]}
                >
                  <BookOpen
                    size={14}
                    color={colors.accentPrimary}
                    strokeWidth={2.1}
                  />
                  <Text
                    style={[
                      type.caption,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    Open Today's Gospel in Lectio Divina
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          <View style={styles.reflectionHeaderRow}>
            <View style={styles.reflectionLabelRow}>
              <Sun size={15} color={colors.statusGold} strokeWidth={2.2} />
              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                {dailyPromptInfo.sourceLabel
                  ? `${dailyPromptInfo.sourceLabel} Reflection`
                  : "Daily Reflection"}
              </Text>
            </View>

            {/* Subtle "Need Peace?" Pill opening Calm Anchor */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                settings.kidModeEnabled
                  ? "Calm Down and Talk to Jesus"
                  : "Need Peace? Open Calm Anchor"
              }
              onPress={() => {
                triggerHaptic("light");
                navigation.navigate("CalmAnchor");
              }}
              style={({ pressed }) => [
                styles.needPeacePill,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderInteractive,
                  opacity: pressed ? 0.76 : 1,
                },
              ]}
            >
              <Shield size={13} color={colors.accentPrimary} strokeWidth={2.2} />
              <Text
                style={[
                  type.caption,
                  { color: colors.accentPrimary, fontWeight: "700" },
                ]}
              >
                Need Peace?
              </Text>
            </Pressable>
          </View>

          <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
            “{dailyPromptInfo.text}”
          </Text>

          <View style={styles.quickActionsRow}>
            <Button
              title="Quick Log Sin"
              variant="secondary"
              size="md"
              onPress={() => {
                triggerHaptic("selection");
                setQuickLogOpen(true);
              }}
              icon={<Plus size={17} color={colors.textPrimary} strokeWidth={2.2} />}
              style={styles.flexButton}
            />
            <Button
              title={settings.kidModeEnabled ? "Goodnight Examen" : "Daily Examen"}
              variant="secondary"
              size="md"
              onPress={() => {
                triggerHaptic("selection");
                if (settings.kidModeEnabled) {
                  navigation.navigate("PrayTab", {
                    screen: "KidGoodnightExamen",
                  });
                } else {
                  navigation.navigate("JournalTab", {
                    screen: "JournalEditor",
                    params: { initialMode: "examen" },
                  });
                }
              }}
              icon={<BookOpen size={17} color={colors.textPrimary} strokeWidth={2.1} />}
              style={styles.flexButton}
            />
          </View>
        </View>
      </Card>

      {/* Compact Links Group (Strictly <=3 rows for Adult; Single warm shortcut card for Kid Mode) */}
      {settings.kidModeEnabled ? (
        <Card
          variant="tintedGold"
          padding="md"
          onPress={() => {
            triggerHaptic("selection");
            navigation.navigate("PrayTab", {
              screen: "PrayHub",
            });
          }}
          accessibilityLabel="Open Pray Tab: Feast of the Day, 1-Decade Rosary, and Goodnight Examen"
        >
          <View style={styles.kidShortcutRow}>
            <View
              style={[
                styles.iconMedallion,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Sparkles size={20} color={colors.statusGold} strokeWidth={2.1} />
            </View>
            <View style={styles.flexCol}>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                Pray with Jesus &amp; Mary
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Feast of the Day, 1-Decade Rosary &amp; Goodnight Examen
              </Text>
            </View>
            <ChevronRight size={20} color={colors.statusGold} strokeWidth={2.2} />
          </View>
        </Card>
      ) : (
        <View
          style={[
            styles.linksGroup,
            {
              backgroundColor: colors.bgSurface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          {/* Row 1: Virtue Focus & Patterns */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Virtue Focus and Patterns"
            onPress={() => {
              triggerHaptic("selection");
              navigation.navigate("Patterns");
            }}
            style={({ pressed }) => [
              styles.linkRow,
              {
                backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
              },
            ]}
          >
            <Activity size={19} color={colors.accentPrimary} strokeWidth={2} />
            <View style={styles.flexCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Virtue Focus &amp; Patterns
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                Particular Examen, private notes, and temptation hours
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} strokeWidth={2} />
          </Pressable>

          {/* Row 2: Prayer Intentions & Novenas */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Prayer Intentions and Novenas"
            onPress={() => {
              triggerHaptic("selection");
              navigation.navigate("PrayerIntentions");
            }}
            style={({ pressed }) => [
              styles.linkRow,
              styles.linkRowBorder,
              {
                borderTopColor: colors.borderSubtle,
                backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
              },
            ]}
          >
            <Heart size={19} color={colors.accentPrimary} strokeWidth={2} />
            <View style={styles.flexCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Prayer Intentions &amp; Novenas
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                Living, Holy Souls in Purgatory, and 9-day novenas
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} strokeWidth={2} />
          </Pressable>

          {/* Row 3: Plenary Indulgences (if eligible & not in Card 2) OR Parish Confession Times */}
          {showIndulgenceInLinks ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Plenary Indulgences"
              onPress={() => {
                triggerHaptic("selection");
                navigation.navigate("Indulgences");
              }}
              style={({ pressed }) => [
                styles.linkRow,
                styles.linkRowBorder,
                {
                  borderTopColor: colors.borderSubtle,
                  backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                },
              ]}
            >
              <Sparkles size={19} color={colors.statusGold} strokeWidth={2} />
              <View style={styles.flexCol}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Plenary Indulgences
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Track daily works and the ~20-day confession window
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textTertiary} strokeWidth={2} />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Parish Confession Times"
              onPress={() => {
                triggerHaptic("selection");
                navigation.navigate("ParishSchedule");
              }}
              style={({ pressed }) => [
                styles.linkRow,
                styles.linkRowBorder,
                {
                  borderTopColor: colors.borderSubtle,
                  backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                },
              ]}
            >
              <Calendar size={19} color={colors.accentPrimary} strokeWidth={2} />
              <View style={styles.flexCol}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Parish Confession Times
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Local-only weekly schedule and discreet reminders
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textTertiary} strokeWidth={2} />
            </Pressable>
          )}
        </View>
      )}

      <QuickLogSinModal
        visible={quickLogOpen}
        onClose={() => setQuickLogOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  brandRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  settingsButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  liturgicalStrip: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  liturgicalDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    flexShrink: 0,
  },
  liturgicalTextCol: {
    flex: 1,
    gap: 1,
  },
  heroBody: {
    gap: spacing.md,
  },
  heroTextGroup: {
    gap: spacing.xs,
  },
  heroActions: {
    gap: spacing.xs,
  },
  secondaryLink: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  parishSubline: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  pastoralBody: {
    gap: spacing.md,
  },
  rowStart: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  topIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  flexCol: {
    flex: 1,
    gap: 2,
  },
  pastoralButtonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  flexButton: {
    flex: 1,
    minWidth: 140,
  },
  contextualBody: {
    gap: spacing.md,
  },
  penanceSection: {
    gap: spacing.sm,
  },
  penanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  penanceList: {
    gap: spacing.sm,
  },
  penanceRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  penanceCheckTap: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  penanceCheck: {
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
  prayNowPill: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
  },
  contextualRowLink: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  iconMedallion: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  reflectionBody: {
    gap: spacing.md,
  },
  hourCueContainer: {
    gap: spacing.xs,
  },
  hourCueRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  lectioMiniLink: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  reflectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  reflectionLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 1,
  },
  needPeacePill: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexShrink: 0,
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  kidShortcutRow: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  linksGroup: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  linkRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  linkRowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
