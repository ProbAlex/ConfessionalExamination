import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { format } from "date-fns";
import {
  Bell,
  BookHeart,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Church,
  CircleDot,
  Clock,
  Cross,
  Flame,
  Heart,
  HeartHandshake,
  Moon,
  Play,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  UtensilsCrossed,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import {
  computeEucharisticFastStatus,
  getLectionaryForDay,
  getRecommendedRosaryMysterySet,
  getScripturePassage,
  useLiturgicalDay,
  type LiturgicalColor,
} from "@/liturgy";
import type {
  MainTabParamList,
  PrayStackParamList,
  RootStackParamList,
} from "@/navigation/types";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";
import type { PrayerCompanionMode, RosaryMysterySetId } from "@/types";

export type PrayHubScreenProps = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "PrayHub">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "PrayTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

type PrayLens = "liturgy" | "devotions";

interface LiturgicalSwatch {
  dot: string;
  accent: string;
  tint: string;
  label: string;
}

function getLiturgicalSwatch(
  color: LiturgicalColor,
  colors: ColorPalette,
): LiturgicalSwatch {
  const isLight = colors.scheme === "light";
  switch (color) {
    case "white":
      return isLight
        ? { dot: "#B8860B", accent: "#825B0E", tint: "#FBF4E4", label: "White / Gold" }
        : { dot: "#F3D27A", accent: "#E5BE62", tint: "#2E2513", label: "White / Gold" };
    case "red":
      return isLight
        ? { dot: "#9E1F2B", accent: "#8C1B25", tint: "#FDECEC", label: "Red" }
        : { dot: "#E86673", accent: "#F48284", tint: "#341819", label: "Red" };
    case "violet":
      return isLight
        ? { dot: "#6B3FA0", accent: "#5A328A", tint: "#F3ECF9", label: "Violet" }
        : { dot: "#B993EC", accent: "#C6A4F2", tint: "#261B36", label: "Violet" };
    case "rose":
      return isLight
        ? { dot: "#B84A78", accent: "#99345F", tint: "#FBEBF2", label: "Rose" }
        : { dot: "#E88AB2", accent: "#F09BC0", tint: "#331A26", label: "Rose" };
    case "green":
      return isLight
        ? { dot: "#1F5E39", accent: "#1A5231", tint: "#EAF5EE", label: "Green" }
        : { dot: "#6DC58E", accent: "#72CC94", tint: "#152B1E", label: "Green" };
    case "black":
      return isLight
        ? { dot: "#2E2A27", accent: "#2E2A27", tint: "#ECEAE7", label: "Black" }
        : { dot: "#B6ADA3", accent: "#CFC7BE", tint: "#1D1A18", label: "Black" };
  }
}

function formatMysterySetLabel(set: RosaryMysterySetId): string {
  switch (set) {
    case "joyful":
      return "Joyful Mysteries";
    case "luminous":
      return "Luminous Mysteries";
    case "sorrowful":
      return "Sorrowful Mysteries";
    case "glorious":
      return "Glorious Mysteries";
  }
}

function formatPrayerModeLabel(mode: PrayerCompanionMode): string {
  switch (mode) {
    case "rosary":
      return "Holy Rosary";
    case "divine_mercy":
      return "Divine Mercy Chaplet";
    case "st_michael":
      return "St. Michael Chaplet";
    case "chotki":
      return "Jesus Prayer (Chotki)";
    case "kid_decade":
      return "1-Decade Rosary";
  }
}

function formatCountdown(minutesTotal: number, secondsRemainder: number): string {
  const safeMin = Math.max(0, minutesTotal);
  const safeSec = Math.max(0, secondsRemainder);
  if (safeMin >= 60) {
    const hrs = Math.floor(safeMin / 60);
    const mins = safeMin % 60;
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(safeSec).padStart(2, "0")}`;
  }
  return `${String(safeMin).padStart(2, "0")}:${String(safeSec).padStart(2, "0")}`;
}

const FAST_DURATION_OPTIONS: ReadonlyArray<{
  minutes: 60 | 180 | 360;
  label: string;
  sublabel: string;
}> = [
  { minutes: 60, label: "1 Hour", sublabel: "CIC Can. 919" },
  { minutes: 180, label: "3 Hours", sublabel: "Traditional" },
  { minutes: 360, label: "6 Hours", sublabel: "Eastern / Vigil" },
];

export function PrayHubScreen({ navigation, route }: PrayHubScreenProps) {
  const { colors, type } = useTheme();
  const { width } = useWindowDimensions();
  const {
    effectiveProfile,
    settings,
    prayerSession,
    eucharisticFast,
    prayerIntentions,
    novenas,
    startEucharisticFast,
    clearEucharisticFast,
    updateSettings,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const day = useLiturgicalDay();
  const swatch = useMemo(
    () => getLiturgicalSwatch(day.color, colors),
    [day.color, colors],
  );

  const [activeLens, setActiveLens] = useState<PrayLens>(
    route.params?.initialSegment ?? "liturgy",
  );

  useEffect(() => {
    if (route.params?.initialSegment) {
      setActiveLens(route.params.initialSegment);
    }
  }, [route.params?.initialSegment]);

  const [selectedFastMinutes, setSelectedFastMinutes] = useState<60 | 180 | 360>(
    settings.eucharisticFastDurationMinutes,
  );
  const [notifyOnFastComplete, setNotifyOnFastComplete] = useState<boolean>(
    eucharisticFast?.notifyOnComplete ?? false,
  );
  const [nowTick, setNowTick] = useState<Date>(() => new Date());

  useEffect(() => {
    setSelectedFastMinutes(settings.eucharisticFastDurationMinutes);
  }, [settings.eucharisticFastDurationMinutes]);

  const fastStatus = useMemo(
    () => computeEucharisticFastStatus(eucharisticFast, nowTick),
    [eucharisticFast, nowTick],
  );

  useEffect(() => {
    if (!eucharisticFast || fastStatus.isComplete) {
      return;
    }
    const interval = setInterval(() => {
      setNowTick(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, [eucharisticFast, fastStatus.isComplete]);

  const lectionary = useMemo(() => getLectionaryForDay(day), [day]);
  const gospelPreview = useMemo(() => {
    const passage = getScripturePassage(lectionary.gospel.citation);
    if (!passage.verses.length) {
      return null;
    }
    const snippet = passage.verses
      .slice(0, 2)
      .map((v) => v.text)
      .join(" ");
    return snippet.length > 155 ? `${snippet.slice(0, 152).trim()}…` : snippet;
  }, [lectionary.gospel.citation]);

  const recommendedMysterySet = useMemo(
    () =>
      getRecommendedRosaryMysterySet(
        new Date(),
        day.seasonId,
        settings.useTraditional15MysteryRosary,
      ),
    [day.dateKey, day.seasonId, settings.useTraditional15MysteryRosary],
  );

  const activeNovenaCount = useMemo(
    () => novenas.filter((n) => !n.completedAt).length,
    [novenas],
  );

  const isEasternRite = effectiveProfile.canonicalCode === "cceo_1990";
  const isWide = width >= 600;

  const handleToggleNotify = async (nextVal: boolean) => {
    triggerHaptic("selection");
    if (!nextVal) {
      setNotifyOnFastComplete(false);
      return;
    }
    const granted = await requestNotificationPermissionsOnOptIn();
    if (granted) {
      setNotifyOnFastComplete(true);
    } else {
      setNotifyOnFastComplete(false);
      showToast("Notification permission not enabled in system settings");
    }
  };

  const handleStartFast = async () => {
    triggerHaptic("medium");
    if (selectedFastMinutes !== settings.eucharisticFastDurationMinutes) {
      await updateSettings({ eucharisticFastDurationMinutes: selectedFastMinutes });
    }
    await startEucharisticFast(selectedFastMinutes, notifyOnFastComplete);
    setNowTick(new Date());
    showToast("Eucharistic fast timer started");
  };

  const handleResetFast = async () => {
    triggerHaptic("light");
    await clearEucharisticFast();
    showToast("Eucharistic fast timer cleared");
  };

  // ─── KID MODE VIEW ──────────────────────────────────────────────────────────
  if (settings.kidModeEnabled) {
    const kidFeastText =
      day.kidSummary ??
      day.subtitle ??
      `Today is part of ${day.seasonName} in the Church year.`;

    const kidCards: ReadonlyArray<{
      id: string;
      title: string;
      subtitle: string;
      icon: React.ReactNode;
      variant: "tintedGold" | "tintedPrimary" | "tintedSuccess" | "default";
      onPress: () => void;
    }> = [
      {
        id: "kid_rosary",
        title: "Kids' 1-Decade Rosary",
        subtitle: "Pray 10 gentle Hail Marys with Jesus and Mary",
        icon: <CircleDot size={28} color={colors.accentPrimary} />,
        variant: "tintedPrimary",
        onPress: () => {
          triggerHaptic("light");
          navigation.navigate("PrayerCompanion", { initialMode: "kid_decade" });
        },
      },
      {
        id: "kid_goodnight",
        title: "Bedtime Goodnight Examen",
        subtitle: "Say thank you to God before going to sleep",
        icon: <Moon size={28} color={colors.statusGold} />,
        variant: "tintedGold",
        onPress: () => {
          triggerHaptic("light");
          navigation.navigate("KidGoodnightExamen");
        },
      },
      {
        id: "kid_mass",
        title: `Follow Today's ${effectiveProfile.rite.eucharisticLiturgyName}`,
        subtitle: "Read along gently in church with your family",
        icon: <Church size={28} color={colors.statusSuccess} />,
        variant: "tintedSuccess",
        onPress: () => {
          triggerHaptic("light");
          navigation.navigate("LiturgyFollowAlong", { dateKey: day.dateKey });
        },
      },
      {
        id: "kid_prayers",
        title: "Prayers for Kids",
        subtitle: "Our Father, Hail Mary, Guardian Angel & more",
        icon: <Heart size={28} color={colors.accentPrimary} />,
        variant: "default",
        onPress: () => {
          triggerHaptic("light");
          navigation.navigate("Prayers");
        },
      },
    ];

    return (
      <Screen
        edges={["top", "left", "right"]}
        maxWidth={isWide ? 760 : layout.maxContentWidth}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerTitleCol}>
            <Text accessibilityRole="header" style={[type.displayTitle, { color: colors.textPrimary }]}>
              Pray with Jesus
            </Text>
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {format(new Date(), "EEEE, MMMM d")}
            </Text>
          </View>
          <Badge label="Kids" tone="gold" icon={<Sparkles size={14} color={colors.statusGold} />} />
        </View>

        {/* Card 1: Feast of the Day (full-width hero tile, >= 56pt touch target) */}
        <Card
          padding="lg"
          style={[
            styles.kidHeroCard,
            {
              backgroundColor: swatch.tint,
              borderColor: swatch.accent,
            },
          ]}
          onPress={() => {
            triggerHaptic("light");
            navigation.navigate("LiturgicalCalendar", { initialDateKey: day.dateKey });
          }}
          accessibilityLabel={`Feast of the Day: ${day.title}. ${kidFeastText}`}
          accessibilityHint="Opens the Church calendar"
        >
          <View style={styles.kidHeroTop}>
            <View style={styles.colorRow}>
              <View style={[styles.colorDotLg, { backgroundColor: swatch.dot }]} />
              <Text style={[type.badge, { color: swatch.accent }]}>
                FEAST OF THE DAY · {day.seasonName.toUpperCase()}
              </Text>
            </View>
            <CalendarDays size={22} color={swatch.accent} />
          </View>
          <Text style={[type.screenTitle, { color: colors.textPrimary }]}>{day.title}</Text>
          <Text style={[type.body, { color: colors.textSecondary }]}>{kidFeastText}</Text>
          <View style={styles.kidTapRow}>
            <Text style={[type.bodyStrong, { color: swatch.accent }]}>See Church Calendar</Text>
            <ChevronRight size={18} color={swatch.accent} />
          </View>
        </Card>

        {/* Tactile 2-column responsive grid (all tiles >= 56pt height) */}
        <View style={styles.kidGrid}>
          {kidCards.map((item) => (
            <View key={item.id} style={styles.kidGridCell}>
              <Card
                variant={item.variant}
                padding="lg"
                style={styles.kidTileCard}
                onPress={item.onPress}
                accessibilityLabel={item.title}
                accessibilityHint={item.subtitle}
              >
                <View style={styles.kidIconCircle}>{item.icon}</View>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {item.subtitle}
                </Text>
              </Card>
            </View>
          ))}
        </View>
      </Screen>
    );
  }

  // ─── STANDARD ADULT MODE ────────────────────────────────────────────────────
  const fastingBadgeTone: BadgeTone = day.fasting.isBindingObligation
    ? "warning"
    : day.fasting.isVoluntaryTraditionalObservance
      ? "gold"
      : day.fasting.level === "none"
        ? "neutral"
        : "primary";

  const cycleLabel = day.octoechosTone
    ? `Octoechos Tone ${day.octoechosTone}`
    : day.sundayCycle && day.weekdayCycle
      ? `Year ${day.sundayCycle} · Year ${day.weekdayCycle}`
      : day.sundayCycle
        ? `Sunday Cycle Year ${day.sundayCycle}`
        : null;

  return (
    <Screen edges={["top", "left", "right"]}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleCol}>
          <Text accessibilityRole="header" style={[type.screenTitle, { color: colors.textPrimary }]}>
            Pray
          </Text>
          <View style={styles.headerSubRow}>
            <Badge
              label={effectiveProfile.rite.shortName}
              tone="neutral"
              icon={<Church size={12} color={colors.textSecondary} />}
            />
            <Text style={[type.caption, { color: colors.textTertiary }]}>
              {format(new Date(), "EEE, MMM d")}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Liturgical Calendar"
          accessibilityHint="Browse feasts, seasons, and fasting days by month"
          onPress={() => {
            triggerHaptic("light");
            navigation.navigate("LiturgicalCalendar", { initialDateKey: day.dateKey });
          }}
          style={({ pressed }) => [
            styles.iconButton,
            {
              backgroundColor: colors.bgSurface,
              borderColor: colors.borderSubtle,
              opacity: pressed ? 0.72 : 1,
            },
          ]}
        >
          <CalendarDays size={20} color={colors.accentPrimary} />
        </Pressable>
      </View>

      {/* Segmented Control: Liturgy | Devotions */}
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
        {(["liturgy", "devotions"] as const).map((lens) => {
          const isSelected = activeLens === lens;
          const label = lens === "liturgy" ? "Liturgy" : "Devotions";
          return (
            <Pressable
              key={lens}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={label}
              onPress={() => {
                triggerHaptic("selection");
                setActiveLens(lens);
              }}
              style={({ pressed }) => [
                styles.segmentedTab,
                isSelected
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
                    color: isSelected ? colors.accentPrimary : colors.textSecondary,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {activeLens === "liturgy" ? (
        <View style={styles.sectionStack}>
          {/* 1. Today's Liturgical Card */}
          <Card padding="lg" style={styles.liturgicalCard}>
            <View style={[styles.colorAccentBar, { backgroundColor: swatch.dot }]} />

            <View style={styles.liturgicalCardBody}>
              <View style={styles.badgeWrapRow}>
                <View
                  style={[
                    styles.colorChip,
                    { backgroundColor: swatch.tint, borderColor: colors.borderSubtle },
                  ]}
                >
                  <View style={[styles.colorDot, { backgroundColor: swatch.dot }]} />
                  <Text style={[type.badge, { color: swatch.accent }]}>{day.seasonName}</Text>
                </View>
                <Badge label={day.rankLabel} tone="neutral" />
                {day.isHolyDayOfObligation ? (
                  <Badge
                    label="Holy Day of Obligation"
                    tone="gold"
                    icon={<Sparkles size={12} color={colors.statusGold} />}
                  />
                ) : null}
                {day.fasting.level !== "none" ? (
                  <Badge
                    label={day.fasting.label}
                    tone={fastingBadgeTone}
                    icon={<UtensilsCrossed size={12} color={colors.statusWarning} />}
                  />
                ) : null}
              </View>

              <View style={styles.titleBlock}>
                <Text style={[type.screenTitle, { color: colors.textPrimary }]}>
                  {day.title}
                </Text>
                {day.subtitle ? (
                  <Text style={[type.subhead, { color: colors.textSecondary }]}>
                    {day.subtitle}
                  </Text>
                ) : null}
                {cycleLabel ? (
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    {cycleLabel} · Vestment color: {swatch.label}
                  </Text>
                ) : (
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    Vestment color: {swatch.label}
                  </Text>
                )}
              </View>

              {day.isHolyDayOfObligation && day.holyDayNote ? (
                <View
                  style={[
                    styles.inlineNotice,
                    {
                      backgroundColor: colors.bgTintGold,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[type.subhead, { color: colors.textPrimary }]}>
                    {day.holyDayNote}
                  </Text>
                </View>
              ) : null}

              <Button
                title={`Follow ${effectiveProfile.rite.eucharisticLiturgyName}`}
                variant="primary"
                size="lg"
                fullWidth
                icon={<BookOpen size={18} color={colors.onAccentFill} />}
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("LiturgyFollowAlong", { dateKey: day.dateKey });
                }}
                accessibilityHint="Opens Pew Mode follow-along order and offline Scripture readings"
              />
            </View>
          </Card>

          {/* 2. Today's Readings & Lectio Divina Card */}
          <Card padding="lg" style={styles.cardGap}>
            <SectionHeader
              title="Today's Readings & Lectio Divina"
              subtitle={lectionary.title}
            />

            <View style={styles.readingsList}>
              {lectionary.firstReading ? (
                <View style={styles.readingItemRow}>
                  <Text style={[type.caption, styles.readingLabel, { color: colors.textTertiary }]}>
                    FIRST READING
                  </Text>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {lectionary.firstReading.citation}
                  </Text>
                </View>
              ) : null}

              {lectionary.responsorialPsalm ? (
                <View style={styles.readingItemRow}>
                  <Text style={[type.caption, styles.readingLabel, { color: colors.textTertiary }]}>
                    PSALM
                  </Text>
                  <Text style={[type.body, { color: colors.textSecondary }]}>
                    {lectionary.responsorialPsalm.citation}
                    {lectionary.responsorialPsalm.refrain
                      ? ` — "${lectionary.responsorialPsalm.refrain}"`
                      : ""}
                  </Text>
                </View>
              ) : null}

              {lectionary.secondReading ? (
                <View style={styles.readingItemRow}>
                  <Text style={[type.caption, styles.readingLabel, { color: colors.textTertiary }]}>
                    SECOND READING
                  </Text>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {lectionary.secondReading.citation}
                  </Text>
                </View>
              ) : null}

              <View
                style={[
                  styles.gospelPreviewBox,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Text style={[type.badge, { color: colors.accentPrimary }]}>
                  GOSPEL · {lectionary.gospel.citation}
                </Text>
                {gospelPreview ? (
                  <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
                    {gospelPreview}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.buttonPairRow}>
              <Button
                title="Begin Lectio Divina"
                variant="primary"
                size="md"
                style={styles.flexButton}
                icon={<BookHeart size={17} color={colors.onAccentFill} />}
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("LectioDivina", { dateKey: day.dateKey });
                }}
              />
              <Button
                title="Open Calendar"
                variant="secondary"
                size="md"
                style={styles.flexButton}
                icon={<CalendarDays size={17} color={colors.textPrimary} />}
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("LiturgicalCalendar", { initialDateKey: day.dateKey });
                }}
              />
            </View>
          </Card>

          {/* 3. Fasting, Abstinence & Eucharistic Fast Companion Card */}
          <Card padding="lg" style={styles.cardGap}>
            <View style={styles.fastingHeader}>
              <SectionHeader
                title="Fasting, Abstinence & Eucharistic Fast"
                subtitle={day.fasting.canonicalBasis}
              />
              <View style={styles.badgeWrapRow}>
                <Badge label={day.fasting.label} tone={fastingBadgeTone} />
                {day.fasting.isBindingObligation ? (
                  <Badge label="Binding Obligation" tone="warning" />
                ) : day.fasting.isVoluntaryTraditionalObservance ? (
                  <Badge label="Voluntary Traditional Observance" tone="gold" />
                ) : day.fasting.level !== "none" ? (
                  <Badge label="Voluntary / Recommended" tone="neutral" />
                ) : null}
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

            {/* Prominent Inline Exemptions Box — ALWAYS VISIBLE */}
            <View
              style={[
                styles.exemptionsBox,
                {
                  backgroundColor: colors.bgTintSuccess,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <View style={styles.exemptionsTitleRow}>
                <HeartHandshake size={18} color={colors.statusSuccess} />
                <Text style={[type.bodyStrong, { color: colors.statusSuccess }]}>
                  Compassionate Church Exemptions
                </Text>
              </View>
              <Text style={[type.subhead, { color: colors.textPrimary }]}>
                {day.fasting.exemptionsNote}
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

            {/* Interactive Wall-Clock Eucharistic Fast Timer */}
            <View style={styles.eucharisticBlock}>
              <View style={styles.eucharisticTitleRow}>
                <Clock size={18} color={colors.accentPrimary} />
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Eucharistic Fast Companion
                </Text>
              </View>

              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                {isEasternRite
                  ? "Observed before receiving Holy Communion according to your Church's particular law (CCEO Can. 713 §2). Water and medicine never break the fast; the elderly, sick, and their caregivers are exempt."
                  : "1 hour before receiving Holy Communion (not before Mass begins) — CIC Can. 919 §1. Water and medicine never break the fast. The elderly, sick, and their caregivers are exempt (Can. 919 §3)."}
              </Text>

              {fastStatus.active && eucharisticFast ? (
                <View
                  style={[
                    styles.activeFastPanel,
                    {
                      backgroundColor: fastStatus.isComplete
                        ? colors.bgTintSuccess
                        : colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  {fastStatus.isComplete ? (
                    <View style={styles.fastCompleteBlock}>
                      <View style={styles.exemptionsTitleRow}>
                        <ShieldCheck size={20} color={colors.statusSuccess} />
                        <Text style={[type.cardTitle, { color: colors.statusSuccess }]}>
                          Fast Complete — Ready for Holy Communion
                        </Text>
                      </View>
                      <Text style={[type.subhead, { color: colors.textSecondary }]}>
                        Your {eucharisticFast.durationMinutes}-minute preparation window finished at{" "}
                        {format(new Date(eucharisticFast.targetCommunionAt), "h:mm a")}.
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.countdownBlock}>
                      <Text
                        accessibilityLiveRegion="polite"
                        style={[type.metric, { color: colors.textPrimary }]}
                      >
                        {formatCountdown(
                          fastStatus.remainingMinutes,
                          fastStatus.remainingSeconds,
                        )}
                      </Text>
                      <Text style={[type.subhead, { color: colors.textSecondary }]}>
                        Ready for Holy Communion at{" "}
                        {format(new Date(eucharisticFast.targetCommunionAt), "h:mm a")}
                      </Text>
                      <View
                        style={[
                          styles.progressTrack,
                          { backgroundColor: colors.borderSubtle },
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
                    </View>
                  )}

                  <Button
                    title="Stop / Reset Timer"
                    variant="secondary"
                    size="sm"
                    icon={<RotateCcw size={16} color={colors.textPrimary} />}
                    onPress={() => void handleResetFast()}
                  />
                </View>
              ) : (
                <View style={styles.fastSetupBlock}>
                  <View style={styles.durationChipRow}>
                    {FAST_DURATION_OPTIONS.map((opt) => {
                      const active = selectedFastMinutes === opt.minutes;
                      return (
                        <Pressable
                          key={opt.minutes}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: active }}
                          accessibilityLabel={`${opt.label} Eucharistic fast, ${opt.sublabel}`}
                          onPress={() => {
                            triggerHaptic("selection");
                            setSelectedFastMinutes(opt.minutes);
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
                              opacity: pressed ? 0.78 : 1,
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
                            {opt.label}
                          </Text>
                          <Text
                            style={[
                              type.caption,
                              {
                                color: active
                                  ? colors.accentPrimary
                                  : colors.textTertiary,
                              },
                            ]}
                          >
                            {opt.sublabel}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <View style={styles.notifyToggleRow}>
                    <View style={styles.notifyLabelWrap}>
                      <Bell size={16} color={colors.textSecondary} />
                      <Text style={[type.subhead, { color: colors.textPrimary }]}>
                        Notify when complete
                      </Text>
                    </View>
                    <Switch
                      value={notifyOnFastComplete}
                      onValueChange={(val) => void handleToggleNotify(val)}
                      trackColor={{
                        false: colors.borderSubtle,
                        true: colors.accentFill,
                      }}
                      thumbColor={colors.bgSurface}
                      accessibilityLabel="Notify when Eucharistic fast is complete"
                    />
                  </View>

                  <Button
                    title={`Start ${selectedFastMinutes / 60}-Hour Eucharistic Fast`}
                    variant="primary"
                    size="md"
                    fullWidth
                    icon={<Play size={16} color={colors.onAccentFill} />}
                    onPress={() => void handleStartFast()}
                  />
                </View>
              )}
            </View>
          </Card>
        </View>
      ) : (
        /* ─── DEVOTIONS LENS ─────────────────────────────────────────────────── */
        <View style={styles.sectionStack}>
          {/* 1. Night Prayer (Compline) & Short Hours */}
          <Card
            padding="md"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("DailyOffice");
            }}
            accessibilityLabel="Night Prayer Compline and Short Hours"
          >
            <View style={styles.devotionRow}>
              <View style={[styles.devotionIconBox, { backgroundColor: colors.bgTintGold }]}>
                {day.isEastertide ? (
                  <Sun size={22} color={colors.statusGold} />
                ) : (
                  <Sunrise size={22} color={colors.statusGold} />
                )}
              </View>
              <View style={styles.devotionTextCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Night Prayer (Compline) & Short Hours
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Morning Offering, Midday Marian prayer, and peaceful Compline
                </Text>
                <View style={styles.badgeWrapRow}>
                  <Badge
                    label={day.isEastertide ? "Regina Caeli (Eastertide)" : "The Angelus"}
                    tone="gold"
                  />
                  <Badge
                    label={isEasternRite ? "Small Compline" : "Roman Compline"}
                    tone="neutral"
                  />
                </View>
              </View>
              <ChevronRight size={20} color={colors.textTertiary} />
            </View>
          </Card>

          {/* 2. Rosary, Chaplets & Prayer Rope */}
          <Card
            padding="md"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("PrayerCompanion");
            }}
            accessibilityLabel="Rosary, Chaplets and Prayer Rope"
          >
            <View style={styles.devotionRow}>
              <View style={[styles.devotionIconBox, { backgroundColor: colors.bgTintPrimary }]}>
                <CircleDot size={22} color={colors.accentPrimary} />
              </View>
              <View style={styles.devotionTextCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Rosary, Chaplets & Prayer Rope
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Eyes-closed haptic beads, Divine Mercy, St. Michael & Chotki
                </Text>
                <View style={styles.badgeWrapRow}>
                  <Badge
                    label={
                      effectiveProfile.features.supportsChotkiDefault
                        ? "Chotki · Jesus Prayer"
                        : `Today: ${formatMysterySetLabel(recommendedMysterySet)}`
                    }
                    tone="primary"
                  />
                  {prayerSession ? (
                    <Badge
                      label={`Resume ${formatPrayerModeLabel(prayerSession.mode)}`}
                      tone="success"
                    />
                  ) : null}
                </View>
              </View>
              <ChevronRight size={20} color={colors.textTertiary} />
            </View>
          </Card>

          {/* 3. Stations of the Cross */}
          <Card
            padding="md"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("StationsOfTheCross");
            }}
            accessibilityLabel="Stations of the Cross"
          >
            <View style={styles.devotionRow}>
              <View style={[styles.devotionIconBox, { backgroundColor: colors.bgTintDanger }]}>
                <Cross size={22} color={colors.statusDanger} />
              </View>
              <View style={styles.devotionTextCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Stations of the Cross
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  14 traditional stations with Scripture, meditations & Stabat Mater
                </Text>
                {settings.showIndulgences ? (
                  <View style={styles.badgeWrapRow}>
                    <Badge
                      label="Grant 13 §2 · Plenary Indulgence"
                      tone="gold"
                    />
                  </View>
                ) : null}
              </View>
              <ChevronRight size={20} color={colors.textTertiary} />
            </View>
          </Card>

          {/* 4. Lectio Divina */}
          <Card
            padding="md"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("LectioDivina", { dateKey: day.dateKey });
            }}
            accessibilityLabel="Lectio Divina on Today's Gospel"
          >
            <View style={styles.devotionRow}>
              <View style={[styles.devotionIconBox, { backgroundColor: colors.bgTintSuccess }]}>
                <BookHeart size={22} color={colors.statusSuccess} />
              </View>
              <View style={styles.devotionTextCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Lectio Divina
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Pray slowly with today's Gospel ({lectionary.gospel.citation})
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textTertiary} />
            </View>
          </Card>

          {/* 5. Prayers & Rites Library */}
          <Card
            padding="md"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("Prayers");
            }}
            accessibilityLabel="Prayers and Rites Library"
          >
            <View style={styles.devotionRow}>
              <View style={[styles.devotionIconBox, { backgroundColor: colors.bgSurfaceSubtle }]}>
                <ScrollText size={22} color={colors.textPrimary} />
              </View>
              <View style={styles.devotionTextCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Prayers & Rites Library
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Acts of Contrition, Charism prayers, Spiritual Communion & Perfect Contrition
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textTertiary} />
            </View>
          </Card>

          {/* 6. Prayer Intentions & 9-Day Novenas */}
          <Card
            padding="md"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("TodayTab", { screen: "PrayerIntentions" });
            }}
            accessibilityLabel="Prayer Intentions and 9-Day Novenas"
          >
            <View style={styles.devotionRow}>
              <View style={[styles.devotionIconBox, { backgroundColor: colors.bgTintWarning }]}>
                <Flame size={22} color={colors.statusWarning} />
              </View>
              <View style={styles.devotionTextCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Prayer Intentions & 9-Day Novenas
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Intercede for the living and Holy Souls in Purgatory at your own pace
                </Text>
                {activeNovenaCount > 0 || prayerIntentions.length > 0 ? (
                  <View style={styles.badgeWrapRow}>
                    {activeNovenaCount > 0 ? (
                      <Badge
                        label={`${activeNovenaCount} Active ${activeNovenaCount === 1 ? "Novena" : "Novenas"}`}
                        tone="warning"
                      />
                    ) : null}
                    {prayerIntentions.length > 0 ? (
                      <Badge
                        label={`${prayerIntentions.length} ${prayerIntentions.length === 1 ? "Intention" : "Intentions"}`}
                        tone="neutral"
                      />
                    ) : null}
                  </View>
                ) : null}
              </View>
              <ChevronRight size={20} color={colors.textTertiary} />
            </View>
          </Card>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  headerTitleCol: {
    flex: 1,
    gap: spacing.xs,
  },
  headerSubRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  iconButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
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
    paddingHorizontal: spacing.md,
  },
  sectionStack: {
    gap: spacing.lg,
  },
  liturgicalCard: {
    flexDirection: "row",
    overflow: "hidden",
    padding: 0,
  },
  colorAccentBar: {
    width: 6,
    alignSelf: "stretch",
  },
  liturgicalCardBody: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  badgeWrapRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
  },
  colorChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  colorDotLg: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  titleBlock: {
    gap: spacing.xs,
  },
  inlineNotice: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  cardGap: {
    gap: spacing.md,
  },
  readingsList: {
    gap: spacing.sm,
  },
  readingItemRow: {
    gap: 2,
  },
  readingLabel: {
    letterSpacing: 0.6,
  },
  gospelPreviewBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  buttonPairRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  flexButton: {
    flex: 1,
    minWidth: 140,
  },
  fastingHeader: {
    gap: spacing.sm,
  },
  exemptionsBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  exemptionsTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: "100%",
  },
  eucharisticBlock: {
    gap: spacing.md,
  },
  eucharisticTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  activeFastPanel: {
    padding: spacing.lg,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.md,
  },
  fastCompleteBlock: {
    gap: spacing.xs,
  },
  countdownBlock: {
    alignItems: "center",
    gap: spacing.xs,
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: radii.pill,
    overflow: "hidden",
    marginTop: spacing.xs,
  },
  progressFill: {
    height: "100%",
    borderRadius: radii.pill,
  },
  fastSetupBlock: {
    gap: spacing.md,
  },
  durationChipRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  durationChip: {
    flex: 1,
    minHeight: 54,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  notifyToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: layout.minTouchTarget,
    gap: spacing.md,
  },
  notifyLabelWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  devotionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: layout.minTouchTarget,
  },
  devotionIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  devotionTextCol: {
    flex: 1,
    gap: spacing.xs,
  },
  kidHeroCard: {
    minHeight: 140,
    gap: spacing.sm,
  },
  kidHeroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  kidTapRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  kidGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -(spacing.sm / 2),
  },
  kidGridCell: {
    width: "50%",
    padding: spacing.sm / 2,
  },
  kidTileCard: {
    minHeight: 156,
    gap: spacing.sm,
    justifyContent: "flex-start",
  },
  kidIconCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
});
