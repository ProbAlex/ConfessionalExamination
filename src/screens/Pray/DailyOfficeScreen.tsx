import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  BookHeart,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Globe,
  Heart,
  Moon,
  NotebookPen,
  PlusCircle,
  Sun,
  Sunrise,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { QuickLogSinModal } from "@/components/QuickLogSinModal";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import {
  buildComplineOrder,
  getAngelusOrReginaCaeli,
  getMorningOffering,
  type ComplineStep,
} from "@/liturgy/devotions";
import { useLiturgicalDay } from "@/liturgy/hooks/useLiturgicalDay";
import { getScripturePassage } from "@/liturgy/lectionary/bible";
import { getLectionaryForDay } from "@/liturgy/lectionary/citations";
import type { MainTabParamList, PrayStackParamList } from "@/navigation/types";
import { layout, radii, spacing, useTheme } from "@/theme";

type Props = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "DailyOffice">,
  BottomTabScreenProps<MainTabParamList>
>;

type OfficeHour = "morning" | "midday" | "compline";

function getDefaultHourForTimeOfDay(): OfficeHour {
  const hour = new Date().getHours();
  if (hour < 11) {
    return "morning";
  }
  if (hour < 18) {
    return "midday";
  }
  return "compline";
}

const HOUR_SEGMENTS: ReadonlyArray<{
  id: OfficeHour;
  label: string;
}> = [
  { id: "morning", label: "Morning" },
  { id: "midday", label: "Midday" },
  { id: "compline", label: "Compline" },
];

export function DailyOfficeScreen({ navigation, route }: Props) {
  const { colors, type } = useTheme();
  const { settings, triggerHaptic } = useAppStore();
  const effectiveProfile = useEffectiveProfile();
  const day = useLiturgicalDay();

  const [activeHour, setActiveHour] = useState<OfficeHour>(
    () => route.params?.initialHour ?? getDefaultHourForTimeOfDay(),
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

  useEffect(() => {
    if (route.params?.initialHour) {
      setActiveHour(route.params.initialHour);
    }
  }, [route.params?.initialHour]);

  const isEasternRite =
    effectiveProfile.riteId === "byzantine_catholic" ||
    effectiveProfile.riteId === "maronite" ||
    effectiveProfile.riteId === "syro_malabar";

  const morningOffering = useMemo(
    () => getMorningOffering(effectiveProfile.riteId),
    [effectiveProfile.riteId],
  );

  const lectionary = useMemo(() => getLectionaryForDay(day), [day]);

  const gospelPassage = useMemo(
    () => getScripturePassage(lectionary.gospel.citation),
    [lectionary.gospel.citation],
  );

  const middayPrayer = useMemo(
    () => getAngelusOrReginaCaeli(day.isEastertide),
    [day.isEastertide],
  );

  const complineOrder = useMemo(() => {
    const targetRite =
      isEasternRite && useRomanComplineOverride
        ? "roman_ordinary"
        : effectiveProfile.riteId;
    return buildComplineOrder(day, targetRite);
  }, [day, effectiveProfile.riteId, isEasternRite, useRomanComplineOverride]);

  const toggleStepScripture = (stepId: string) => {
    triggerHaptic("selection");
    setCollapsedScriptures((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const renderComplineStep = (step: ComplineStep, index: number) => {
    const passage = step.scriptureCitation
      ? getScripturePassage(step.scriptureCitation)
      : null;
    const hasScripture = Boolean(passage && passage.verses.length > 0);
    const isScriptureExpanded = !collapsedScriptures[step.id];

    return (
      <Card
        key={step.id}
        variant={step.actionHint ? "tintedPrimary" : "default"}
        padding="md"
      >
        <View style={styles.stepCol}>
          <View style={styles.stepTitleRow}>
            <Badge label={`${index + 1}`} tone="neutral" />
            <Text style={[type.cardTitle, styles.flexCol, { color: colors.textPrimary }]}>
              {step.title}
            </Text>
          </View>

          {step.rubric ? (
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {step.rubric}
            </Text>
          ) : null}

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
                style={styles.scriptureHeader}
              >
                <View style={styles.scriptureHeaderLeft}>
                  <BookOpen size={15} color={colors.accentPrimary} strokeWidth={2.2} />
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
                  <ChevronUp size={18} color={colors.textSecondary} strokeWidth={2.2} />
                ) : (
                  <ChevronDown size={18} color={colors.textSecondary} strokeWidth={2.2} />
                )}
              </Pressable>

              {isScriptureExpanded ? (
                <View style={styles.scriptureBody}>
                  {passage.verses.map((v) => (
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
              ) : (
                <View style={styles.scriptureBody}>
                  <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
                    {step.text}
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
              {step.text}
            </Text>
          )}

          {/* For Nunc Dimittis, show the Salva nos antiphon once cleanly when Scripture is expanded */}
          {step.id === "comp-nunc-dimittis" && isScriptureExpanded ? (
            <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
              {step.text.split("\n\n")[0]}
            </Text>
          ) : null}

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
              <Text style={[type.caption, { color: colors.textTertiary, fontWeight: "700" }]}>
                {complineOrder.isEasternTradition ? "SLAVONIC / TRADITIONAL" : "LATIN"}
              </Text>
              <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
                {step.parallelText}
              </Text>
            </View>
          ) : null}

          {step.actionHint ? (
            <View style={styles.examenActionRow}>
              <Button
                title="Open Daily Examen Journal"
                variant="primary"
                size="sm"
                icon={<NotebookPen size={16} color={colors.onAccentFill} strokeWidth={2.2} />}
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("JournalTab", {
                    screen: "JournalEditor",
                    params: { initialMode: "examen" },
                  });
                }}
                style={styles.flexButton}
              />
              {!settings.kidModeEnabled ? (
                <Button
                  title="Quick Log Sin"
                  variant="secondary"
                  size="sm"
                  icon={<PlusCircle size={16} color={colors.textPrimary} strokeWidth={2.2} />}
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

      {/* Hour Segmented Switcher */}
      <View
        style={[
          styles.segmentedTrack,
          {
            backgroundColor: colors.bgSurfaceSubtle,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        {HOUR_SEGMENTS.map((seg) => {
          const active = activeHour === seg.id;
          return (
            <Pressable
              key={seg.id}
              accessibilityRole="tab"
              accessibilityLabel={`${seg.label} Prayer`}
              accessibilityState={{ selected: active }}
              onPress={() => {
                triggerHaptic("selection");
                setActiveHour(seg.id);
              }}
              style={({ pressed }) => [
                styles.segmentButton,
                {
                  backgroundColor: active ? colors.accentFill : "transparent",
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              {seg.id === "morning" ? (
                <Sunrise
                  size={16}
                  color={active ? colors.onAccentFill : colors.textSecondary}
                  strokeWidth={2.2}
                />
              ) : seg.id === "midday" ? (
                <Sun
                  size={16}
                  color={active ? colors.onAccentFill : colors.textSecondary}
                  strokeWidth={2.2}
                />
              ) : (
                <Moon
                  size={16}
                  color={active ? colors.onAccentFill : colors.textSecondary}
                  strokeWidth={2.2}
                />
              )}
              <Text
                style={[
                  type.subhead,
                  {
                    color: active ? colors.onAccentFill : colors.textPrimary,
                    fontWeight: active ? "700" : "600",
                  },
                ]}
              >
                {seg.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Parallel Text Toggle Bar */}
      <View style={styles.toolsRow}>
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
              backgroundColor: showParallel ? colors.bgTintPrimary : colors.bgSurface,
              borderColor: showParallel ? colors.accentPrimary : colors.borderSubtle,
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
                color: showParallel ? colors.accentPrimary : colors.textSecondary,
                fontWeight: "700",
              },
            ]}
          >
            Parallel Latin / Traditional: {showParallel ? "On" : "Off"}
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

      {/* ─── MORNING ────────────────────────────────────────────────────────── */}
      {activeHour === "morning" ? (
        <View style={styles.sectionStack}>
          <SectionHeader
            title="Morning Offering"
            subtitle={morningOffering.subtitle}
          />

          <Card variant="default" padding="lg">
            <View style={styles.stepCol}>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                {morningOffering.title}
              </Text>
              <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                {morningOffering.text}
              </Text>
              {showParallel && morningOffering.parallelText ? (
                <View
                  style={[
                    styles.parallelBox,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[type.caption, { color: colors.textTertiary, fontWeight: "700" }]}>
                    {(morningOffering.parallelLabel ?? "TRADITIONAL").toUpperCase()}
                  </Text>
                  <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
                    {morningOffering.parallelText}
                  </Text>
                </View>
              ) : null}
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Source: {morningOffering.source}
              </Text>
            </View>
          </Card>

          <SectionHeader
            title="Today's Gospel"
            subtitle={lectionary.title}
          />

          <Card variant="tintedPrimary" padding="md">
            <View style={styles.stepCol}>
              <View style={styles.gospelHeadRow}>
                <Badge label={lectionary.gospel.citation} tone="primary" />
                <Badge label="WEB-CE Offline" tone="neutral" />
              </View>

              {gospelPassage.verses.length > 0 ? (
                <>
                  <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
                    {(expandedMorningGospel
                      ? gospelPassage.verses
                      : gospelPassage.verses.slice(0, 3)
                    )
                      .map((v) => `${v.verse} ${v.text}`)
                      .join(" ")}
                    {!expandedMorningGospel && gospelPassage.verses.length > 3 ? " …" : ""}
                  </Text>

                  {gospelPassage.verses.length > 3 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        expandedMorningGospel ? "Show less Gospel text" : "Read full Gospel"
                      }
                      onPress={() => {
                        triggerHaptic("selection");
                        setExpandedMorningGospel((prev) => !prev);
                      }}
                      style={styles.inlineLinkBtn}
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
                icon={<BookHeart size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
                onPress={() => {
                  triggerHaptic("selection");
                  navigation.navigate("LectioDivina", { dateKey: day.dateKey });
                }}
              />
            </View>
          </Card>
        </View>
      ) : null}

      {/* ─── MIDDAY ─────────────────────────────────────────────────────────── */}
      {activeHour === "midday" ? (
        <View style={styles.sectionStack}>
          <SectionHeader
            title={day.isEastertide ? "Eastertide Midday Devotion" : "Midday Devotion"}
            subtitle={middayPrayer.subtitle}
          />

          <Card variant="default" padding="lg">
            <View style={styles.stepCol}>
              <View style={styles.badgeRow}>
                <Badge
                  label={day.isEastertide ? "Eastertide · Regina Caeli" : "The Angelus"}
                  tone={day.isEastertide ? "gold" : "primary"}
                />
                {middayPrayer.seasonNote ? (
                  <Badge label={middayPrayer.seasonNote} tone="neutral" />
                ) : null}
              </View>

              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                {middayPrayer.title}
              </Text>

              <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                {middayPrayer.text}
              </Text>

              {showParallel && middayPrayer.parallelText ? (
                <View
                  style={[
                    styles.parallelBox,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[type.caption, { color: colors.textTertiary, fontWeight: "700" }]}>
                    {(middayPrayer.parallelLabel ?? "LATIN").toUpperCase()}
                  </Text>
                  <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
                    {middayPrayer.parallelText}
                  </Text>
                </View>
              ) : null}

              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Source: {middayPrayer.source}
              </Text>
            </View>
          </Card>
        </View>
      ) : null}

      {/* ─── NIGHT PRAYER (COMPLINE) ────────────────────────────────────────── */}
      {activeHour === "compline" ? (
        <View style={styles.sectionStack}>
          <SectionHeader
            title={complineOrder.title}
            subtitle={complineOrder.subtitle}
          />

          {complineOrder.steps.map((step, index) => renderComplineStep(step, index))}
        </View>
      ) : null}

      {/* Always-visible Catholic Pastoral Note */}
      <Card variant="subtle" padding="md">
        <View style={styles.pastoralRow}>
          <Heart
            size={17}
            color={colors.accentPrimary}
            strokeWidth={2}
            style={styles.topIcon}
          />
          <Text style={[type.subhead, styles.flexCol, { color: colors.textSecondary }]}>
            For lay faithful, praying the Hours is a beloved devotion offered freely in love —
            never an obligation under sin.
          </Text>
        </View>
      </Card>

      <QuickLogSinModal
        visible={quickLogOpen}
        onClose={() => setQuickLogOpen(false)}
      />
    </Screen>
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
  segmentedTrack: {
    flexDirection: "row",
    padding: spacing.xs,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  segmentButton: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  toolsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  toolPill: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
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
  scriptureBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  scriptureHeader: {
    minHeight: layout.minTouchTarget,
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
    minHeight: layout.minTouchTarget,
    justifyContent: "center",
    alignSelf: "flex-start",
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
