import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Award,
  Bell,
  Bookmark,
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
  Search,
  Sparkles,
  Sun,
  SunDim,
  Undo2,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import {
  DevotionScheduleModal,
  formatDevotionScheduleSummary,
} from "@/components/DevotionScheduleModal";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { useSanctuaryMode, type UseSanctuaryModeResult } from "@/hooks/useSanctuaryMode";
import {
  buildChapletSequence,
  CHAPLET_CATALOG,
  getRecommendedRosaryMysterySet,
  ROSARY_MYSTERIES,
  ROSARY_MYSTERY_SET_LABELS,
  type ChapletCategory,
  type PrayerBeadStep,
} from "@/liturgy/chapletsCatalog";
import { useLiturgicalDay } from "@/liturgy/hooks/useLiturgicalDay";
import { getScripturePassage } from "@/liturgy/lectionary/bible";
import type { MainTabParamList, PrayStackParamList } from "@/navigation/types";
import { layout, radii, spacing, ThemeProvider, useTheme } from "@/theme";
import type {
  BookmarkedDevotion,
  PrayerCompanionMode,
  RosaryMysterySetId,
} from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "PrayerCompanion">,
  BottomTabScreenProps<MainTabParamList>
>;

type ChotkiTarget = 33 | 50 | 100 | 0;
type DirectoryFilter = "all" | "bookmarked" | ChapletCategory;

const ADULT_CATALOG = CHAPLET_CATALOG.filter((entry) => !entry.isKidOnly);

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

const DIRECTORY_FILTERS: ReadonlyArray<{ id: DirectoryFilter; label: string }> = [
  { id: "all", label: `All (${ADULT_CATALOG.length})` },
  { id: "bookmarked", label: "Bookmarked" },
  { id: "marian", label: "Marian" },
  { id: "christ_passion", label: "Christ & Passion" },
  { id: "saints_angels", label: "Saints & Angels" },
  { id: "spirit_souls", label: "Spirit & Souls" },
  { id: "eastern", label: "Eastern" },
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

function getParallelToggleLabel(mode: PrayerCompanionMode): string {
  return mode === "chotki" ? "Slavonic" : "Latin";
}

interface InnerProps {
  navigation: Props["navigation"];
  route: Props["route"];
  sanctuary: UseSanctuaryModeResult;
}

function PrayerCompanionContent({ navigation, route, sanctuary }: InnerProps) {
  const { colors, type } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    settings,
    updateSettings,
    prayerSession,
    prayerSessionsByMode,
    bookmarkedDevotions,
    savePrayerSession,
    clearPrayerSession,
    triggerHaptic,
    showToast,
  } = useAppStore();
  const effectiveProfile = useEffectiveProfile();
  const day = useLiturgicalDay();

  const isKidMode = settings.kidModeEnabled;

  // Determine initial values cleanly from route params -> persisted session -> rite/day defaults
  const initialUse15Cycle = useMemo(() => {
    if (prayerSessionsByMode.rosary?.useTraditional15Cycle !== undefined) {
      return prayerSessionsByMode.rosary.useTraditional15Cycle;
    }
    if (prayerSession?.useTraditional15Cycle !== undefined) {
      return prayerSession.useTraditional15Cycle;
    }
    return settings.useTraditional15MysteryRosary;
  }, [
    prayerSessionsByMode.rosary?.useTraditional15Cycle,
    prayerSession?.useTraditional15Cycle,
    settings.useTraditional15MysteryRosary,
  ]);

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

  const initialModeSavedSession = prayerSessionsByMode[initialMode] ??
    (prayerSession?.mode === initialMode ? prayerSession : undefined);

  const initialMysterySet = useMemo<RosaryMysterySetId>(() => {
    if (route.params?.initialMysterySet) {
      return route.params.initialMysterySet;
    }
    if (initialModeSavedSession?.mysterySet) {
      return initialModeSavedSession.mysterySet;
    }
    return getRecommendedRosaryMysterySet(new Date(), day.seasonId, initialUse15Cycle);
  }, [
    route.params?.initialMysterySet,
    initialModeSavedSession?.mysterySet,
    day.seasonId,
    initialUse15Cycle,
  ]);

  const initialChotkiTarget: ChotkiTarget =
    initialModeSavedSession?.chotkiTarget !== undefined
      ? initialModeSavedSession.chotkiTarget
      : 33;

  const initialBeadIndex = useMemo(() => {
    if (!initialModeSavedSession) {
      return 0;
    }
    if (
      route.params?.initialMysterySet &&
      route.params.initialMysterySet !== initialModeSavedSession.mysterySet
    ) {
      return 0;
    }
    const seq = buildChapletSequence(initialMode, {
      mysterySet: initialMysterySet,
      chotkiTarget: initialChotkiTarget,
      kidMysteryIndex: 0,
    });
    return Math.min(Math.max(0, initialModeSavedSession.beadIndex), Math.max(0, seq.length - 1));
  }, [
    initialModeSavedSession,
    route.params?.initialMysterySet,
    initialMode,
    initialMysterySet,
    initialChotkiTarget,
  ]);

  const [mode, setMode] = useState<PrayerCompanionMode>(initialMode);
  const [useTraditional15Cycle, setUseTraditional15Cycle] =
    useState<boolean>(initialUse15Cycle);
  const [mysterySet, setMysterySet] = useState<RosaryMysterySetId>(initialMysterySet);
  const [kidMysteryIndex, setKidMysteryIndex] = useState<number>(0);
  const [chotkiTarget, setChotkiTarget] = useState<ChotkiTarget>(initialChotkiTarget);
  const [openChotkiCount, setOpenChotkiCount] = useState<number>(0);
  const [beadIndex, setBeadIndex] = useState<number>(initialBeadIndex);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [showScripture, setShowScripture] = useState<boolean>(false);
  const [showMysteryPicker, setShowMysteryPicker] = useState<boolean>(false);
  const [showParallelText, setShowParallelText] = useState<boolean>(
    settings.calendarConfig.showParallelLiturgicalText,
  );

  // Directory & Schedule Modals
  const [showDirectory, setShowDirectory] = useState<boolean>(
    () => Boolean(route.params?.openDirectory && !isKidMode),
  );
  const [directorySearch, setDirectorySearch] = useState<string>("");
  const [directoryFilter, setDirectoryFilter] = useState<DirectoryFilter>("all");
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [scheduleDefaultReminderOn, setScheduleDefaultReminderOn] =
    useState<boolean>(false);
  const [directoryScheduleTarget, setDirectoryScheduleTarget] = useState<{
    id: PrayerCompanionMode;
    title: string;
    subtitle: string;
    defaultReminderOn?: boolean;
  } | null>(null);
  const reopenDirectoryAfterScheduleRef = useRef<boolean>(false);
  const scheduleOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scheduleOpenTimerRef.current) {
        clearTimeout(scheduleOpenTimerRef.current);
      }
    };
  }, []);

  const hasMountedRef = useRef(false);
  const skipNextPersistRef = useRef(false);

  const activeCatalogEntry = useMemo(
    () => CHAPLET_CATALOG.find((entry) => entry.id === mode) ?? CHAPLET_CATALOG[0],
    [mode],
  );

  const chapletBookmarksById = useMemo(() => {
    const map = new Map<string, BookmarkedDevotion>();
    for (const item of bookmarkedDevotions) {
      if (item.kind === "chaplet") {
        map.set(item.targetId, item);
      }
    }
    return map;
  }, [bookmarkedDevotions]);

  // Sync Kid Mode lock if toggled globally
  useEffect(() => {
    if (isKidMode && mode !== "kid_decade") {
      setMode("kid_decade");
      setBeadIndex(0);
      setIsCompleted(false);
      setShowDirectory(false);
      setShowScheduleModal(false);
      setDirectoryScheduleTarget(null);
    }
  }, [isKidMode, mode]);

  // Auto-open directory when navigated with openDirectory or openDirectoryToken param
  useEffect(() => {
    if (route.params?.openDirectory && !isKidMode) {
      setShowDirectory(true);
    }
  }, [route.params?.openDirectory, route.params?.openDirectoryToken, isKidMode]);

  const handleCloseDirectory = useCallback(() => {
    setShowDirectory(false);
    if (route.params?.openDirectory) {
      navigation.setParams({ openDirectory: undefined });
    }
  }, [navigation, route.params?.openDirectory]);

  // Sync route params when navigating back to an already-mounted PrayerCompanion screen
  useEffect(() => {
    const paramMode = route.params?.initialMode;
    const paramMystery = route.params?.initialMysterySet;
    if (!paramMode && !paramMystery) {
      return;
    }

    const nextMode: PrayerCompanionMode = isKidMode
      ? "kid_decade"
      : (paramMode ?? mode);
    const saved = prayerSessionsByMode[nextMode];
    const nextMystery = paramMystery ?? saved?.mysterySet ?? mysterySet;
    const nextChotki: ChotkiTarget =
      saved?.chotkiTarget !== undefined ? saved.chotkiTarget : chotkiTarget;

    if (nextMode !== mode || nextMystery !== mysterySet) {
      const nextSeq = buildChapletSequence(nextMode, {
        mysterySet: nextMystery,
        chotkiTarget: nextChotki,
        kidMysteryIndex: 0,
      });
      const shouldRestoreBead =
        !paramMystery || paramMystery === saved?.mysterySet;
      const nextBead = shouldRestoreBead
        ? Math.min(Math.max(0, saved?.beadIndex ?? 0), Math.max(0, nextSeq.length - 1))
        : 0;

      skipNextPersistRef.current = true;
      setMode(nextMode);
      setMysterySet(nextMystery);
      setChotkiTarget(nextChotki);
      setKidMysteryIndex(0);
      setBeadIndex(nextBead);
      setOpenChotkiCount(0);
      setIsCompleted(false);
    }
    // Only re-run when route params or kid mode change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKidMode, route.params?.initialMode, route.params?.initialMysterySet]);

  // Build active bead sequence via unified catalog dispatcher (all 19 chaplets)
  const sequence = useMemo<PrayerBeadStep[]>(
    () =>
      buildChapletSequence(mode, {
        mysterySet,
        chotkiTarget,
        kidMysteryIndex,
      }),
    [mode, mysterySet, chotkiTarget, kidMysteryIndex],
  );

  // Clamp beadIndex safely whenever sequence length changes
  const safeIndex = Math.min(Math.max(0, beadIndex), Math.max(0, sequence.length - 1));
  const currentStep = sequence[safeIndex];

  // Auto-persist session cleanly per mode after mount
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return;
    }
    if (isCompleted) {
      return;
    }
    // Do not write empty 0-index records for chaplets that have no saved progress
    if (safeIndex === 0 && !prayerSessionsByMode[mode]) {
      return;
    }
    void savePrayerSession({
      mode,
      mysterySet,
      chotkiTarget,
      beadIndex: safeIndex,
      updatedAt: new Date().toISOString(),
      useTraditional15Cycle,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, mysterySet, chotkiTarget, safeIndex, isCompleted, useTraditional15Cycle]);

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

  // Saved sequence totals for Directory "Resume bead X/Y" pills
  const savedProgressByMode = useMemo(() => {
    const map: Partial<Record<PrayerCompanionMode, { current: number; total: number }>> = {};
    for (const entry of ADULT_CATALOG) {
      const saved = prayerSessionsByMode[entry.id];
      if (!saved || saved.beadIndex <= 0) {
        continue;
      }
      const seqLen = buildChapletSequence(entry.id, {
        mysterySet: saved.mysterySet ?? mysterySet,
        chotkiTarget: saved.chotkiTarget ?? 33,
      }).length;
      if (seqLen > 0) {
        const clampedCurrent = Math.min(saved.beadIndex + 1, seqLen);
        map[entry.id] = { current: clampedCurrent, total: seqLen };
      }
    }
    return map;
  }, [prayerSessionsByMode, mysterySet]);

  // Filter adult catalog in Directory modal
  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return ADULT_CATALOG.filter((entry) => {
      if (directoryFilter === "bookmarked") {
        if (!chapletBookmarksById.has(entry.id)) {
          return false;
        }
      } else if (directoryFilter !== "all" && entry.category !== directoryFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.shortTitle.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.originNote.toLowerCase().includes(q) ||
        entry.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [directoryFilter, directorySearch, chapletBookmarksById, bookmarkedDevotions]);

  // Rosary Decade jump indices (Decade 1..5 -> Our Father / mystery announcement)
  const rosaryDecadeJumpTargets = useMemo(() => {
    if (mode !== "rosary") {
      return [];
    }
    return [1, 2, 3, 4, 5].map((decade) => {
      const ourFatherIdx = sequence.findIndex(
        (step) => step.decadeNumber === decade && step.type === "our_father",
      );
      const fallbackIdx =
        ourFatherIdx >= 0
          ? ourFatherIdx
          : sequence.findIndex((step) => step.decadeNumber === decade);
      return {
        decade,
        stepIndex: fallbackIdx >= 0 ? fallbackIdx : 0,
      };
    });
  }, [mode, sequence]);

  const handleSelectChapletFromDirectory = (nextMode: PrayerCompanionMode) => {
    triggerHaptic("selection");
    handleCloseDirectory();
    if (nextMode === mode) {
      return;
    }

    const saved = prayerSessionsByMode[nextMode];
    const nextMystery = saved?.mysterySet ?? mysterySet;
    const nextChotki: ChotkiTarget =
      saved?.chotkiTarget !== undefined ? saved.chotkiTarget : chotkiTarget;
    const nextSeq = buildChapletSequence(nextMode, {
      mysterySet: nextMystery,
      chotkiTarget: nextChotki,
      kidMysteryIndex: 0,
    });
    const restoredBead = saved?.beadIndex
      ? Math.min(Math.max(0, saved.beadIndex), Math.max(0, nextSeq.length - 1))
      : 0;

    skipNextPersistRef.current = true;
    setMode(nextMode);
    setMysterySet(nextMystery);
    setChotkiTarget(nextChotki);
    setKidMysteryIndex(0);
    setBeadIndex(restoredBead);
    setOpenChotkiCount(0);
    setIsCompleted(false);

    if (restoredBead > 0) {
      showToast(`Resumed at bead ${restoredBead + 1} of ${nextSeq.length}`);
    }
  };

  const handleSelectMysterySet = (nextSet: RosaryMysterySetId) => {
    if (nextSet === mysterySet && !isCompleted) {
      return;
    }
    triggerHaptic("selection");
    skipNextPersistRef.current = true;
    setMysterySet(nextSet);
    setKidMysteryIndex(0);
    setBeadIndex(0);
    setIsCompleted(false);
  };

  const handleToggle15Cycle = () => {
    const nextCycle = !useTraditional15Cycle;
    triggerHaptic("selection");
    setUseTraditional15Cycle(nextCycle);
    void updateSettings({ useTraditional15MysteryRosary: nextCycle });
    const nextRec = getRecommendedRosaryMysterySet(new Date(), day.seasonId, nextCycle);
    skipNextPersistRef.current = true;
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
    skipNextPersistRef.current = true;
    setChotkiTarget(target);
    setBeadIndex(0);
    setOpenChotkiCount(0);
    setIsCompleted(false);
  };

  const handleJumpToRosaryDecade = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= sequence.length) {
      return;
    }
    triggerHaptic("selection");
    setIsCompleted(false);
    setBeadIndex(targetIdx);
  };

  const handleAdvanceBead = useCallback(() => {
    if (isCompleted) {
      return;
    }

    // Open-count Chotki loops smoothly on knot 100 while tracking total knots
    if (mode === "chotki" && chotkiTarget === 0) {
      const nextIdx = safeIndex + 1;
      const isLastKnotBeforeClosing =
        nextIdx === sequence.length - 1 && sequence[nextIdx]?.type === "closing";

      if (currentStep?.type === "chotki_knot") {
        setOpenChotkiCount((prev) => prev + 1);
      }

      if (isLastKnotBeforeClosing) {
        triggerHaptic("medium");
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
      void clearPrayerSession(mode);
      return;
    }

    const nextStep = sequence[nextIdx];
    const completingDecade =
      (currentStep?.type === "hail_mary" && currentStep.beadInDecade === 10) ||
      (currentStep?.type === "sorrowful_passion" && currentStep.beadInDecade === 10) ||
      nextStep.type === "closing";

    triggerHaptic(getStepHapticKind(nextStep, completingDecade));
    setBeadIndex(nextIdx);
  }, [
    isCompleted,
    mode,
    chotkiTarget,
    safeIndex,
    sequence,
    currentStep,
    triggerHaptic,
    clearPrayerSession,
  ]);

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
      if (currentStep?.type === "chotki_knot" && openChotkiCount > 0) {
        setOpenChotkiCount((prev) => Math.max(0, prev - 1));
      }
      if (safeIndex === 1 && openChotkiCount >= 100) {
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
    openChotkiCount,
    triggerHaptic,
  ]);

  const handleReset = useCallback(() => {
    triggerHaptic("medium");
    skipNextPersistRef.current = true;
    setBeadIndex(0);
    setOpenChotkiCount(0);
    setIsCompleted(false);
    void clearPrayerSession(mode);
    showToast("Returned to the beginning");
  }, [triggerHaptic, clearPrayerSession, mode, showToast]);

  const handleFinishOpenChotki = () => {
    triggerHaptic("success");
    setIsCompleted(true);
    void clearPrayerSession(mode);
  };

  const handleRecordRosaryIndulgence = () => {
    triggerHaptic("selection");
    navigation.navigate("TodayTab", {
      screen: "Indulgences",
      params: { prefillWorkId: "group_rosary" },
    });
  };

  const handleJumpToStepIndex = (targetIdx: number) => {
    if (targetIdx >= 0 && targetIdx < sequence.length) {
      triggerHaptic("light");
      setIsCompleted(false);
      setBeadIndex(targetIdx);
    }
  };

  // Generic interactive bead visual track for ALL chaplets that group beads by decadeNumber
  const beadVisualInfo = useMemo(() => {
    if (!currentStep || currentStep.decadeNumber === undefined) {
      return null;
    }
    const groupSteps = sequence.filter(
      (step) =>
        step.decadeNumber === currentStep.decadeNumber &&
        step.beadInDecade !== undefined,
    );
    if (groupSteps.length === 0) {
      return null;
    }

    const posInGroup = groupSteps.findIndex((step) => step.index === currentStep.index);
    const lastGroupIndex = groupSteps[groupSteps.length - 1].index;
    const activeBead =
      posInGroup >= 0
        ? posInGroup + 1
        : currentStep.index > lastGroupIndex
          ? groupSteps.length + 1
          : 0;

    return {
      total: groupSteps.length,
      active: activeBead,
      isKid: mode === "kid_decade",
      items: groupSteps.map((step, idx) => ({
        number: idx + 1,
        stepIndex: step.index,
        label: step.shortLabel || `Bead ${idx + 1}`,
      })),
    };
  }, [currentStep, sequence, mode]);

  const progressRatio =
    sequence.length > 1
      ? Math.min(1, isCompleted ? 1 : safeIndex / (sequence.length - 1))
      : 0;

  const isKidCanvas = mode === "kid_decade";
  const currentBookmark = chapletBookmarksById.get(mode);
  const isCurrentBookmarked = Boolean(currentBookmark);
  const currentHasSchedule = Boolean(
    currentBookmark?.schedule?.enabled &&
      currentBookmark.schedule.frequency !== "none",
  );
  const intentionLabel = route.params?.intentionLabel?.trim() || null;
  const nextStepPreview =
    !isCompleted && safeIndex + 1 < sequence.length ? sequence[safeIndex + 1] : null;
  const activeDecadeNumber = currentStep?.decadeNumber ?? 0;

  const handleOpenDirectoryRowSchedule = (entry: (typeof ADULT_CATALOG)[number]) => {
    triggerHaptic("selection");
    reopenDirectoryAfterScheduleRef.current = true;
    setShowDirectory(false);
    const target = {
      id: entry.id,
      title: entry.title,
      subtitle: entry.beadSummary,
      defaultReminderOn: true,
    };
    if (scheduleOpenTimerRef.current) {
      clearTimeout(scheduleOpenTimerRef.current);
    }
    if (Platform.OS === "ios") {
      scheduleOpenTimerRef.current = setTimeout(() => {
        setDirectoryScheduleTarget(target);
      }, 260);
    } else {
      setDirectoryScheduleTarget(target);
    }
  };

  const handleCloseDirectorySchedule = () => {
    setDirectoryScheduleTarget(null);
    if (reopenDirectoryAfterScheduleRef.current) {
      reopenDirectoryAfterScheduleRef.current = false;
      if (Platform.OS === "ios") {
        scheduleOpenTimerRef.current = setTimeout(() => {
          setShowDirectory(true);
        }, 260);
      } else {
        setShowDirectory(true);
      }
    }
  };

  return (
    <Screen
      edges={["top", "left", "right"]}
      scrollable
      contentPaddingBottom={spacing.xxl}
      header={
        <View
          style={[
            styles.headerBar,
            {
              backgroundColor: colors.bgSurface,
              borderBottomColor: colors.borderSubtle,
            },
          ]}
        >
          {/* Left: Back button */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => {
              triggerHaptic("light");
              navigation.goBack();
            }}
            style={({ pressed }) => [
              styles.headerIconBtn,
              isKidCanvas ? styles.kidHeaderIconBtn : null,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <ChevronLeft size={20} color={colors.textPrimary} strokeWidth={2.2} />
          </Pressable>

          {/* Center: Chaplet Selector Pill (opens Directory Modal in adult mode) */}
          {!isKidMode ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Current chaplet: ${activeCatalogEntry.title}. Tap to browse all 18 chaplets`}
              onPress={() => {
                triggerHaptic("selection");
                setShowDirectory(true);
              }}
              style={({ pressed }) => [
                styles.selectorPill,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderInteractive,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  type.bodyStrong,
                  styles.selectorLabel,
                  { color: colors.textPrimary },
                ]}
              >
                {activeCatalogEntry.shortTitle}
              </Text>
              <ChevronDown size={16} color={colors.textSecondary} strokeWidth={2.2} />
            </Pressable>
          ) : (
            <View style={styles.kidHeaderTitleWrap}>
              <Text
                numberOfLines={1}
                style={[type.cardTitle, { color: colors.textPrimary }]}
              >
                Kids Rosary
              </Text>
            </View>
          )}

          {/* Right: Bookmark & Schedule (adult mode only — parallel toggle stays inline on prayer card) */}
          {!isKidMode ? (
            <View style={styles.headerRight}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isCurrentBookmarked
                    ? "Manage bookmark and reminder schedule"
                    : "Bookmark and schedule this chaplet"
                }
                accessibilityState={{ selected: isCurrentBookmarked }}
                onPress={() => {
                  triggerHaptic("selection");
                  setScheduleDefaultReminderOn(false);
                  setShowScheduleModal(true);
                }}
                style={({ pressed }) => [
                  styles.headerIconBtn,
                  {
                    backgroundColor: isCurrentBookmarked
                      ? colors.bgTintGold
                      : colors.bgSurfaceSubtle,
                    borderColor: isCurrentBookmarked
                      ? colors.statusGold
                      : colors.borderSubtle,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Bookmark
                  size={18}
                  color={isCurrentBookmarked ? colors.statusGold : colors.textPrimary}
                  fill={isCurrentBookmarked ? colors.statusGold : "transparent"}
                  strokeWidth={2.1}
                />
                {currentHasSchedule ? (
                  <View
                    style={[
                      styles.headerBellDot,
                      {
                        backgroundColor: colors.statusGold,
                        borderColor: colors.bgSurface,
                      },
                    ]}
                  />
                ) : null}
              </Pressable>
            </View>
          ) : (
            <View style={styles.kidHeaderSpacer} />
          )}
        </View>
      }
    >
      {/* Active Chaplet Context Banner (Adult) OR Kid Mode Intro */}
      {!isKidMode ? (
        <View style={styles.chapletMetaBlock}>
          <View style={styles.chapletMetaRow}>
            <Badge label={activeCatalogEntry.categoryLabel} tone="primary" />
            <Text
              numberOfLines={1}
              style={[type.caption, styles.flexText, { color: colors.textSecondary }]}
            >
              {activeCatalogEntry.beadSummary} · {activeCatalogEntry.estimatedMinutes}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              currentHasSchedule && currentBookmark?.schedule
                ? `Edit reminder: ${formatDevotionScheduleSummary(
                    currentBookmark.schedule,
                  )}`
                : `Set reminder for ${activeCatalogEntry.title}`
            }
            onPress={() => {
              triggerHaptic("selection");
              setScheduleDefaultReminderOn(true);
              setShowScheduleModal(true);
            }}
            style={({ pressed }) => [
              styles.chapletSchedulePill,
              {
                backgroundColor: currentHasSchedule
                  ? colors.bgTintGold
                  : colors.bgSurfaceSubtle,
                borderColor: currentHasSchedule
                  ? colors.statusGold
                  : colors.borderSubtle,
                opacity: pressed ? 0.76 : 1,
              },
            ]}
          >
            <Bell
              size={14}
              color={
                currentHasSchedule ? colors.statusGold : colors.accentPrimary
              }
              strokeWidth={2.2}
            />
            <Text
              numberOfLines={1}
              style={[
                type.caption,
                styles.chapletSchedulePillText,
                {
                  color: currentHasSchedule
                    ? colors.statusGold
                    : colors.accentPrimary,
                  fontWeight: "700",
                },
              ]}
            >
              {currentHasSchedule && currentBookmark?.schedule
                ? `${formatDevotionScheduleSummary(currentBookmark.schedule)} · Edit`
                : "+ Set Reminder"}
            </Text>
          </Pressable>
        </View>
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

      {/* Optional Offered Intention Banner */}
      {intentionLabel ? (
        <View
          style={[
            styles.intentionBanner,
            {
              backgroundColor: colors.bgTintPrimary,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Heart size={15} color={colors.accentPrimary} strokeWidth={2.2} />
          <Text
            style={[
              type.subhead,
              styles.flexText,
              { color: colors.textPrimary },
            ]}
          >
            Offering this prayer for:{" "}
            <Text style={{ fontWeight: "700" }}>{intentionLabel}</Text>
          </Text>
        </View>
      ) : null}

      {/* Rosary / Kid Decade Mystery Controls */}
      {mode === "rosary" || mode === "kid_decade" ? (
        <View style={styles.subControlsBlock}>
          {mode === "rosary" ? (
            <>
              {/* Sleek 1-Line Collapsible Mystery & Cycle Bar */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${ROSARY_MYSTERY_SET_LABELS[mysterySet]}, ${
                  useTraditional15Cycle ? "15-Mystery" : "20-Mystery"
                } cycle. Tap to change`}
                accessibilityState={{ expanded: showMysteryPicker }}
                onPress={() => {
                  triggerHaptic("selection");
                  setShowMysteryPicker((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.mysterySummaryBar,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: showMysteryPicker
                      ? colors.accentPrimary
                      : colors.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    type.subhead,
                    styles.flexText,
                    { color: colors.textPrimary, fontWeight: "700" },
                  ]}
                >
                  {ROSARY_MYSTERY_SET_LABELS[mysterySet]} ·{" "}
                  {useTraditional15Cycle ? "15-Mystery" : "20-Mystery"}
                </Text>
                <View style={styles.mysterySummaryAction}>
                  <Text
                    style={[
                      type.caption,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    {showMysteryPicker ? "Done" : "Change"}
                  </Text>
                  {showMysteryPicker ? (
                    <ChevronUp
                      size={16}
                      color={colors.accentPrimary}
                      strokeWidth={2.2}
                    />
                  ) : (
                    <ChevronDown
                      size={16}
                      color={colors.accentPrimary}
                      strokeWidth={2.2}
                    />
                  )}
                </View>
              </Pressable>

              {showMysteryPicker ? (
                <View style={styles.expandedMysteryPicker}>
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
                              type.caption,
                              {
                                color: active
                                  ? colors.accentPrimary
                                  : colors.textSecondary,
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
                      <Text
                        style={[
                          type.subhead,
                          { color: colors.textPrimary, fontWeight: "600" },
                        ]}
                      >
                        Traditional 15-Mystery Cycle
                      </Text>
                      <Text
                        style={[type.caption, { color: colors.textSecondary }]}
                      >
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
                </View>
              ) : null}

              {/* Compact Rosary Decade 1 · 2 · 3 · 4 · 5 Jump Chips */}
              <View style={styles.decadeJumpRow}>
                <Text
                  style={[
                    type.caption,
                    { color: colors.textSecondary, fontWeight: "700" },
                  ]}
                >
                  Decade
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.decadeJumpChips}
                >
                  {rosaryDecadeJumpTargets.map(({ decade, stepIndex }) => {
                    const isCurrentDecade =
                      !isCompleted && activeDecadeNumber === decade;
                    return (
                      <Pressable
                        key={decade}
                        accessibilityRole="button"
                        accessibilityLabel={`Jump to Decade ${decade}`}
                        accessibilityState={{ selected: isCurrentDecade }}
                        onPress={() => handleJumpToRosaryDecade(stepIndex)}
                        style={({ pressed }) => [
                          styles.decadeJumpChip,
                          {
                            backgroundColor: isCurrentDecade
                              ? colors.accentFill
                              : colors.bgSurface,
                            borderColor: isCurrentDecade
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
                              color: isCurrentDecade
                                ? colors.onAccentFill
                                : colors.textPrimary,
                              fontWeight: "700",
                            },
                          ]}
                        >
                          {decade}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </>
          ) : (
            /* Kid Mode mystery set + mystery 1..5 picker */
            <>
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
                        styles.kidSubChip,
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
                          type.bodyStrong,
                          {
                            color: active
                              ? colors.accentPrimary
                              : colors.textSecondary,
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
                            color: active
                              ? colors.onAccentFill
                              : colors.textPrimary,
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
            </>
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
              <Badge label={`Prayed: ${openChotkiCount} knots`} tone="gold" />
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

      {/* Progress Track with Undo, Reset, OLED & Dim Controls */}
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
                ? `Open-Count Chotki · ${openChotkiCount} knots`
                : `Step ${safeIndex + 1} of ${sequence.length}`}
          </Text>
          {currentStep?.shortLabel && !isCompleted ? (
            <Text style={[type.caption, { color: colors.textSecondary, fontWeight: "600" }]}>
              {currentStep.shortLabel}
            </Text>
          ) : null}
        </View>

        <View style={styles.utilityControlsRow}>
          <View style={styles.utilityGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Undo previous bead"
              accessibilityState={{ disabled: safeIndex === 0 && !isCompleted }}
              disabled={safeIndex === 0 && !isCompleted}
              onPress={handleUndoBead}
              style={({ pressed }) => [
                styles.utilityPill,
                isKidCanvas ? styles.kidUtilityPill : null,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderInteractive,
                  opacity: safeIndex === 0 && !isCompleted ? 0.4 : pressed ? 0.72 : 1,
                },
              ]}
            >
              <Undo2 size={15} color={colors.textPrimary} strokeWidth={2.2} />
              <Text style={[type.caption, { color: colors.textPrimary, fontWeight: "700" }]}>
                Undo
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reset prayer from start"
              onPress={handleReset}
              style={({ pressed }) => [
                styles.utilityPill,
                isKidCanvas ? styles.kidUtilityPill : null,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <RotateCcw size={14} color={colors.textSecondary} strokeWidth={2.2} />
              <Text style={[type.caption, { color: colors.textSecondary, fontWeight: "600" }]}>
                Reset
              </Text>
            </Pressable>
          </View>

          <View style={styles.utilityGroup}>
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
                styles.utilityPill,
                isKidCanvas ? styles.kidUtilityPill : null,
                {
                  backgroundColor: sanctuary.isOled
                    ? colors.accentFill
                    : colors.bgSurface,
                  borderColor: sanctuary.isOled
                    ? colors.accentFill
                    : colors.borderSubtle,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              {sanctuary.isOled ? (
                <Sun size={14} color={colors.onAccentFill} strokeWidth={2.2} />
              ) : (
                <Moon size={14} color={colors.textPrimary} strokeWidth={2.2} />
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
                styles.utilityPill,
                isKidCanvas ? styles.kidUtilityPill : null,
                {
                  backgroundColor: sanctuary.isDimmed
                    ? colors.bgTintGold
                    : colors.bgSurface,
                  borderColor: sanctuary.isDimmed
                    ? colors.statusGold
                    : colors.borderSubtle,
                  opacity: pressed ? 0.75 : 1,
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
                  : `You have completed the ${activeCatalogEntry.title}. May the Lord receive your prayer and guard your heart in His peace.`}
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
                /* Kid Mode: oversized >= 56pt tactile bead circles */
                <View style={styles.kidBeadGrid}>
                  {beadVisualInfo.items.map((item) => {
                    const done = beadVisualInfo.active > item.number;
                    const active = beadVisualInfo.active === item.number;
                    return (
                      <Pressable
                        key={item.stepIndex}
                        accessibilityRole="button"
                        accessibilityLabel={`Bead ${item.number} of ${beadVisualInfo.total}`}
                        accessibilityState={{ selected: active }}
                        onPress={() => handleJumpToStepIndex(item.stepIndex)}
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
                          {item.number}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.adultBeadRow}>
                  {beadVisualInfo.items.map((item) => {
                    const done = beadVisualInfo.active > item.number;
                    const active = beadVisualInfo.active === item.number;
                    return (
                      <Pressable
                        key={item.stepIndex}
                        hitSlop={13}
                        accessibilityRole="button"
                        accessibilityLabel={`Jump to bead ${item.number} of ${beadVisualInfo.total}: ${item.label}`}
                        accessibilityState={{ selected: active }}
                        onPress={() => handleJumpToStepIndex(item.stepIndex)}
                        style={({ pressed }) => [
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
                            opacity: pressed ? 0.72 : 1,
                            transform: [{ scale: active ? 1.28 : 1 }],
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
                          {showScripture
                            ? `${activeScripture.citation} (WEB-CE)`
                            : `Read Scripture · ${activeScripture.citation}`}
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
                      showParallelText
                        ? `Hide parallel ${getParallelToggleLabel(mode)} text`
                        : `Show parallel ${getParallelToggleLabel(mode)} text`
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
                      {getParallelToggleLabel(mode)}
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

          {mode === "chotki" && chotkiTarget === 0 && openChotkiCount > 0 ? (
            <Button
              title={`Conclude Open Prayer Rope (${openChotkiCount} knots)`}
              variant="secondary"
              size="md"
              fullWidth
              onPress={handleFinishOpenChotki}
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

      {/* Chaplet Directory Modal (Adult Mode Only) */}
      {!isKidMode ? (
        <Modal
          visible={showDirectory}
          animationType="slide"
          transparent
          onRequestClose={handleCloseDirectory}
          supportedOrientations={[
            "portrait",
            "portrait-upside-down",
            "landscape",
            "landscape-left",
            "landscape-right",
          ]}
        >
          <KeyboardAvoidingView
            style={styles.modalBackdrop}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss chaplet directory"
              onPress={() => {
                triggerHaptic("light");
                handleCloseDirectory();
              }}
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: colors.overlayScrim },
              ]}
            />
            <View
              style={[
                styles.directorySheet,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              {/* Modal Header */}
              <View
                style={[
                  styles.directoryHeader,
                  { borderBottomColor: colors.borderSubtle },
                ]}
              >
                <View style={styles.flexCol}>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    Chaplet Directory
                  </Text>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {ADULT_CATALOG.length} Catholic chaplets & prayer ropes
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close chaplet directory"
                  onPress={() => {
                    triggerHaptic("light");
                    handleCloseDirectory();
                  }}
                  style={styles.modalCloseBtn}
                >
                  <X size={22} color={colors.textSecondary} strokeWidth={2.2} />
                </Pressable>
              </View>

              {/* Search Bar */}
              <View style={styles.directorySearchWrap}>
                <View
                  style={[
                    styles.searchBox,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Search size={17} color={colors.textTertiary} strokeWidth={2.2} />
                  <TextInput
                    value={directorySearch}
                    onChangeText={setDirectorySearch}
                    placeholder="Search chaplets, saints, or traditions..."
                    placeholderTextColor={colors.textTertiary}
                    autoCorrect={false}
                    importantForAutofill="no"
                    accessibilityLabel="Search chaplet directory"
                    style={[
                      type.body,
                      styles.searchInput,
                      { color: colors.textPrimary },
                    ]}
                  />
                  {directorySearch.length > 0 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear search"
                      onPress={() => setDirectorySearch("")}
                      style={styles.clearSearchBtn}
                    >
                      <X size={16} color={colors.textTertiary} strokeWidth={2.2} />
                    </Pressable>
                  ) : null}
                </View>

                {/* Category Filter Chips */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterChipRow}
                >
                  {DIRECTORY_FILTERS.map((filter) => {
                    const active = directoryFilter === filter.id;
                    return (
                      <Pressable
                        key={filter.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Filter by ${filter.label}`}
                        accessibilityState={{ selected: active }}
                        onPress={() => {
                          triggerHaptic("selection");
                          setDirectoryFilter(filter.id);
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
                              color: active ? colors.onAccentFill : colors.textPrimary,
                              fontWeight: "700",
                            },
                          ]}
                        >
                          {filter.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Chaplet List */}
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[
                  styles.directoryList,
                  {
                    paddingBottom: Math.max(
                      spacing.xxl,
                      insets.bottom + spacing.lg,
                    ),
                  },
                ]}
                showsVerticalScrollIndicator={false}
              >
                {filteredDirectory.length === 0 ? (
                  <View style={styles.emptyDirectory}>
                    <Text style={[type.bodyStrong, { color: colors.textSecondary }]}>
                      {directoryFilter === "bookmarked" &&
                      directorySearch.trim().length === 0
                        ? "No bookmarked chaplets yet"
                        : "No chaplets match your search"}
                    </Text>
                    <Text style={[type.caption, { color: colors.textTertiary, textAlign: "center" }]}>
                      {directoryFilter === "bookmarked" &&
                      directorySearch.trim().length === 0
                        ? "Tap the bookmark icon on any chaplet to keep it close at hand."
                        : "Try clearing your search or choosing another category."}
                    </Text>
                  </View>
                ) : (
                  filteredDirectory.map((entry) => {
                    const isSelected = entry.id === mode;
                    const rowBookmark = chapletBookmarksById.get(entry.id);
                    const bookmarked = Boolean(rowBookmark);
                    const rowHasSchedule = Boolean(
                      rowBookmark?.schedule?.enabled &&
                        rowBookmark.schedule.frequency !== "none",
                    );
                    const saved = savedProgressByMode[entry.id];

                    return (
                      <View
                        key={entry.id}
                        style={[
                          styles.directoryRow,
                          {
                            backgroundColor: isSelected
                              ? colors.bgTintPrimary
                              : colors.bgSurface,
                            borderColor: isSelected
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                          },
                        ]}
                      >
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Open ${entry.title}${saved ? `, resume bead ${saved.current} of ${saved.total}` : ""}`}
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => handleSelectChapletFromDirectory(entry.id)}
                          style={({ pressed }) => [
                            styles.directoryRowMain,
                            { opacity: pressed ? 0.72 : 1 },
                          ]}
                        >
                          <View style={styles.directoryRowTitleLine}>
                            <Text
                              numberOfLines={1}
                              style={[
                                type.bodyStrong,
                                styles.flexText,
                                {
                                  color: isSelected
                                    ? colors.accentPrimary
                                    : colors.textPrimary,
                                },
                              ]}
                            >
                              {entry.title}
                            </Text>
                          </View>

                          <View style={styles.directoryBadgeRow}>
                            <Badge
                              label={entry.categoryLabel}
                              tone={entry.isEastern ? "gold" : "neutral"}
                            />
                            <Text style={[type.caption, { color: colors.textSecondary }]}>
                              {entry.beadSummary} · {entry.estimatedMinutes}
                            </Text>
                          </View>

                          <Text
                            numberOfLines={1}
                            style={[type.caption, { color: colors.textTertiary }]}
                          >
                            {entry.description}
                          </Text>

                          {saved || bookmarked ? (
                            <View style={styles.resumePillRow}>
                              {saved ? (
                                <Badge
                                  label={`Resume bead ${saved.current}/${saved.total}`}
                                  tone="primary"
                                />
                              ) : null}
                              {bookmarked && rowBookmark ? (
                                <Badge
                                  label={formatDevotionScheduleSummary(
                                    rowBookmark.schedule,
                                  )}
                                  tone="gold"
                                  icon={
                                    rowHasSchedule ? (
                                      <Bell
                                        size={11}
                                        color={colors.statusGold}
                                        strokeWidth={2.2}
                                      />
                                    ) : undefined
                                  }
                                />
                              ) : null}
                            </View>
                          ) : null}
                        </Pressable>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={
                            bookmarked
                              ? `Edit bookmark and reminder for ${entry.title}`
                              : `Bookmark and set reminder for ${entry.title}`
                          }
                          accessibilityState={{ selected: bookmarked }}
                          onPress={() => handleOpenDirectoryRowSchedule(entry)}
                          style={({ pressed }) => [
                            styles.directoryBookmarkBtn,
                            { opacity: pressed ? 0.65 : 1 },
                          ]}
                        >
                          <Bookmark
                            size={19}
                            color={bookmarked ? colors.statusGold : colors.textTertiary}
                            fill={bookmarked ? colors.statusGold : "transparent"}
                            strokeWidth={2.1}
                          />
                          {rowHasSchedule ? (
                            <View
                              style={[
                                styles.directoryBellDot,
                                {
                                  backgroundColor: colors.statusGold,
                                  borderColor: colors.bgSurface,
                                },
                              ]}
                            />
                          ) : null}
                        </Pressable>
                      </View>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      ) : null}

      {/* Devotion Bookmark & Schedule Modal (Adult Mode Only) */}
      {!isKidMode ? (
        <DevotionScheduleModal
          visible={showScheduleModal || Boolean(directoryScheduleTarget)}
          onClose={() => {
            if (directoryScheduleTarget) {
              handleCloseDirectorySchedule();
            } else {
              setShowScheduleModal(false);
            }
          }}
          kind="chaplet"
          targetId={directoryScheduleTarget?.id ?? mode}
          title={directoryScheduleTarget?.title ?? activeCatalogEntry.title}
          subtitle={
            directoryScheduleTarget?.subtitle ?? activeCatalogEntry.beadSummary
          }
          defaultReminderOn={
            directoryScheduleTarget
              ? Boolean(directoryScheduleTarget.defaultReminderOn)
              : scheduleDefaultReminderOn
          }
        />
      ) : null}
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
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 0,
  },
  headerIconBtn: {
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
  headerBellDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  kidHeaderIconBtn: {
    width: 56,
    height: 56,
  },
  kidHeaderTitleWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  kidHeaderSpacer: {
    width: 56,
    flexShrink: 0,
  },
  selectorPill: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  selectorLabel: {
    flexShrink: 1,
  },
  chapletMetaBlock: {
    gap: spacing.xs,
  },
  chapletMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chapletSchedulePill: {
    alignSelf: "flex-start",
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    maxWidth: "100%",
  },
  chapletSchedulePillText: {
    flexShrink: 1,
  },
  intentionBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  mysterySummaryBar: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  mysterySummaryAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 0,
  },
  expandedMysteryPicker: {
    gap: spacing.sm,
  },
  flexText: {
    flex: 1,
  },
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 2,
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
  decadeJumpRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  decadeJumpChips: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  decadeJumpChip: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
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
  utilityControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  utilityGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  utilityPill: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  kidUtilityPill: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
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
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  adultBeadDot: {
    width: 18,
    height: 18,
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
  // Directory Modal
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  directorySheet: {
    maxHeight: "90%",
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderTopWidth: 1,
    overflow: "hidden",
  },
  directoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  modalCloseBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  directorySearchWrap: {
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  searchBox: {
    marginHorizontal: spacing.lg,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.xs,
  },
  clearSearchBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  filterChipRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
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
  directoryList: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  directoryRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  directoryRowMain: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  directoryRowTitleLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  directoryBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  resumePillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    paddingTop: 2,
  },
  directoryBookmarkBtn: {
    minWidth: layout.minTouchTarget + 4,
    minHeight: layout.minTouchTarget + 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
    position: "relative",
  },
  directoryBellDot: {
    position: "absolute",
    top: 14,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  emptyDirectory: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    gap: spacing.xs,
  },
});
