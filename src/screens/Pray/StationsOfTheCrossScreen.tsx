import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import {
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cross,
  Globe,
  Moon,
  RotateCcw,
  Sun,
  SunDim,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DevotionScheduleModal } from "@/components/DevotionScheduleModal";
import { Screen } from "@/components/Screen";
import { useAppStore } from "@/context/AppStoreContext";
import { useSanctuaryMode, type UseSanctuaryModeResult } from "@/hooks/useSanctuaryMode";
import {
  STATIONS_INDULGENCE_METADATA,
  STATIONS_OF_THE_CROSS,
} from "@/liturgy/devotions";
import { getScripturePassage } from "@/liturgy/lectionary/bible";
import type { MainTabParamList, PrayStackParamList } from "@/navigation/types";
import { layout, radii, spacing, ThemeProvider, useTheme } from "@/theme";

type Props = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "StationsOfTheCross">,
  BottomTabScreenProps<MainTabParamList>
>;

const ROMAN_NUMERALS: readonly string[] = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
  "XIII",
  "XIV",
];

interface InnerProps {
  navigation: Props["navigation"];
  sanctuary: UseSanctuaryModeResult;
}

function StationsOfTheCrossContent({ navigation, sanctuary }: InnerProps) {
  const { colors, type } = useTheme();
  const {
    settings,
    stationsIndex,
    setStationsIndex,
    isDevotionBookmarked,
    getBookmarkedDevotion,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const stationIndex = Math.max(
    0,
    Math.min(STATIONS_OF_THE_CROSS.length - 1, stationsIndex),
  );

  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [showLatinStabat, setShowLatinStabat] = useState<boolean>(
    settings.calendarConfig.showParallelLiturgicalText,
  );
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);

  const bodyScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const stationStripRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const stationPillLayoutsRef = useRef<Record<number, { x: number; width: number }>>({});
  const prevStationKeyRef = useRef<string>(`${stationIndex}-${isCompleted}`);

  const station = STATIONS_OF_THE_CROSS[stationIndex];
  const isBookmarked = isDevotionBookmarked("stations", "stations");
  const stationsBookmark = getBookmarkedDevotion("stations", "stations");
  const hasSchedule = Boolean(
    stationsBookmark?.schedule?.enabled &&
      stationsBookmark.schedule.frequency !== "none",
  );

  const scripture = useMemo(
    () => getScripturePassage(station.scriptureCitation),
    [station.scriptureCitation],
  );

  // Auto-scroll body to top and numeral strip to active station on station / completion change
  useEffect(() => {
    const key = `${stationIndex}-${isCompleted}`;
    if (prevStationKeyRef.current !== key) {
      prevStationKeyRef.current = key;
      bodyScrollRef.current?.scrollTo({
        y: 0,
        animated: !sanctuary.reduceMotionEnabled,
      });
    }
    const pillLayout = stationPillLayoutsRef.current[stationIndex];
    if (pillLayout) {
      stationStripRef.current?.scrollTo({
        x: Math.max(0, pillLayout.x - spacing.lg),
        animated: !sanctuary.reduceMotionEnabled,
      });
    }
  }, [stationIndex, isCompleted, sanctuary.reduceMotionEnabled]);

  const handleJumpStation = (index: number) => {
    triggerHaptic("selection");
    setIsCompleted(false);
    void setStationsIndex(index);
  };

  const handlePrev = () => {
    if (isCompleted) {
      triggerHaptic("selection");
      setIsCompleted(false);
      void setStationsIndex(STATIONS_OF_THE_CROSS.length - 1);
      return;
    }
    if (stationIndex > 0) {
      triggerHaptic("selection");
      void setStationsIndex(stationIndex - 1);
    }
  };

  const handleNext = () => {
    if (stationIndex < STATIONS_OF_THE_CROSS.length - 1) {
      triggerHaptic("light");
      void setStationsIndex(stationIndex + 1);
    } else {
      triggerHaptic("success");
      setIsCompleted(true);
    }
  };

  const handleRestart = () => {
    triggerHaptic("selection");
    setIsCompleted(false);
    void setStationsIndex(0);
    showToast("Returned to Station I");
  };

  const handleRecordIndulgence = () => {
    triggerHaptic("selection");
    setIsCompleted(false);
    void setStationsIndex(0);
    navigation.navigate("TodayTab", {
      screen: "Indulgences",
      params: { prefillWorkId: "stations_of_cross" },
    });
  };

  return (
    <Screen
      edges={["top", "left", "right"]}
      scrollable
      scrollRef={bodyScrollRef}
      contentPaddingBottom={spacing.xxl}
      header={
        <View
          style={[
            styles.headerWrap,
            {
              backgroundColor: colors.bgSurface,
              borderBottomColor: colors.borderSubtle,
            },
          ]}
        >
          <StatusBar style={colors.scheme === "dark" ? "light" : "dark"} />
          {/* Uncluttered Narrow-Phone Header: Back · Title · Bookmark · Reset (when > 0) */}
          <View style={styles.topHeaderRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => {
                triggerHaptic("light");
                navigation.goBack();
              }}
              style={({ pressed }) => [
                styles.iconButton,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <ChevronLeft size={20} color={colors.textPrimary} strokeWidth={2.2} />
            </Pressable>

            <Text
              numberOfLines={1}
              style={[
                type.cardTitle,
                styles.headerTitle,
                { color: colors.textPrimary },
              ]}
            >
              Stations of the Cross
            </Text>

            <View style={styles.headerRight}>
              {stationIndex > 0 || isCompleted ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Reset to Station I"
                  onPress={handleRestart}
                  style={({ pressed }) => [
                    styles.iconButton,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <RotateCcw size={17} color={colors.textSecondary} strokeWidth={2.1} />
                </Pressable>
              ) : null}

              {!settings.kidModeEnabled ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    hasSchedule
                      ? "Manage scheduled Stations of the Cross reminder"
                      : isBookmarked
                        ? "Manage Stations bookmark and reminder schedule"
                        : "Bookmark and schedule Stations of the Cross"
                  }
                  accessibilityState={{ selected: isBookmarked }}
                  onPress={() => {
                    triggerHaptic("selection");
                    setShowScheduleModal(true);
                  }}
                  style={({ pressed }) => [
                    styles.iconButton,
                    {
                      backgroundColor: isBookmarked
                        ? colors.bgTintGold
                        : colors.bgSurfaceSubtle,
                      borderColor: isBookmarked
                        ? colors.statusGold
                        : colors.borderSubtle,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Bookmark
                    size={18}
                    color={isBookmarked ? colors.statusGold : colors.textPrimary}
                    fill={isBookmarked ? colors.statusGold : "transparent"}
                    strokeWidth={2.1}
                  />
                  {hasSchedule ? (
                    <View
                      style={[
                        styles.bookmarkScheduleDot,
                        {
                          backgroundColor: colors.statusGold,
                          borderColor: colors.bgSurface,
                        },
                      ]}
                    />
                  ) : null}
                </Pressable>
              ) : stationIndex === 0 && !isCompleted ? (
                <View style={styles.iconSpacer} />
              ) : null}
            </View>
          </View>

          {/* Compact Stabat Mater & Sanctuary Controls Row */}
          <View style={styles.controlsBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                showLatinStabat
                  ? "Hide Latin Stabat Mater verse"
                  : "Show Latin Stabat Mater verse"
              }
              accessibilityState={{ selected: showLatinStabat }}
              onPress={() => {
                triggerHaptic("selection");
                setShowLatinStabat((prev) => !prev);
              }}
              style={({ pressed }) => [
                styles.controlPill,
                {
                  backgroundColor: showLatinStabat
                    ? colors.bgTintPrimary
                    : colors.bgSurfaceSubtle,
                  borderColor: showLatinStabat
                    ? colors.accentPrimary
                    : colors.borderSubtle,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Globe
                size={15}
                color={showLatinStabat ? colors.accentPrimary : colors.textSecondary}
                strokeWidth={2.2}
              />
              <Text
                style={[
                  type.caption,
                  {
                    color: showLatinStabat ? colors.accentPrimary : colors.textSecondary,
                    fontWeight: "700",
                  },
                ]}
              >
                Stabat Mater
              </Text>
            </Pressable>

            <View style={styles.rightControls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  sanctuary.isOled
                    ? "Disable pure black OLED mode"
                    : "Enable pure black OLED mode"
                }
                accessibilityState={{ selected: sanctuary.isOled }}
                onPress={() => {
                  triggerHaptic("selection");
                  sanctuary.toggleOled();
                }}
                style={({ pressed }) => [
                  styles.controlPill,
                  {
                    backgroundColor: sanctuary.isOled
                      ? colors.accentFill
                      : colors.bgSurfaceSubtle,
                    borderColor: sanctuary.isOled
                      ? colors.accentFill
                      : colors.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                {sanctuary.isOled ? (
                  <Sun size={15} color={colors.onAccentFill} strokeWidth={2.2} />
                ) : (
                  <Moon size={15} color={colors.textPrimary} strokeWidth={2.2} />
                )}
                <Text
                  style={[
                    type.caption,
                    {
                      color: sanctuary.isOled ? colors.onAccentFill : colors.textPrimary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  OLED
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  sanctuary.isDimmed ? "Restore screen brightness" : "Dim screen"
                }
                accessibilityState={{ selected: sanctuary.isDimmed }}
                onPress={() => {
                  triggerHaptic("selection");
                  void sanctuary.toggleDimmer();
                }}
                style={({ pressed }) => [
                  styles.controlPill,
                  {
                    backgroundColor: sanctuary.isDimmed
                      ? colors.bgTintGold
                      : colors.bgSurfaceSubtle,
                    borderColor: sanctuary.isDimmed
                      ? colors.statusGold
                      : colors.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                <SunDim
                  size={15}
                  color={sanctuary.isDimmed ? colors.statusGold : colors.textSecondary}
                  strokeWidth={2.2}
                />
                <Text
                  style={[
                    type.caption,
                    {
                      color: sanctuary.isDimmed ? colors.statusGold : colors.textSecondary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {sanctuary.isDimmed ? "Dimmed" : "Dim"}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Station Jump Strip I - XIV */}
          <ScrollView
            ref={stationStripRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stationStrip}
          >
            {STATIONS_OF_THE_CROSS.map((st, idx) => {
              const numeral = ROMAN_NUMERALS[idx] ?? String(st.number);
              const active = !isCompleted && idx === stationIndex;
              const visited = isCompleted || idx < stationIndex;
              return (
                <Pressable
                  key={st.number}
                  onLayout={(e) => {
                    const { x, width } = e.nativeEvent.layout;
                    stationPillLayoutsRef.current[idx] = { x, width };
                    if (idx === stationIndex) {
                      stationStripRef.current?.scrollTo({
                        x: Math.max(0, x - spacing.lg),
                        animated: false,
                      });
                    }
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Station ${numeral}: ${st.title}`}
                  accessibilityState={{ selected: active }}
                  onPress={() => handleJumpStation(idx)}
                  style={({ pressed }) => [
                    styles.stationNumPill,
                    {
                      backgroundColor: active
                        ? colors.accentFill
                        : visited
                          ? colors.bgTintPrimary
                          : colors.bgSurfaceSubtle,
                      borderColor: active
                        ? colors.accentFill
                        : visited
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
                        color: active
                          ? colors.onAccentFill
                          : visited
                            ? colors.accentPrimary
                            : colors.textSecondary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    {numeral}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      }
      footer={
        !isCompleted ? (
          <View
            style={[
              styles.footerBar,
              {
                backgroundColor: colors.bgSurface,
                borderTopColor: colors.borderSubtle,
              },
            ]}
          >
            <Button
              title="Previous"
              variant="secondary"
              size="md"
              disabled={stationIndex === 0}
              icon={<ChevronLeft size={18} color={colors.textPrimary} strokeWidth={2.2} />}
              onPress={handlePrev}
              style={styles.footerBtn}
            />
            <Button
              title={
                stationIndex === STATIONS_OF_THE_CROSS.length - 1
                  ? "Complete Stations"
                  : `Station ${ROMAN_NUMERALS[stationIndex + 1]}`
              }
              variant="primary"
              size="md"
              icon={<ChevronRight size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
              iconPosition="right"
              onPress={handleNext}
              style={styles.footerBtn}
            />
          </View>
        ) : undefined
      }
    >
      {isCompleted ? (
        <View style={styles.sectionStack}>
          <Card variant="tintedSuccess" padding="lg">
            <View style={styles.completionCol}>
              <CheckCircle2 size={38} color={colors.statusSuccess} strokeWidth={2} />
              <Text style={[type.screenTitle, { color: colors.textPrimary, textAlign: "center" }]}>
                Way of the Cross Complete
              </Text>
              <Text style={[type.body, { color: colors.textSecondary, textAlign: "center" }]}>
                You have walked all fourteen stations with our Lord from condemnation to the
                tomb, awaiting the joy of Easter morning.
              </Text>
            </View>
          </Card>

          {!settings.kidModeEnabled && settings.showIndulgences ? (
            <Card variant="tintedGold" padding="lg">
              <View style={styles.indulgenceCol}>
                <View style={styles.indulgenceHeaderRow}>
                  <Award size={20} color={colors.statusGold} strokeWidth={2.2} />
                  <Badge label={STATIONS_INDULGENCE_METADATA.grantRef} tone="gold" />
                </View>

                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Plenary Indulgence for the Way of the Cross
                </Text>

                <Text style={[type.body, { color: colors.textSecondary }]}>
                  {STATIONS_INDULGENCE_METADATA.summary}
                </Text>

                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {STATIONS_INDULGENCE_METADATA.conditionsNote}
                </Text>

                <Button
                  title="Record Stations of the Cross Indulgence (Grant 13 §2)"
                  variant="gold"
                  size="md"
                  fullWidth
                  onPress={handleRecordIndulgence}
                />
              </View>
            </Card>
          ) : null}

          <View style={styles.completionActions}>
            <Button
              title="Back to Station XIV"
              variant="secondary"
              size="md"
              onPress={handlePrev}
              style={styles.footerBtn}
            />
            <Button
              title="Begin Again (Station I)"
              variant="primary"
              size="md"
              icon={<RotateCcw size={16} color={colors.onAccentFill} strokeWidth={2.2} />}
              onPress={handleRestart}
              style={styles.footerBtn}
            />
          </View>
        </View>
      ) : (
        <View style={styles.sectionStack}>
          {/* Station Title & Adoramus Te Versicle/Response */}
          <Card variant="tintedPrimary" padding="lg">
            <View style={styles.stationHeadCol}>
              <View style={styles.stationBadgeRow}>
                <Badge
                  label={`Station ${ROMAN_NUMERALS[stationIndex]} of XIV`}
                  tone="primary"
                  icon={<Cross size={13} color={colors.accentPrimary} strokeWidth={2.4} />}
                />
                <Badge label={station.scriptureCitation} tone="gold" />
              </View>

              <Text style={[type.screenTitle, { color: colors.textPrimary }]}>
                {station.title}
              </Text>

              <View
                style={[
                  styles.adoramusBox,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                  V. {station.adorationVerse}
                </Text>
                <Text style={[type.body, { color: colors.textPrimary }]}>
                  R. {station.adorationResponse}
                </Text>
              </View>
            </View>
          </Card>

          {/* Offline WEB-CE Scripture Passage */}
          {scripture.verses.length > 0 ? (
            <Card variant="default" padding="md">
              <View style={styles.blockCol}>
                <View style={styles.scriptureMetaRow}>
                  <BookOpen size={16} color={colors.accentPrimary} strokeWidth={2.2} />
                  <Text style={[type.sectionHeader, { color: colors.accentPrimary }]}>
                    Sacred Scripture · {scripture.citation}
                  </Text>
                </View>

                <View style={styles.versesList}>
                  {scripture.verses.map((v) => (
                    <Text
                      key={`${v.chapter}:${v.verse}`}
                      style={[type.prayerBody, { color: colors.textPrimary }]}
                    >
                      <Text style={[type.caption, { color: colors.textTertiary }]}>
                        {v.verse}{" "}
                      </Text>
                      {v.text}
                    </Text>
                  ))}
                </View>

                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {scripture.translationLabel}
                </Text>
              </View>
            </Card>
          ) : null}

          {/* Meditation & Prayer */}
          <Card variant="default" padding="lg">
            <View style={styles.blockCol}>
              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                Meditation
              </Text>
              <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                {station.meditation}
              </Text>

              <View
                style={[
                  styles.divider,
                  { backgroundColor: colors.borderSubtle },
                ]}
              />

              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                Prayer
              </Text>
              <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                {station.prayer}
              </Text>

              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Traditional pause: Our Father · Hail Mary · Glory Be
                {station.number === 12
                  ? " · Kneel in brief silent adoration before Christ crucified."
                  : ""}
              </Text>
            </View>
          </Card>

          {/* Stabat Mater (PD English + Optional Latin) */}
          <Card variant="subtle" padding="md">
            <View style={styles.blockCol}>
              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                Stabat Mater · Verse {ROMAN_NUMERALS[stationIndex]}
              </Text>
              <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
                {station.stabatMaterEnglish}
              </Text>
              {showLatinStabat ? (
                <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
                  {station.stabatMaterLatin}
                </Text>
              ) : null}
            </View>
          </Card>
        </View>
      )}

      {/* Bookmark & Schedule Modal (hidden in Kid Mode) */}
      {!settings.kidModeEnabled ? (
        <DevotionScheduleModal
          visible={showScheduleModal}
          onClose={() => setShowScheduleModal(false)}
          kind="stations"
          targetId="stations"
          title="Stations of the Cross"
          subtitle="14 Stations · Via Crucis"
        />
      ) : null}
    </Screen>
  );
}

export function StationsOfTheCrossScreen(props: Props) {
  const { settings } = useAppStore();
  const { hasSerifFont } = useTheme();
  const sanctuary = useSanctuaryMode({
    tag: "confessitron-stations",
    keepAwake: true,
    autoDim: false,
    initialOled: false,
  });

  return (
    <ThemeProvider
      themeMode={settings.themeMode}
      readingScale={settings.readingScale}
      hasSerifFont={hasSerifFont}
      forceOled={sanctuary.isOled}
    >
      <StationsOfTheCrossContent navigation={props.navigation} sanctuary={sanctuary} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  topHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 0,
  },
  iconButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    position: "relative",
  },
  iconSpacer: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
  },
  bookmarkScheduleDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  controlsBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  rightControls: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
  },
  controlPill: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  stationStrip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  stationNumPill: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionStack: {
    gap: spacing.md,
  },
  stationHeadCol: {
    gap: spacing.md,
  },
  stationBadgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  adoramusBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  blockCol: {
    gap: spacing.sm,
  },
  scriptureMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  versesList: {
    gap: spacing.xs,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.xs,
  },
  completionCol: {
    alignItems: "center",
    gap: spacing.md,
  },
  indulgenceCol: {
    gap: spacing.md,
  },
  indulgenceHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  completionActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  footerBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerBtn: {
    flex: 1,
  },
});
