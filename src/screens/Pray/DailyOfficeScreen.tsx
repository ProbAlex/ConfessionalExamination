import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Bell,
  BellRing,
  BookHeart,
  BookOpen,
  Bookmark,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  CloudSun,
  Globe,
  Heart,
  Minus,
  Moon,
  NotebookPen,
  Plus,
  PlusCircle,
  Sparkles,
  Sun,
  SunDim,
  Sunrise,
  Sunset,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import {
  DevotionScheduleModal,
  formatDevotionScheduleSummary,
} from "@/components/DevotionScheduleModal";
import { QuickLogSinModal } from "@/components/QuickLogSinModal";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import {
  useSanctuaryMode,
  type UseSanctuaryModeResult,
} from "@/hooks/useSanctuaryMode";
import { useLiturgicalDay } from "@/liturgy/hooks/useLiturgicalDay";
import {
  CANONICAL_HOUR_META,
  buildCanonicalHourOrder,
  type CanonicalHourMeta,
  type ComplineStep,
} from "@/liturgy/hours";
import { getScripturePassage } from "@/liturgy/lectionary/bible";
import { getLectionaryForDay } from "@/liturgy/lectionary/citations";
import type {
  MainTabParamList,
  PrayStackParamList,
  RootStackParamList,
} from "@/navigation/types";
import { formatSlotTime12h } from "@/services/domain";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import {
  ThemeProvider,
  layout,
  radii,
  spacing,
  useTheme,
} from "@/theme";
import type {
  AngelusBellsConfig,
  CanonicalHourId,
  ReminderTime,
} from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "DailyOffice">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "PrayTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

type AngelusBellKey = "morning" | "noon" | "evening";

function resolveCanonicalHourParam(
  raw?: CanonicalHourId | "morning" | "midday",
): CanonicalHourId | null {
  if (!raw) {
    return null;
  }
  if (raw === "morning") {
    return "lauds";
  }
  if (raw === "midday") {
    return "sext";
  }
  return raw;
}

function getDefaultHourForTimeOfDay(): CanonicalHourId {
  const hour = new Date().getHours();
  if (hour >= 4 && hour <= 8) {
    return "lauds";
  }
  if (hour >= 9 && hour <= 11) {
    return "terce";
  }
  if (hour >= 12 && hour <= 14) {
    return "sext";
  }
  if (hour >= 15 && hour <= 16) {
    return "none";
  }
  if (hour >= 17 && hour <= 19) {
    return "vespers";
  }
  return "compline";
}

function stepReminderTime(time: ReminderTime, deltaMinutes: number): ReminderTime {
  const total = (time.hour * 60 + time.minute + deltaMinutes + 24 * 60) % (24 * 60);
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

function estimateReadingMinutes(steps: ComplineStep[]): number {
  const words = steps.reduce((sum, s) => {
    const t = `${s.text} ${s.rubric ?? ""}`.trim();
    return sum + (t ? t.split(/\s+/).length : 0);
  }, 0);
  return Math.max(2, Math.round(words / 145));
}

function splitAntiphon(
  raw: string,
  marker: string,
): { antiphon: string; body: string; repeats: boolean } | null {
  const blocks = raw.split(/\n\n+/);
  if (blocks.length < 2) {
    return null;
  }
  const first = blocks[0].trim();
  if (!first.startsWith(marker)) {
    return null;
  }
  const last = blocks[blocks.length - 1].trim();
  const repeats = last.startsWith(marker);
  const bodyBlocks = repeats ? blocks.slice(1, -1) : blocks.slice(1);
  return {
    antiphon: first.replace(marker, "").trim(),
    body: bodyBlocks.join("\n\n").trim(),
    repeats,
  };
}

function getHourIcon(
  hourId: CanonicalHourId,
  color: string,
  size: number,
): React.ReactNode {
  switch (hourId) {
    case "lauds":
      return <Sunrise size={size} color={color} strokeWidth={2.1} />;
    case "terce":
      return <Clock size={size} color={color} strokeWidth={2.1} />;
    case "sext":
      return <Sun size={size} color={color} strokeWidth={2.1} />;
    case "none":
      return <CloudSun size={size} color={color} strokeWidth={2.1} />;
    case "vespers":
      return <Sunset size={size} color={color} strokeWidth={2.1} />;
    case "compline":
      return <Moon size={size} color={color} strokeWidth={2.1} />;
    case "angelus":
      return <Bell size={size} color={color} strokeWidth={2.1} />;
  }
}

function getShortPillTimeLabel(hourId: CanonicalHourId): string {
  switch (hourId) {
    case "lauds":
      return "Morning";
    case "terce":
      return "9 AM";
    case "sext":
      return "12 PM";
    case "none":
      return "3 PM";
    case "vespers":
      return "Evening";
    case "compline":
      return "Night";
    case "angelus":
      return "3× Daily";
  }
}

function getCanonicalTag(
  hourId: CanonicalHourId,
  isMarianDevotion?: boolean,
): string {
  if (isMarianDevotion || hourId === "angelus") {
    return "Traditional Marian Devotion · Not a Canonical Hour";
  }
  switch (hourId) {
    case "lauds":
      return "Canonical Hour · Morning Prayer";
    case "terce":
      return "Canonical Hour · Mid-Morning (Third Hour)";
    case "sext":
      return "Canonical Hour · Midday (Sixth Hour)";
    case "none":
      return "Canonical Hour · Mid-Afternoon (Ninth Hour)";
    case "vespers":
      return "Canonical Hour · Evening Prayer";
    case "compline":
      return "Canonical Hour · Night Prayer (7-Day Cycle)";
  }
}

const CANONICAL_HOUR_PILLS: ReadonlyArray<CanonicalHourMeta> =
  CANONICAL_HOUR_META.filter((m) => !m.isMarianDevotion);

interface DailyOfficeContentProps extends Props {
  sanctuary: UseSanctuaryModeResult;
}

function DailyOfficeContent({
  navigation,
  route,
  sanctuary,
}: DailyOfficeContentProps) {
  const { colors, type } = useTheme();
  const {
    settings,
    updateSettings,
    triggerHaptic,
    isDevotionBookmarked,
    getBookmarkedDevotion,
  } = useAppStore();
  const effectiveProfile = useEffectiveProfile();
  const day = useLiturgicalDay();

  const touchMinHeight = settings.kidModeEnabled ? 56 : layout.minTouchTarget;

  const [activeHour, setActiveHour] = useState<CanonicalHourId>(
    () =>
      resolveCanonicalHourParam(route.params?.initialHour) ??
      getDefaultHourForTimeOfDay(),
  );
  const [showParallel, setShowParallel] = useState<boolean>(
    settings.calendarConfig.showParallelLiturgicalText,
  );
  const [useRomanComplineOverride, setUseRomanComplineOverride] =
    useState<boolean>(false);
  const [expandedMorningGospel, setExpandedMorningGospel] =
    useState<boolean>(false);
  const [collapsedScriptures, setCollapsedScriptures] = useState<
    Record<string, boolean>
  >({});
  const [quickLogOpen, setQuickLogOpen] = useState<boolean>(false);
  const [bookmarkModalOpen, setBookmarkModalOpen] = useState<boolean>(false);
  const [bellsExpanded, setBellsExpanded] = useState<boolean>(
    () => settings.angelusBells.enabled,
  );
  const [bellsPermissionNotice, setBellsPermissionNotice] = useState<
    string | null
  >(null);

  const userToggledOledRef = useRef(false);

  useEffect(() => {
    const resolved = resolveCanonicalHourParam(route.params?.initialHour);
    if (resolved) {
      setActiveHour(resolved);
    }
  }, [route.params?.initialHour]);

  // Gently apply OLED Sanctuary mode when switching to bedtime Compline if preferred,
  // unless the user manually toggled OLED on this screen.
  useEffect(() => {
    if (
      activeHour === "compline" &&
      settings.boothAlwaysOled &&
      !userToggledOledRef.current &&
      !sanctuary.isOled
    ) {
      sanctuary.setIsOled(true);
    }
  }, [activeHour, settings.boothAlwaysOled, sanctuary]);

  const isEasternRite =
    effectiveProfile.riteId === "byzantine_catholic" ||
    effectiveProfile.riteId === "maronite" ||
    effectiveProfile.riteId === "syro_malabar";

  const targetRite =
    activeHour === "compline" && isEasternRite && useRomanComplineOverride
      ? "roman_ordinary"
      : effectiveProfile.riteId;

  const order = useMemo(
    () => buildCanonicalHourOrder(activeHour, day, targetRite),
    [activeHour, day, targetRite],
  );

  const estimatedMinutes = useMemo(
    () => estimateReadingMinutes(order.steps),
    [order.steps],
  );

  const lectionary = useMemo(() => getLectionaryForDay(day), [day]);
  const gospelPassage = useMemo(
    () => getScripturePassage(lectionary.gospel.citation),
    [lectionary.gospel.citation],
  );

  const isBookmarked = isDevotionBookmarked("hour", activeHour);
  const bookmarkItem = getBookmarkedDevotion("hour", activeHour);
  const hasBookmarkSchedule = Boolean(
    bookmarkItem?.schedule?.enabled &&
      bookmarkItem.schedule.frequency !== "none",
  );

  const canonicalTag = getCanonicalTag(activeHour, order.isMarianDevotion);
  const angelusTitle = day.isEastertide ? "Regina Caeli" : "The Angelus";
  const angelusBells = settings.angelusBells;

  const handleToggleOled = () => {
    userToggledOledRef.current = true;
    triggerHaptic("selection");
    sanctuary.toggleOled();
  };

  const handleToggleDimmer = () => {
    triggerHaptic("selection");
    void sanctuary.toggleDimmer();
  };

  const toggleStepScripture = (stepId: string) => {
    triggerHaptic("selection");
    setCollapsedScriptures((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const updateAngelusBells = async (nextBells: AngelusBellsConfig) => {
    await updateSettings({ angelusBells: nextBells });
  };

  const handleToggleAngelusMaster = async (nextVal: boolean) => {
    triggerHaptic("selection");
    setBellsPermissionNotice(null);
    if (nextVal) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        setBellsPermissionNotice(
          "Notification permission was not granted. You can enable notifications in your device settings at any time.",
        );
        return;
      }
      setBellsExpanded(true);
    }
    await updateAngelusBells({
      ...angelusBells,
      enabled: nextVal,
    });
  };

  const handleToggleBellSlot = async (slot: AngelusBellKey, nextVal: boolean) => {
    triggerHaptic("selection");
    await updateAngelusBells({
      ...angelusBells,
      [slot]: {
        ...angelusBells[slot],
        enabled: nextVal,
      },
    });
  };

  const handleStepBellTime = async (
    slot: AngelusBellKey,
    deltaMinutes: number,
  ) => {
    triggerHaptic("selection");
    await updateAngelusBells({
      ...angelusBells,
      [slot]: {
        ...angelusBells[slot],
        time: stepReminderTime(angelusBells[slot].time, deltaMinutes),
      },
    });
  };

  const renderAntiphonCallout = (label: string, text: string) => (
    <View
      style={[
        styles.antiphonBox,
        {
          backgroundColor: colors.bgTintGold,
          borderColor: colors.statusGold,
        },
      ]}
    >
      <Text
        style={[
          type.caption,
          { color: colors.statusGold, fontWeight: "700", letterSpacing: 0.4 },
        ]}
      >
        {label.toUpperCase()}
      </Text>
      <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
        {text}
      </Text>
    </View>
  );

  const renderStep = (step: ComplineStep, index: number) => {
    const passage = step.scriptureCitation
      ? getScripturePassage(step.scriptureCitation)
      : null;
    const hasScripture = Boolean(passage && passage.verses.length > 0);
    const isScriptureExpanded = !collapsedScriptures[step.id];

    const parsedEnglish = splitAntiphon(step.text, "Antiphon:");
    const parsedParallel = step.parallelText
      ? splitAntiphon(step.parallelText, "Antiphona:")
      : null;

    return (
      <Card
        key={step.id}
        variant={step.actionHint ? "tintedPrimary" : "default"}
        padding="md"
      >
        <View style={styles.stepCol}>
          <View style={styles.stepTitleRow}>
            <Badge label={`${index + 1}`} tone="neutral" />
            <Text
              style={[
                type.cardTitle,
                styles.flexCol,
                { color: colors.textPrimary },
              ]}
            >
              {step.title}
            </Text>
          </View>

          {step.rubric ? (
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {step.rubric}
            </Text>
          ) : null}

          {parsedEnglish
            ? renderAntiphonCallout("Opening Antiphon", parsedEnglish.antiphon)
            : null}

          {hasScripture && passage ? (
            <View
              style={[
                styles.scriptureBox,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Toggle ${step.scriptureCitation} text`}
                accessibilityState={{ expanded: isScriptureExpanded }}
                onPress={() => toggleStepScripture(step.id)}
                style={[styles.scriptureHeader, { minHeight: touchMinHeight }]}
              >
                <View style={styles.scriptureHeaderLeft}>
                  <BookOpen
                    size={15}
                    color={colors.accentPrimary}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={[
                      type.subhead,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    {passage.citation} · WEB-CE
                  </Text>
                </View>
                {isScriptureExpanded ? (
                  <ChevronUp
                    size={18}
                    color={colors.textSecondary}
                    strokeWidth={2.2}
                  />
                ) : (
                  <ChevronDown
                    size={18}
                    color={colors.textSecondary}
                    strokeWidth={2.2}
                  />
                )}
              </Pressable>

              {isScriptureExpanded ? (
                <View style={styles.scriptureBody}>
                  {passage.verses.map((v) => (
                    <Text
                      key={`${v.chapter}:${v.verse}`}
                      style={[type.prayerBody, { color: colors.textPrimary }]}
                    >
                      <Text
                        style={[type.caption, { color: colors.textTertiary }]}
                      >
                        {v.verse}{" "}
                      </Text>
                      {v.text}
                    </Text>
                  ))}
                  {step.id === "comp-nunc-dimittis" ? (
                    <Text
                      style={[
                        type.prayerBody,
                        styles.gloryAppend,
                        { color: colors.textPrimary },
                      ]}
                    >
                      Glory be to the Father, and to the Son, and to the Holy
                      Spirit. As it was in the beginning, is now, and ever shall
                      be, world without end. Amen.
                    </Text>
                  ) : null}
                </View>
              ) : (
                <View style={styles.scriptureBody}>
                  <Text
                    style={[type.prayerQuote, { color: colors.textSecondary }]}
                  >
                    {parsedEnglish ? parsedEnglish.body : step.text}
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
              {parsedEnglish ? parsedEnglish.body : step.text}
            </Text>
          )}

          {parsedEnglish && parsedEnglish.repeats
            ? renderAntiphonCallout(
                "Repeat Antiphon",
                parsedEnglish.antiphon,
              )
            : null}

          {showParallel && step.parallelText ? (
            <View
              style={[
                styles.parallelBox,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text
                style={[
                  type.caption,
                  { color: colors.textTertiary, fontWeight: "700" },
                ]}
              >
                {order.isEasternTradition
                  ? step.id === "vesp-phos-hilaron"
                    ? "GREEK"
                    : "SLAVONIC / TRADITIONAL"
                  : "LATIN"}
              </Text>
              {parsedParallel ? (
                <>
                  <Text
                    style={[
                      type.prayerQuote,
                      { color: colors.textSecondary, fontStyle: "italic" },
                    ]}
                  >
                    {parsedParallel.antiphon}
                  </Text>
                  <Text
                    style={[type.prayerQuote, { color: colors.textSecondary }]}
                  >
                    {parsedParallel.body}
                  </Text>
                  {parsedParallel.repeats ? (
                    <Text
                      style={[
                        type.prayerQuote,
                        { color: colors.textSecondary, fontStyle: "italic" },
                      ]}
                    >
                      {parsedParallel.antiphon}
                    </Text>
                  ) : null}
                </>
              ) : (
                <Text
                  style={[type.prayerQuote, { color: colors.textSecondary }]}
                >
                  {step.parallelText}
                </Text>
              )}
            </View>
          ) : null}

          {step.actionHint ? (
            <View style={styles.examenActionRow}>
              <Button
                title={
                  settings.kidModeEnabled
                    ? "Open Goodnight Examen"
                    : "Open Daily Examen Journal"
                }
                variant="primary"
                size="sm"
                icon={
                  <NotebookPen
                    size={16}
                    color={colors.onAccentFill}
                    strokeWidth={2.2}
                  />
                }
                onPress={() => {
                  triggerHaptic("selection");
                  if (settings.kidModeEnabled) {
                    navigation.navigate("KidGoodnightExamen");
                  } else {
                    navigation.navigate("JournalTab", {
                      screen: "JournalEditor",
                      params: { initialMode: "examen" },
                    });
                  }
                }}
                style={styles.flexButton}
              />
              {!settings.kidModeEnabled ? (
                <Button
                  title="Quick Log Sin"
                  variant="secondary"
                  size="sm"
                  icon={
                    <PlusCircle
                      size={16}
                      color={colors.textPrimary}
                      strokeWidth={2.2}
                    />
                  }
                  onPress={() => {
                    triggerHaptic("selection");
                    setQuickLogOpen(true);
                  }}
                  style={styles.flexButton}
                />
              ) : null}
            </View>
          ) : null}
        </View>
      </Card>
    );
  };

  const bellSlots: Array<{
    key: AngelusBellKey;
    label: string;
    defaultHint: string;
  }> = [
    { key: "morning", label: "Morning Bell", defaultHint: "Traditional 6:00 AM" },
    { key: "noon", label: "Noon Bell", defaultHint: "Traditional 12:00 PM" },
    { key: "evening", label: "Evening Bell", defaultHint: "Traditional 6:00 PM" },
  ];

  return (
    <Screen scrollable contentPaddingBottom={spacing.xxl}>
      {/* Liturgical Context Banner */}
      <Card variant="subtle" padding="md">
        <View style={styles.contextCol}>
          <View style={styles.badgeRow}>
            <Badge label={effectiveProfile.rite.shortName} tone="primary" />
            <Badge label={day.seasonName} tone="gold" />
          </View>
          <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
            {day.title}
          </Text>
        </View>
      </Card>

      {/* Row 1: Canonical Hours (Liturgy of the Hours — 6 Hours) */}
      <View style={styles.selectorGroup}>
        <Text
          style={[
            type.caption,
            styles.groupEyebrow,
            { color: colors.textTertiary },
          ]}
        >
          LITURGY OF THE HOURS · 6 CANONICAL HOURS
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hourScrollContent}
        >
          {CANONICAL_HOUR_PILLS.map((meta) => {
            const active = activeHour === meta.id;
            const iconColor = active
              ? colors.onAccentFill
              : colors.textSecondary;
            return (
              <Pressable
                key={meta.id}
                accessibilityRole="tab"
                accessibilityLabel={`${meta.title}, ${meta.timeLabel}`}
                accessibilityState={{ selected: active }}
                onPress={() => {
                  triggerHaptic("selection");
                  setActiveHour(meta.id);
                }}
                style={({ pressed }) => [
                  styles.hourPill,
                  {
                    minHeight: touchMinHeight,
                    backgroundColor: active
                      ? colors.accentFill
                      : colors.bgSurface,
                    borderColor: active
                      ? colors.accentFill
                      : colors.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                {getHourIcon(meta.id, iconColor, 16)}
                <View style={styles.hourPillTextCol}>
                  <Text
                    style={[
                      type.subhead,
                      {
                        color: active
                          ? colors.onAccentFill
                          : colors.textPrimary,
                        fontWeight: active ? "700" : "600",
                      },
                    ]}
                  >
                    {meta.shortLabel}
                  </Text>
                  <Text
                    style={[
                      type.caption,
                      {
                        color: active
                          ? colors.onAccentFill
                          : colors.textTertiary,
                        fontSize: 11,
                      },
                    ]}
                  >
                    {getShortPillTimeLabel(meta.id)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Row 2: Marian Devotion (Clearly separated from Canonical Hours) */}
      <View style={styles.selectorGroup}>
        <Text
          style={[
            type.caption,
            styles.groupEyebrow,
            { color: colors.textTertiary },
          ]}
        >
          MARIAN DEVOTION · SEPARATE FROM CANONICAL HOURS
        </Text>
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel={`${angelusTitle}, 3 times daily Marian devotion`}
          accessibilityState={{ selected: activeHour === "angelus" }}
          onPress={() => {
            triggerHaptic("selection");
            setActiveHour("angelus");
          }}
          style={({ pressed }) => [
            styles.angelusPill,
            {
              minHeight: touchMinHeight,
              backgroundColor:
                activeHour === "angelus"
                  ? colors.bgTintGold
                  : colors.bgSurface,
              borderColor:
                activeHour === "angelus"
                  ? colors.statusGold
                  : colors.borderSubtle,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={styles.angelusPillLeft}>
            {angelusBells.enabled ? (
              <BellRing
                size={18}
                color={
                  activeHour === "angelus"
                    ? colors.statusGold
                    : colors.accentPrimary
                }
                strokeWidth={2.2}
              />
            ) : (
              <Bell
                size={18}
                color={
                  activeHour === "angelus"
                    ? colors.statusGold
                    : colors.textSecondary
                }
                strokeWidth={2.1}
              />
            )}
            <View style={styles.flexCol}>
              <Text
                style={[
                  type.bodyStrong,
                  {
                    color:
                      activeHour === "angelus"
                        ? colors.statusGold
                        : colors.textPrimary,
                  },
                ]}
              >
                {angelusTitle}
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                6:00 AM · 12:00 PM · 6:00 PM
                {angelusBells.enabled ? " · Bells On" : ""}
              </Text>
            </View>
          </View>
          <Badge
            label="3× Daily Marian Devotion"
            tone={activeHour === "angelus" ? "gold" : "neutral"}
          />
        </Pressable>
      </View>

      {/* Utility Bar: Bookmark & Schedule, Parallel Text, Sanctuary OLED, Dimmer */}
      <View style={styles.toolsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isBookmarked
              ? `Manage bookmark and schedule for ${order.title}`
              : `Bookmark and schedule ${order.title}`
          }
          onPress={() => {
            triggerHaptic("selection");
            setBookmarkModalOpen(true);
          }}
          style={({ pressed }) => [
            styles.toolPill,
            {
              minHeight: touchMinHeight,
              backgroundColor: isBookmarked
                ? colors.bgTintPrimary
                : colors.bgSurface,
              borderColor: isBookmarked
                ? colors.accentPrimary
                : colors.borderSubtle,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <Bookmark
            size={15}
            color={isBookmarked ? colors.accentPrimary : colors.textSecondary}
            fill={isBookmarked ? colors.accentPrimary : "none"}
            strokeWidth={2.2}
          />
          <Text
            style={[
              type.caption,
              {
                color: isBookmarked
                  ? colors.accentPrimary
                  : colors.textSecondary,
                fontWeight: "700",
              },
            ]}
          >
            {hasBookmarkSchedule
              ? "Scheduled"
              : isBookmarked
                ? "Bookmarked"
                : "Bookmark & Schedule"}
          </Text>
          {hasBookmarkSchedule ? (
            <View
              style={[
                styles.scheduleDot,
                { backgroundColor: colors.statusGold },
              ]}
            />
          ) : null}
        </Pressable>

        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Toggle Latin or traditional parallel liturgical text"
          accessibilityState={{ checked: showParallel }}
          onPress={() => {
            triggerHaptic("selection");
            setShowParallel((prev) => !prev);
          }}
          style={({ pressed }) => [
            styles.toolPill,
            {
              minHeight: touchMinHeight,
              backgroundColor: showParallel
                ? colors.bgTintPrimary
                : colors.bgSurface,
              borderColor: showParallel
                ? colors.accentPrimary
                : colors.borderSubtle,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <Globe
            size={15}
            color={showParallel ? colors.accentPrimary : colors.textSecondary}
            strokeWidth={2.2}
          />
          <Text
            style={[
              type.caption,
              {
                color: showParallel
                  ? colors.accentPrimary
                  : colors.textSecondary,
                fontWeight: "700",
              },
            ]}
          >
            Parallel: {showParallel ? "On" : "Off"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Toggle Sanctuary OLED black background"
          accessibilityState={{ checked: sanctuary.isOled }}
          onPress={handleToggleOled}
          style={({ pressed }) => [
            styles.toolPill,
            {
              minHeight: touchMinHeight,
              backgroundColor: sanctuary.isOled
                ? colors.bgTintGold
                : colors.bgSurface,
              borderColor: sanctuary.isOled
                ? colors.statusGold
                : colors.borderSubtle,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          {sanctuary.isOled ? (
            <Sparkles size={15} color={colors.statusGold} strokeWidth={2.2} />
          ) : (
            <Moon size={15} color={colors.textSecondary} strokeWidth={2.2} />
          )}
          <Text
            style={[
              type.caption,
              {
                color: sanctuary.isOled
                  ? colors.statusGold
                  : colors.textSecondary,
                fontWeight: "700",
              },
            ]}
          >
            OLED: {sanctuary.isOled ? "On" : "Off"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Toggle dim screen brightness for quiet prayer"
          accessibilityState={{ checked: sanctuary.isDimmed }}
          onPress={handleToggleDimmer}
          style={({ pressed }) => [
            styles.toolPill,
            {
              minHeight: touchMinHeight,
              backgroundColor: sanctuary.isDimmed
                ? colors.bgTintPrimary
                : colors.bgSurface,
              borderColor: sanctuary.isDimmed
                ? colors.accentPrimary
                : colors.borderSubtle,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <SunDim
            size={15}
            color={
              sanctuary.isDimmed ? colors.accentPrimary : colors.textSecondary
            }
            strokeWidth={2.2}
          />
          <Text
            style={[
              type.caption,
              {
                color: sanctuary.isDimmed
                  ? colors.accentPrimary
                  : colors.textSecondary,
                fontWeight: "700",
              },
            ]}
          >
            Dim: {sanctuary.isDimmed ? "On" : "Off"}
          </Text>
        </Pressable>

        {activeHour === "compline" && isEasternRite ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              useRomanComplineOverride
                ? "Switch back to Eastern Small Compline"
                : "View Roman Night Prayer Compline"
            }
            onPress={() => {
              triggerHaptic("selection");
              setUseRomanComplineOverride((prev) => !prev);
            }}
            style={({ pressed }) => [
              styles.toolPill,
              {
                minHeight: touchMinHeight,
                backgroundColor: useRomanComplineOverride
                  ? colors.bgTintGold
                  : colors.bgSurface,
                borderColor: useRomanComplineOverride
                  ? colors.statusGold
                  : colors.borderSubtle,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Text
              style={[
                type.caption,
                {
                  color: useRomanComplineOverride
                    ? colors.statusGold
                    : colors.textSecondary,
                  fontWeight: "700",
                },
              ]}
            >
              {useRomanComplineOverride
                ? "Viewing Roman Compline · Switch to Eastern"
                : "Also View Roman Compline"}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Active Hour / Devotion Header Card */}
      <Card
        variant={order.isMarianDevotion ? "tintedGold" : "default"}
        padding="md"
      >
        <View style={styles.contextCol}>
          <View style={styles.badgeRow}>
            <Badge
              label={canonicalTag}
              tone={order.isMarianDevotion ? "gold" : "primary"}
            />
            <Badge label={`~${estimatedMinutes} min`} tone="neutral" />
          </View>
          <Text style={[type.screenTitle, { color: colors.textPrimary }]}>
            {order.title}
          </Text>
          <Text
            style={[
              type.subhead,
              { color: colors.accentPrimary, fontWeight: "600" },
            ]}
          >
            {order.traditionalName} · {order.timeLabel}
          </Text>
          <Text style={[type.subhead, { color: colors.textSecondary }]}>
            {order.subtitle}
          </Text>
          {hasBookmarkSchedule && bookmarkItem?.schedule ? (
            <Text style={[type.caption, { color: colors.statusGold }]}>
              Reminder: {formatDevotionScheduleSummary(bookmarkItem.schedule)}
            </Text>
          ) : null}
        </View>
      </Card>

      {/* Order Steps */}
      <View style={styles.sectionStack}>
        {order.steps.map((step, index) => renderStep(step, index))}
      </View>

      {/* Inline Angelus Bells Control Card (on angelus view) */}
      {activeHour === "angelus" ? (
        <Card variant="subtle" padding="md">
          <View style={styles.bellsCol}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle Angelus Bells reminder controls"
              accessibilityState={{ expanded: bellsExpanded }}
              onPress={() => {
                triggerHaptic("selection");
                setBellsExpanded((prev) => !prev);
              }}
              style={[styles.bellsHeaderRow, { minHeight: touchMinHeight }]}
            >
              <View style={styles.angelusPillLeft}>
                <BellRing
                  size={18}
                  color={
                    angelusBells.enabled
                      ? colors.statusGold
                      : colors.accentPrimary
                  }
                  strokeWidth={2.2}
                />
                <View style={styles.flexCol}>
                  <Text
                    style={[type.cardTitle, { color: colors.textPrimary }]}
                  >
                    Angelus Bells Reminders
                  </Text>
                  <Text
                    style={[type.caption, { color: colors.textSecondary }]}
                  >
                    Automatically switches to Regina Caeli during Eastertide.
                  </Text>
                </View>
              </View>
              {bellsExpanded ? (
                <ChevronUp
                  size={18}
                  color={colors.textSecondary}
                  strokeWidth={2.2}
                />
              ) : (
                <ChevronDown
                  size={18}
                  color={colors.textSecondary}
                  strokeWidth={2.2}
                />
              )}
            </Pressable>

            <View
              style={[
                styles.bellMasterRow,
                { borderTopColor: colors.borderSubtle },
              ]}
            >
              <Text
                style={[
                  type.bodyStrong,
                  styles.flexCol,
                  { color: colors.textPrimary },
                ]}
              >
                Enable Angelus / Regina Caeli Bells
              </Text>
              <Switch
                value={angelusBells.enabled}
                onValueChange={(val) => void handleToggleAngelusMaster(val)}
                trackColor={{
                  false: colors.borderInteractive,
                  true: colors.accentPrimary,
                }}
                thumbColor={colors.bgSurface}
              />
            </View>

            {bellsPermissionNotice ? (
              <Text style={[type.caption, { color: colors.statusWarning }]}>
                {bellsPermissionNotice}
              </Text>
            ) : null}

            {bellsExpanded && angelusBells.enabled ? (
              <View style={styles.bellSlotsWrap}>
                {bellSlots.map((slot) => {
                  const cfg = angelusBells[slot.key];
                  return (
                    <View
                      key={slot.key}
                      style={[
                        styles.bellSlotCard,
                        {
                          backgroundColor: colors.bgSurface,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      <View style={styles.bellSlotTop}>
                        <View style={styles.flexCol}>
                          <Text
                            style={[
                              type.bodyStrong,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {slot.label}
                          </Text>
                          <Text
                            style={[
                              type.caption,
                              { color: colors.textTertiary },
                            ]}
                          >
                            {slot.defaultHint}
                          </Text>
                        </View>
                        <Switch
                          value={cfg.enabled}
                          onValueChange={(val) =>
                            void handleToggleBellSlot(slot.key, val)
                          }
                          trackColor={{
                            false: colors.borderInteractive,
                            true: colors.accentPrimary,
                          }}
                          thumbColor={colors.bgSurface}
                        />
                      </View>

                      {cfg.enabled ? (
                        <View style={styles.stepperRow}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`${slot.label} 15 minutes earlier`}
                            onPress={() =>
                              void handleStepBellTime(slot.key, -15)
                            }
                            style={[
                              styles.stepperBtn,
                              {
                                minHeight: touchMinHeight,
                                minWidth: touchMinHeight,
                                backgroundColor: colors.bgSurfaceSubtle,
                                borderColor: colors.borderSubtle,
                              },
                            ]}
                          >
                            <Minus
                              size={16}
                              color={colors.textPrimary}
                              strokeWidth={2.2}
                            />
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: colors.textPrimary,
                                  fontWeight: "700",
                                },
                              ]}
                            >
                              15m
                            </Text>
                          </Pressable>

                          <Text
                            style={[
                              type.cardTitle,
                              { color: colors.textPrimary, fontWeight: "700" },
                            ]}
                          >
                            {formatSlotTime12h(cfg.time.hour, cfg.time.minute)}
                          </Text>

                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`${slot.label} 15 minutes later`}
                            onPress={() =>
                              void handleStepBellTime(slot.key, 15)
                            }
                            style={[
                              styles.stepperBtn,
                              {
                                minHeight: touchMinHeight,
                                minWidth: touchMinHeight,
                                backgroundColor: colors.bgSurfaceSubtle,
                                borderColor: colors.borderSubtle,
                              },
                            ]}
                          >
                            <Plus
                              size={16}
                              color={colors.textPrimary}
                              strokeWidth={2.2}
                            />
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: colors.textPrimary,
                                  fontWeight: "700",
                                },
                              ]}
                            >
                              15m
                            </Text>
                          </Pressable>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ) : null}
          </View>
        </Card>
      ) : null}

      {/* Today's Gospel Companion on Lauds (Preserves Morning Lectio Link) */}
      {activeHour === "lauds" ? (
        <View style={styles.sectionStack}>
          <SectionHeader title="Today's Gospel" subtitle={lectionary.title} />

          <Card variant="tintedPrimary" padding="md">
            <View style={styles.stepCol}>
              <View style={styles.gospelHeadRow}>
                <Badge label={lectionary.gospel.citation} tone="primary" />
                <Badge label="WEB-CE Offline" tone="neutral" />
              </View>

              {gospelPassage.verses.length > 0 ? (
                <>
                  <Text
                    style={[type.prayerQuote, { color: colors.textPrimary }]}
                  >
                    {(expandedMorningGospel
                      ? gospelPassage.verses
                      : gospelPassage.verses.slice(0, 3)
                    )
                      .map((v) => `${v.verse} ${v.text}`)
                      .join(" ")}
                    {!expandedMorningGospel && gospelPassage.verses.length > 3
                      ? " …"
                      : ""}
                  </Text>

                  {gospelPassage.verses.length > 3 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        expandedMorningGospel
                          ? "Show less Gospel text"
                          : "Read full Gospel"
                      }
                      onPress={() => {
                        triggerHaptic("selection");
                        setExpandedMorningGospel((prev) => !prev);
                      }}
                      style={[
                        styles.inlineLinkBtn,
                        { minHeight: touchMinHeight },
                      ]}
                    >
                      <Text
                        style={[
                          type.subhead,
                          { color: colors.accentPrimary, fontWeight: "700" },
                        ]}
                      >
                        {expandedMorningGospel
                          ? "Show compact excerpt"
                          : `Read full Gospel (${gospelPassage.verses.length} verses)`}
                      </Text>
                    </Pressable>
                  ) : null}
                </>
              ) : null}

              <Button
                title="Pray Lectio Divina with Today's Gospel"
                variant="primary"
                size="md"
                fullWidth
                icon={
                  <BookHeart
                    size={18}
                    color={colors.onAccentFill}
                    strokeWidth={2.2}
                  />
                }
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("LectioDivina", { dateKey: day.dateKey });
                }}
              />
            </View>
          </Card>
        </View>
      ) : null}

      {/* Quick Office Reminder Footer Card (on Lauds / Compline) */}
      {activeHour === "lauds" || activeHour === "compline" ? (
        <Card variant="subtle" padding="md">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Manage Morning and Night Prayer reminders in Settings"
            onPress={() => {
              triggerHaptic("selection");
              navigation.navigate("Settings", { initialSection: "reminders" });
            }}
            style={({ pressed }) => [
              styles.reminderFooterRow,
              { minHeight: touchMinHeight, opacity: pressed ? 0.78 : 1 },
            ]}
          >
            <Bell size={18} color={colors.accentPrimary} strokeWidth={2.1} />
            <View style={styles.flexCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Morning & Night Prayer Reminders
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                {settings.dailyOfficeReminderEnabled
                  ? `On · Lauds ${formatSlotTime12h(
                      settings.dailyOfficeMorningTime.hour,
                      settings.dailyOfficeMorningTime.minute,
                    )} · Compline ${formatSlotTime12h(
                      settings.dailyOfficeComplineTime.hour,
                      settings.dailyOfficeComplineTime.minute,
                    )}`
                  : "Off · Tap to schedule gentle daily reminders"}
              </Text>
            </View>
            <ChevronRight
              size={18}
              color={colors.textTertiary}
              strokeWidth={2.2}
            />
          </Pressable>
        </Card>
      ) : null}

      {/* Source Attribution & Always-Visible Pastoral Note */}
      <Card variant="subtle" padding="md">
        <View style={styles.pastoralCol}>
          <View style={styles.pastoralRow}>
            <Heart
              size={17}
              color={colors.accentPrimary}
              strokeWidth={2}
              style={styles.topIcon}
            />
            <Text
              style={[
                type.subhead,
                styles.flexCol,
                { color: colors.textSecondary },
              ]}
            >
              {order.pastoralNote}
            </Text>
          </View>
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            Sources: {order.sourceAttribution}
          </Text>
        </View>
      </Card>

      <QuickLogSinModal
        visible={quickLogOpen}
        onClose={() => setQuickLogOpen(false)}
      />

      <DevotionScheduleModal
        visible={bookmarkModalOpen}
        onClose={() => setBookmarkModalOpen(false)}
        kind="hour"
        targetId={activeHour}
        title={order.title}
        subtitle={order.subtitle}
      />
    </Screen>
  );
}

export function DailyOfficeScreen(props: Props) {
  const { settings } = useAppStore();
  const { hasSerifFont } = useTheme();
  const initialHour =
    resolveCanonicalHourParam(props.route.params?.initialHour) ??
    getDefaultHourForTimeOfDay();

  const sanctuary = useSanctuaryMode({
    tag: "confessitron-daily-office",
    keepAwake: true,
    autoDim: false,
    initialOled: initialHour === "compline" && settings.boothAlwaysOled,
  });

  return (
    <ThemeProvider
      themeMode={settings.themeMode}
      readingScale={settings.readingScale}
      hasSerifFont={hasSerifFont}
      forceOled={sanctuary.isOled}
    >
      <DailyOfficeContent {...props} sanctuary={sanctuary} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  contextCol: {
    gap: spacing.xs,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  selectorGroup: {
    gap: spacing.xs,
  },
  groupEyebrow: {
    fontWeight: "700",
    letterSpacing: 0.5,
    paddingHorizontal: spacing.xs,
  },
  hourScrollContent: {
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  hourPill: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  hourPillTextCol: {
    gap: 1,
  },
  angelusPill: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  angelusPillLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
    minWidth: 180,
  },
  toolsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  toolPill: {
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  scheduleDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginLeft: 2,
  },
  sectionStack: {
    gap: spacing.md,
  },
  stepCol: {
    gap: spacing.md,
  },
  stepTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  flexCol: {
    flex: 1,
  },
  antiphonBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  scriptureBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  scriptureHeader: {
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  scriptureHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flex: 1,
  },
  scriptureBody: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  gloryAppend: {
    marginTop: spacing.xs,
  },
  parallelBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  examenActionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  flexButton: {
    flexGrow: 1,
  },
  gospelHeadRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  inlineLinkBtn: {
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  bellsCol: {
    gap: spacing.sm,
  },
  bellsHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  bellMasterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  bellSlotsWrap: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  bellSlotCard: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  bellSlotTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  stepperBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  reminderFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  pastoralCol: {
    gap: spacing.sm,
  },
  pastoralRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  topIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
});
