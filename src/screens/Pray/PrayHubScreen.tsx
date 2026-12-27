import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { format } from "date-fns";
import {
  ArrowRight,
  Bell,
  BookHeart,
  BookOpen,
  Bookmark,
  CalendarDays,
  ChevronRight,
  Church,
  CircleDot,
  Clock,
  Cross,
  Flame,
  Heart,
  Moon,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Timer,
  Trash2,
  UtensilsCrossed,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import {
  DevotionScheduleModal,
  formatDevotionScheduleSummary,
} from "@/components/DevotionScheduleModal";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import {
  computeEucharisticFastStatus,
  getLectionaryForDay,
  getScripturePassage,
  useLiturgicalDay,
  type LiturgicalColor,
} from "@/liturgy";
import { CHAPLET_CATALOG } from "@/liturgy/chapletsCatalog";
import type {
  MainTabParamList,
  PrayStackParamList,
  RootStackParamList,
} from "@/navigation/types";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";
import { getPrayersForRite } from "@/traditions";
import type {
  BookmarkedDevotion,
  CanonicalHourId,
  PrayerCompanionMode,
} from "@/types";

export type PrayHubScreenProps = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "PrayHub">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "PrayTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

type PrayLens = "devotions" | "saved" | "liturgy";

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

function formatPrayerModeLabel(mode: PrayerCompanionMode): string {
  const entry = CHAPLET_CATALOG.find((item) => item.id === mode);
  return entry?.title ?? "Holy Rosary";
}

function formatBookmarkKindLabel(kind: BookmarkedDevotion["kind"]): string {
  switch (kind) {
    case "chaplet":
      return "Chaplet";
    case "prayer":
      return "Prayer";
    case "hour":
      return "Canonical Hour";
    case "stations":
      return "Stations";
    case "lectio":
      return "Lectio Divina";
    case "liturgy":
      return "Liturgy";
  }
}

const POPULAR_CHAPLET_IDS: ReadonlyArray<{
  mode: PrayerCompanionMode;
  label: string;
}> = [
  { mode: "rosary", label: "Rosary" },
  { mode: "divine_mercy", label: "Divine Mercy" },
  { mode: "st_michael", label: "St. Michael" },
  { mode: "seven_sorrows", label: "Seven Sorrows" },
  { mode: "chotki", label: "Chotki" },
];

export function PrayHubScreen({ navigation, route }: PrayHubScreenProps) {
  const { colors, type } = useTheme();
  const { width } = useWindowDimensions();
  const {
    effectiveProfile,
    settings,
    prayerSession,
    bookmarkedDevotions,
    removeBookmarkWithUndo,
    eucharisticFast,
    prayerIntentions,
    novenas,
    triggerHaptic,
  } = useAppStore();

  const day = useLiturgicalDay();
  const swatch = useMemo(
    () => getLiturgicalSwatch(day.color, colors),
    [day.color, colors],
  );

  const [activeLens, setActiveLens] = useState<PrayLens>(
    route.params?.initialSegment ?? "devotions",
  );
  const [editingBookmark, setEditingBookmark] =
    useState<BookmarkedDevotion | null>(null);

  useEffect(() => {
    if (route.params?.initialSegment) {
      setActiveLens(route.params.initialSegment);
    }
  }, [route.params?.initialSegment]);

  const prayersCount = useMemo(
    () => getPrayersForRite(settings.riteId, settings.spiritualityId).length,
    [settings.riteId, settings.spiritualityId],
  );

  const [nowTick, setNowTick] = useState<Date>(() => new Date());

  const fastStatus = useMemo(
    () => computeEucharisticFastStatus(eucharisticFast, nowTick),
    [eucharisticFast, nowTick],
  );

  useEffect(() => {
    if (!eucharisticFast || fastStatus.phase === "complete") {
      return;
    }
    const interval = setInterval(() => {
      setNowTick(new Date());
    }, 30_000);
    return () => clearInterval(interval);
  }, [eucharisticFast, fastStatus.phase]);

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

  const activeNovenaCount = useMemo(
    () => novenas.filter((n) => !n.completedAt).length,
    [novenas],
  );

  const isWide = width >= 600;

  const handleOpenBookmark = (item: BookmarkedDevotion) => {
    triggerHaptic("light");
    switch (item.kind) {
      case "chaplet":
        navigation.navigate("PrayerCompanion", {
          initialMode: item.targetId as PrayerCompanionMode,
        });
        break;
      case "prayer":
        navigation.navigate("Prayers", {
          initialPrayerId: item.targetId,
        });
        break;
      case "hour":
        navigation.navigate("DailyOffice", {
          initialHour: item.targetId as CanonicalHourId,
        });
        break;
      case "stations":
        navigation.navigate("StationsOfTheCross");
        break;
      case "lectio":
        navigation.navigate("LectioDivina", { dateKey: day.dateKey });
        break;
      case "liturgy":
        navigation.navigate("LiturgyFollowAlong", { dateKey: day.dateKey });
        break;
    }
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
            <Text
              accessibilityRole="header"
              style={[type.displayTitle, { color: colors.textPrimary }]}
            >
              Pray with Jesus
            </Text>
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {format(new Date(), "EEEE, MMMM d")}
            </Text>
          </View>
          <Badge
            label="Kids"
            tone="gold"
            icon={<Sparkles size={14} color={colors.statusGold} />}
          />
        </View>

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
            <Text style={[type.bodyStrong, { color: swatch.accent }]}>
              See Church Calendar
            </Text>
            <ChevronRight size={18} color={swatch.accent} />
          </View>
        </Card>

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
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  {item.title}
                </Text>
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

  const devotionTiles: ReadonlyArray<{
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
      id: "hours",
      title: "Hours & Angelus",
      subtitle: "Lauds · Minor · Vespers · Compline",
      icon: day.isEastertide ? (
        <Sun size={22} color={colors.statusGold} />
      ) : (
        <Sunrise size={22} color={colors.statusGold} />
      ),
      iconBg: colors.bgTintGold,
      onPress: () => {
        triggerHaptic("light");
        navigation.navigate("DailyOffice");
      },
    },
    {
      id: "chaplets",
      title: "18 Chaplets & Rosary",
      subtitle: "Rosary, Mercy, Saints & Chotki",
      icon: <CircleDot size={22} color={colors.accentPrimary} />,
      iconBg: colors.bgTintPrimary,
      onPress: () => {
        triggerHaptic("light");
        navigation.navigate("PrayerCompanion", {
          openDirectory: true,
          openDirectoryToken: Date.now(),
        });
      },
    },
    {
      id: "stations",
      title: "Stations of the Cross",
      subtitle: "14 Stations · Via Crucis",
      badge: settings.showIndulgences ? "Plenary" : undefined,
      badgeTone: "gold",
      icon: <Cross size={22} color={colors.statusDanger} />,
      iconBg: colors.bgTintDanger,
      onPress: () => {
        triggerHaptic("light");
        navigation.navigate("StationsOfTheCross");
      },
    },
    {
      id: "lectio",
      title: "Lectio Divina",
      subtitle: "Today's Gospel · 4 Steps",
      icon: <BookHeart size={22} color={colors.statusSuccess} />,
      iconBg: colors.bgTintSuccess,
      onPress: () => {
        triggerHaptic("light");
        navigation.navigate("LectioDivina", { dateKey: day.dateKey });
      },
    },
    {
      id: "prayers",
      title: "Prayers & Litanies",
      subtitle: `${prayersCount} Catholic Prayers & Litanies`,
      icon: <ScrollText size={22} color={colors.textPrimary} />,
      iconBg: colors.bgSurfaceSubtle,
      onPress: () => {
        triggerHaptic("light");
        navigation.navigate("Prayers");
      },
    },
    {
      id: "intentions",
      title: "Intentions & Novenas",
      subtitle: "Living, Holy Souls & 9-Day",
      badge:
        activeNovenaCount > 0
          ? `${activeNovenaCount} Active`
          : prayerIntentions.length > 0
            ? `${prayerIntentions.length} Saved`
            : undefined,
      badgeTone: activeNovenaCount > 0 ? "warning" : "neutral",
      icon: <Flame size={22} color={colors.statusWarning} />,
      iconBg: colors.bgTintWarning,
      onPress: () => {
        triggerHaptic("light");
        navigation.navigate("PrayerIntentions");
      },
    },
  ];

  const followLiturgyLabel =
    effectiveProfile.canonicalCode === "cceo_1990"
      ? `Follow ${effectiveProfile.rite.eucharisticLiturgyName}`
      : "Follow Mass";

  const showResumeBanner = Boolean(
    prayerSession &&
      !(prayerSession.mode === "kid_decade" && !settings.kidModeEnabled),
  );

  const lensTabs: ReadonlyArray<{ id: PrayLens; label: string }> = [
    { id: "devotions", label: "Pray" },
    {
      id: "saved",
      label:
        bookmarkedDevotions.length > 0
          ? `Saved (${bookmarkedDevotions.length})`
          : "Saved",
    },
    { id: "liturgy", label: "Liturgy" },
  ];

  return (
    <Screen edges={["top", "left", "right"]}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleCol}>
          <Text
            accessibilityRole="header"
            style={[type.screenTitle, { color: colors.textPrimary }]}
          >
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

      {/* 3-Segment Top Switcher: Pray | Saved (N) | Liturgy */}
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
        {lensTabs.map((tab) => {
          const isSelected = activeLens === tab.id;
          return (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={tab.label}
              onPress={() => {
                triggerHaptic("selection");
                setActiveLens(tab.id);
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
                numberOfLines={1}
                style={[
                  type.subhead,
                  {
                    color: isSelected ? colors.accentPrimary : colors.textSecondary,
                    fontWeight: isSelected ? "700" : "600",
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {activeLens === "devotions" ? (
        /* ─── PRAY (DEVOTIONS) LENS — DEFAULT ────────────────────────────────── */
        <View style={styles.sectionStack}>
          {/* 1. Compact Today's Feast & Follow Mass Strip */}
          <View
            style={[
              styles.feastStrip,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Today's feast: ${day.title}. Tap to view Liturgical Calendar`}
              onPress={() => {
                triggerHaptic("light");
                navigation.navigate("LiturgicalCalendar", {
                  initialDateKey: day.dateKey,
                });
              }}
              style={({ pressed }) => [
                styles.feastStripMain,
                { opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <View style={[styles.colorDot, { backgroundColor: swatch.dot }]} />
              <Text
                numberOfLines={1}
                style={[
                  type.subhead,
                  styles.feastStripTitle,
                  { color: colors.textPrimary, fontWeight: "600" },
                ]}
              >
                {day.title}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={followLiturgyLabel}
              onPress={() => {
                triggerHaptic("light");
                navigation.navigate("LiturgyFollowAlong", {
                  dateKey: day.dateKey,
                });
              }}
              style={({ pressed }) => [
                styles.feastActionChip,
                {
                  backgroundColor: colors.bgTintPrimary,
                  borderColor: colors.accentPrimary,
                  opacity: pressed ? 0.74 : 1,
                },
              ]}
            >
              <BookOpen size={14} color={colors.accentPrimary} strokeWidth={2.2} />
              <Text
                numberOfLines={1}
                style={[
                  type.caption,
                  { color: colors.accentPrimary, fontWeight: "700" },
                ]}
              >
                {effectiveProfile.canonicalCode === "cceo_1990"
                  ? "Liturgy"
                  : "Follow Mass"}
              </Text>
            </Pressable>
          </View>

          {/* Horizontal "My Saved Devotions" Shelf with 1-tap Schedule Edit & Manage All */}
          {bookmarkedDevotions.length > 0 ? (
            <View style={styles.shelfSection}>
              <View style={styles.shelfHeaderBar}>
                <View style={styles.shelfHeaderRow}>
                  <Bookmark
                    size={14}
                    color={colors.accentPrimary}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={[type.sectionHeader, { color: colors.textSecondary }]}
                  >
                    My Saved Devotions
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Manage all saved devotions and reminders"
                  onPress={() => {
                    triggerHaptic("selection");
                    setActiveLens("saved");
                  }}
                  style={({ pressed }) => [
                    styles.manageAllBtn,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <Text
                    style={[
                      type.caption,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    Manage all
                  </Text>
                  <ArrowRight
                    size={14}
                    color={colors.accentPrimary}
                    strokeWidth={2.2}
                  />
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.shelfScroll}
              >
                {bookmarkedDevotions.map((item) => {
                  const hasSchedule = Boolean(
                    item.schedule?.enabled && item.schedule.frequency !== "none",
                  );
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.bookmarkCard,
                        {
                          backgroundColor: colors.bgSurface,
                          borderColor: hasSchedule
                            ? colors.statusGold
                            : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Open ${item.title}, ${formatDevotionScheduleSummary(
                          item.schedule,
                        )}`}
                        onPress={() => handleOpenBookmark(item)}
                        style={({ pressed }) => [
                          styles.bookmarkCardMain,
                          { opacity: pressed ? 0.72 : 1 },
                        ]}
                      >
                        <Text
                          numberOfLines={1}
                          style={[type.bodyStrong, { color: colors.textPrimary }]}
                        >
                          {item.title}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={[
                            type.caption,
                            {
                              color: hasSchedule
                                ? colors.statusGold
                                : colors.textSecondary,
                              fontWeight: hasSchedule ? "700" : "500",
                            },
                          ]}
                        >
                          {formatDevotionScheduleSummary(item.schedule)}
                        </Text>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Edit reminder time and cadence for ${item.title}`}
                        onPress={() => {
                          triggerHaptic("selection");
                          setEditingBookmark(item);
                        }}
                        style={({ pressed }) => [
                          styles.bookmarkClockBtn,
                          {
                            borderLeftColor: colors.borderSubtle,
                            backgroundColor: hasSchedule
                              ? colors.bgTintGold
                              : colors.bgSurfaceSubtle,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}
                      >
                        {hasSchedule ? (
                          <Bell
                            size={17}
                            color={colors.statusGold}
                            strokeWidth={2.2}
                          />
                        ) : (
                          <Clock
                            size={17}
                            color={colors.textSecondary}
                            strokeWidth={2.1}
                          />
                        )}
                      </Pressable>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {/* 2. Active Resume Prayer Session Banner */}
          {showResumeBanner && prayerSession ? (
            <Card
              variant="tintedSuccess"
              padding="md"
              onPress={() => {
                triggerHaptic("light");
                navigation.navigate("PrayerCompanion", {
                  initialMode: prayerSession.mode,
                  initialMysterySet: prayerSession.mysterySet,
                });
              }}
              accessibilityLabel={`Resume ${formatPrayerModeLabel(prayerSession.mode)}`}
            >
              <View style={styles.resumeRow}>
                <View style={styles.flexCol}>
                  <Text style={[type.badge, { color: colors.statusSuccess }]}>
                    RESUME IN PROGRESS
                  </Text>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    {formatPrayerModeLabel(prayerSession.mode)}
                  </Text>
                </View>
                <ChevronRight size={20} color={colors.statusSuccess} />
              </View>
            </Card>
          ) : null}

          {/* 3. Crisp 2-Column Quick-Tile Grid */}
          <View style={styles.tileGrid}>
            {devotionTiles.map((tile) => (
              <View key={tile.id} style={styles.tileGridCell}>
                <Card
                  padding="md"
                  style={styles.quickTile}
                  onPress={tile.onPress}
                  accessibilityLabel={`${tile.title}. ${tile.subtitle}`}
                >
                  <View style={styles.quickTileTop}>
                    <View
                      style={[
                        styles.tileIconBox,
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
                      style={[type.bodyStrong, { color: colors.textPrimary }]}
                      numberOfLines={2}
                    >
                      {tile.title}
                    </Text>
                    <Text
                      style={[type.caption, { color: colors.textSecondary }]}
                      numberOfLines={2}
                    >
                      {tile.subtitle}
                    </Text>
                  </View>
                </Card>
              </View>
            ))}
          </View>

          {/* 4. Compact Popular Chaplets 1-Tap Row */}
          <View style={styles.popularSection}>
            <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
              Popular Chaplets
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.popularScroll}
            >
              {POPULAR_CHAPLET_IDS.map((chaplet) => (
                <Pressable
                  key={chaplet.mode}
                  accessibilityRole="button"
                  accessibilityLabel={`Pray ${chaplet.label}`}
                  onPress={() => {
                    triggerHaptic("light");
                    navigation.navigate("PrayerCompanion", {
                      initialMode: chaplet.mode,
                    });
                  }}
                  style={({ pressed }) => [
                    styles.popularChip,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderSubtle,
                      opacity: pressed ? 0.74 : 1,
                    },
                  ]}
                >
                  <CircleDot size={14} color={colors.accentPrimary} />
                  <Text
                    style={[
                      type.subhead,
                      { color: colors.textPrimary, fontWeight: "600" },
                    ]}
                  >
                    {chaplet.label}
                  </Text>
                </Pressable>
              ))}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Browse all 18 chaplets and Rosary"
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("PrayerCompanion", {
                    openDirectory: true,
                    openDirectoryToken: Date.now(),
                  });
                }}
                style={({ pressed }) => [
                  styles.popularChip,
                  {
                    backgroundColor: colors.bgTintPrimary,
                    borderColor: colors.accentPrimary,
                    opacity: pressed ? 0.74 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    type.subhead,
                    { color: colors.accentPrimary, fontWeight: "700" },
                  ]}
                >
                  Browse All 18
                </Text>
                <ArrowRight
                  size={14}
                  color={colors.accentPrimary}
                  strokeWidth={2.2}
                />
              </Pressable>
            </ScrollView>
          </View>

          {/* 5. Compact Fasting & Eucharistic Fast Shortcut Strip */}
          <Card
            padding="md"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("FastingCompanion");
            }}
            accessibilityLabel={`Fasting and Eucharistic Fast. ${day.fasting.label}. ${
              fastStatus.active
                ? fastStatus.headline
                : "Plan backward from Mass time"
            }`}
          >
            <View style={styles.fastSummaryRow}>
              <View
                style={[
                  styles.devotionIconBox,
                  {
                    backgroundColor: fastStatus.active
                      ? fastStatus.phase === "complete"
                        ? colors.bgTintSuccess
                        : colors.bgTintPrimary
                      : colors.bgTintWarning,
                  },
                ]}
              >
                {fastStatus.active ? (
                  <Timer
                    size={20}
                    color={
                      fastStatus.phase === "complete"
                        ? colors.statusSuccess
                        : colors.accentPrimary
                    }
                  />
                ) : (
                  <UtensilsCrossed size={20} color={colors.statusWarning} />
                )}
              </View>
              <View style={styles.fastSummaryText}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Fasting &amp; Eucharistic Fast
                </Text>
                <Text
                  numberOfLines={1}
                  style={[type.caption, { color: colors.textSecondary }]}
                >
                  {fastStatus.active
                    ? `${fastStatus.headline} · ${day.fasting.label}`
                    : `${day.fasting.label} · Eucharistic fast timer`}
                </Text>
              </View>
              <ChevronRight size={19} color={colors.textTertiary} />
            </View>
          </Card>
        </View>
      ) : activeLens === "saved" ? (
        /* ─── SAVED (BOOKMARKS & REMINDERS MANAGER) LENS ─────────────────────── */
        <View style={styles.sectionStack}>
          {bookmarkedDevotions.length > 0 ? (
            <View style={styles.savedList}>
              <SectionHeader
                title="Saved Devotions & Reminders"
                subtitle="Tap any devotion to pray, or tap its reminder button to adjust cadence and time."
              />

              {bookmarkedDevotions.map((item) => {
                const hasSchedule = Boolean(
                  item.schedule?.enabled && item.schedule.frequency !== "none",
                );
                const scheduleText = hasSchedule
                  ? `${formatDevotionScheduleSummary(item.schedule)} · Edit`
                  : "Set Reminder";

                return (
                  <Card key={item.id} padding="md" style={styles.savedCard}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Pray ${item.title}`}
                      onPress={() => handleOpenBookmark(item)}
                      style={({ pressed }) => [
                        styles.savedCardTopRow,
                        { opacity: pressed ? 0.72 : 1 },
                      ]}
                    >
                      <View style={styles.savedCardTextCol}>
                        <View style={styles.badgeWrapRow}>
                          <Badge
                            label={formatBookmarkKindLabel(item.kind)}
                            tone={hasSchedule ? "gold" : "neutral"}
                          />
                        </View>
                        <Text
                          style={[type.cardTitle, { color: colors.textPrimary }]}
                        >
                          {item.title}
                        </Text>
                        {item.subtitle ? (
                          <Text
                            numberOfLines={1}
                            style={[
                              type.caption,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {item.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      <ChevronRight size={20} color={colors.textTertiary} />
                    </Pressable>

                    <View
                      style={[
                        styles.savedCardActions,
                        { borderTopColor: colors.borderSubtle },
                      ]}
                    >
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Edit reminder for ${item.title}: ${scheduleText}`}
                        onPress={() => {
                          triggerHaptic("selection");
                          setEditingBookmark(item);
                        }}
                        style={({ pressed }) => [
                          styles.editReminderPill,
                          {
                            backgroundColor: hasSchedule
                              ? colors.bgTintGold
                              : colors.bgTintPrimary,
                            borderColor: hasSchedule
                              ? colors.statusGold
                              : colors.accentPrimary,
                            opacity: pressed ? 0.75 : 1,
                          },
                        ]}
                      >
                        <Bell
                          size={15}
                          color={
                            hasSchedule
                              ? colors.statusGold
                              : colors.accentPrimary
                          }
                          strokeWidth={2.2}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            type.caption,
                            styles.editReminderLabel,
                            {
                              color: hasSchedule
                                ? colors.statusGold
                                : colors.accentPrimary,
                              fontWeight: "700",
                            },
                          ]}
                        >
                          {scheduleText}
                        </Text>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${item.title} from saved devotions`}
                        onPress={() => {
                          triggerHaptic("light");
                          void removeBookmarkWithUndo(item.id);
                        }}
                        style={({ pressed }) => [
                          styles.trashBtn,
                          {
                            backgroundColor: colors.bgSurfaceSubtle,
                            borderColor: colors.borderSubtle,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}
                      >
                        <Trash2
                          size={18}
                          color={colors.statusDanger}
                          strokeWidth={2.1}
                        />
                      </Pressable>
                    </View>
                  </Card>
                );
              })}
            </View>
          ) : (
            <Card variant="subtle" padding="lg" style={styles.emptySavedCard}>
              <View style={styles.emptySavedIconWrap}>
                <Bookmark
                  size={28}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                />
              </View>
              <Text
                style={[
                  type.cardTitle,
                  { color: colors.textPrimary, textAlign: "center" },
                ]}
              >
                Keep Your Favorite Prayers Close
              </Text>
              <Text
                style={[
                  type.subhead,
                  { color: colors.textSecondary, textAlign: "center" },
                ]}
              >
                Tap the bookmark icon on any prayer, chaplet, or canonical hour
                to save it here and set gentle daily, weekly, or monthly
                reminders.
              </Text>
              <View style={styles.emptyQuickActions}>
                <Button
                  title="Browse 18 Chaplets"
                  variant="primary"
                  size="md"
                  fullWidth
                  icon={<CircleDot size={17} color={colors.onAccentFill} />}
                  onPress={() => {
                    triggerHaptic("light");
                    navigation.navigate("PrayerCompanion", {
                      openDirectory: true,
                      openDirectoryToken: Date.now(),
                    });
                  }}
                />
                <Button
                  title="Browse Prayers & Litanies"
                  variant="secondary"
                  size="md"
                  fullWidth
                  icon={<ScrollText size={17} color={colors.textPrimary} />}
                  onPress={() => {
                    triggerHaptic("light");
                    navigation.navigate("Prayers");
                  }}
                />
                <Button
                  title="Hours & Angelus"
                  variant="secondary"
                  size="md"
                  fullWidth
                  icon={<Sunrise size={17} color={colors.textPrimary} />}
                  onPress={() => {
                    triggerHaptic("light");
                    navigation.navigate("DailyOffice");
                  }}
                />
              </View>
            </Card>
          )}

          {/* Angelus Bells & Daily Office Reminders Summary Card */}
          <Card padding="lg" style={styles.cardGap}>
            <View style={styles.angelusHeaderRow}>
              <View
                style={[
                  styles.devotionIconBox,
                  { backgroundColor: colors.bgTintGold },
                ]}
              >
                <Bell size={20} color={colors.statusGold} strokeWidth={2.2} />
              </View>
              <View style={styles.flexCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Angelus Bells &amp; Daily Office Reminders
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Gentle 6 AM / 12 PM / 6 PM Angelus bells, Liturgy of the
                  Hours, and confession reminders.
                </Text>
              </View>
            </View>

            <View style={styles.buttonPairRow}>
              <Button
                title={day.isEastertide ? "Regina Caeli" : "Angelus & Hours"}
                variant="secondary"
                size="md"
                style={styles.flexButton}
                icon={<Sun size={16} color={colors.textPrimary} />}
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("DailyOffice", {
                    initialHour: "angelus",
                  });
                }}
              />
              <Button
                title="Reminder Settings"
                variant="secondary"
                size="md"
                style={styles.flexButton}
                icon={
                  <SlidersHorizontal size={16} color={colors.textPrimary} />
                }
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("Settings", {
                    initialSection: "reminders",
                  });
                }}
              />
            </View>
          </Card>
        </View>
      ) : (
        /* ─── LITURGY LENS ───────────────────────────────────────────────────── */
        <View style={styles.sectionStack}>
          {/* 1. Today's Liturgical Feast Card */}
          <Card padding="lg" style={styles.liturgicalCard}>
            <View
              style={[styles.colorAccentBar, { backgroundColor: swatch.dot }]}
            />

            <View style={styles.liturgicalCardBody}>
              <View style={styles.badgeWrapRow}>
                <View
                  style={[
                    styles.colorChip,
                    {
                      backgroundColor: swatch.tint,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <View
                    style={[styles.colorDot, { backgroundColor: swatch.dot }]}
                  />
                  <Text style={[type.badge, { color: swatch.accent }]}>
                    {day.seasonName}
                  </Text>
                </View>
                <Badge label={day.rankLabel} tone="neutral" />
                {day.isHolyDayOfObligation ? (
                  <Badge
                    label="Holy Day"
                    tone="gold"
                    icon={<Sparkles size={12} color={colors.statusGold} />}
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
                    {cycleLabel} · Vestment: {swatch.label}
                  </Text>
                ) : (
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    Vestment: {swatch.label}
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
                title={followLiturgyLabel}
                variant="primary"
                size="md"
                fullWidth
                icon={<BookOpen size={17} color={colors.onAccentFill} />}
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("LiturgyFollowAlong", {
                    dateKey: day.dateKey,
                  });
                }}
              />
            </View>
          </Card>

          {/* 2. Today's Readings & Lectio Divina Card */}
          <Card padding="lg" style={styles.cardGap}>
            <SectionHeader
              title="Today's Mass Readings"
              subtitle={lectionary.title}
            />

            <View style={styles.readingsList}>
              {lectionary.firstReading ? (
                <View style={styles.readingItemRow}>
                  <Text
                    style={[
                      type.caption,
                      styles.readingLabel,
                      { color: colors.textTertiary },
                    ]}
                  >
                    FIRST READING
                  </Text>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {lectionary.firstReading.citation}
                  </Text>
                </View>
              ) : null}

              {lectionary.responsorialPsalm ? (
                <View style={styles.readingItemRow}>
                  <Text
                    style={[
                      type.caption,
                      styles.readingLabel,
                      { color: colors.textTertiary },
                    ]}
                  >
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
                  <Text
                    style={[
                      type.caption,
                      styles.readingLabel,
                      { color: colors.textTertiary },
                    ]}
                  >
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

            <Button
              title="Pray Lectio Divina"
              variant="primary"
              size="md"
              fullWidth
              icon={<BookHeart size={17} color={colors.onAccentFill} />}
              onPress={() => {
                triggerHaptic("light");
                navigation.navigate("LectioDivina", { dateKey: day.dateKey });
              }}
            />
          </Card>

          {/* 3. Compact Fasting & Eucharistic Fast Summary Card */}
          <Card
            padding="md"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("FastingCompanion");
            }}
            accessibilityLabel={`Fasting and Eucharistic Fast. ${day.fasting.label}. ${
              fastStatus.active
                ? fastStatus.headline
                : "Plan backward from Mass time"
            }`}
          >
            <View style={styles.fastSummaryRow}>
              <View
                style={[
                  styles.devotionIconBox,
                  {
                    backgroundColor: fastStatus.active
                      ? fastStatus.phase === "complete"
                        ? colors.bgTintSuccess
                        : colors.bgTintPrimary
                      : colors.bgTintWarning,
                  },
                ]}
              >
                {fastStatus.active ? (
                  <Timer
                    size={22}
                    color={
                      fastStatus.phase === "complete"
                        ? colors.statusSuccess
                        : colors.accentPrimary
                    }
                  />
                ) : (
                  <UtensilsCrossed size={21} color={colors.statusWarning} />
                )}
              </View>

              <View style={styles.fastSummaryText}>
                <View style={styles.fastSummaryHeader}>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    Fasting &amp; Eucharistic Fast
                  </Text>
                </View>

                <View style={styles.badgeWrapRow}>
                  <Badge label={day.fasting.label} tone={fastingBadgeTone} />
                  {fastStatus.active ? (
                    <Badge
                      label={fastStatus.headline}
                      tone={
                        fastStatus.phase === "complete"
                          ? "success"
                          : fastStatus.phase === "before_fast"
                            ? "gold"
                            : "primary"
                      }
                      icon={
                        <Clock
                          size={12}
                          color={
                            fastStatus.phase === "complete"
                              ? colors.statusSuccess
                              : fastStatus.phase === "before_fast"
                                ? colors.statusGold
                                : colors.accentPrimary
                          }
                        />
                      }
                    />
                  ) : null}
                </View>

                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {fastStatus.active
                    ? "Tap to view countdown, exemptions & live alerts"
                    : "Plan backward from Mass time · View exemptions"}
                </Text>
              </View>

              <ChevronRight size={20} color={colors.textTertiary} />
            </View>
          </Card>
        </View>
      )}

      {/* Mounted Bookmark & Reminder Editor Modal (Adult Mode Only) */}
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
  flexCol: {
    flex: 1,
    gap: 2,
  },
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
  feastStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
    minHeight: 52,
  },
  feastStripMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: layout.minTouchTarget,
  },
  feastStripTitle: {
    flex: 1,
  },
  feastActionChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 0,
  },
  shelfSection: {
    gap: spacing.xs,
  },
  shelfHeaderBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  shelfHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  manageAllBtn: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  shelfScroll: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  bookmarkCard: {
    flexDirection: "row",
    alignItems: "stretch",
    minWidth: 184,
    maxWidth: 244,
    minHeight: 56,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  bookmarkCardMain: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  bookmarkClockBtn: {
    width: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderLeftWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  savedList: {
    gap: spacing.md,
  },
  savedCard: {
    gap: spacing.sm,
  },
  savedCardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    minHeight: layout.minTouchTarget,
  },
  savedCardTextCol: {
    flex: 1,
    gap: 4,
  },
  savedCardActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  editReminderPill: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  editReminderLabel: {
    flex: 1,
  },
  trashBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  emptySavedCard: {
    alignItems: "center",
    gap: spacing.md,
  },
  emptySavedIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyQuickActions: {
    width: "100%",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  angelusHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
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
    minWidth: 130,
  },
  fastSummaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: layout.minTouchTarget,
  },
  fastSummaryText: {
    flex: 1,
    gap: spacing.xs,
  },
  fastSummaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  devotionIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  resumeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    minHeight: layout.minTouchTarget,
  },
  tileGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -(spacing.sm / 2),
  },
  tileGridCell: {
    width: "50%",
    padding: spacing.sm / 2,
  },
  quickTile: {
    minHeight: 136,
    justifyContent: "space-between",
    gap: spacing.md,
  },
  quickTileTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  tileIconBox: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  quickTileText: {
    gap: 3,
  },
  popularSection: {
    gap: spacing.sm,
  },
  popularScroll: {
    gap: spacing.xs,
    paddingVertical: 2,
  },
  popularChip: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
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
