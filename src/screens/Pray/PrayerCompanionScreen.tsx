import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Circle,
  Globe,
  Heart,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  SunDim,
  Undo2,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { useSanctuaryMode, type UseSanctuaryModeResult } from "@/hooks/useSanctuaryMode";
import {
  buildChotkiSequence,
  buildDivineMercySequence,
  buildKidDecadeSequence,
  buildRosaryBeadSequence,
  buildStMichaelChapletSequence,
  getRecommendedRosaryMysterySet,
  ROSARY_MYSTERIES,
  ROSARY_MYSTERY_SET_LABELS,
  type PrayerBeadStep,
} from "@/liturgy/devotions";
import { useLiturgicalDay } from "@/liturgy/hooks/useLiturgicalDay";
import { getScripturePassage } from "@/liturgy/lectionary/bible";
import type { MainTabParamList, PrayStackParamList } from "@/navigation/types";
import { layout, radii, spacing, ThemeProvider, useTheme } from "@/theme";
import type { PrayerCompanionMode, RosaryMysterySetId } from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "PrayerCompanion">,
  BottomTabScreenProps<MainTabParamList>
>;

type ChotkiTarget = 33 | 50 | 100 | 0;

const ADULT_MODE_OPTIONS: ReadonlyArray<{
  id: Exclude<PrayerCompanionMode, "kid_decade">;
  label: string;
  shortLabel: string;
}> = [
  { id: "rosary", label: "Holy Rosary", shortLabel: "Rosary" },
  { id: "divine_mercy", label: "Divine Mercy Chaplet", shortLabel: "Divine Mercy" },
  { id: "st_michael", label: "Chaplet of St. Michael", shortLabel: "St. Michael" },
  { id: "chotki", label: "Chotki (Prayer Rope)", shortLabel: "Chotki" },
];

const MYSTERY_SETS: ReadonlyArray<{ id: RosaryMysterySetId; label: string }> = [
  { id: "joyful", label: "Joyful" },
  { id: "luminous", label: "Luminous" },
  { id: "sorrowful", label: "Sorrowful" },
  { id: "glorious", label: "Glorious" },
];

const CHOTKI_TARGETS: ReadonlyArray<{ value: ChotkiTarget; label: string }> = [
  { value: 33, label: "33" },
  { value: 50, label: "50" },
  { value: 100, label: "100" },
  { value: 0, label: "Open" },
];

function getStepHapticKind(
  step: PrayerBeadStep,
  isCompletingDecade: boolean,
): "light" | "medium" | "success" {
  if (isCompletingDecade) {
    return "success";
  }
  switch (step.type) {
    case "hail_mary":
    case "sorrowful_passion":
    case "chotki_knot":
      return "light";
    default:
      return "medium";
  }
}

interface InnerProps {
  navigation: Props["navigation"];
  route: Props["route"];
  sanctuary: UseSanctuaryModeResult;
}

function PrayerCompanionContent({ navigation, route, sanctuary }: InnerProps) {
  const { colors, type } = useTheme();
  const {
    settings,
    prayerSession,
    savePrayerSession,
    triggerHaptic,
    showToast,
  } = useAppStore();
  const effectiveProfile = useEffectiveProfile();
  const day = useLiturgicalDay();

  const isKidMode = settings.kidModeEnabled;

  // Determine initial values cleanly from route params -> persisted session -> rite/day defaults
  const initialUse15Cycle = useMemo(() => {
    if (prayerSession?.useTraditional15Cycle !== undefined) {
      return prayerSession.useTraditional15Cycle;
    }
    return settings.useTraditional15MysteryRosary;
  }, [prayerSession?.useTraditional15Cycle, settings.useTraditional15MysteryRosary]);

  const initialMode = useMemo<PrayerCompanionMode>(() => {
    if (isKidMode) {
      return "kid_decade";
    }
    if (route.params?.initialMode) {
      return route.params.initialMode;
    }
    if (prayerSession?.mode && prayerSession.mode !== "kid_decade") {
      return prayerSession.mode;
    }
    if (effectiveProfile.features.supportsChotkiDefault) {
      return "chotki";
    }
    return "rosary";
  }, [
    isKidMode,
    route.params?.initialMode,
    prayerSession?.mode,
    effectiveProfile.features.supportsChotkiDefault,
  ]);

  const initialMysterySet = useMemo<RosaryMysterySetId>(() => {
    if (route.params?.initialMysterySet) {
      return route.params.initialMysterySet;
    }
    if (
      prayerSession?.mysterySet &&
      (!route.params?.initialMode || route.params.initialMode === prayerSession.mode)
    ) {
      return prayerSession.mysterySet;
    }
    return getRecommendedRosaryMysterySet(new Date(), day.seasonId, initialUse15Cycle);
  }, [
    route.params?.initialMysterySet,
    route.params?.initialMode,
    prayerSession?.mysterySet,
    prayerSession?.mode,
    day.seasonId,
    initialUse15Cycle,
  ]);

  const initialChotkiTarget: ChotkiTarget =
    prayerSession?.chotkiTarget !== undefined ? prayerSession.chotkiTarget : 33;

  const initialBeadIndex = useMemo(() => {
    if (!prayerSession) {
      return 0;
    }
    if (route.params?.initialMode && route.params.initialMode !== prayerSession.mode) {
      return 0;
    }
    if (
      route.params?.initialMysterySet &&
      route.params.initialMysterySet !== prayerSession.mysterySet
    ) {
      return 0;
    }
    if (prayerSession.mode !== initialMode) {
      return 0;
    }
    return Math.max(0, prayerSession.beadIndex);
  }, [
    prayerSession,
    route.params?.initialMode,
    route.params?.initialMysterySet,
    initialMode,
  ]);

  const [mode, setMode] = useState<PrayerCompanionMode>(initialMode);
  const [useTraditional15Cycle, setUseTraditional15Cycle] =
    useState<boolean>(initialUse15Cycle);
  const [mysterySet, setMysterySet] = useState<RosaryMysterySetId>(initialMysterySet);
  const [kidMysteryIndex, setKidMysteryIndex] = useState<number>(0);
  const [chotkiTarget, setChotkiTarget] = useState<ChotkiTarget>(initialChotkiTarget);
  const [freeChotkiCount, setFreeChotkiCount] = useState<number>(0);
  const [beadIndex, setBeadIndex] = useState<number>(initialBeadIndex);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [showScripture, setShowScripture] = useState<boolean>(true);
  const [showParallelText, setShowParallelText] = useState<boolean>(
    settings.calendarConfig.showParallelLiturgicalText,
  );

  const hasMountedRef = useRef(false);

  // Sync Kid Mode lock if toggled globally
  useEffect(() => {
    if (isKidMode && mode !== "kid_decade") {
      setMode("kid_decade");
      setBeadIndex(0);
      setIsCompleted(false);
    }
  }, [isKidMode, mode]);

  // Sync route params when navigating back to an already-mounted PrayerCompanion screen
  useEffect(() => {
    const paramMode = route.params?.initialMode;
    const paramMystery = route.params?.initialMysterySet;
    if (!paramMode && !paramMystery) {
      return;
    }

    let changed = false;
    if (paramMode) {
      const nextMode: PrayerCompanionMode = isKidMode ? "kid_decade" : paramMode;
      setMode((prev) => {
        if (prev !== nextMode) {
          changed = true;
          return nextMode;
        }
        return prev;
      });
    }
    if (paramMystery) {
      setMysterySet((prev) => {
        if (prev !== paramMystery) {
          changed = true;
          return paramMystery;
        }
        return prev;
      });
    }
    if (changed) {
      setKidMysteryIndex(0);
      setBeadIndex(0);
      setFreeChotkiCount(0);
      setIsCompleted(false);
    }
  }, [isKidMode, route.params?.initialMode, route.params?.initialMysterySet]);

  // Build active bead sequence
  const sequence = useMemo<PrayerBeadStep[]>(() => {
    switch (mode) {
      case "rosary":
        return buildRosaryBeadSequence(mysterySet);
      case "divine_mercy":
        return buildDivineMercySequence();
      case "st_michael":
        return buildStMichaelChapletSequence();
      case "chotki":
        return buildChotkiSequence(chotkiTarget);
      case "kid_decade":
        return buildKidDecadeSequence(mysterySet, kidMysteryIndex);
    }
  }, [mode, mysterySet, chotkiTarget, kidMysteryIndex]);

  // Clamp beadIndex safely whenever sequence length changes
  const safeIndex = Math.min(Math.max(0, beadIndex), Math.max(0, sequence.length - 1));
  const currentStep = sequence[safeIndex];

  // Auto-persist session cleanly after mount
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    void savePrayerSession({
      mode,
      mysterySet,
      chotkiTarget,
      beadIndex: isCompleted ? 0 : safeIndex,
      updatedAt: new Date().toISOString(),
      useTraditional15Cycle,
    });
  }, [
    mode,
    mysterySet,
    chotkiTarget,
    safeIndex,
    isCompleted,
    useTraditional15Cycle,
    savePrayerSession,
  ]);

  const recommendedMysterySet = useMemo(
    () => getRecommendedRosaryMysterySet(new Date(), day.seasonId, useTraditional15Cycle),
    [day.seasonId, useTraditional15Cycle],
  );

  // Resolve inline WEB-CE Scripture passage for the active Rosary mystery
  const activeScripture = useMemo(() => {
    if (!currentStep?.scriptureCitation) {
      return null;
    }
    const passage = getScripturePassage(currentStep.scriptureCitation);
    return passage.verses.length > 0 ? passage : null;
  }, [currentStep?.scriptureCitation]);

  // Reorder adult mode chips so Eastern Catholics see Chotki & Rosary right up front
  const orderedModeOptions = useMemo(() => {
    if (effectiveProfile.features.supportsChotkiDefault) {
      return [
        ADULT_MODE_OPTIONS[3], // Chotki
        ADULT_MODE_OPTIONS[0], // Rosary
        ADULT_MODE_OPTIONS[1], // Divine Mercy
        ADULT_MODE_OPTIONS[2], // St. Michael
      ];
    }
    return ADULT_MODE_OPTIONS;
  }, [effectiveProfile.features.supportsChotkiDefault]);

  const handleSelectMode = (nextMode: PrayerCompanionMode) => {
    if (nextMode === mode) {
      return;
    }
    triggerHaptic("selection");
    setMode(nextMode);
    setBeadIndex(0);
    setFreeChotkiCount(0);
    setIsCompleted(false);
  };

  const handleSelectMysterySet = (nextSet: RosaryMysterySetId) => {
    if (nextSet === mysterySet && !isCompleted) {
      return;
    }
    triggerHaptic("selection");
    setMysterySet(nextSet);
    setKidMysteryIndex(0);
    setBeadIndex(0);
    setIsCompleted(false);
  };

  const handleToggle15Cycle = () => {
    const nextCycle = !useTraditional15Cycle;
    triggerHaptic("selection");
    setUseTraditional15Cycle(nextCycle);
    const nextRec = getRecommendedRosaryMysterySet(new Date(), day.seasonId, nextCycle);
    setMysterySet(nextRec);
    setBeadIndex(0);
    setIsCompleted(false);
    showToast(
      nextCycle
        ? `Traditional 15-Mystery cycle: ${ROSARY_MYSTERY_SET_LABELS[nextRec]}`
        : `Standard 20-Mystery cycle: ${ROSARY_MYSTERY_SET_LABELS[nextRec]}`,
    );
  };

  const handleSelectChotkiTarget = (target: ChotkiTarget) => {
    triggerHaptic("selection");
    setChotkiTarget(target);
    setBeadIndex(0);
    setFreeChotkiCount(0);
    setIsCompleted(false);
  };

  const handleAdvanceBead = useCallback(() => {
    if (isCompleted) {
      return;
    }

    // Open-count ("Free") Chotki loops smoothly on knot 100 while tracking total knots
    if (mode === "chotki" && chotkiTarget === 0) {
      const nextIdx = safeIndex + 1;
      const isLastKnotBeforeClosing =
        nextIdx === sequence.length - 1 && sequence[nextIdx]?.type === "closing";

      if (currentStep?.type === "chotki_knot") {
        setFreeChotkiCount((prev) => prev + 1);
      }

      if (isLastKnotBeforeClosing) {
        triggerHaptic("medium");
        // Loop back cleanly to knot 1 (index 1) so Free Chotki never cuts off prayer
        setBeadIndex(1);
        return;
      }

      const nextStep = sequence[nextIdx];
      if (nextStep) {
        triggerHaptic(getStepHapticKind(nextStep, Boolean(nextStep.isDivider)));
        setBeadIndex(nextIdx);
      }
      return;
    }

    const nextIdx = safeIndex + 1;
    if (nextIdx >= sequence.length) {
      triggerHaptic("success");
      setIsCompleted(true);
      return;
    }

    const nextStep = sequence[nextIdx];
    const completingDecade =
      (currentStep?.type === "hail_mary" && currentStep.beadInDecade === 10) ||
      (currentStep?.type === "sorrowful_passion" && currentStep.beadInDecade === 10) ||
      nextStep.type === "closing";

    triggerHaptic(getStepHapticKind(nextStep, completingDecade));
    setBeadIndex(nextIdx);
  }, [isCompleted, mode, chotkiTarget, safeIndex, sequence, currentStep, triggerHaptic]);

  const handleUndoBead = useCallback(() => {
    if (isCompleted) {
      triggerHaptic("selection");
      setIsCompleted(false);
      setBeadIndex(Math.max(0, sequence.length - 1));
      return;
    }
    if (safeIndex <= 0) {
      return;
    }
    triggerHaptic("selection");
    if (mode === "chotki" && chotkiTarget === 0) {
      if (currentStep?.type === "chotki_knot" && freeChotkiCount > 0) {
        setFreeChotkiCount((prev) => Math.max(0, prev - 1));
      }
      if (safeIndex === 1 && freeChotkiCount >= 100) {
        setBeadIndex(Math.max(1, sequence.length - 2));
        return;
      }
    }
    setBeadIndex(safeIndex - 1);
  }, [
    isCompleted,
    safeIndex,
    sequence.length,
    mode,
    chotkiTarget,
    currentStep?.type,
    freeChotkiCount,
    triggerHaptic,
  ]);

  const handleReset = useCallback(() => {
    triggerHaptic("medium");
    setBeadIndex(0);
    setFreeChotkiCount(0);
    setIsCompleted(false);
    showToast("Returned to the beginning");
  }, [triggerHaptic, showToast]);

  const handleFinishFreeChotki = () => {
    triggerHaptic("success");
    setIsCompleted(true);
  };

  const handleRecordRosaryIndulgence = () => {
    triggerHaptic("selection");
    navigation.navigate("TodayTab", {
      screen: "Indulgences",
      params: { prefillWorkId: "group_rosary" },
    });
  };

  const handleJumpToKidBead = (beadNumber: number) => {
    // In buildKidDecadeSequence: 0=sign, 1=story, 2=our_father, 3..12=hail_mary 1..10, 13=glory_be
    const targetIdx = 2 + beadNumber;
    if (targetIdx >= 0 && targetIdx < sequence.length) {
      triggerHaptic("light");
      setIsCompleted(false);
      setBeadIndex(targetIdx);
    }
  };

  // Visual bead progress calculation for the active decade / choir
  const beadVisualInfo = useMemo(() => {
    if (!currentStep) {
      return null;
    }
    if (mode === "kid_decade") {
      const activeBead =
        currentStep.type === "hail_mary"
          ? (currentStep.beadInDecade ?? 0)
          : currentStep.type === "glory_be"
            ? 11
            : 0;
      return { total: 10, active: activeBead, isKid: true };
    }
    if (
      (mode === "rosary" || mode === "divine_mercy") &&
      currentStep.decadeNumber !== undefined
    ) {
      const activeBead =
        currentStep.type === "hail_mary" || currentStep.type === "sorrowful_passion"
          ? (currentStep.beadInDecade ?? 0)
          : currentStep.type === "glory_be"
            ? 11
            : 0;
      return { total: 10, active: activeBead, isKid: false };
    }
    if (mode === "st_michael" && currentStep.decadeNumber !== undefined) {
      const activeBead =
        currentStep.type === "hail_mary" ? (currentStep.beadInDecade ?? 0) : 0;
      return { total: 3, active: activeBead, isKid: false };
    }
    return null;
  }, [currentStep, mode]);

  const progressRatio =
    sequence.length > 1
      ? Math.min(1, isCompleted ? 1 : safeIndex / (sequence.length - 1))
      : 0;

  const isKidCanvas = mode === "kid_decade";
  const nextStepPreview =
    !isCompleted && safeIndex + 1 < sequence.length ? sequence[safeIndex + 1] : null;

  return (
    <Screen
      edges={["top", "left", "right"]}
      scrollable
      contentPaddingBottom={spacing.xxl}
      header={
        <View
          style={[
            styles.sanctuaryBar,
            {
              backgroundColor: colors.bgSurface,
              borderBottomColor: colors.borderSubtle,
            },
          ]}
        >
          <View style={styles.barLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => {
                triggerHaptic("light");
                navigation.goBack();
              }}
              style={({ pressed }) => [
                styles.backIconButton,
                isKidCanvas ? styles.kidBackIconButton : null,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <ChevronLeft size={20} color={colors.textPrimary} strokeWidth={2.2} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Undo previous bead"
              accessibilityState={{ disabled: safeIndex === 0 && !isCompleted }}
              disabled={safeIndex === 0 && !isCompleted}
              onPress={handleUndoBead}
              style={({ pressed }) => [
                styles.barPill,
                isKidCanvas ? styles.kidBarPill : null,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderInteractive,
                  opacity:
                    safeIndex === 0 && !isCompleted ? 0.4 : pressed ? 0.72 : 1,
                },
              ]}
            >
              <Undo2 size={16} color={colors.textPrimary} strokeWidth={2.2} />
              <Text style={[type.caption, { color: colors.textPrimary, fontWeight: "700" }]}>
                Undo
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reset prayer from start"
              onPress={handleReset}
              style={({ pressed }) => [
                styles.barPill,
                isKidCanvas ? styles.kidBarPill : null,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <RotateCcw size={15} color={colors.textSecondary} strokeWidth={2.2} />
              <Text style={[type.caption, { color: colors.textSecondary, fontWeight: "600" }]}>
                Reset
              </Text>
            </Pressable>
          </View>

          <View style={styles.barRight}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                sanctuary.isOled ? "Disable pure black OLED mode" : "Enable pure black OLED mode"
              }
              accessibilityState={{ selected: sanctuary.isOled }}
              onPress={() => {
                triggerHaptic("selection");
                sanctuary.toggleOled();
              }}
              style={({ pressed }) => [
                styles.barPill,
                isKidCanvas ? styles.kidBarPill : null,
                {
                  backgroundColor: sanctuary.isOled
                    ? colors.accentFill
                    : colors.bgSurfaceSubtle,
                  borderColor: sanctuary.isOled
                    ? colors.accentFill
                    : colors.borderSubtle,
                  opacity: pressed ? 0.75 : 1,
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
                sanctuary.isDimmed ? "Restore screen brightness" : "Dim screen for sanctuary prayer"
              }
              accessibilityState={{ selected: sanctuary.isDimmed }}
              onPress={() => {
                triggerHaptic("selection");
                void sanctuary.toggleDimmer();
              }}
              style={({ pressed }) => [
                styles.barPill,
                isKidCanvas ? styles.kidBarPill : null,
                {
                  backgroundColor: sanctuary.isDimmed
                    ? colors.bgTintGold
                    : colors.bgSurfaceSubtle,
                  borderColor: sanctuary.isDimmed
                    ? colors.statusGold
                    : colors.borderSubtle,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <SunDim
                size={16}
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
      }
    >
      {/* Adult Mode Selector Chips (hidden when Kid Mode is active) */}
      {!isKidMode ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {orderedModeOptions.map((option) => {
            const active = mode === option.id;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{ selected: active }}
                onPress={() => handleSelectMode(option.id)}
                style={({ pressed }) => [
                  styles.modeChip,
                  {
                    backgroundColor: active ? colors.accentFill : colors.bgSurface,
                    borderColor: active ? colors.accentFill : colors.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    type.subhead,
                    {
                      color: active ? colors.onAccentFill : colors.textPrimary,
                      fontWeight: active ? "700" : "600",
                    },
                  ]}
                >
                  {option.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        <Card variant="tintedGold" padding="md">
          <View style={styles.kidIntroRow}>
            <Sparkles size={22} color={colors.statusGold} strokeWidth={2.2} />
            <View style={styles.flexCol}>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                One-Decade Kids Rosary
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Tap the big beads or the big button below to pray one joyful decade with Jesus and Mary!
              </Text>
            </View>
          </View>
        </Card>
      )}

      {/* Rosary / Kid Decade Mystery Controls */}
      {mode === "rosary" || mode === "kid_decade" ? (
        <View style={styles.subControlsBlock}>
          <View style={styles.mysteryChipRow}>
            {MYSTERY_SETS.map((item) => {
              const active = mysterySet === item.id;
              const isTodayRec = recommendedMysterySet === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.label} Mysteries${isTodayRec ? ", recommended today" : ""}`}
                  accessibilityState={{ selected: active }}
                  onPress={() => handleSelectMysterySet(item.id)}
                  style={({ pressed }) => [
                    styles.subChip,
                    isKidCanvas ? styles.kidSubChip : null,
                    {
                      backgroundColor: active
                        ? colors.bgTintPrimary
                        : colors.bgSurface,
                      borderColor: active
                        ? colors.accentPrimary
                        : colors.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      isKidCanvas ? type.bodyStrong : type.caption,
                      {
                        color: active ? colors.accentPrimary : colors.textSecondary,
                        fontWeight: active ? "700" : "600",
                      },
                    ]}
                  >
                    {item.label}
                    {isTodayRec ? " · Today" : ""}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {mode === "rosary" ? (
            <Pressable
              accessibilityRole="switch"
              accessibilityLabel="Use Traditional 15-Mystery Rosary cycle"
              accessibilityState={{ checked: useTraditional15Cycle }}
              onPress={handleToggle15Cycle}
              style={({ pressed }) => [
                styles.cycleToggleRow,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <View style={styles.flexCol}>
                <Text style={[type.subhead, { color: colors.textPrimary, fontWeight: "600" }]}>
                  Traditional 15-Mystery Cycle
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {useTraditional15Cycle
                    ? "Mon/Thu Joyful · Tue/Fri Sorrowful · Wed/Sat Glorious"
                    : "Standard 20-Mystery cycle (Thu Luminous · Rosarium Virginis Mariae)"}
                </Text>
              </View>
              <Badge
                label={useTraditional15Cycle ? "15-Mystery" : "20-Mystery"}
                tone={useTraditional15Cycle ? "gold" : "neutral"}
              />
            </Pressable>
          ) : (
            /* Kid Mode mystery 1..5 picker inside the chosen set */
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {ROSARY_MYSTERIES[mysterySet].map((m, idx) => {
                const active = kidMysteryIndex === idx;
                return (
                  <Pressable
                    key={m.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Mystery ${m.number}: ${m.title}`}
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      triggerHaptic("selection");
                      setKidMysteryIndex(idx);
                      setBeadIndex(0);
                      setIsCompleted(false);
                    }}
                    style={({ pressed }) => [
                      styles.kidMysteryPick,
                      {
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
                    <Text
                      style={[
                        type.subhead,
                        {
                          color: active ? colors.onAccentFill : colors.textPrimary,
                          fontWeight: "700",
                        },
                      ]}
                    >
                      {m.number}. {m.title}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      ) : null}

      {/* Chotki Knot Count Controls */}
      {mode === "chotki" ? (
        <View style={styles.subControlsBlock}>
          <View style={styles.chotkiHeaderRow}>
            <Text style={[type.caption, { color: colors.textSecondary, fontWeight: "700" }]}>
              PRAYER ROPE KNOTS
            </Text>
            {chotkiTarget === 0 ? (
              <Badge label={`Prayed: ${freeChotkiCount} knots`} tone="gold" />
            ) : null}
          </View>
          <View style={styles.mysteryChipRow}>
            {CHOTKI_TARGETS.map((item) => {
              const active = chotkiTarget === item.value;
              return (
                <Pressable
                  key={item.label}
                  accessibilityRole="button"
                  accessibilityLabel={
                    item.value === 0 ? "Open-count prayer rope" : `${item.label} knots`
                  }
                  accessibilityState={{ selected: active }}
                  onPress={() => handleSelectChotkiTarget(item.value)}
                  style={({ pressed }) => [
                    styles.subChip,
                    {
                      backgroundColor: active
                        ? colors.bgTintPrimary
                        : colors.bgSurface,
                      borderColor: active
                        ? colors.accentPrimary
                        : colors.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      type.subhead,
                      {
                        color: active ? colors.accentPrimary : colors.textPrimary,
                        fontWeight: active ? "700" : "600",
                      },
                    ]}
                  >
                    {item.value === 0 ? "Open" : `${item.label} Knots`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Overall Quiet Progress Bar */}
      <View style={styles.progressWrap}>
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: colors.bgSurfaceSubtle },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.accentPrimary,
                width: `${Math.round(progressRatio * 100)}%`,
              },
            ]}
          />
        </View>
        <View style={styles.progressMeta}>
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            {isCompleted
              ? "Completed in peace"
              : mode === "chotki" && chotkiTarget === 0
                ? `Open-Count Chotki · ${freeChotkiCount} knots`
                : `Step ${safeIndex + 1} of ${sequence.length}`}
          </Text>
          {currentStep?.shortLabel && !isCompleted ? (
            <Text style={[type.caption, { color: colors.textSecondary, fontWeight: "600" }]}>
              {currentStep.shortLabel}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Completion View OR Active Bead Canvas */}
      {isCompleted ? (
        <Card variant="tintedSuccess" padding="lg">
          <View style={styles.completionCol}>
            <CheckCircle2 size={38} color={colors.statusSuccess} strokeWidth={2} />
            <Text style={[type.screenTitle, { color: colors.textPrimary, textAlign: "center" }]}>
              {isKidCanvas ? "Amen! Beautiful Job Praying!" : "Prayer Complete"}
            </Text>
            <Text style={[type.body, { color: colors.textSecondary, textAlign: "center" }]}>
              {isKidCanvas
                ? "Jesus and Mother Mary are so happy you spent this quiet time praying with them."
                : mode === "rosary"
                  ? `You have completed the ${ROSARY_MYSTERY_SET_LABELS[mysterySet]}. May the peace of Christ and the intercession of Our Lady stay with you.`
                  : "May the Lord receive your prayer and guard your heart in His peace."}
            </Text>

            {mode === "rosary" && !isKidMode && settings.showIndulgences ? (
              <Card variant="default" padding="md" style={styles.indulgenceBridgeCard}>
                <View style={styles.indulgenceBridgeCol}>
                  <View style={styles.indulgenceTitleRow}>
                    <Award size={18} color={colors.statusGold} strokeWidth={2.2} />
                    <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                      Family or Group Rosary Indulgence
                    </Text>
                  </View>
                  <Text style={[type.subhead, { color: colors.textSecondary }]}>
                    Praying five decades aloud continuously in a church, family, or religious
                    community carries a plenary indulgence under usual conditions (Enchiridion
                    Indulgentiarum, Grant 17 §1).
                  </Text>
                  <Button
                    title="Record Family / Group Rosary Indulgence (Grant 17 §1)"
                    variant="gold"
                    size="md"
                    fullWidth
                    onPress={handleRecordRosaryIndulgence}
                  />
                </View>
              </Card>
            ) : null}

            <Button
              title={isKidCanvas ? "Pray Another Decade" : "Pray Again"}
              variant="primary"
              size={isKidCanvas ? "lg" : "md"}
              fullWidth
              style={isKidCanvas ? styles.kidPrimaryButton : undefined}
              onPress={handleReset}
            />
          </View>
        </Card>
      ) : currentStep ? (
        <>
          {/* Interactive Bead / Decade Visual Track */}
          {beadVisualInfo ? (
            <View style={styles.beadTrackCard}>
              {beadVisualInfo.isKid ? (
                /* Kid Mode: 10 oversized >= 56pt tactile bead circles */
                <View style={styles.kidBeadGrid}>
                  {Array.from({ length: 10 }, (_, idx) => {
                    const num = idx + 1;
                    const done = beadVisualInfo.active > num;
                    const active = beadVisualInfo.active === num;
                    return (
                      <Pressable
                        key={num}
                        accessibilityRole="button"
                        accessibilityLabel={`Hail Mary bead ${num} of 10`}
                        accessibilityState={{ selected: active }}
                        onPress={() => handleJumpToKidBead(num)}
                        style={({ pressed }) => [
                          styles.kidBeadCircle,
                          {
                            backgroundColor: active
                              ? colors.accentFill
                              : done
                                ? colors.bgTintSuccess
                                : colors.bgSurface,
                            borderColor: active
                              ? colors.accentFill
                              : done
                                ? colors.statusSuccess
                                : colors.borderInteractive,
                            transform: [{ scale: pressed ? 0.94 : active ? 1.06 : 1 }],
                          },
                        ]}
                      >
                        <Text
                          style={[
                            type.cardTitle,
                            {
                              color: active
                                ? colors.onAccentFill
                                : done
                                  ? colors.statusSuccess
                                  : colors.textPrimary,
                            },
                          ]}
                        >
                          {num}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.adultBeadRow}>
                  {Array.from({ length: beadVisualInfo.total }, (_, idx) => {
                    const num = idx + 1;
                    const done = beadVisualInfo.active > num;
                    const active = beadVisualInfo.active === num;
                    return (
                      <View
                        key={num}
                        style={[
                          styles.adultBeadDot,
                          {
                            backgroundColor: active
                              ? colors.accentPrimary
                              : done
                                ? colors.statusSuccess
                                : colors.bgSurfaceSubtle,
                            borderColor: active
                              ? colors.accentPrimary
                              : done
                                ? colors.statusSuccess
                                : colors.borderInteractive,
                            transform: [{ scale: active ? 1.25 : 1 }],
                          },
                        ]}
                      />
                    );
                  })}
                </View>
              )}
            </View>
          ) : null}

          {/* Active Mystery Card (when inside a Rosary / Kid Decade mystery) */}
          {currentStep.mystery ? (
            <Card variant="tintedPrimary" padding="md">
              <View style={styles.mysteryCardCol}>
                <View style={styles.mysteryMetaRow}>
                  <Badge
                    label={
                      isKidCanvas
                        ? `Mystery ${currentStep.mystery.number}`
                        : `Mystery ${currentStep.mystery.number} of 5`
                    }
                    tone="primary"
                  />
                  <Badge label={`Fruit: ${currentStep.mystery.fruit}`} tone="gold" />
                </View>

                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  {currentStep.mystery.title}
                </Text>

                <Text style={[type.body, { color: colors.textSecondary }]}>
                  {isKidCanvas
                    ? currentStep.mystery.kidStory
                    : currentStep.mystery.meditation}
                </Text>

                {/* Inline WEB-CE Scripture Passage (Adult Rosary) */}
                {!isKidCanvas && activeScripture ? (
                  <View
                    style={[
                      styles.scriptureBox,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Toggle Scripture passage ${activeScripture.citation}`}
                      accessibilityState={{ expanded: showScripture }}
                      onPress={() => {
                        triggerHaptic("selection");
                        setShowScripture((prev) => !prev);
                      }}
                      style={styles.scriptureToggleHeader}
                    >
                      <View style={styles.scriptureHeaderLeft}>
                        <BookOpen size={15} color={colors.accentPrimary} strokeWidth={2.2} />
                        <Text
                          style={[
                            type.subhead,
                            { color: colors.accentPrimary, fontWeight: "700" },
                          ]}
                        >
                          {activeScripture.citation} (WEB-CE)
                        </Text>
                      </View>
                      {showScripture ? (
                        <ChevronUp size={18} color={colors.textSecondary} strokeWidth={2.2} />
                      ) : (
                        <ChevronDown size={18} color={colors.textSecondary} strokeWidth={2.2} />
                      )}
                    </Pressable>

                    {showScripture ? (
                      <View style={styles.scriptureVerses}>
                        <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
                          {activeScripture.verses.slice(0, 5).map((v) => `${v.verse} ${v.text}`).join(" ")}
                          {activeScripture.verses.length > 5 ? " …" : ""}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </Card>
          ) : null}

          {/* Active Bead Prayer Card */}
          <Card variant="default" padding="lg">
            <View style={styles.prayerCardCol}>
              <View style={styles.prayerTitleRow}>
                <View style={styles.flexCol}>
                  <Text style={[type.sectionHeader, { color: colors.accentPrimary }]}>
                    {currentStep.label}
                  </Text>
                  {currentStep.rubric ? (
                    <Text style={[type.subhead, { color: colors.textSecondary }]}>
                      {currentStep.rubric}
                    </Text>
                  ) : null}
                </View>

                {currentStep.parallelText && !isKidCanvas ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      showParallelText ? "Hide parallel liturgical text" : "Show parallel liturgical text"
                    }
                    accessibilityState={{ selected: showParallelText }}
                    onPress={() => {
                      triggerHaptic("selection");
                      setShowParallelText((prev) => !prev);
                    }}
                    style={({ pressed }) => [
                      styles.parallelToggle,
                      {
                        backgroundColor: showParallelText
                          ? colors.bgTintPrimary
                          : colors.bgSurfaceSubtle,
                        borderColor: showParallelText
                          ? colors.accentPrimary
                          : colors.borderSubtle,
                        opacity: pressed ? 0.75 : 1,
                      },
                    ]}
                  >
                    <Globe
                      size={14}
                      color={showParallelText ? colors.accentPrimary : colors.textSecondary}
                      strokeWidth={2.2}
                    />
                    <Text
                      style={[
                        type.caption,
                        {
                          color: showParallelText
                            ? colors.accentPrimary
                            : colors.textSecondary,
                          fontWeight: "700",
                        },
                      ]}
                    >
                      {mode === "chotki" ? "Slavonic" : "Latin"}
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                {currentStep.prayerText}
              </Text>

              {showParallelText && currentStep.parallelText && !isKidCanvas ? (
                <View
                  style={[
                    styles.parallelBox,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
                    {currentStep.parallelText}
                  </Text>
                </View>
              ) : null}
            </View>
          </Card>

          {/* Generous Eyes-Closed Bottom Tap Zone */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              nextStepPreview
                ? `Advance to next bead: ${nextStepPreview.shortLabel}`
                : "Complete prayer"
            }
            accessibilityHint="Large touch target designed for eyes-closed prayer"
            onPress={handleAdvanceBead}
            style={({ pressed }) => [
              styles.tapZone,
              isKidCanvas ? styles.kidTapZone : null,
              {
                backgroundColor: pressed ? colors.bgTintPrimary : colors.bgSurface,
                borderColor: colors.accentPrimary,
                transform: [{ scale: pressed ? 0.985 : 1 }],
              },
            ]}
          >
            <View
              style={[
                styles.tapBeadOrb,
                {
                  backgroundColor: currentStep.isLargeBead || currentStep.isDivider
                    ? colors.accentFill
                    : colors.bgTintPrimary,
                  borderColor: colors.accentPrimary,
                },
              ]}
            >
              <Circle
                size={currentStep.isLargeBead ? 24 : 18}
                color={
                  currentStep.isLargeBead || currentStep.isDivider
                    ? colors.onAccentFill
                    : colors.accentPrimary
                }
                strokeWidth={2.4}
              />
            </View>

            <Text style={[type.cardTitle, { color: colors.textPrimary, textAlign: "center" }]}>
              {isKidCanvas
                ? nextStepPreview
                  ? "Tap for Next Bead"
                  : "Tap to Finish Prayer!"
                : mode === "chotki" && chotkiTarget === 0
                  ? "Tap Anywhere Here for Next Knot"
                  : nextStepPreview
                    ? "Tap Anywhere Here for Next Bead"
                    : "Tap to Finish Prayer"}
            </Text>

            <Text style={[type.subhead, { color: colors.textSecondary, textAlign: "center" }]}>
              {nextStepPreview
                ? `Next: ${nextStepPreview.shortLabel}`
                : "Conclude with peace"}
            </Text>
          </Pressable>

          {mode === "chotki" && chotkiTarget === 0 && freeChotkiCount > 0 ? (
            <Button
              title={`Conclude Open Prayer Rope (${freeChotkiCount} knots)`}
              variant="secondary"
              size="md"
              fullWidth
              onPress={handleFinishFreeChotki}
            />
          ) : null}
        </>
      ) : null}

      {/* Anti-Scrupulosity Pastoral Footer (ZERO streak counters!) */}
      <View style={styles.pastoralFooter}>
        <Heart size={15} color={colors.textTertiary} strokeWidth={2} />
        <Text style={[type.caption, styles.pastoralText, { color: colors.textTertiary }]}>
          Wandering thoughts are normal; gently return your heart to God without anxiety.
        </Text>
      </View>
    </Screen>
  );
}

export function PrayerCompanionScreen(props: Props) {
  const { settings } = useAppStore();
  const { hasSerifFont } = useTheme();
  const sanctuary = useSanctuaryMode({
    tag: "confessitron-prayer-companion",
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
      <PrayerCompanionContent {...props} sanctuary={sanctuary} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  sanctuaryBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  barLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  barRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  backIconButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  kidBackIconButton: {
    width: 56,
    height: 56,
  },
  barPill: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  kidBarPill: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
  },
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 2,
  },
  modeChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  kidIntroRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  flexCol: {
    flex: 1,
    gap: spacing.xs,
  },
  subControlsBlock: {
    gap: spacing.sm,
  },
  mysteryChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  subChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  kidSubChip: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
  },
  cycleToggleRow: {
    minHeight: layout.minTouchTarget,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  kidMysteryPick: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  chotkiHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  progressWrap: {
    gap: spacing.xs,
  },
  progressTrack: {
    height: 6,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radii.pill,
  },
  progressMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  beadTrackCard: {
    alignItems: "center",
    justifyContent: "center",
  },
  adultBeadRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  adultBeadDot: {
    width: 16,
    height: 16,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  kidBeadGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  kidBeadCircle: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  mysteryCardCol: {
    gap: spacing.sm,
  },
  mysteryMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  scriptureBox: {
    marginTop: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  scriptureToggleHeader: {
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
  scriptureVerses: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  prayerCardCol: {
    gap: spacing.md,
  },
  prayerTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  parallelToggle: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  parallelBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  tapZone: {
    minHeight: 152,
    padding: spacing.xl,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  kidTapZone: {
    minHeight: 172,
  },
  tapBeadOrb: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  completionCol: {
    alignItems: "center",
    gap: spacing.md,
  },
  indulgenceBridgeCard: {
    width: "100%",
  },
  indulgenceBridgeCol: {
    gap: spacing.sm,
  },
  indulgenceTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  kidPrimaryButton: {
    minHeight: 58,
  },
  pastoralFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  pastoralText: {
    flexShrink: 1,
    textAlign: "center",
  },
});
