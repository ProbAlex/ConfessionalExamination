import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { format } from "date-fns";
import {
  BookHeart,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import {
  getLectionaryForDay,
  getLiturgicalDay,
  makeLocalNoonDate,
  normalizeToLocalNoon,
  parseDateKey,
  toDateKey,
  useLiturgicalMonth,
  type LiturgicalColor,
  type LiturgicalDayInfo,
} from "@/liturgy";
import type { PrayStackParamList } from "@/navigation/types";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";

export type LiturgicalCalendarScreenProps = NativeStackScreenProps<
  PrayStackParamList,
  "LiturgicalCalendar"
>;

type CalendarFilter = "all" | "holy_days" | "fasting";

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
        ? { dot: "#C29218", accent: "#825B0E", tint: "#FBF4E4", label: "White / Gold" }
        : { dot: "#F3D27A", accent: "#E5BE62", tint: "#2E2513", label: "White / Gold" };
    case "red":
      return isLight
        ? { dot: "#A8202D", accent: "#8C1B25", tint: "#FDECEC", label: "Red" }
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

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const LEGEND_COLORS: readonly LiturgicalColor[] = [
  "white",
  "red",
  "violet",
  "rose",
  "green",
  "black",
];

function matchesFilter(day: LiturgicalDayInfo, filter: CalendarFilter): boolean {
  if (filter === "all") {
    return true;
  }
  if (filter === "holy_days") {
    return day.isHolyDayOfObligation || day.rank === "solemnity" || day.rank === "great_feast" || day.rank === "class_1";
  }
  return day.fasting.level !== "none";
}

export function LiturgicalCalendarScreen({
  navigation,
  route,
}: LiturgicalCalendarScreenProps) {
  const { colors, type } = useTheme();
  const { width } = useWindowDimensions();
  const { effectiveProfile, settings, triggerHaptic } = useAppStore();

  const todayNoon = useMemo(() => normalizeToLocalNoon(new Date()), []);
  const todayKey = useMemo(() => toDateKey(todayNoon), [todayNoon]);

  const initialDate = useMemo(
    () =>
      route.params?.initialDateKey
        ? parseDateKey(route.params.initialDateKey)
        : todayNoon,
    [route.params?.initialDateKey, todayNoon],
  );

  const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
  const [viewMonthIndex, setViewMonthIndex] = useState<number>(initialDate.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(
    toDateKey(initialDate),
  );
  const [filter, setFilter] = useState<CalendarFilter>("all");
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [detailSectionY, setDetailSectionY] = useState<number>(0);

  // Sync selected date & month when navigating back with a new initialDateKey
  useEffect(() => {
    const paramKey = route.params?.initialDateKey;
    if (!paramKey) {
      return;
    }
    const parsed = parseDateKey(paramKey);
    setViewYear(parsed.getFullYear());
    setViewMonthIndex(parsed.getMonth());
    setSelectedDateKey(toDateKey(parsed));
  }, [route.params?.initialDateKey]);

  const monthDays = useLiturgicalMonth(viewYear, viewMonthIndex);

  const selectedDay = useMemo<LiturgicalDayInfo>(() => {
    const inMonth = monthDays.find((d) => d.dateKey === selectedDateKey);
    if (inMonth) {
      return inMonth;
    }
    return getLiturgicalDay(
      parseDateKey(selectedDateKey),
      settings.riteId,
      settings.calendarConfig,
    );
  }, [monthDays, selectedDateKey, settings.riteId, settings.calendarConfig]);

  const selectedSwatch = useMemo(
    () => getLiturgicalSwatch(selectedDay.color, colors),
    [selectedDay.color, colors],
  );

  const selectedLectionary = useMemo(
    () => getLectionaryForDay(selectedDay),
    [selectedDay],
  );

  const firstWeekdayOffset = useMemo(() => {
    return makeLocalNoonDate(viewYear, viewMonthIndex + 1, 1).getDay();
  }, [viewYear, viewMonthIndex]);

  const calendarCells = useMemo(() => {
    const leading: Array<LiturgicalDayInfo | null> = Array.from(
      { length: firstWeekdayOffset },
      () => null,
    );
    const combined: Array<LiturgicalDayInfo | null> = [...leading, ...monthDays];
    const remainder = combined.length % 7;
    if (remainder !== 0) {
      const trailingCount = 7 - remainder;
      for (let i = 0; i < trailingCount; i++) {
        combined.push(null);
      }
    }
    return combined;
  }, [firstWeekdayOffset, monthDays]);

  const calendarWeeks = useMemo(() => {
    const rows: Array<Array<LiturgicalDayInfo | null>> = [];
    for (let i = 0; i < calendarCells.length; i += 7) {
      rows.push(calendarCells.slice(i, i + 7));
    }
    return rows;
  }, [calendarCells]);

  const filteredMonthMatches = useMemo(() => {
    if (filter === "all") {
      return [];
    }
    return monthDays.filter((d) => matchesFilter(d, filter));
  }, [monthDays, filter]);

  const isSplitLayout = width >= 768;
  const monthLabel = useMemo(
    () => format(makeLocalNoonDate(viewYear, viewMonthIndex + 1, 1), "MMMM yyyy"),
    [viewYear, viewMonthIndex],
  );

  const syncSelectedDateForMonth = (nextYear: number, nextMonthIdx: number) => {
    if (
      nextYear === todayNoon.getFullYear() &&
      nextMonthIdx === todayNoon.getMonth()
    ) {
      setSelectedDateKey(todayKey);
    } else {
      setSelectedDateKey(toDateKey(makeLocalNoonDate(nextYear, nextMonthIdx + 1, 1)));
    }
  };

  const handlePrevMonth = () => {
    triggerHaptic("selection");
    const nextYear = viewMonthIndex === 0 ? viewYear - 1 : viewYear;
    const nextMonthIdx = viewMonthIndex === 0 ? 11 : viewMonthIndex - 1;
    setViewYear(nextYear);
    setViewMonthIndex(nextMonthIdx);
    syncSelectedDateForMonth(nextYear, nextMonthIdx);
  };

  const handleNextMonth = () => {
    triggerHaptic("selection");
    const nextYear = viewMonthIndex === 11 ? viewYear + 1 : viewYear;
    const nextMonthIdx = viewMonthIndex === 11 ? 0 : viewMonthIndex + 1;
    setViewYear(nextYear);
    setViewMonthIndex(nextMonthIdx);
    syncSelectedDateForMonth(nextYear, nextMonthIdx);
  };

  const handleJumpToday = () => {
    triggerHaptic("light");
    setViewYear(todayNoon.getFullYear());
    setViewMonthIndex(todayNoon.getMonth());
    setSelectedDateKey(todayKey);
  };

  const handleSelectDay = (dayInfo: LiturgicalDayInfo) => {
    triggerHaptic("selection");
    setSelectedDateKey(dayInfo.dateKey);
  };

  const filterOptions: ReadonlyArray<{ id: CalendarFilter; label: string }> =
    settings.kidModeEnabled
      ? [
          { id: "all", label: "All Days" },
          { id: "holy_days", label: "Feast & Holy Days" },
        ]
      : [
          { id: "all", label: "All Days" },
          { id: "holy_days", label: "Holy Days" },
          { id: "fasting", label: "Fast & Abstinence" },
        ];

  const fastingTone: BadgeTone = selectedDay.fasting.isBindingObligation
    ? "warning"
    : selectedDay.fasting.isVoluntaryTraditionalObservance
      ? "gold"
      : selectedDay.fasting.level === "none"
        ? "neutral"
        : "primary";

  const cycleLabel = selectedDay.octoechosTone
    ? `Octoechos Tone ${selectedDay.octoechosTone}`
    : selectedDay.sundayCycle && selectedDay.weekdayCycle
      ? `Sunday Cycle ${selectedDay.sundayCycle} · Weekday Year ${selectedDay.weekdayCycle}`
      : null;

  const calendarGridSection = (
    <View style={styles.columnStack}>
      {/* Month / Year Switcher */}
      <Card padding="md" style={styles.monthHeaderCard}>
        <View style={styles.monthBarRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            onPress={handlePrevMonth}
            style={({ pressed }) => [
              styles.navArrowBtn,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <ChevronLeft size={20} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.monthTitleCenter}>
            <Text accessibilityRole="header" style={[type.cardTitle, { color: colors.textPrimary }]}>
              {monthLabel}
            </Text>
            <Text style={[type.caption, { color: colors.textTertiary }]}>
              {effectiveProfile.rite.shortName}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            onPress={handleNextMonth}
            style={({ pressed }) => [
              styles.navArrowBtn,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <ChevronRight size={20} color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.monthControlsRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {filterOptions.map((opt) => {
              const active = filter === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    triggerHaptic("selection");
                    setFilter(opt.id);
                  }}
                  style={({ pressed }) => [
                    styles.filterChip,
                    {
                      backgroundColor: active
                        ? colors.accentFill
                        : colors.bgSurfaceSubtle,
                      borderColor: active
                        ? colors.accentFill
                        : colors.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      type.caption,
                      {
                        color: active ? colors.onAccentFill : colors.textSecondary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Jump to today"
            onPress={handleJumpToday}
            style={({ pressed }) => [
              styles.todayButton,
              {
                backgroundColor: colors.bgTintGold,
                borderColor: colors.borderSubtle,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <CalendarDays size={14} color={colors.statusGold} />
            <Text style={[type.caption, { color: colors.statusGold, fontWeight: "700" }]}>
              Today
            </Text>
          </Pressable>
        </View>
      </Card>

      {/* Month Grid Card */}
      <Card padding="md" style={styles.gridCard}>
        {/* Weekday labels */}
        <View style={styles.weekRow}>
          {WEEKDAY_LABELS.map((wd, idx) => (
            <View key={wd} style={styles.weekdayHeaderCell}>
              <Text
                style={[
                  type.caption,
                  {
                    color: idx === 0 ? colors.accentPrimary : colors.textTertiary,
                    fontWeight: "700",
                  },
                ]}
              >
                {wd}
              </Text>
            </View>
          ))}
        </View>

        {/* Weeks */}
        <View style={styles.weeksContainer}>
          {calendarWeeks.map((week, weekIdx) => (
            <View key={`week-${weekIdx}`} style={styles.weekRow}>
              {week.map((dayInfo, cellIdx) => {
                if (!dayInfo) {
                  return <View key={`empty-${weekIdx}-${cellIdx}`} style={styles.dayCellEmpty} />;
                }

                const dayNum = Number(dayInfo.dateKey.slice(8, 10));
                const isSelected = dayInfo.dateKey === selectedDateKey;
                const isToday = dayInfo.dateKey === todayKey;
                const isMatch = matchesFilter(dayInfo, filter);
                const cellSwatch = getLiturgicalSwatch(dayInfo.color, colors);
                const hasFasting = !settings.kidModeEnabled && dayInfo.fasting.level !== "none";

                return (
                  <Pressable
                    key={dayInfo.dateKey}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${format(parseDateKey(dayInfo.dateKey), "MMMM d")}, ${dayInfo.title}${dayInfo.isHolyDayOfObligation ? ", Holy Day of Obligation" : ""}`}
                    onPress={() => handleSelectDay(dayInfo)}
                    style={({ pressed }) => [
                      styles.dayCell,
                      {
                        backgroundColor: isSelected
                          ? cellSwatch.tint
                          : isToday
                            ? colors.bgSurfaceSubtle
                            : "transparent",
                        borderColor: isSelected
                          ? cellSwatch.accent
                          : isToday
                            ? colors.accentPrimary
                            : "transparent",
                        borderWidth: isSelected ? 2 : isToday ? 1 : 1,
                        opacity: !isMatch ? 0.35 : pressed ? 0.72 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        type.subhead,
                        {
                          color: isSelected
                            ? cellSwatch.accent
                            : dayInfo.isSunday
                              ? colors.accentPrimary
                              : colors.textPrimary,
                          fontWeight: isSelected || isToday || dayInfo.isSunday ? "700" : "500",
                        },
                      ]}
                    >
                      {dayNum}
                    </Text>

                    <View style={styles.cellIndicatorsRow}>
                      <View
                        style={[
                          styles.cellColorDot,
                          { backgroundColor: cellSwatch.dot },
                        ]}
                      />
                      {dayInfo.isHolyDayOfObligation ? (
                        <View
                          style={[
                            styles.cellHolyDot,
                            { backgroundColor: colors.statusGold },
                          ]}
                        />
                      ) : null}
                      {hasFasting ? (
                        <View
                          style={[
                            styles.cellFastBar,
                            {
                              backgroundColor: dayInfo.fasting.isBindingObligation
                                ? colors.statusWarning
                                : colors.statusGold,
                              opacity: dayInfo.fasting.isBindingObligation
                                ? 1
                                : 0.72,
                            },
                          ]}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        {/* Filtered summary strip */}
        {filter !== "all" ? (
          <View
            style={[
              styles.filterSummaryBox,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {filteredMonthMatches.length}{" "}
              {filter === "holy_days"
                ? "major feast / holy days"
                : "fast or abstinence days"}{" "}
              highlighted in {monthLabel}
            </Text>
          </View>
        ) : null}

        {/* Color & Indicator Legend */}
        <View style={[styles.legendRow, { borderTopColor: colors.borderSubtle }]}>
          {LEGEND_COLORS.map((c) => {
            const s = getLiturgicalSwatch(c, colors);
            return (
              <View key={c} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: s.dot }]} />
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {s.label}
                </Text>
              </View>
            );
          })}
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: colors.statusGold },
              ]}
            />
            <Text style={[type.caption, { color: colors.textTertiary }]}>
              Holy Day
            </Text>
          </View>
          {!settings.kidModeEnabled ? (
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendBar,
                  { backgroundColor: colors.statusWarning },
                ]}
              />
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Fast / Abstinence
              </Text>
            </View>
          ) : null}
        </View>
      </Card>

      {/* Portrait Inline Selected Day Preview Strip (scrolls smoothly to details) */}
      {!isSplitLayout ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Selected day ${format(
            parseDateKey(selectedDay.dateKey),
            "MMMM d",
          )}, ${selectedDay.title}. Tap to scroll to day details`}
          onPress={() => {
            triggerHaptic("light");
            scrollRef.current?.scrollTo({
              y: Math.max(0, detailSectionY - spacing.sm),
              animated: true,
            });
          }}
          style={({ pressed }) => [
            styles.selectedPreviewStrip,
            {
              backgroundColor: colors.bgSurface,
              borderColor: selectedSwatch.accent,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <View
            style={[
              styles.colorDot,
              { backgroundColor: selectedSwatch.dot },
            ]}
          />
          <Text
            numberOfLines={1}
            style={[
              type.subhead,
              styles.previewStripText,
              { color: colors.textPrimary, fontWeight: "600" },
            ]}
          >
            {format(parseDateKey(selectedDay.dateKey), "MMM d")} ·{" "}
            {selectedDay.title}
          </Text>
          <View style={styles.previewDetailsCue}>
            <Text
              style={[
                type.caption,
                { color: colors.accentPrimary, fontWeight: "700" },
              ]}
            >
              Details
            </Text>
            <ChevronDown
              size={16}
              color={colors.accentPrimary}
              strokeWidth={2.2}
            />
          </View>
        </Pressable>
      ) : null}
    </View>
  );

  const selectedDayDetailSection = (
    <Card padding="lg" style={styles.detailCard}>
      <View style={[styles.detailAccentBar, { backgroundColor: selectedSwatch.dot }]} />
      <View style={styles.detailContent}>
        <View style={styles.detailDateRow}>
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            {format(parseDateKey(selectedDay.dateKey), "EEEE, MMMM d, yyyy")}
          </Text>
          {selectedDay.dateKey === todayKey ? (
            <Badge label="Today" tone="primary" />
          ) : null}
        </View>

        <Text accessibilityRole="header" style={[type.screenTitle, { color: colors.textPrimary }]}>
          {selectedDay.title}
        </Text>

        {selectedDay.subtitle ? (
          <Text style={[type.subhead, { color: colors.textSecondary }]}>
            {selectedDay.subtitle}
          </Text>
        ) : null}

        {selectedDay.secondaryCelebrations &&
        selectedDay.secondaryCelebrations.length > 0 ? (
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            Also commemorated: {selectedDay.secondaryCelebrations.join(" · ")}
          </Text>
        ) : null}

        {/* Badges: Season, Rank, Color, Cycle / Tone */}
        <View style={styles.badgeWrapRow}>
          <View
            style={[
              styles.colorChip,
              { backgroundColor: selectedSwatch.tint, borderColor: colors.borderSubtle },
            ]}
          >
            <View style={[styles.colorDot, { backgroundColor: selectedSwatch.dot }]} />
            <Text style={[type.badge, { color: selectedSwatch.accent }]}>
              {selectedSwatch.label}
            </Text>
          </View>
          <Badge label={selectedDay.seasonName} tone="neutral" />
          <Badge label={selectedDay.rankLabel} tone="neutral" />
          {cycleLabel ? <Badge label={cycleLabel} tone="neutral" /> : null}
        </View>

        {/* Kid Mode friendly summary OR Adult Obligation + Fasting */}
        {settings.kidModeEnabled ? (
          <View
            style={[
              styles.calloutBox,
              {
                backgroundColor: colors.bgTintGold,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text style={[type.body, { color: colors.textPrimary }]}>
              {selectedDay.kidSummary ??
                `This day belongs to ${selectedDay.seasonName}. Let us thank Jesus for His love today!`}
            </Text>
          </View>
        ) : (
          <>
            {/* Holy Day of Obligation Status */}
            {selectedDay.isHolyDayOfObligation ? (
              <View
                style={[
                  styles.calloutBox,
                  {
                    backgroundColor: colors.bgTintGold,
                    borderColor: colors.statusGold,
                  },
                ]}
              >
                <View style={styles.calloutTitleRow}>
                  <Sparkles size={16} color={colors.statusGold} />
                  <Text style={[type.bodyStrong, { color: colors.statusGold }]}>
                    Holy Day of Obligation
                  </Text>
                </View>
                <Text style={[type.subhead, { color: colors.textPrimary }]}>
                  {selectedDay.holyDayNote ??
                    "The faithful are obliged to participate in the Eucharistic Liturgy today (CIC Can. 1247 / CCEO Can. 881)."}
                </Text>
              </View>
            ) : selectedDay.holyDayNote ? (
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                {selectedDay.holyDayNote}
              </Text>
            ) : null}

            {/* Fasting & Abstinence Discipline */}
            <View
              style={[
                styles.fastingSection,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <View style={styles.calloutTitleRow}>
                <UtensilsCrossed size={16} color={colors.statusWarning} />
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Fasting & Abstinence
                </Text>
              </View>

              <View style={styles.badgeWrapRow}>
                <Badge label={selectedDay.fasting.label} tone={fastingTone} />
                {selectedDay.fasting.isBindingObligation ? (
                  <Badge label="Binding Obligation" tone="warning" />
                ) : selectedDay.fasting.isVoluntaryTraditionalObservance ? (
                  <Badge label="Voluntary Traditional" tone="gold" />
                ) : null}
              </View>

              <Text style={[type.subhead, { color: colors.textPrimary }]}>
                {selectedDay.fasting.summary}
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                {selectedDay.fasting.canonicalBasis}
              </Text>
              {selectedDay.fasting.regionalNote ? (
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {selectedDay.fasting.regionalNote}
                </Text>
              ) : null}

              <View
                style={[
                  styles.exemptionsInline,
                  {
                    backgroundColor: colors.bgTintSuccess,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.calloutTitleRow}>
                  <HeartHandshake size={15} color={colors.statusSuccess} />
                  <Text style={[type.caption, { color: colors.statusSuccess, fontWeight: "700" }]}>
                    Compassionate Exemptions
                  </Text>
                </View>
                <Text style={[type.caption, { color: colors.textPrimary }]}>
                  {selectedDay.fasting.exemptionsNote}
                </Text>
              </View>
            </View>
          </>
        )}

        {/* Lectionary Readings Citations Preview */}
        <View style={styles.readingsBlock}>
          <SectionHeader
            title="Lectionary Readings"
            subtitle={selectedLectionary.title}
          />
          {selectedLectionary.firstReading ? (
            <Text style={[type.subhead, { color: colors.textPrimary }]}>
              <Text style={styles.boldSpan}>First Reading: </Text>
              {selectedLectionary.firstReading.citation}
            </Text>
          ) : null}
          {selectedLectionary.responsorialPsalm ? (
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              <Text style={[styles.boldSpan, { color: colors.textPrimary }]}>Psalm: </Text>
              {selectedLectionary.responsorialPsalm.citation}
              {selectedLectionary.responsorialPsalm.refrain
                ? ` — "${selectedLectionary.responsorialPsalm.refrain}"`
                : ""}
            </Text>
          ) : null}
          {selectedLectionary.secondReading ? (
            <Text style={[type.subhead, { color: colors.textPrimary }]}>
              <Text style={styles.boldSpan}>Second Reading: </Text>
              {selectedLectionary.secondReading.citation}
            </Text>
          ) : null}
          <Text style={[type.subhead, { color: colors.accentPrimary }]}>
            <Text style={styles.boldSpan}>Gospel: </Text>
            {selectedLectionary.gospel.citation}
          </Text>
        </View>

        {/* Direct Action Buttons */}
        <View style={styles.actionButtonsStack}>
          <Button
            title={`Follow ${effectiveProfile.rite.eucharisticLiturgyName} for This Day`}
            variant="primary"
            size="md"
            fullWidth
            icon={<BookOpen size={17} color={colors.onAccentFill} />}
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("LiturgyFollowAlong", {
                dateKey: selectedDay.dateKey,
              });
            }}
          />
          {!settings.kidModeEnabled ? (
            <>
              <Button
                title="Lectio Divina on Gospel"
                variant="secondary"
                size="md"
                fullWidth
                icon={<BookHeart size={17} color={colors.textPrimary} />}
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("LectioDivina", {
                    dateKey: selectedDay.dateKey,
                  });
                }}
              />
              <Button
                title="Fasting & Eucharistic Fast"
                variant="secondary"
                size="md"
                fullWidth
                icon={<UtensilsCrossed size={17} color={colors.textPrimary} />}
                onPress={() => {
                  triggerHaptic("light");
                  navigation.navigate("FastingCompanion", {
                    initialDateKey: selectedDay.dateKey,
                  });
                }}
              />
            </>
          ) : null}
        </View>
      </View>
    </Card>
  );

  return (
    <Screen
      scrollRef={scrollRef}
      maxWidth={isSplitLayout ? 1120 : layout.maxContentWidth}
    >
      {isSplitLayout ? (
        <View style={styles.splitContainer}>
          <View style={styles.splitLeftCol}>{calendarGridSection}</View>
          <View style={styles.splitRightCol}>{selectedDayDetailSection}</View>
        </View>
      ) : (
        <View style={styles.stackedContainer}>
          {calendarGridSection}
          <View
            onLayout={(e) => {
              setDetailSectionY(e.nativeEvent.layout.y);
            }}
          >
            {selectedDayDetailSection}
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  splitContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xl,
  },
  splitLeftCol: {
    flex: 1.05,
  },
  splitRightCol: {
    flex: 0.95,
  },
  stackedContainer: {
    gap: spacing.lg,
  },
  columnStack: {
    gap: spacing.md,
  },
  monthHeaderCard: {
    gap: spacing.md,
  },
  monthBarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  navArrowBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  monthTitleCenter: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  monthControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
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
  todayButton: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  gridCard: {
    gap: spacing.sm,
  },
  weekRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  weekdayHeaderCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: spacing.xs,
  },
  weeksContainer: {
    gap: spacing.xs,
  },
  dayCellEmpty: {
    flex: 1,
    minHeight: 48,
  },
  dayCell: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xs,
    gap: 4,
  },
  cellIndicatorsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minHeight: 8,
  },
  cellColorDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  cellHolyDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  cellFastBar: {
    width: 8,
    height: 3,
    borderRadius: 1.5,
  },
  filterSummaryBox: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendBar: {
    width: 12,
    height: 4,
    borderRadius: 2,
  },
  selectedPreviewStrip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  previewStripText: {
    flex: 1,
  },
  previewDetailsCue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    flexShrink: 0,
  },
  detailCard: {
    flexDirection: "row",
    overflow: "hidden",
    padding: 0,
  },
  detailAccentBar: {
    width: 6,
    alignSelf: "stretch",
  },
  detailContent: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  detailDateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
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
  calloutBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  calloutTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  fastingSection: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.sm,
  },
  exemptionsInline: {
    padding: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: 4,
    marginTop: spacing.xs,
  },
  readingsBlock: {
    gap: spacing.xs,
  },
  boldSpan: {
    fontWeight: "600",
  },
  actionButtonsStack: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
