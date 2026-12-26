import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { differenceInCalendarDays, format, startOfYear } from "date-fns";
import {
  Activity,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  Plus,
  ScrollText,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { QuickLogSinModal } from "@/components/QuickLogSinModal";
import { Screen } from "@/components/Screen";
import { useAppStore } from "@/context/AppStoreContext";
import type {
  MainTabParamList,
  RootStackParamList,
  TodayStackParamList,
} from "@/navigation/types";
import {
  computeConfessionElapsed,
  computeIndulgenceWindow,
  parseLocalDateOrIso,
} from "@/services/domain";
import { layout, radii, spacing, useTheme } from "@/theme";
import { DAILY_EXAMEN_PROMPTS, getTraditionProfile } from "@/traditions";

type TodayScreenProps = CompositeScreenProps<
  NativeStackScreenProps<TodayStackParamList, "TodayHome">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "TodayTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

export function TodayScreen({ navigation }: TodayScreenProps) {
  const { colors, type } = useTheme();
  const {
    lastConfessionDate,
    sinList,
    penances,
    indulgenceRecords,
    settings,
    hasUnresolvedGraveSin,
    togglePenanceComplete,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [quickLogOpen, setQuickLogOpen] = useState(false);

  const profile = useMemo(
    () => getTraditionProfile(settings.tradition),
    [settings.tradition],
  );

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

  const dailyPrompt = useMemo(() => {
    const now = new Date();
    const dayOfYear = Math.max(0, differenceInCalendarDays(now, startOfYear(now)));
    return DAILY_EXAMEN_PROMPTS[dayOfYear % DAILY_EXAMEN_PROMPTS.length];
  }, []);

  const showEucharisticBanner =
    hasUnresolvedGraveSin &&
    profile.features.showEucharisticAbstentionNotice &&
    !settings.kidModeEnabled;

  const isIndulgenceFeatureEligible =
    settings.tradition === "catholic" &&
    profile.features.showIndulgences &&
    settings.showIndulgences &&
    !settings.kidModeEnabled;

  const showIndulgenceSummaryCard =
    isIndulgenceFeatureEligible &&
    (Boolean(lastConfessionDate) || indulgenceWindow.pendingConfessionCount > 0);

  const showContextualCard =
    pendingPenances.length > 0 || showIndulgenceSummaryCard;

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
      return profile.terminology.sacramentName;
    }
    return `Last recorded ${format(parsed, "MMMM d, yyyy")}`;
  }, [lastConfessionDate, profile.terminology.sacramentName]);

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
            label={settings.kidModeEnabled ? "Kid Mode" : profile.shortName}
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
                  {profile.terminology.eucharisticNoticeTitle ??
                    "Before Receiving Holy Communion"}
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {profile.terminology.eucharisticNoticeBody}
                </Text>
                {profile.terminology.eucharisticNoticeRef ? (
                  <Text style={[type.caption, { color: colors.statusDanger }]}>
                    {profile.terminology.eucharisticNoticeRef}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.pastoralButtonRow}>
              {settings.tradition === "catholic" ? (
                <>
                  <Button
                    title="Act of Spiritual Communion"
                    variant="secondary"
                    size="sm"
                    onPress={() => {
                      triggerHaptic("selection");
                      navigation.navigate("Prayers", {
                        initialPrayerId: "catholic_spiritual_communion",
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
                      navigation.navigate("Prayers", {
                        initialPrayerId: "catholic_perfect_contrition",
                      });
                    }}
                    style={styles.flexButton}
                  />
                </>
              ) : (
                <>
                  <Button
                    title="Prayer Before Confession"
                    variant="secondary"
                    size="sm"
                    onPress={() => {
                      triggerHaptic("selection");
                      navigation.navigate("Prayers", {
                        initialPrayerId: "orthodox_before_confession",
                      });
                    }}
                    style={styles.flexButton}
                  />
                  <Button
                    title="Jesus Prayer"
                    variant="secondary"
                    size="sm"
                    onPress={() => {
                      triggerHaptic("selection");
                      navigation.navigate("Prayers", {
                        initialPrayerId: "orthodox_jesus_prayer",
                      });
                    }}
                    style={styles.flexButton}
                  />
                </>
              )}
            </View>
          </View>
        </Card>
      ) : null}

      {/* Card 2: Contextual Penance & Indulgence Card */}
      {showContextualCard ? (
        <Card variant="default" padding="md">
          <View style={styles.contextualBody}>
            {pendingPenances.length > 0 ? (
              <View style={styles.penanceSection}>
                <View style={styles.penanceHeader}>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    {profile.terminology.penanceLabel}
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
                  {pendingPenances.map((penance) => (
                    <Pressable
                      key={penance.id}
                      accessibilityRole="checkbox"
                      accessibilityLabel={`Mark penance complete: ${penance.description}`}
                      accessibilityState={{ checked: false }}
                      onPress={() => {
                        void handleCompletePenance(penance.id);
                      }}
                      style={({ pressed }) => [
                        styles.penanceRow,
                        {
                          backgroundColor: colors.bgSurfaceSubtle,
                          borderColor: colors.borderSubtle,
                          opacity: pressed ? 0.78 : 1,
                        },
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
                          <Text style={[type.caption, { color: colors.textSecondary }]}>
                            {penance.counselNotes}
                          </Text>
                        ) : null}
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {pendingPenances.length > 0 && showIndulgenceSummaryCard ? (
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
                  styles.indulgenceSummaryRow,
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

      {/* Card 3: Daily Reflection & Quick Actions */}
      <Card variant="subtle" padding="md">
        <View style={styles.reflectionBody}>
          <View style={styles.reflectionLabelRow}>
            <Sun size={15} color={colors.statusGold} strokeWidth={2.2} />
            <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
              Daily Reflection
            </Text>
          </View>

          <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
            “{dailyPrompt}”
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
              title="Daily Examen"
              variant="secondary"
              size="md"
              onPress={() => {
                triggerHaptic("selection");
                navigation.navigate("JournalTab", {
                  screen: "JournalEditor",
                  params: { initialMode: "examen" },
                });
              }}
              icon={<BookOpen size={17} color={colors.textPrimary} strokeWidth={2.1} />}
              style={styles.flexButton}
            />
          </View>
        </View>
      </Card>

      {/* Compact Quick Links Row */}
      <View
        style={[
          styles.linksGroup,
          {
            backgroundColor: colors.bgSurface,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Prayers and Rites"
          onPress={() => {
            triggerHaptic("selection");
            navigation.navigate("Prayers");
          }}
          style={({ pressed }) => [
            styles.linkRow,
            {
              backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
            },
          ]}
        >
          <BookOpen size={19} color={colors.accentPrimary} strokeWidth={2} />
          <View style={styles.flexCol}>
            <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
              Prayers &amp; Rites
            </Text>
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              Acts of Contrition, preparation, and thanksgiving
            </Text>
          </View>
          <ChevronRight size={18} color={colors.textTertiary} strokeWidth={2} />
        </Pressable>

        {!settings.kidModeEnabled ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Habitual Patterns and Temptations"
            onPress={() => {
              triggerHaptic("selection");
              navigation.navigate("Patterns");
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
            <Activity size={19} color={colors.accentPrimary} strokeWidth={2} />
            <View style={styles.flexCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Habitual Patterns &amp; Temptations
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                Private reflection notes and temptation hours
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} strokeWidth={2} />
          </Pressable>
        ) : null}

        {isIndulgenceFeatureEligible && !showIndulgenceSummaryCard ? (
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
        ) : null}
      </View>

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
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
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
  hairline: {
    height: StyleSheet.hairlineWidth,
  },
  indulgenceSummaryRow: {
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
  reflectionLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: spacing.sm,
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
