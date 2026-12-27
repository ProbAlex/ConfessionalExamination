import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { differenceInCalendarDays, format, startOfYear } from "date-fns";
import {
  Activity,
  Bell,
  BookHeart,
  BookOpen,
  Bookmark,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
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
  Sunset,
  Timer,
  UtensilsCrossed,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DevotionScheduleModal } from "@/components/DevotionScheduleModal";
import { QuickLogSinModal } from "@/components/QuickLogSinModal";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import {
  computeEucharisticFastStatus,
  useLiturgicalDay,
  type LiturgicalColor,
} from "@/liturgy";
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
  resolvePenancePrayTarget,
  type PenancePrayTarget,
} from "@/services/domain";
import { layout, radii, spacing, useTheme } from "@/theme";
import { DAILY_EXAMEN_PROMPTS } from "@/traditions";
import type {
  BookmarkedDevotion,
  CanonicalHourId,
  PrayerCompanionMode,
} from "@/types";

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
    bookmarkedDevotions,
    settings,
    hasUnresolvedGraveSin,
    togglePenanceComplete,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] =
    useState<BookmarkedDevotion | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Tick every 30s when an active Eucharistic Fast is running (or every 60s for hour cues)
  useEffect(() => {
    setNowMs(Date.now());
    const interval = setInterval(
      () => {
        setNowMs(Date.now());
      },
      eucharisticFast ? 30_000 : 60_000,
    );
    return () => clearInterval(interval);
  }, [eucharisticFast]);

  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);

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
      !settings.kidModeEnabled
        ? computeNextParishConfessionSlot(parishSchedules, nowDate, "confession")
        : null,
    [parishSchedules, nowDate, settings.kidModeEnabled],
  );

  const fastStatus = useMemo(
    () => computeEucharisticFastStatus(eucharisticFast, nowDate),
    [eucharisticFast, nowDate],
  );

  const dailyPromptInfo = useMemo(() => {
    const [year, month, dayOfMonth] = day.dateKey.split("-").map(Number);
    const refDate =
      year && month && dayOfMonth
        ? new Date(year, month - 1, dayOfMonth, 12, 0, 0, 0)
        : new Date();
    const dayOfYear = Math.max(
      0,
      differenceInCalendarDays(refDate, startOfYear(refDate)),
    );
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
  }, [day.dateKey, effectiveProfile.spirituality, settings.kidModeEnabled]);

  const timeOfDayCue = useMemo(() => {
    const hour = nowDate.getHours();
    if (hour < 11) {
      return {
        hourKey: "lauds" as CanonicalHourId,
        label: "Morning Prayer (Lauds)",
        icon: <Sunrise size={16} color={colors.statusGold} strokeWidth={2.2} />,
      };
    }
    if (hour < 16) {
      return {
        hourKey: (hour < 14 ? "sext" : "none") as CanonicalHourId,
        label: "Daytime Hour (Sext / None)",
        icon: <Sun size={16} color={colors.statusGold} strokeWidth={2.2} />,
      };
    }
    if (hour < 20) {
      return {
        hourKey: "vespers" as CanonicalHourId,
        label: "Evening Prayer (Vespers)",
        icon: <Sunset size={16} color={colors.statusWarning} strokeWidth={2.2} />,
      };
    }
    return {
      hourKey: "compline" as CanonicalHourId,
      label: "Night Prayer (Compline)",
      icon: <Moon size={16} color={colors.accentPrimary} strokeWidth={2.1} />,
    };
  }, [colors.accentPrimary, colors.statusGold, colors.statusWarning, nowDate]);

  const fastCountdownSummary = useMemo(() => {
    if (!eucharisticFast || !fastStatus.active) {
      return null;
    }
    if (fastStatus.phase === "complete") {
      return {
        badge: "Complete",
        isComplete: true,
        tone: "success" as BadgeTone,
        subtitle: "Fast complete · Ready for Holy Communion",
      };
    }
    if (fastStatus.phase === "before_fast") {
      const startDate = new Date(
        eucharisticFast.fastStartAt || eucharisticFast.startedAt,
      );
      return {
        badge: `Begins ${format(startDate, "h:mm a")}`,
        isComplete: false,
        tone: "gold" as BadgeTone,
        subtitle: `${fastStatus.headline} · Begin at ${format(startDate, "h:mm a")}`,
      };
    }
    const targetDate = parseLocalDateOrIso(eucharisticFast.targetCommunionAt);
    const hrs = Math.floor(fastStatus.remainingMinutes / 60);
    const mins = fastStatus.remainingMinutes % 60;
    const shortBadge =
      hrs > 0 ? `${hrs}h ${mins}m left` : `${Math.max(1, mins)}m left`;
    return {
      badge: shortBadge,
      isComplete: false,
      tone: "primary" as BadgeTone,
      subtitle: targetDate
        ? `${fastStatus.headline} · until ${format(targetDate, "h:mm a")}`
        : fastStatus.headline,
    };
  }, [eucharisticFast, fastStatus]);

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
    showToast("Penance marked complete", () => {
      void togglePenanceComplete(id);
    });
  };

  const handlePenancePrayNow = (target: PenancePrayTarget) => {
    triggerHaptic("selection");
    switch (target.screen) {
      case "PrayerCompanion":
        navigation.navigate("PrayTab", {
          screen: "PrayerCompanion",
          params: { initialMode: target.params.mode },
          initial: false,
        });
        break;
      case "StationsOfTheCross":
        navigation.navigate("PrayTab", {
          screen: "StationsOfTheCross",
          initial: false,
        });
        break;
      case "DailyOffice":
        navigation.navigate("PrayTab", {
          screen: "DailyOffice",
          params: target.params,
          initial: false,
        });
        break;
      case "LectioDivina":
        navigation.navigate("PrayTab", {
          screen: "LectioDivina",
          params: { dateKey: day.dateKey },
          initial: false,
        });
        break;
      case "Prayers":
        navigation.navigate("PrayTab", {
          screen: "Prayers",
          params: target.params,
          initial: false,
        });
        break;
    }
  };

  const handleOpenBookmark = (item: BookmarkedDevotion) => {
    triggerHaptic("selection");
    switch (item.kind) {
      case "chaplet":
        navigation.navigate("PrayTab", {
          screen: "PrayerCompanion",
          params: { initialMode: item.targetId as PrayerCompanionMode },
          initial: false,
        });
        break;
      case "prayer":
        navigation.navigate("PrayTab", {
          screen: "Prayers",
          params: { initialPrayerId: item.targetId },
          initial: false,
        });
        break;
      case "hour":
        navigation.navigate("PrayTab", {
          screen: "DailyOffice",
          params: { initialHour: item.targetId as CanonicalHourId },
          initial: false,
        });
        break;
      case "stations":
        navigation.navigate("PrayTab", {
          screen: "StationsOfTheCross",
          initial: false,
        });
        break;
      case "lectio":
        navigation.navigate("PrayTab", {
          screen: "LectioDivina",
          params: { dateKey: day.dateKey },
          initial: false,
        });
        break;
      case "liturgy":
        navigation.navigate("PrayTab", {
          screen: "LiturgyFollowAlong",
          params: { dateKey: day.dateKey },
          initial: false,
        });
        break;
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

  const liturgicalAccent = getLiturgicalSwatchColor(day.color, colors.scheme);
  const followMassLabel =
    effectiveProfile.canonicalCode === "cceo_1990"
      ? effectiveProfile.rite.eucharisticLiturgyName
      : "Follow Mass";

  const quickAccessTiles: ReadonlyArray<{
    id: string;
    title: string;
    subtitle: string;
    badge?: string;
    badgeTone?: BadgeTone;
    icon: React.ReactNode;
    iconBg: string;
    onPress: () => void;
  }> = [
    {
      id: "prayers",
      title: "Prayers & Litanies",
      subtitle: "Catholic prayers & rites",
      icon: <BookOpen size={20} color={colors.accentPrimary} strokeWidth={2.1} />,
      iconBg: colors.bgTintPrimary,
      onPress: () => {
        triggerHaptic("selection");
        navigation.navigate("PrayTab", {
          screen: "Prayers",
          initial: false,
        });
      },
    },
    {
      id: "chaplets",
      title: "Chaplets & Rosary",
      subtitle: "18 guided chaplets",
      icon: <CircleDot size={20} color={colors.accentPrimary} strokeWidth={2.1} />,
      iconBg: colors.bgTintPrimary,
      onPress: () => {
        triggerHaptic("selection");
        navigation.navigate("PrayTab", {
          screen: "PrayerCompanion",
          params: { openDirectory: true, openDirectoryToken: Date.now() },
          initial: false,
        });
      },
    },
    {
      id: "fasting",
      title: "Fasting & Mass Fast",
      subtitle: fastCountdownSummary ? fastCountdownSummary.badge : "Plan backward",
      badge: fastCountdownSummary ? fastCountdownSummary.badge : undefined,
      badgeTone: fastCountdownSummary?.tone,
      icon: fastCountdownSummary ? (
        <Timer
          size={20}
          color={
            fastCountdownSummary.isComplete
              ? colors.statusSuccess
              : colors.accentPrimary
          }
          strokeWidth={2.1}
        />
      ) : (
        <UtensilsCrossed size={19} color={colors.statusWarning} strokeWidth={2.1} />
      ),
      iconBg: fastCountdownSummary
        ? fastCountdownSummary.isComplete
          ? colors.bgTintSuccess
          : colors.bgTintPrimary
        : colors.bgTintWarning,
      onPress: () => {
        triggerHaptic("selection");
        navigation.navigate("PrayTab", {
          screen: "FastingCompanion",
          initial: false,
        });
      },
    },
    isIndulgenceFeatureEligible
      ? {
          id: "indulgences",
          title: "Plenary Indulgences",
          subtitle: "20-day window",
          icon: <Sparkles size={20} color={colors.statusGold} strokeWidth={2.1} />,
          iconBg: colors.bgTintGold,
          onPress: () => {
            triggerHaptic("selection");
            navigation.navigate("Indulgences");
          },
        }
      : {
          id: "hours",
          title: "Hours & Angelus",
          subtitle: "Lauds to Compline",
          icon: <Sunrise size={20} color={colors.statusGold} strokeWidth={2.1} />,
          iconBg: colors.bgTintGold,
          onPress: () => {
            triggerHaptic("selection");
            navigation.navigate("PrayTab", {
              screen: "DailyOffice",
              initial: false,
            });
          },
        },
    {
      id: "patterns",
      title: "Virtue & Patterns",
      subtitle: "Particular Examen",
      icon: <Activity size={20} color={colors.accentPrimary} strokeWidth={2.1} />,
      iconBg: colors.bgSurfaceSubtle,
      onPress: () => {
        triggerHaptic("selection");
        navigation.navigate("Patterns");
      },
    },
    {
      id: "intentions",
      title: "Intentions & Novenas",
      subtitle: "Living & Holy Souls",
      icon: <Heart size={20} color={colors.statusDanger} strokeWidth={2.1} />,
      iconBg: colors.bgTintDanger,
      onPress: () => {
        triggerHaptic("selection");
        navigation.navigate("PrayerIntentions");
      },
    },
  ];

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

        <View style={styles.headerActions}>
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
              styles.headerPeacePill,
              {
                backgroundColor: pressed ? colors.bgSurfaceSubtle : colors.bgTintPrimary,
                borderColor: colors.borderInteractive,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Shield size={15} color={colors.accentPrimary} strokeWidth={2.2} />
            <Text
              numberOfLines={1}
              style={[
                type.caption,
                { color: colors.accentPrimary, fontWeight: "700" },
              ]}
            >
              Need Peace?
            </Text>
          </Pressable>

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
      </View>

      {/* Today's Liturgical Day & Calendar Card */}
      {settings.kidModeEnabled ? (
        <Card
          padding="md"
          style={styles.liturgicalCard}
          onPress={() => {
            triggerHaptic("selection");
            navigation.navigate("PrayTab", {
              screen: "LiturgicalCalendar",
              params: { initialDateKey: day.dateKey },
              initial: false,
            });
          }}
          accessibilityLabel={`Today's feast: ${day.title}. Open Church Calendar.`}
        >
          <View
            style={[
              styles.liturgicalAccentBar,
              { backgroundColor: liturgicalAccent },
            ]}
          />
          <View style={styles.liturgicalCardBody}>
            <Text style={[type.badge, { color: colors.textSecondary }]}>
              {day.seasonName.toUpperCase()}
            </Text>
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              {day.title}
            </Text>
            <View style={styles.kidCalendarLink}>
              <CalendarDays size={16} color={colors.accentPrimary} />
              <Text style={[type.subhead, { color: colors.accentPrimary, fontWeight: "700" }]}>
                See Church Calendar
              </Text>
            </View>
          </View>
        </Card>
      ) : (
        <Card padding="lg" style={styles.liturgicalCard}>
          <View
            style={[
              styles.liturgicalAccentBar,
              { backgroundColor: liturgicalAccent },
            ]}
          />
          <View style={styles.liturgicalCardBody}>
            <View style={styles.liturgicalMetaRow}>
              <View style={styles.liturgicalTextCol}>
                <Text
                  numberOfLines={2}
                  style={[type.cardTitle, { color: colors.textPrimary }]}
                >
                  {day.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[type.caption, { color: colors.textSecondary }]}
                >
                  {day.seasonName} · {format(nowDate, "EEEE, MMM d")}
                </Text>
              </View>

              {day.fasting.level !== "none" ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Fasting rule: ${day.fasting.label}. Open Fasting Companion.`}
                  onPress={() => {
                    triggerHaptic("selection");
                    navigation.navigate("PrayTab", {
                      screen: "FastingCompanion",
                      initial: false,
                    });
                  }}
                  style={({ pressed }) => [
                    styles.fastingPillTap,
                    { opacity: pressed ? 0.72 : 1 },
                  ]}
                >
                  <Badge
                    label={day.fasting.label}
                    tone={day.fasting.isBindingObligation ? "warning" : "neutral"}
                  />
                </Pressable>
              ) : null}
            </View>

            <View style={styles.liturgicalButtonsRow}>
              <Button
                title="Liturgical Calendar"
                variant="secondary"
                size="sm"
                style={styles.flexButton}
                icon={
                  <CalendarDays
                    size={16}
                    color={colors.textPrimary}
                    strokeWidth={2.1}
                  />
                }
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("PrayTab", {
                    screen: "LiturgicalCalendar",
                    params: { initialDateKey: day.dateKey },
                    initial: false,
                  });
                }}
              />
              <Button
                title={followMassLabel}
                variant="primary"
                size="sm"
                style={styles.flexButton}
                icon={
                  <BookOpen
                    size={16}
                    color={colors.onAccentFill}
                    strokeWidth={2.1}
                  />
                }
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("PrayTab", {
                    screen: "LiturgyFollowAlong",
                    params: { dateKey: day.dateKey },
                    initial: false,
                  });
                }}
              />
            </View>
          </View>
        </Card>
      )}

      {/* Active Eucharistic Fast Live Countdown Strip (Elevated Above-the-Fold) */}
      {showFastRow && fastCountdownSummary ? (
        <Card
          variant={fastCountdownSummary.isComplete ? "tintedSuccess" : "tintedPrimary"}
          padding="md"
          onPress={() => {
            triggerHaptic("selection");
            navigation.navigate("PrayTab", {
              screen: "FastingCompanion",
              initial: false,
            });
          }}
          accessibilityLabel={`Eucharistic Fast. ${fastCountdownSummary.subtitle}. Open Fasting Companion.`}
        >
          <View style={styles.fastStripRow}>
            <View
              style={[
                styles.iconMedallion,
                {
                  backgroundColor: colors.bgSurface,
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
                strokeWidth={2.2}
              />
            </View>
            <View style={styles.flexCol}>
              <View style={styles.fastStripHeaderRow}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Eucharistic Fast
                </Text>
                <Badge
                  label={fastCountdownSummary.badge}
                  tone={fastCountdownSummary.tone}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[type.caption, { color: colors.textSecondary }]}
              >
                {fastCountdownSummary.subtitle}
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} strokeWidth={2} />
          </View>
        </Card>
      ) : null}

      {/* Confession Cadence Hero Card */}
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

          {/* Parish Confession link row — ALWAYS shown for adults */}
          {!settings.kidModeEnabled ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                nextParishSlot
                  ? `Next Parish Confession: ${nextParishSlot.summaryLabel}. Manage parish schedule.`
                  : "Add your parish Confession and Mass times."
              }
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
              <Calendar size={15} color={colors.accentPrimary} strokeWidth={2.1} />
              <Text
                numberOfLines={1}
                style={[
                  type.caption,
                  styles.flexCol,
                  { color: colors.textSecondary },
                ]}
              >
                {nextParishSlot ? (
                  <>
                    Next:{" "}
                    <Text style={{ color: colors.textPrimary, fontWeight: "700" }}>
                      {nextParishSlot.summaryLabel}
                    </Text>
                  </>
                ) : (
                  <Text style={{ color: colors.accentPrimary, fontWeight: "600" }}>
                    Add your parish Confession &amp; Mass times
                  </Text>
                )}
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
                    initial: false,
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
                    initial: false,
                  });
                }}
                style={styles.flexButton}
              />
            </View>
          </View>
        </Card>
      ) : null}

      {/* Contextual Active Card (Penances, Eucharistic Fast, Indulgences) */}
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
                    const prayTarget = resolvePenancePrayTarget(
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

                        {prayTarget ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Pray now for penance: ${penance.description}`}
                            onPress={() => handlePenancePrayNow(prayTarget)}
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

      {/* Time-of-Day Prayer Cue + Angelus + Lectio Divina Chips (Adults) */}
      {!settings.kidModeEnabled ? (
        <View style={styles.cueSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${timeOfDayCue.label}. Open Daily Office.`}
            onPress={() => {
              triggerHaptic("selection");
              navigation.navigate("PrayTab", {
                screen: "DailyOffice",
                params: { initialHour: timeOfDayCue.hourKey },
                initial: false,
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
            <ChevronRight size={16} color={colors.textTertiary} strokeWidth={2} />
          </Pressable>

          <View style={styles.cueChipsRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Pray ${
                day.isEastertide ? "Regina Caeli" : "The Angelus"
              }`}
              onPress={() => {
                triggerHaptic("selection");
                navigation.navigate("PrayTab", {
                  screen: "DailyOffice",
                  params: { initialHour: "angelus" },
                  initial: false,
                });
              }}
              style={({ pressed }) => [
                styles.cueChip,
                {
                  backgroundColor: colors.bgTintGold,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.76 : 1,
                },
              ]}
            >
              <Sun size={14} color={colors.statusGold} strokeWidth={2.2} />
              <Text
                style={[
                  type.caption,
                  { color: colors.textPrimary, fontWeight: "700" },
                ]}
              >
                {day.isEastertide ? "Regina Caeli" : "The Angelus"}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open today's Gospel in Lectio Divina"
              onPress={() => {
                triggerHaptic("selection");
                navigation.navigate("PrayTab", {
                  screen: "LectioDivina",
                  params: { dateKey: day.dateKey },
                  initial: false,
                });
              }}
              style={({ pressed }) => [
                styles.cueChip,
                {
                  backgroundColor: colors.bgTintSuccess,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.76 : 1,
                },
              ]}
            >
              <BookHeart size={14} color={colors.statusSuccess} strokeWidth={2.2} />
              <Text
                style={[
                  type.caption,
                  { color: colors.textPrimary, fontWeight: "700" },
                ]}
              >
                Lectio Divina
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* My Saved Devotions Quick Row (Adults with Bookmarks) */}
      {!settings.kidModeEnabled && bookmarkedDevotions.length > 0 ? (
        <View style={styles.bookmarkRowSection}>
          <View style={styles.bookmarkHeaderRow}>
            <View style={styles.bookmarkHeader}>
              <Bookmark size={14} color={colors.accentPrimary} strokeWidth={2.2} />
              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                My Saved Devotions
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Manage saved devotions"
              onPress={() => {
                triggerHaptic("selection");
                navigation.navigate("PrayTab", {
                  screen: "PrayHub",
                  params: { initialSegment: "saved" },
                });
              }}
              style={({ pressed }) => [
                styles.manageLinkBtn,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text
                style={[
                  type.caption,
                  { color: colors.accentPrimary, fontWeight: "700" },
                ]}
              >
                Manage
              </Text>
              <ChevronRight size={14} color={colors.accentPrimary} strokeWidth={2.2} />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bookmarkScroll}
          >
            {bookmarkedDevotions.map((item) => {
              const hasReminder = Boolean(
                item.schedule?.enabled && item.schedule.frequency !== "none",
              );
              return (
                <View
                  key={item.id}
                  style={[
                    styles.bookmarkChipGroup,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: hasReminder
                        ? colors.statusGold
                        : colors.borderSubtle,
                    },
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Open saved devotion: ${item.title}`}
                    onPress={() => handleOpenBookmark(item)}
                    style={({ pressed }) => [
                      styles.bookmarkChipMain,
                      { opacity: pressed ? 0.72 : 1 },
                    ]}
                  >
                    {hasReminder ? (
                      <View
                        style={[
                          styles.bookmarkBellDot,
                          { backgroundColor: colors.statusGold },
                        ]}
                      />
                    ) : null}
                    <Text
                      numberOfLines={1}
                      style={[
                        type.subhead,
                        styles.bookmarkChipText,
                        { color: colors.textPrimary, fontWeight: "600" },
                      ]}
                    >
                      {item.title}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      hasReminder
                        ? `Edit reminder for ${item.title}`
                        : `Set reminder for ${item.title}`
                    }
                    onPress={() => {
                      triggerHaptic("selection");
                      setEditingBookmark(item);
                    }}
                    style={({ pressed }) => [
                      styles.bookmarkBellBtn,
                      {
                        borderLeftColor: colors.borderSubtle,
                        backgroundColor: pressed
                          ? colors.bgSurfaceSubtle
                          : hasReminder
                            ? colors.bgTintGold
                            : "transparent",
                      },
                    ]}
                  >
                    <Bell
                      size={15}
                      color={
                        hasReminder ? colors.statusGold : colors.textTertiary
                      }
                      fill={hasReminder ? colors.statusGold : "none"}
                      strokeWidth={2.1}
                    />
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Daily Reflection Card + Need Peace? + Quick Log / Examen */}
      <Card variant="subtle" padding="md">
        <View style={styles.reflectionBody}>
          <View style={styles.reflectionHeaderRow}>
            <View style={styles.reflectionLabelRow}>
              <Sun size={15} color={colors.statusGold} strokeWidth={2.2} />
              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                {dailyPromptInfo.sourceLabel
                  ? `${dailyPromptInfo.sourceLabel} Reflection`
                  : "Daily Reflection"}
              </Text>
            </View>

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
                    initial: false,
                  });
                } else {
                  navigation.navigate("JournalTab", {
                    screen: "JournalEditor",
                    params: { initialMode: "examen" },
                    initial: false,
                  });
                }
              }}
              icon={<BookOpen size={17} color={colors.textPrimary} strokeWidth={2.1} />}
              style={styles.flexButton}
            />
          </View>
        </View>
      </Card>

      {/* Quick Access Grid (Adults: Calm 2×3 Grid | Kid Mode: Single warm shortcut card) */}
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
        <View style={styles.quickGridSection}>
          <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
            Quick Access
          </Text>
          <View style={styles.quickGrid}>
            {quickAccessTiles.map((tile) => (
              <View key={tile.id} style={styles.quickGridCell}>
                <Card
                  padding="md"
                  style={styles.quickGridTile}
                  onPress={tile.onPress}
                  accessibilityLabel={`${tile.title}. ${tile.subtitle}`}
                >
                  <View style={styles.quickTileTop}>
                    <View
                      style={[
                        styles.quickTileIcon,
                        { backgroundColor: tile.iconBg },
                      ]}
                    >
                      {tile.icon}
                    </View>
                    {tile.badge ? (
                      <Badge
                        label={tile.badge}
                        tone={tile.badgeTone ?? "neutral"}
                      />
                    ) : null}
                  </View>
                  <View style={styles.quickTileText}>
                    <Text
                      numberOfLines={2}
                      style={[type.bodyStrong, { color: colors.textPrimary }]}
                    >
                      {tile.title}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[type.caption, { color: colors.textSecondary }]}
                    >
                      {tile.subtitle}
                    </Text>
                  </View>
                </Card>
              </View>
            ))}
          </View>
        </View>
      )}

      <QuickLogSinModal
        visible={quickLogOpen}
        onClose={() => setQuickLogOpen(false)}
      />

      {editingBookmark ? (
        <DevotionScheduleModal
          visible={Boolean(editingBookmark)}
          onClose={() => setEditingBookmark(null)}
          kind={editingBookmark.kind}
          targetId={editingBookmark.targetId}
          title={editingBookmark.title}
          subtitle={editingBookmark.subtitle}
          defaultReminderOn={true}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  brandRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 0,
  },
  headerPeacePill: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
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
  fastStripRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  fastStripHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  liturgicalCard: {
    flexDirection: "row",
    overflow: "hidden",
    padding: 0,
  },
  liturgicalAccentBar: {
    width: 6,
    alignSelf: "stretch",
  },
  liturgicalCardBody: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  liturgicalMetaRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  liturgicalTextCol: {
    flex: 1,
    gap: 2,
  },
  fastingPillTap: {
    minHeight: layout.minTouchTarget,
    justifyContent: "center",
    flexShrink: 0,
  },
  liturgicalButtonsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  kidCalendarLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.xs,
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
    minWidth: 130,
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
  cueSection: {
    gap: spacing.sm,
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
  cueChipsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  cueChip: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  bookmarkRowSection: {
    gap: spacing.xs,
  },
  bookmarkHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  bookmarkHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  manageLinkBtn: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: spacing.xs,
  },
  bookmarkScroll: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  bookmarkChipGroup: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  bookmarkChipMain: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    maxWidth: 185,
  },
  bookmarkBellDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    flexShrink: 0,
  },
  bookmarkChipText: {
    flexShrink: 1,
  },
  bookmarkBellBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
  reflectionBody: {
    gap: spacing.md,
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
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  kidShortcutRow: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  quickGridSection: {
    gap: spacing.sm,
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -(spacing.sm / 2),
  },
  quickGridCell: {
    width: "50%",
    padding: spacing.sm / 2,
  },
  quickGridTile: {
    minHeight: 118,
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  quickTileTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  quickTileIcon: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  quickTileText: {
    gap: 2,
  },
});
