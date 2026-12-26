import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Brightness from "expo-brightness";
import {
  activateKeepAwakeAsync,
  deactivateKeepAwake,
} from "expo-keep-awake";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  EyeOff,
  HelpCircle,
  MessageSquare,
  Plus,
  ScrollText,
  Square,
  Sun,
  SunDim,
  User,
  X,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { BrandEmblem } from "@/components/BrandEmblem";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { QuickLogSinModal } from "@/components/QuickLogSinModal";
import { useAppStore } from "@/context/AppStoreContext";
import type { RootStackParamList } from "@/navigation/types";
import {
  computeConfessionElapsed,
  formatSinSentence,
  isGraveSeverity,
} from "@/services/domain";
import {
  layout,
  radii,
  spacing,
  ThemeProvider,
  useTheme,
  type ColorPalette,
} from "@/theme";
import {
  getActOfContritionVariants,
  getDefaultRiteForTradition,
  getRiteById,
  getRitesForTradition,
  getTraditionProfile,
  type ClassificationTone,
  type PrayerEntry,
  type RiteSpeaker,
  type RiteStep,
  type RiteVariant,
  type SinClassificationOption,
  type TraditionProfile,
} from "@/traditions";
import type { SinEntry } from "@/types";

type BoothNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "BoothMode"
>;

type BoothStepIndex = 0 | 1 | 2 | 3;

const KEEP_AWAKE_TAG = "confessitron-booth";
const BOOTH_DIM_LEVEL = 0.18;

const STEP_TABS: ReadonlyArray<{
  index: BoothStepIndex;
  tabLabel: string;
  shortName: string;
}> = [
  { index: 0, tabLabel: "1. Begin", shortName: "Begin" },
  { index: 1, tabLabel: "2. Confess", shortName: "Confess" },
  { index: 2, tabLabel: "3. Contrition", shortName: "Contrition" },
  { index: 3, tabLabel: "4. Seal", shortName: "Seal" },
];

interface PartitionedRite {
  beginSteps: RiteStep[];
  confessStep?: RiteStep;
  contritionSteps: RiteStep[];
  sealSteps: RiteStep[];
}

function partitionRiteSteps(steps: RiteStep[]): PartitionedRite {
  const sinIdx = steps.findIndex((step) => step.showSinList);
  const contritionIdx = steps.findIndex((step) => step.showActOfContrition);

  if (sinIdx === -1 && contritionIdx === -1) {
    return {
      beginSteps: steps,
      confessStep: undefined,
      contritionSteps: [],
      sealSteps: [],
    };
  }

  const effectiveSinIdx = sinIdx >= 0 ? sinIdx : 0;
  const beginSteps = steps.slice(0, effectiveSinIdx);
  const confessStep = sinIdx >= 0 ? steps[sinIdx] : undefined;

  if (contritionIdx > effectiveSinIdx) {
    return {
      beginSteps,
      confessStep,
      contritionSteps: steps.slice(effectiveSinIdx + 1, contritionIdx + 1),
      sealSteps: steps.slice(contritionIdx + 1),
    };
  }

  return {
    beginSteps,
    confessStep,
    contritionSteps: [],
    sealSteps: steps.slice(effectiveSinIdx + 1),
  };
}

function getSpeakerBadgeMeta(
  speaker: RiteSpeaker,
  profile: TraditionProfile,
  colors: ColorPalette,
): { label: string; tone: BadgeTone; icon: React.ReactNode } {
  const size = 12;
  const strokeWidth = 2.2;
  switch (speaker) {
    case "penitent":
      return {
        label: "Penitent",
        tone: "primary",
        icon: (
          <User size={size} color={colors.accentPrimary} strokeWidth={strokeWidth} />
        ),
      };
    case "confessor":
      return {
        label: profile.terminology.confessorTitle,
        tone: "gold",
        icon: (
          <BookOpen
            size={size}
            color={colors.statusGold}
            strokeWidth={strokeWidth}
          />
        ),
      };
    case "both":
      return {
        label: "Dialogue",
        tone: "gold",
        icon: (
          <MessageSquare
            size={size}
            color={colors.statusGold}
            strokeWidth={strokeWidth}
          />
        ),
      };
    case "rubric":
      return {
        label: "Rubric",
        tone: "neutral",
        icon: (
          <ScrollText
            size={size}
            color={colors.textSecondary}
            strokeWidth={strokeWidth}
          />
        ),
      };
  }
}

function mapClassificationToneToBadge(tone: ClassificationTone): BadgeTone {
  switch (tone) {
    case "danger":
      return "danger";
    case "warning":
      return "warning";
    case "info":
      return "primary";
    case "neutral":
      return "neutral";
  }
}

function getSeverityIcon(tone: ClassificationTone, colors: ColorPalette) {
  const size = 12;
  const strokeWidth = 2.2;
  switch (tone) {
    case "danger":
      return (
        <AlertTriangle
          size={size}
          color={colors.statusDanger}
          strokeWidth={strokeWidth}
        />
      );
    case "warning":
      return (
        <AlertCircle
          size={size}
          color={colors.statusWarning}
          strokeWidth={strokeWidth}
        />
      );
    case "info":
      return (
        <HelpCircle
          size={size}
          color={colors.accentPrimary}
          strokeWidth={strokeWidth}
        />
      );
    case "neutral":
      return (
        <Circle
          size={size}
          color={colors.textSecondary}
          strokeWidth={strokeWidth}
        />
      );
  }
}

function getContritionChipLabel(prayer: PrayerEntry): string {
  switch (prayer.id) {
    case "catholic_contrition_traditional":
      return "Traditional";
    case "catholic_contrition_2023":
      return "2023 Order of Penance";
    case "catholic_contrition_short":
      return "Short Scriptural";
    case "catholic_contrition_children":
      return "Children's";
    default:
      return prayer.title;
  }
}

function getClosingConfessionSentence(
  profile: TraditionProfile,
  kidModeEnabled: boolean,
): string {
  if (kidModeEnabled) {
    return "I am sorry for these and all my sins.";
  }
  switch (profile.id) {
    case "catholic":
      return "For these and all the sins of my past life, I am truly sorry.";
    case "anglican":
      return "For these and all other sins which I cannot now remember, I am truly sorry. I pray God to have mercy on me. I firmly intend amendment of life, and I humbly beg forgiveness of God and his Church, and ask you for counsel, direction, and absolution.";
    case "lutheran":
      return "I am sorry for all of this and ask for grace. I want to do better.";
    case "orthodox":
      return "For these and all the sins of my past life, whether in knowledge or in ignorance, I am truly sorry. Lord Jesus Christ, Son of God, have mercy on me, a sinner.";
  }
}

function splitConfessStepText(
  step: RiteStep | undefined,
  profile: TraditionProfile,
  kidModeEnabled: boolean,
): { openingFormula?: string; closingFormula: string } {
  const fallbackClosing = getClosingConfessionSentence(profile, kidModeEnabled);
  if (!step) {
    return { closingFormula: fallbackClosing };
  }

  const markerMatch = /\n\n\[[^\]]+\]\s*/.exec(step.text);
  if (!markerMatch) {
    return { closingFormula: fallbackClosing };
  }

  const opening = step.text.slice(0, markerMatch.index).trim();
  const closing = step.text
    .slice(markerMatch.index + markerMatch[0].length)
    .trim();

  return {
    openingFormula: opening || undefined,
    closingFormula: closing || fallbackClosing,
  };
}

interface RiteStepCardProps {
  step: RiteStep;
  profile: TraditionProfile;
  elapsedPhrase: string;
}

function RiteStepCard({ step, profile, elapsedPhrase }: RiteStepCardProps) {
  const { colors, type } = useTheme();
  const speakerMeta = getSpeakerBadgeMeta(step.speaker, profile, colors);
  const renderedText = step.text.replace(/\{\{ELAPSED_PHRASE\}\}/g, elapsedPhrase);

  return (
    <Card variant="default" padding="lg" style={styles.riteCard}>
      <View style={styles.riteCardHeader}>
        <Badge
          label={speakerMeta.label}
          tone={speakerMeta.tone}
          icon={speakerMeta.icon}
        />
        <Text
          accessibilityRole="header"
          style={[type.cardTitle, { color: colors.textPrimary }]}
        >
          {step.title}
        </Text>
      </View>

      {step.rubric ? (
        <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
          {step.rubric}
        </Text>
      ) : null}

      <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
        {renderedText}
      </Text>

      {step.responseText ? (
        <View
          style={[
            styles.responseBox,
            {
              backgroundColor: colors.bgSurfaceSubtle,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Text style={[type.prayerBody, { color: colors.statusGold }]}>
            {step.responseText}
          </Text>
        </View>
      ) : null}

      {step.note ? (
        <Text style={[type.caption, { color: colors.textTertiary }]}>
          {step.note}
        </Text>
      ) : null}
    </Card>
  );
}

interface PrivacyShieldOverlayProps {
  onDismiss: () => void;
}

function PrivacyShieldOverlayInner({ onDismiss }: PrivacyShieldOverlayProps) {
  const { colors, type } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Privacy shield active. Tap anywhere to return to Booth Mode."
      accessibilityViewIsModal
      onPress={onDismiss}
      style={[
        StyleSheet.absoluteFill,
        styles.privacyShield,
        { backgroundColor: colors.bgCanvas },
      ]}
    >
      <StatusBar style="light" />
      <View style={styles.privacyShieldContent}>
        <BrandEmblem
          size={64}
          style={styles.privacyEmblem}
          accessibilityLabel="Sanctuary emblem"
        />
        <Text
          style={[
            type.caption,
            styles.privacyHintText,
            { color: colors.textTertiary },
          ]}
        >
          Tap anywhere to return
        </Text>
      </View>
    </Pressable>
  );
}

function BoothModeInner() {
  const navigation = useNavigation<BoothNavigationProp>();
  const insets = useSafeAreaInsets();
  const { colors, type, hasSerifFont } = useTheme();
  const {
    lastConfessionDate,
    sinList,
    settings,
    toggleSinSpokenInBooth,
    recordConfession,
    updateSettings,
    triggerHaptic,
  } = useAppStore();

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const originalBrightnessRef = useRef<number | null>(null);
  const didDimRef = useRef(false);
  const initialAutoDimRef = useRef(settings.boothAutoDim);

  const profile = useMemo(
    () => getTraditionProfile(settings.tradition),
    [settings.tradition],
  );

  const availableRites = useMemo(
    () => getRitesForTradition(settings.tradition),
    [settings.tradition],
  );

  const defaultRiteId = useMemo(() => {
    if (settings.kidModeEnabled) {
      const kidRite =
        availableRites.find((r) => r.id === "catholic_children_first_confession") ??
        availableRites.find((r) => r.isKidFriendly);
      if (kidRite) {
        return kidRite.id;
      }
    }
    const saved = availableRites.find((r) => r.id === settings.riteVariantId);
    if (saved) {
      return saved.id;
    }
    return getDefaultRiteForTradition(settings.tradition).id;
  }, [availableRites, settings.kidModeEnabled, settings.riteVariantId, settings.tradition]);

  const [selectedRiteId, setSelectedRiteId] = useState<string>(defaultRiteId);
  const [ritePickerOpen, setRitePickerOpen] = useState(false);
  const [activeStep, setActiveStep] = useState<BoothStepIndex>(0);
  const [isDimmed, setIsDimmed] = useState(false);
  const [privacyShieldActive, setPrivacyShieldActive] = useState(false);
  const [quickAddVisible, setQuickAddVisible] = useState(false);

  const contritionVariants = useMemo(
    () => getActOfContritionVariants(settings.tradition),
    [settings.tradition],
  );

  const defaultContritionId = useMemo(() => {
    if (settings.kidModeEnabled) {
      const kidPrayer = contritionVariants.find((p) => p.isKidFriendly);
      if (kidPrayer) {
        return kidPrayer.id;
      }
    }
    const saved = contritionVariants.find(
      (p) => p.id === settings.actOfContritionId,
    );
    if (saved) {
      return saved.id;
    }
    return (
      contritionVariants.find((p) => p.isDefaultActOfContrition)?.id ??
      contritionVariants[0]?.id ??
      ""
    );
  }, [
    contritionVariants,
    settings.actOfContritionId,
    settings.kidModeEnabled,
  ]);

  const [selectedContritionId, setSelectedContritionId] =
    useState<string>(defaultContritionId);

  const [penanceText, setPenanceText] = useState("");
  const [counselText, setCounselText] = useState("");
  const [shouldClearList, setShouldClearList] = useState<boolean>(
    settings.autoClearSinListOnConfession,
  );
  const [isRecording, setIsRecording] = useState(false);

  // Sync rite / contrition defaults if tradition or kid mode changes while mounted
  useEffect(() => {
    setSelectedRiteId(defaultRiteId);
  }, [defaultRiteId]);

  useEffect(() => {
    setSelectedContritionId(defaultContritionId);
  }, [defaultContritionId]);

  // Keep screen awake during Booth Mode
  useEffect(() => {
    if (!settings.boothKeepAwake) {
      return;
    }

    const enableKeepAwake = async () => {
      try {
        await activateKeepAwakeAsync(KEEP_AWAKE_TAG);
      } catch {
        // Safe no-op on unsupported platforms/browsers
      }
    };

    void enableKeepAwake();

    return () => {
      try {
        void deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined);
      } catch {
        // Ignore cleanup errors on unsupported platforms
      }
    };
  }, [settings.boothKeepAwake]);

  // Store original brightness, optionally auto-dim on mount, and ALWAYS restore on unmount
  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    let mounted = true;

    const initBrightness = async () => {
      try {
        const available = await Brightness.isAvailableAsync();
        if (!mounted || !available) {
          return;
        }

        const current = await Brightness.getBrightnessAsync();
        if (!mounted) {
          return;
        }
        if (typeof current === "number" && current >= 0 && current <= 1) {
          originalBrightnessRef.current = current;
        }

        if (initialAutoDimRef.current) {
          await Brightness.setBrightnessAsync(BOOTH_DIM_LEVEL);
          if (mounted) {
            didDimRef.current = true;
            setIsDimmed(true);
          }
        }
      } catch {
        // Safe fallback on simulators or restricted OS contexts
      }
    };

    void initBrightness();

    return () => {
      mounted = false;
      if (!didDimRef.current) {
        return;
      }

      const restoreBrightness = async () => {
        try {
          if (Platform.OS === "android") {
            await Brightness.restoreSystemBrightnessAsync();
          } else if (originalBrightnessRef.current !== null) {
            await Brightness.setBrightnessAsync(originalBrightnessRef.current);
          }
        } catch {
          if (originalBrightnessRef.current !== null) {
            try {
              await Brightness.setBrightnessAsync(originalBrightnessRef.current);
            } catch {
              // Ignore restore error on unmount
            }
          }
        }
      };

      void restoreBrightness();
    };
  }, []);

  const activeRite: RiteVariant = useMemo(() => {
    return (
      availableRites.find((r) => r.id === selectedRiteId) ??
      getRiteById(selectedRiteId) ??
      getDefaultRiteForTradition(settings.tradition)
    );
  }, [availableRites, selectedRiteId, settings.tradition]);

  const partitionedRite = useMemo(
    () => partitionRiteSteps(activeRite.steps),
    [activeRite.steps],
  );

  const activeContrition: PrayerEntry | undefined = useMemo(() => {
    return (
      contritionVariants.find((p) => p.id === selectedContritionId) ??
      contritionVariants[0]
    );
  }, [contritionVariants, selectedContritionId]);

  const elapsed = useMemo(
    () =>
      computeConfessionElapsed(
        lastConfessionDate,
        settings.confessionCadenceDays,
      ),
    [lastConfessionDate, settings.confessionCadenceDays],
  );

  // Grave / mortal sins always appear first in Booth Mode for clear prioritization
  const sortedSins = useMemo(() => {
    const grave: SinEntry[] = [];
    const other: SinEntry[] = [];
    for (const sin of sinList) {
      if (isGraveSeverity(sin.severity)) {
        grave.push(sin);
      } else {
        other.push(sin);
      }
    }
    return [...grave, ...other];
  }, [sinList]);

  const spokenCount = useMemo(
    () => sortedSins.filter((sin) => sin.spokenInBooth).length,
    [sortedSins],
  );

  const showSinCounts =
    profile.features.showSinCountPicker && !settings.kidModeEnabled;

  const resolveSinClassification = useCallback(
    (sin: SinEntry): SinClassificationOption => {
      const exact = profile.sinClassifications.find(
        (opt) => opt.key === sin.severity,
      );
      if (exact) {
        return exact;
      }
      const fallbackKey = isGraveSeverity(sin.severity)
        ? profile.defaultGraveSeverity
        : profile.defaultLightSeverity;
      return (
        profile.sinClassifications.find((opt) => opt.key === fallbackKey) ??
        profile.sinClassifications[0]
      );
    },
    [profile],
  );

  const handleStepChange = useCallback(
    (nextStep: BoothStepIndex) => {
      if (nextStep === activeStep) {
        return;
      }
      triggerHaptic("selection");
      setRitePickerOpen(false);
      setActiveStep(nextStep);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    },
    [activeStep, triggerHaptic],
  );

  const handleClose = useCallback(() => {
    triggerHaptic("light");
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate("MainTabs", {
        screen: "ConfessTab",
        params: { screen: "ConfessHome" },
      });
    }
  }, [navigation, triggerHaptic]);

  const handleToggleDimmer = useCallback(async () => {
    triggerHaptic("selection");
    if (Platform.OS === "web") {
      setIsDimmed((prev) => !prev);
      return;
    }

    try {
      if (isDimmed) {
        if (Platform.OS === "android") {
          await Brightness.restoreSystemBrightnessAsync();
        } else if (originalBrightnessRef.current !== null) {
          await Brightness.setBrightnessAsync(originalBrightnessRef.current);
        }
        didDimRef.current = false;
        setIsDimmed(false);
      } else {
        if (originalBrightnessRef.current === null) {
          const current = await Brightness.getBrightnessAsync();
          if (typeof current === "number" && current >= 0 && current <= 1) {
            originalBrightnessRef.current = current;
          }
        }
        await Brightness.setBrightnessAsync(BOOTH_DIM_LEVEL);
        didDimRef.current = true;
        setIsDimmed(true);
      }
    } catch {
      setIsDimmed((prev) => !prev);
    }
  }, [isDimmed, triggerHaptic]);

  const handleSelectRite = useCallback(
    (rite: RiteVariant) => {
      triggerHaptic("selection");
      setSelectedRiteId(rite.id);
      setRitePickerOpen(false);
      if (!settings.kidModeEnabled) {
        void updateSettings({ riteVariantId: rite.id });
      }
    },
    [settings.kidModeEnabled, triggerHaptic, updateSettings],
  );

  const handleSelectContrition = useCallback(
    (prayer: PrayerEntry) => {
      triggerHaptic("selection");
      setSelectedContritionId(prayer.id);
      if (!settings.kidModeEnabled) {
        void updateSettings({ actOfContritionId: prayer.id });
      }
    },
    [settings.kidModeEnabled, triggerHaptic, updateSettings],
  );

  const handleToggleSpoken = useCallback(
    (sinId: string) => {
      triggerHaptic("selection");
      void toggleSinSpokenInBooth(sinId);
    },
    [toggleSinSpokenInBooth, triggerHaptic],
  );

  const handleRecordConfession = useCallback(async () => {
    if (isRecording) {
      return;
    }
    setIsRecording(true);
    try {
      const trimmedPenance = penanceText.trim();
      const trimmedCounsel = counselText.trim();
      const effectivePenanceDescription =
        trimmedPenance ||
        (trimmedCounsel ? "Confessor's counsel" : undefined);

      await recordConfession({
        penanceDescription: effectivePenanceDescription,
        counselNotes: trimmedCounsel || undefined,
        note: trimmedCounsel || undefined,
        clearList: shouldClearList,
      });

      triggerHaptic("success");
      navigation.navigate("MainTabs", {
        screen: "TodayTab",
        params: { screen: "TodayHome" },
      });
    } finally {
      setIsRecording(false);
    }
  }, [
    counselText,
    isRecording,
    navigation,
    penanceText,
    recordConfession,
    shouldClearList,
    triggerHaptic,
  ]);

  const recordButtonLabel =
    shouldClearList && sinList.length > 0
      ? "Record Confession & Clear List"
      : "Record Confession";

  const { openingFormula: confessOpeningFormula, closingFormula: closingSentence } =
    useMemo(
      () =>
        splitConfessStepText(
          partitionedRite.confessStep,
          profile,
          settings.kidModeEnabled,
        ),
      [partitionedRite.confessStep, profile, settings.kidModeEnabled],
    );

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.root, { backgroundColor: colors.bgCanvas }]}
    >
      <StatusBar style={colors.scheme === "dark" ? "light" : "dark"} />

      {/* Top Chrome Bar */}
      <View
        style={[
          styles.topChromeOuter,
          { borderBottomColor: colors.borderSubtle },
        ]}
      >
        <View
          style={[
            styles.topChromeInner,
            { maxWidth: layout.maxContentWidth },
          ]}
        >
          <View style={styles.topActionRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Exit Booth Mode"
              accessibilityState={{ disabled: false }}
              onPress={handleClose}
              style={({ pressed }) => [
                styles.chromeIconBtn,
                {
                  backgroundColor: pressed
                    ? colors.bgSurfaceSubtle
                    : colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <X size={20} color={colors.textPrimary} strokeWidth={2.2} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Rite variant: ${activeRite.shortTitle}. ${
                availableRites.length > 1
                  ? "Tap to choose another rite."
                  : "Tap for rite details."
              }`}
              accessibilityState={{ expanded: ritePickerOpen }}
              onPress={() => {
                triggerHaptic("selection");
                setRitePickerOpen((prev) => !prev);
              }}
              style={({ pressed }) => [
                styles.riteSelectorPill,
                {
                  backgroundColor: ritePickerOpen
                    ? colors.bgTintPrimary
                    : colors.bgSurface,
                  borderColor: ritePickerOpen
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
                  styles.riteSelectorText,
                  { color: colors.textPrimary, fontWeight: "600" },
                ]}
              >
                {activeRite.shortTitle}
              </Text>
              {ritePickerOpen ? (
                <ChevronUp
                  size={16}
                  color={colors.textSecondary}
                  strokeWidth={2.2}
                />
              ) : (
                <ChevronDown
                  size={16}
                  color={colors.textSecondary}
                  strokeWidth={2.2}
                />
              )}
            </Pressable>

            <View style={styles.rightControls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isDimmed
                    ? "Restore screen brightness"
                    : "Dim screen for dark confessional"
                }
                accessibilityState={{ selected: isDimmed }}
                onPress={() => {
                  void handleToggleDimmer();
                }}
                style={({ pressed }) => [
                  styles.chromeIconBtn,
                  {
                    backgroundColor: isDimmed
                      ? colors.bgTintGold
                      : colors.bgSurface,
                    borderColor: isDimmed
                      ? colors.statusGold
                      : colors.borderSubtle,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                {isDimmed ? (
                  <SunDim
                    size={20}
                    color={colors.statusGold}
                    strokeWidth={2.1}
                  />
                ) : (
                  <Sun
                    size={20}
                    color={colors.textPrimary}
                    strokeWidth={2}
                  />
                )}
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Activate privacy shield"
                accessibilityHint="Covers screen with a black matte veil until tapped"
                accessibilityState={{ selected: privacyShieldActive }}
                onPress={() => {
                  triggerHaptic("light");
                  setPrivacyShieldActive(true);
                }}
                style={({ pressed }) => [
                  styles.chromeIconBtn,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <EyeOff
                  size={20}
                  color={colors.textPrimary}
                  strokeWidth={2}
                />
              </Pressable>
            </View>
          </View>

          {/* Inline Rite Variant Picker */}
          {ritePickerOpen ? (
            <View
              style={[
                styles.ritePickerPanel,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                SELECT RITE VARIANT · {profile.name.toUpperCase()}
              </Text>
              {availableRites.map((rite) => {
                const selected = rite.id === activeRite.id;
                return (
                  <Pressable
                    key={rite.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={`${rite.title}. ${rite.subtitle}`}
                    onPress={() => handleSelectRite(rite)}
                    style={({ pressed }) => [
                      styles.riteOptionRow,
                      {
                        backgroundColor: selected
                          ? colors.bgTintPrimary
                          : colors.bgSurfaceSubtle,
                        borderColor: selected
                          ? colors.accentPrimary
                          : colors.borderSubtle,
                        opacity: pressed ? 0.78 : 1,
                      },
                    ]}
                  >
                    <View style={styles.riteOptionTextCol}>
                      <Text
                        style={[type.bodyStrong, { color: colors.textPrimary }]}
                      >
                        {rite.title}
                      </Text>
                      <Text
                        style={[type.caption, { color: colors.textSecondary }]}
                      >
                        {rite.subtitle}
                      </Text>
                    </View>
                    {selected ? (
                      <Check
                        size={18}
                        color={colors.accentPrimary}
                        strokeWidth={2.5}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {/* 4-Step Segmented Ritual Progress Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stepTabsContent}
          >
            {STEP_TABS.map((tab) => {
              const isActive = activeStep === tab.index;
              const isCompleted = tab.index < activeStep;
              return (
                <Pressable
                  key={tab.index}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={`Step ${tab.tabLabel}`}
                  onPress={() => handleStepChange(tab.index)}
                  style={({ pressed }) => [
                    styles.stepTabPill,
                    {
                      backgroundColor: isActive
                        ? colors.accentFill
                        : isCompleted
                          ? colors.bgTintPrimary
                          : colors.bgSurface,
                      borderColor: isActive
                        ? colors.accentFill
                        : colors.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      type.caption,
                      {
                        color: isActive
                          ? colors.onAccentFill
                          : isCompleted
                            ? colors.accentPrimary
                            : colors.textSecondary,
                        fontWeight: isActive ? "700" : "600",
                      },
                    ]}
                  >
                    {tab.tabLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Main Scrollable Step Content */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { maxWidth: layout.maxContentWidth },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {/* STEP 1 — BEGIN */}
          {activeStep === 0 ? (
            <View style={styles.stepSection}>
              <View style={styles.stepHeadingBlock}>
                <Text
                  accessibilityRole="header"
                  style={[type.screenTitle, { color: colors.textPrimary }]}
                >
                  {activeRite.title}
                </Text>
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {activeRite.source}
                </Text>
              </View>

              {activeRite.openingNote ? (
                <Card variant="subtle" padding="md">
                  <Text
                    style={[type.prayerQuote, { color: colors.textSecondary }]}
                  >
                    {activeRite.openingNote}
                  </Text>
                </Card>
              ) : null}

              {partitionedRite.beginSteps.map((step) => (
                <RiteStepCard
                  key={step.id}
                  step={step}
                  profile={profile}
                  elapsedPhrase={elapsed.boothPhrase}
                />
              ))}
            </View>
          ) : null}

          {/* STEP 2 — CONFESS */}
          {activeStep === 1 ? (
            <View style={styles.stepSection}>
              {partitionedRite.confessStep ? (
                <Card variant="subtle" padding="md" style={styles.confessIntroCard}>
                  <View style={styles.riteCardHeader}>
                    <Badge
                      label={
                        getSpeakerBadgeMeta(
                          partitionedRite.confessStep.speaker,
                          profile,
                          colors,
                        ).label
                      }
                      tone={
                        getSpeakerBadgeMeta(
                          partitionedRite.confessStep.speaker,
                          profile,
                          colors,
                        ).tone
                      }
                      icon={
                        getSpeakerBadgeMeta(
                          partitionedRite.confessStep.speaker,
                          profile,
                          colors,
                        ).icon
                      }
                    />
                    <Text
                      accessibilityRole="header"
                      style={[type.cardTitle, { color: colors.textPrimary }]}
                    >
                      {partitionedRite.confessStep.title}
                    </Text>
                  </View>

                  {partitionedRite.confessStep.rubric ? (
                    <Text
                      style={[type.prayerQuote, { color: colors.textSecondary }]}
                    >
                      {partitionedRite.confessStep.rubric}
                    </Text>
                  ) : null}

                  {confessOpeningFormula ? (
                    <Text
                      style={[type.prayerBody, { color: colors.textPrimary }]}
                    >
                      &ldquo;{confessOpeningFormula}&rdquo;
                    </Text>
                  ) : null}

                  {partitionedRite.confessStep.note ? (
                    <Text
                      style={[type.caption, { color: colors.textTertiary }]}
                    >
                      {partitionedRite.confessStep.note}
                    </Text>
                  ) : null}
                </Card>
              ) : null}

              {/* Progress + Quick Add Bar */}
              <View style={styles.confessToolbar}>
                <View style={styles.progressCol}>
                  <Text
                    accessibilityLiveRegion="polite"
                    style={[type.bodyStrong, { color: colors.textPrimary }]}
                  >
                    {sortedSins.length > 0
                      ? `${spokenCount} of ${sortedSins.length} spoken`
                      : "No items prepared"}
                  </Text>
                  {sortedSins.length > 0 ? (
                    <Text style={[type.caption, { color: colors.textTertiary }]}>
                      Tap each item as you speak it to keep your place
                    </Text>
                  ) : null}
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add item to confession list"
                  accessibilityState={{ disabled: false }}
                  onPress={() => {
                    triggerHaptic("light");
                    setQuickAddVisible(true);
                  }}
                  style={({ pressed }) => [
                    styles.quickAddButton,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderInteractive,
                      opacity: pressed ? 0.75 : 1,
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
                      type.subhead,
                      { color: colors.textPrimary, fontWeight: "600" },
                    ]}
                  >
                    Add item
                  </Text>
                </Pressable>
              </View>

              {/* High-Legibility Booth Sin Checklist */}
              {sortedSins.length > 0 ? (
                <View style={styles.boothSinList}>
                  {sortedSins.map((sin) => {
                    const classification = resolveSinClassification(sin);
                    const sentence = formatSinSentence(sin, showSinCounts);
                    const spoken = Boolean(sin.spokenInBooth);
                    const badgeTone = mapClassificationToneToBadge(
                      classification.tone,
                    );

                    return (
                      <Pressable
                        key={sin.id}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: spoken }}
                        accessibilityLabel={`${sentence}. ${classification.label}. ${
                          spoken ? "Marked as spoken" : "Not yet spoken"
                        }`}
                        accessibilityHint="Tap to toggle whether this item has been spoken"
                        onPress={() => handleToggleSpoken(sin.id)}
                        style={({ pressed }) => [
                          styles.boothSinRow,
                          {
                            backgroundColor: spoken
                              ? colors.bgSurfaceSubtle
                              : colors.bgSurface,
                            borderColor: spoken
                              ? colors.statusSuccess
                              : classification.isGrave
                                ? colors.statusDanger
                                : colors.borderSubtle,
                            opacity: spoken ? 0.54 : pressed ? 0.8 : 1,
                          },
                        ]}
                      >
                        <View
                          style={styles.boothCheckIcon}
                          accessibilityElementsHidden
                          importantForAccessibility="no-hide-descendants"
                        >
                          {spoken ? (
                            <CheckCircle2
                              size={24}
                              color={colors.statusSuccess}
                              strokeWidth={2.2}
                            />
                          ) : (
                            <Circle
                              size={24}
                              color={colors.borderInteractive}
                              strokeWidth={2}
                            />
                          )}
                        </View>

                        <View style={styles.boothSinTextCol}>
                          <View style={styles.boothSinBadges}>
                            <Badge
                              label={classification.shortLabel}
                              tone={badgeTone}
                              icon={getSeverityIcon(classification.tone, colors)}
                            />
                            {spoken ? (
                              <Badge
                                label="Spoken"
                                tone="success"
                                icon={
                                  <Check
                                    size={12}
                                    color={colors.statusSuccess}
                                    strokeWidth={2.5}
                                  />
                                }
                              />
                            ) : null}
                          </View>

                          <Text
                            style={[
                              type.prayerBody,
                              spoken ? styles.spokenTextStrike : null,
                              {
                                color: spoken
                                  ? colors.textSecondary
                                  : colors.textPrimary,
                              },
                            ]}
                          >
                            {sentence}
                          </Text>

                          {sin.circumstances ? (
                            <Text
                              style={[
                                type.subhead,
                                { color: colors.textSecondary },
                              ]}
                            >
                              {sin.circumstances}
                            </Text>
                          ) : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <Card variant="default" padding="lg" style={styles.emptyBoothCard}>
                  <Text
                    style={[type.prayerBody, { color: colors.textSecondary }]}
                  >
                    Your prepared list is empty. Speak simply and honestly from
                    your heart, or tap &ldquo;+ Add item&rdquo; above if
                    something comes to mind.
                  </Text>
                </Card>
              )}

              {/* Closing Confession Sentence */}
              <Card
                variant="tintedPrimary"
                padding="lg"
                style={styles.closingCard}
              >
                <Badge
                  label="Closing Words"
                  tone="primary"
                  icon={
                    <User
                      size={12}
                      color={colors.accentPrimary}
                      strokeWidth={2.2}
                    />
                  }
                />
                <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                  &ldquo;{closingSentence}&rdquo;
                </Text>
              </Card>
            </View>
          ) : null}

          {/* STEP 3 — CONTRITION / PRAYER */}
          {activeStep === 2 ? (
            <View style={styles.stepSection}>
              {partitionedRite.contritionSteps
                .filter((step) => !step.showActOfContrition)
                .map((step) => (
                  <RiteStepCard
                    key={step.id}
                    step={step}
                    profile={profile}
                    elapsedPhrase={elapsed.boothPhrase}
                  />
                ))}

              <View style={styles.stepHeadingBlock}>
                <Text
                  accessibilityRole="header"
                  style={[type.screenTitle, { color: colors.textPrimary }]}
                >
                  {activeContrition?.title ?? "Act of Contrition"}
                </Text>
                {activeContrition?.source ? (
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    {activeContrition.source}
                  </Text>
                ) : null}
              </View>

              {/* Contrition Variant Pills */}
              {contritionVariants.length > 1 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.variantPillsRow}
                >
                  {contritionVariants.map((variant) => {
                    const selected = variant.id === activeContrition?.id;
                    return (
                      <Pressable
                        key={variant.id}
                        accessibilityRole="tab"
                        accessibilityState={{ selected }}
                        accessibilityLabel={variant.title}
                        onPress={() => handleSelectContrition(variant)}
                        style={({ pressed }) => [
                          styles.variantPill,
                          {
                            backgroundColor: selected
                              ? colors.accentFill
                              : colors.bgSurface,
                            borderColor: selected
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
                              color: selected
                                ? colors.onAccentFill
                                : colors.textPrimary,
                              fontWeight: selected ? "700" : "500",
                            },
                          ]}
                        >
                          {getContritionChipLabel(variant)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              ) : null}

              {activeContrition ? (
                <Card
                  variant="default"
                  padding="lg"
                  style={styles.prayerCard}
                >
                  <Badge
                    label="Penitent"
                    tone="primary"
                    icon={
                      <User
                        size={12}
                        color={colors.accentPrimary}
                        strokeWidth={2.2}
                      />
                    }
                  />

                  {activeContrition.rubricNote ? (
                    <Text
                      style={[type.prayerQuote, { color: colors.textSecondary }]}
                    >
                      {activeContrition.rubricNote}
                    </Text>
                  ) : null}

                  <Text
                    style={[type.prayerBody, { color: colors.textPrimary }]}
                  >
                    {activeContrition.text}
                  </Text>
                </Card>
              ) : null}
            </View>
          ) : null}

          {/* STEP 4 — SEAL (ABSOLUTION, PENANCE & RECORD) */}
          {activeStep === 3 ? (
            <View style={styles.stepSection}>
              <View style={styles.stepHeadingBlock}>
                <Text
                  accessibilityRole="header"
                  style={[type.screenTitle, { color: colors.textPrimary }]}
                >
                  Absolution & Peace
                </Text>
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {activeRite.source}
                </Text>
              </View>

              {partitionedRite.sealSteps.map((step) => (
                <RiteStepCard
                  key={step.id}
                  step={step}
                  profile={profile}
                  elapsedPhrase={elapsed.boothPhrase}
                />
              ))}

              {/* Record Confession & Penance Capture */}
              <Card
                variant="default"
                padding="lg"
                style={styles.recordCard}
              >
                <Text
                  accessibilityRole="header"
                  style={[type.cardTitle, { color: colors.textPrimary }]}
                >
                  Record & Remember
                </Text>

                <View style={styles.fieldGroup}>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {profile.terminology.penanceLabel} (Optional)
                  </Text>
                  <TextInput
                    value={penanceText}
                    onChangeText={setPenanceText}
                    placeholder="e.g., Three Hail Marys, Psalm 51, or an act of kindness"
                    placeholderTextColor={colors.textTertiary}
                    autoCorrect={false}
                    multiline
                    accessibilityLabel={`${profile.terminology.penanceLabel}, optional`}
                    style={[
                      type.body,
                      styles.boothInput,
                      {
                        color: colors.textPrimary,
                        backgroundColor: colors.bgSurfaceSubtle,
                        borderColor: colors.borderInteractive,
                      },
                    ]}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    Confessor&apos;s Counsel (Optional)
                  </Text>
                  <TextInput
                    value={counselText}
                    onChangeText={setCounselText}
                    placeholder="Optional scripture verse, encouragement, or guidance"
                    placeholderTextColor={colors.textTertiary}
                    autoCorrect={false}
                    multiline
                    accessibilityLabel="Confessor's counsel, optional"
                    style={[
                      type.body,
                      styles.boothInput,
                      {
                        color: colors.textPrimary,
                        backgroundColor: colors.bgSurfaceSubtle,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  />
                </View>

                <View
                  style={[
                    styles.reassuranceBox,
                    {
                      backgroundColor: colors.bgTintSuccess,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[type.subhead, { color: colors.textPrimary }]}>
                    Absolution forgives your sins immediately. Recording now
                    resets your elapsed cadence and saves any penance above to
                    Today.
                  </Text>
                </View>

                {sinList.length > 0 ? (
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: shouldClearList }}
                    accessibilityLabel={`Clear prepared list (${sinList.length} ${
                      sinList.length === 1 ? "item" : "items"
                    })`}
                    onPress={() => {
                      triggerHaptic("selection");
                      setShouldClearList((prev) => !prev);
                    }}
                    style={({ pressed }) => [
                      styles.checkboxRow,
                      { opacity: pressed ? 0.75 : 1 },
                    ]}
                  >
                    {shouldClearList ? (
                      <CheckSquare
                        size={22}
                        color={colors.accentPrimary}
                        strokeWidth={2.2}
                      />
                    ) : (
                      <Square
                        size={22}
                        color={colors.borderInteractive}
                        strokeWidth={2}
                      />
                    )}
                    <Text
                      style={[
                        type.bodyStrong,
                        styles.checkboxLabel,
                        { color: colors.textPrimary },
                      ]}
                    >
                      Clear prepared list ({sinList.length}{" "}
                      {sinList.length === 1 ? "item" : "items"})
                    </Text>
                  </Pressable>
                ) : null}

                <Button
                  title={recordButtonLabel}
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isRecording}
                  icon={
                    <CheckCircle2
                      size={20}
                      color={colors.onAccentFill}
                      strokeWidth={2.2}
                    />
                  }
                  onPress={() => {
                    void handleRecordConfession();
                  }}
                />
              </Card>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Prev / Next Step Navigation Bar */}
      <View
        style={[
          styles.bottomBarOuter,
          {
            backgroundColor: colors.bgSurface,
            borderTopColor: colors.borderSubtle,
            paddingBottom: Math.max(insets.bottom, spacing.md),
          },
        ]}
      >
        <View
          style={[
            styles.bottomBarInner,
            { maxWidth: layout.maxContentWidth },
          ]}
        >
          {activeStep > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Previous step: ${
                STEP_TABS[activeStep - 1].shortName
              }`}
              accessibilityState={{ disabled: false }}
              onPress={() =>
                handleStepChange((activeStep - 1) as BoothStepIndex)
              }
              style={({ pressed }) => [
                styles.navStepButton,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderInteractive,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <ChevronLeft
                size={18}
                color={colors.textPrimary}
                strokeWidth={2.2}
              />
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                {STEP_TABS[activeStep - 1].shortName}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.navSpacer} />
          )}

          {activeStep < 3 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Next step: ${
                STEP_TABS[activeStep + 1].shortName
              }`}
              accessibilityState={{ disabled: false }}
              onPress={() =>
                handleStepChange((activeStep + 1) as BoothStepIndex)
              }
              style={({ pressed }) => [
                styles.navStepButton,
                styles.navStepButtonPrimary,
                {
                  backgroundColor: colors.accentFill,
                  borderColor: colors.accentFill,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Text style={[type.bodyStrong, { color: colors.onAccentFill }]}>
                Next: {STEP_TABS[activeStep + 1].shortName}
              </Text>
              <ChevronRight
                size={18}
                color={colors.onAccentFill}
                strokeWidth={2.2}
              />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Exit Booth Mode without recording"
              accessibilityState={{ disabled: false }}
              onPress={handleClose}
              style={({ pressed }) => [
                styles.navStepButton,
                {
                  backgroundColor: "transparent",
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Text style={[type.bodyStrong, { color: colors.textSecondary }]}>
                Close
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Quick Last-Minute Add Modal */}
      <QuickLogSinModal
        visible={quickAddVisible}
        editingSin={null}
        onClose={() => setQuickAddVisible(false)}
      />

      {/* Full-Screen OLED Matte Privacy Shield */}
      {privacyShieldActive ? (
        <ThemeProvider
          themeMode="oled"
          readingScale={settings.readingScale}
          hasSerifFont={hasSerifFont}
          forceOled
        >
          <PrivacyShieldOverlayInner
            onDismiss={() => {
              triggerHaptic("selection");
              setPrivacyShieldActive(false);
            }}
          />
        </ThemeProvider>
      ) : null}
    </SafeAreaView>
  );
}

export function BoothModeScreen() {
  const { settings } = useAppStore();
  const { hasSerifFont } = useTheme();

  return (
    <ThemeProvider
      themeMode={settings.boothAlwaysOled ? "oled" : settings.themeMode}
      readingScale={settings.readingScale}
      hasSerifFont={hasSerifFont}
      forceOled={settings.boothAlwaysOled}
    >
      <BoothModeInner />
    </ThemeProvider>
  );
}

export default BoothModeScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topChromeOuter: {
    width: "100%",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  topChromeInner: {
    width: "100%",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  topActionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  chromeIconBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  riteSelectorPill: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  riteSelectorText: {
    flexShrink: 1,
  },
  rightControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  ritePickerPanel: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  riteOptionRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  riteOptionTextCol: {
    flex: 1,
    gap: 2,
  },
  stepTabsContent: {
    flexGrow: 1,
    flexDirection: "row",
    gap: spacing.xs,
  },
  stepTabPill: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    minWidth: 78,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    width: "100%",
    alignSelf: "center",
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  stepSection: {
    gap: spacing.lg,
  },
  stepHeadingBlock: {
    gap: spacing.xs,
  },
  riteCard: {
    gap: spacing.md,
  },
  riteCardHeader: {
    gap: spacing.sm,
  },
  responseBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  confessIntroCard: {
    gap: spacing.sm,
  },
  confessToolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  progressCol: {
    flex: 1,
    gap: 2,
  },
  quickAddButton: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexShrink: 0,
  },
  boothSinList: {
    gap: spacing.md,
  },
  boothSinRow: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  boothCheckIcon: {
    paddingTop: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  boothSinTextCol: {
    flex: 1,
    gap: spacing.sm,
  },
  boothSinBadges: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  spokenTextStrike: {
    textDecorationLine: "line-through",
  },
  emptyBoothCard: {
    gap: spacing.sm,
  },
  closingCard: {
    gap: spacing.md,
  },
  variantPillsRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  variantPill: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  prayerCard: {
    gap: spacing.md,
  },
  recordCard: {
    gap: spacing.md,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  boothInput: {
    minHeight: 56,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    textAlignVertical: "top",
  },
  reassuranceBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
  },
  checkboxRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkboxLabel: {
    flex: 1,
  },
  bottomBarOuter: {
    width: "100%",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.md,
  },
  bottomBarInner: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  navSpacer: {
    flex: 1,
  },
  navStepButton: {
    minHeight: 48,
    minWidth: 112,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  navStepButtonPrimary: {
    flex: 1,
    maxWidth: 260,
  },
  privacyShield: {
    zIndex: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  privacyShieldContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
  },
  privacyEmblem: {
    opacity: 0.16,
  },
  privacyHintText: {
    opacity: 0.45,
  },
});
