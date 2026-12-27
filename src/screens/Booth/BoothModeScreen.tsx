import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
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
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { useSanctuaryMode } from "@/hooks/useSanctuaryMode";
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
  getActOfContritionVariantsForRite,
  getDefaultRiteForRite,
  getRiteById,
  getRitesForRite,
  type ClassificationTone,
  type EffectiveTraditionProfile,
  type PrayerEntry,
  type RiteSpeaker,
  type RiteStep,
  type RiteVariant,
  type SinClassificationOption,
} from "@/traditions";
import type { LiturgicalRiteId, SinEntry } from "@/types";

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
  a11yLabel: string;
}> = [
  { index: 0, tabLabel: "Begin", shortName: "Begin", a11yLabel: "Step 1: Begin" },
  { index: 1, tabLabel: "Confess", shortName: "Confess", a11yLabel: "Step 2: Confess" },
  { index: 2, tabLabel: "Contrition", shortName: "Contrition", a11yLabel: "Step 3: Act of Contrition" },
  { index: 3, tabLabel: "Finish", shortName: "Finish", a11yLabel: "Step 4: Finish Confession" },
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

function getParallelPillCode(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes("latin")) {
    return "LA";
  }
  if (lower.includes("slavonic")) {
    return "SL";
  }
  if (lower.includes("syriac") || lower.includes("aramaic")) {
    return "SYR";
  }
  if (lower.includes("greek")) {
    return "GR";
  }
  return label.slice(0, 3).toUpperCase();
}

function getSpeakerBadgeMeta(
  speaker: RiteSpeaker,
  profile: EffectiveTraditionProfile,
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
    case "ordinariate_contrition_pd":
      return "Ordinariate";
    case "byzantine_catholic_repentance":
      return "Byzantine";
    case "maronite_contrition":
      return "Maronite";
    case "syro_malabar_contrition":
      return "Syro-Malabar";
    default:
      return prayer.title;
  }
}

function getClosingConfessionSentence(
  riteId: LiturgicalRiteId,
  kidModeEnabled: boolean,
): string {
  if (kidModeEnabled) {
    return "I am sorry for these and all my sins.";
  }
  switch (riteId) {
    case "roman_ordinary":
      return "For these and all the sins of my past life, especially those I may have forgotten, I am truly sorry.";
    case "roman_1962":
      return "For these and all the sins of my past life I am heartily sorry. Therefore I beseech blessed Mary ever Virgin, all the Saints, and you, Father, to pray to the Lord our God for me.";
    case "ordinariate_dw":
      return "For these and all my other sins which I cannot now remember, I am heartily sorry, I firmly purpose amendment of life, and I humbly ask pardon of God, and of you, Father, penance, counsel, and absolution.";
    case "byzantine_catholic":
      return "I have sinned, Lord, forgive me. For these and all the sins of my past life, whether in knowledge or in ignorance, I am truly sorry. Lord Jesus Christ, Son of God, have mercy on me, a sinner.";
    case "maronite":
      return "For these and all my sins, known and unknown, I ask God's pardon and your absolution, Father.";
    case "syro_malabar":
      return "For these and all the sins of my past life, I am truly sorry and ask pardon of God and penance and absolution from you, Father.";
  }
}

function splitConfessStepText(
  step: RiteStep | undefined,
  riteId: LiturgicalRiteId,
  kidModeEnabled: boolean,
  elapsedPhrase: string,
): { openingFormula?: string; closingFormula: string } {
  const fallbackClosing = getClosingConfessionSentence(riteId, kidModeEnabled);
  if (!step) {
    return { closingFormula: fallbackClosing };
  }

  const hydratedText = step.text.replace(
    /\{\{ELAPSED_PHRASE\}\}/g,
    elapsedPhrase,
  );
  const markerMatch = /\n*\s*\[[^\]]+\]\s*/.exec(hydratedText);
  if (!markerMatch) {
    const trimmed = hydratedText.trim();
    return {
      openingFormula: trimmed || undefined,
      closingFormula: fallbackClosing,
    };
  }

  const opening = hydratedText.slice(0, markerMatch.index).trim();
  const closing = hydratedText
    .slice(markerMatch.index + markerMatch[0].length)
    .trim();

  return {
    openingFormula: opening || undefined,
    closingFormula: closing || fallbackClosing,
  };
}

interface RiteStepCardProps {
  step: RiteStep;
  profile: EffectiveTraditionProfile;
  elapsedPhrase: string;
  showParallelText: boolean;
  defaultParallelLabel?: string;
}

function RiteStepCard({
  step,
  profile,
  elapsedPhrase,
  showParallelText,
  defaultParallelLabel,
}: RiteStepCardProps) {
  const { colors, type } = useTheme();
  const speakerMeta = getSpeakerBadgeMeta(step.speaker, profile, colors);
  const renderedText = step.text.replace(/\{\{ELAPSED_PHRASE\}\}/g, elapsedPhrase);
  const parallelHeading = step.parallelLabel ?? defaultParallelLabel;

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

      {showParallelText && step.parallelText ? (
        <View
          style={[
            styles.parallelBox,
            {
              backgroundColor: colors.bgSurfaceSubtle,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          {parallelHeading ? (
            <Text style={[type.caption, { color: colors.statusGold }]}>
              {parallelHeading.toUpperCase()}
            </Text>
          ) : null}
          <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
            {step.parallelText}
          </Text>
        </View>
      ) : null}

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
  const effectiveProfile = useEffectiveProfile();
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

  const { isDimmed, toggleDimmer } = useSanctuaryMode({
    tag: KEEP_AWAKE_TAG,
    keepAwake: settings.boothKeepAwake,
    autoDim: settings.boothAutoDim,
    initialOled: settings.boothAlwaysOled,
    dimLevel: BOOTH_DIM_LEVEL,
  });

  const availableRites = useMemo(
    () => getRitesForRite(settings.riteId),
    [settings.riteId],
  );

  const defaultRiteId = useMemo(() => {
    if (settings.kidModeEnabled) {
      const kidRite =
        availableRites.find(
          (r) => r.id === "catholic_children_first_confession",
        ) ?? availableRites.find((r) => r.isKidFriendly);
      if (kidRite) {
        return kidRite.id;
      }
    }
    const saved = availableRites.find((r) => r.id === settings.riteVariantId);
    if (saved) {
      return saved.id;
    }
    return getDefaultRiteForRite(settings.riteId).id;
  }, [
    availableRites,
    settings.kidModeEnabled,
    settings.riteId,
    settings.riteVariantId,
  ]);

  const [selectedRiteId, setSelectedRiteId] = useState<string>(defaultRiteId);
  const [ritePickerOpen, setRitePickerOpen] = useState(false);
  const [activeStep, setActiveStep] = useState<BoothStepIndex>(0);
  const [privacyShieldActive, setPrivacyShieldActive] = useState(false);
  const [quickAddVisible, setQuickAddVisible] = useState(false);
  const [showParallelText, setShowParallelText] = useState<boolean>(
    settings.calendarConfig.showParallelLiturgicalText,
  );

  const contritionVariants = useMemo(
    () => getActOfContritionVariantsForRite(settings.riteId),
    [settings.riteId],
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
      contritionVariants.find(
        (p) => p.id === effectiveProfile.defaultActOfContritionId,
      )?.id ??
      contritionVariants.find((p) => p.isDefaultActOfContrition)?.id ??
      contritionVariants[0]?.id ??
      ""
    );
  }, [
    contritionVariants,
    effectiveProfile.defaultActOfContritionId,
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
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvent, () =>
      setIsKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener(hideEvent, () =>
      setIsKeyboardVisible(false),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Sync rite / contrition / parallel defaults if settings change while mounted
  useEffect(() => {
    setSelectedRiteId(defaultRiteId);
  }, [defaultRiteId]);

  useEffect(() => {
    setSelectedContritionId(defaultContritionId);
  }, [defaultContritionId]);

  useEffect(() => {
    setShowParallelText(settings.calendarConfig.showParallelLiturgicalText);
  }, [settings.calendarConfig.showParallelLiturgicalText]);

  const activeRite: RiteVariant = useMemo(() => {
    return (
      availableRites.find((r) => r.id === selectedRiteId) ??
      getRiteById(selectedRiteId) ??
      getDefaultRiteForRite(settings.riteId)
    );
  }, [availableRites, selectedRiteId, settings.riteId]);

  const parallelPillCode = useMemo(
    () =>
      activeRite.parallelLanguageLabel
        ? getParallelPillCode(activeRite.parallelLanguageLabel)
        : null,
    [activeRite.parallelLanguageLabel],
  );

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
    effectiveProfile.features.showSinCountPicker && !settings.kidModeEnabled;

  const resolveSinClassification = useCallback(
    (sin: SinEntry): SinClassificationOption => {
      const exact = effectiveProfile.sinClassifications.find(
        (opt) => opt.key === sin.severity,
      );
      if (exact) {
        return exact;
      }
      const fallbackKey = isGraveSeverity(sin.severity)
        ? effectiveProfile.defaultGraveSeverity
        : effectiveProfile.defaultLightSeverity;
      return (
        effectiveProfile.sinClassifications.find(
          (opt) => opt.key === fallbackKey,
        ) ?? effectiveProfile.sinClassifications[0]
      );
    },
    [effectiveProfile],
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

  const performClose = useCallback(() => {
    triggerHaptic("light");
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(
        "MainTabs",
        {
          screen: "ConfessTab",
          params: { screen: "ConfessHome" },
        },
        { pop: true },
      );
    }
  }, [navigation, triggerHaptic]);

  const handleClose = useCallback(() => {
    const hasUnsavedNotes =
      penanceText.trim().length > 0 || counselText.trim().length > 0;
    if (!hasUnsavedNotes) {
      performClose();
      return;
    }

    const title = "Unsaved Penance Notes";
    const message =
      "You entered penance or counsel notes that haven't been recorded yet. Discard them and close Booth Mode?";

    if (Platform.OS === "web") {
      const confirmed =
        typeof window !== "undefined" && typeof window.confirm === "function"
          ? window.confirm(`${title}\n\n${message}`)
          : true;
      if (confirmed) {
        performClose();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: "Keep Editing", style: "cancel" },
      { text: "Discard & Close", style: "destructive", onPress: performClose },
    ]);
  }, [counselText, penanceText, performClose]);

  const handleToggleDimmer = useCallback(async () => {
    triggerHaptic("selection");
    await toggleDimmer();
  }, [toggleDimmer, triggerHaptic]);

  const handleToggleParallelText = useCallback(() => {
    triggerHaptic("selection");
    const next = !showParallelText;
    setShowParallelText(next);
    void updateSettings({
      calendarConfig: {
        ...settings.calendarConfig,
        showParallelLiturgicalText: next,
      },
    });
  }, [settings.calendarConfig, showParallelText, triggerHaptic, updateSettings]);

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
      navigation.navigate(
        "MainTabs",
        {
          screen: "TodayTab",
          params: { screen: "TodayHome" },
        },
        { pop: true },
      );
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
          effectiveProfile.riteId,
          settings.kidModeEnabled,
          elapsed.boothPhrase,
        ),
      [
        effectiveProfile.riteId,
        elapsed.boothPhrase,
        partitionedRite.confessStep,
        settings.kidModeEnabled,
      ],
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
                SELECT RITE VARIANT · {effectiveProfile.shortName.toUpperCase()}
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

              {parallelPillCode && activeRite.parallelLanguageLabel ? (
                <Pressable
                  accessibilityRole="switch"
                  accessibilityState={{ checked: showParallelText }}
                  accessibilityLabel={`Show parallel ${activeRite.parallelLanguageLabel} text`}
                  onPress={handleToggleParallelText}
                  style={({ pressed }) => [
                    styles.parallelPanelToggleRow,
                    {
                      backgroundColor: showParallelText
                        ? colors.bgTintGold
                        : colors.bgSurfaceSubtle,
                      borderColor: showParallelText
                        ? colors.statusGold
                        : colors.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <View style={styles.riteOptionTextCol}>
                    <Text
                      style={[
                        type.bodyStrong,
                        {
                          color: showParallelText
                            ? colors.statusGold
                            : colors.textPrimary,
                        },
                      ]}
                    >
                      Parallel {activeRite.parallelLanguageLabel} ({parallelPillCode})
                    </Text>
                    <Text
                      style={[type.caption, { color: colors.textSecondary }]}
                    >
                      {showParallelText
                        ? "Shown alongside vernacular text"
                        : "Hidden — tap to display"}
                    </Text>
                  </View>
                  <Badge
                    label={showParallelText ? "On" : "Off"}
                    tone={showParallelText ? "gold" : "neutral"}
                  />
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* 4-Step Segmented Ritual Progress Tabs (fits cleanly on 375pt width) */}
          <View accessibilityRole="tablist" style={styles.stepTabsRow}>
            {STEP_TABS.map((tab) => {
              const isActive = activeStep === tab.index;
              const isCompleted = tab.index < activeStep;
              return (
                <Pressable
                  key={tab.index}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={tab.a11yLabel}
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
                    adjustsFontSizeToFit
                    minimumFontScale={0.85}
                    style={[
                      type.caption,
                      styles.stepTabText,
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
          </View>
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
                <View style={styles.stepHeadingRow}>
                  <Text
                    accessibilityRole="header"
                    style={[
                      type.screenTitle,
                      styles.stepHeadingTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {activeRite.title}
                  </Text>
                  {parallelPillCode && activeRite.parallelLanguageLabel ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        showParallelText
                          ? `Hide parallel ${activeRite.parallelLanguageLabel} text`
                          : `Show parallel ${activeRite.parallelLanguageLabel} text`
                      }
                      accessibilityState={{ selected: showParallelText }}
                      onPress={handleToggleParallelText}
                      style={({ pressed }) => [
                        styles.parallelTogglePill,
                        {
                          backgroundColor: showParallelText
                            ? colors.bgTintGold
                            : colors.bgSurface,
                          borderColor: showParallelText
                            ? colors.statusGold
                            : colors.borderSubtle,
                          opacity: pressed ? 0.75 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          type.badge,
                          {
                            color: showParallelText
                              ? colors.statusGold
                              : colors.textSecondary,
                          },
                        ]}
                      >
                        {parallelPillCode}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {activeRite.source}
                </Text>
                {activeRite.copyrightNotice ? (
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    {activeRite.copyrightNotice}
                  </Text>
                ) : null}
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
                  profile={effectiveProfile}
                  elapsedPhrase={elapsed.boothPhrase}
                  showParallelText={showParallelText}
                  defaultParallelLabel={activeRite.parallelLanguageLabel}
                />
              ))}
            </View>
          ) : null}

          {/* STEP 2 — CONFESS */}
          {activeStep === 1 ? (
            <View style={styles.stepSection}>
              {partitionedRite.confessStep ? (
                <Card
                  variant="subtle"
                  padding="md"
                  style={styles.confessIntroCard}
                >
                  <View style={styles.riteCardHeader}>
                    <Badge
                      label={
                        getSpeakerBadgeMeta(
                          partitionedRite.confessStep.speaker,
                          effectiveProfile,
                          colors,
                        ).label
                      }
                      tone={
                        getSpeakerBadgeMeta(
                          partitionedRite.confessStep.speaker,
                          effectiveProfile,
                          colors,
                        ).tone
                      }
                      icon={
                        getSpeakerBadgeMeta(
                          partitionedRite.confessStep.speaker,
                          effectiveProfile,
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
                      {confessOpeningFormula}
                    </Text>
                  ) : null}

                  {showParallelText &&
                  partitionedRite.confessStep.parallelText ? (
                    <View
                      style={[
                        styles.parallelBox,
                        {
                          backgroundColor: colors.bgSurface,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      {partitionedRite.confessStep.parallelLabel ??
                      activeRite.parallelLanguageLabel ? (
                        <Text
                          style={[type.caption, { color: colors.statusGold }]}
                        >
                          {(
                            partitionedRite.confessStep.parallelLabel ??
                            activeRite.parallelLanguageLabel ??
                            ""
                          ).toUpperCase()}
                        </Text>
                      ) : null}
                      <Text
                        style={[
                          type.prayerQuote,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {partitionedRite.confessStep.parallelText}
                      </Text>
                    </View>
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
                        accessibilityLabel={`${sentence}.${
                          settings.kidModeEnabled ? "" : ` ${classification.label}.`
                        } ${spoken ? "Marked as spoken" : "Not yet spoken"}`}
                        accessibilityHint="Tap to toggle whether this item has been spoken"
                        onPress={() => handleToggleSpoken(sin.id)}
                        style={({ pressed }) => [
                          styles.boothSinRow,
                          {
                            backgroundColor: spoken
                              ? colors.bgCanvas
                              : colors.bgSurface,
                            borderColor: spoken
                              ? colors.borderSubtle
                              : classification.isGrave && !settings.kidModeEnabled
                                ? colors.statusDanger
                                : colors.borderInteractive,
                            opacity: pressed ? 0.85 : 1,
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
                              color={colors.textTertiary}
                              strokeWidth={2}
                            />
                          ) : (
                            <Circle
                              size={24}
                              color={
                                classification.isGrave && !settings.kidModeEnabled
                                  ? colors.statusDanger
                                  : colors.borderInteractive
                              }
                              strokeWidth={2}
                            />
                          )}
                        </View>

                        <View style={styles.boothSinTextCol}>
                          {!settings.kidModeEnabled || spoken ? (
                            <View style={styles.boothSinBadges}>
                              {!settings.kidModeEnabled ? (
                                <Badge
                                  label={classification.shortLabel}
                                  tone={spoken ? "neutral" : badgeTone}
                                  icon={
                                    spoken
                                      ? undefined
                                      : getSeverityIcon(
                                          classification.tone,
                                          colors,
                                        )
                                  }
                                />
                              ) : null}
                              {spoken ? (
                                <Badge
                                  label="Spoken"
                                  tone="neutral"
                                  icon={
                                    <Check
                                      size={12}
                                      color={colors.textTertiary}
                                      strokeWidth={2.2}
                                    />
                                  }
                                />
                              ) : null}
                            </View>
                          ) : null}

                          <Text
                            style={[
                              type.prayerBody,
                              spoken ? styles.spokenTextStrike : null,
                              {
                                color: spoken
                                  ? colors.textTertiary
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
                                {
                                  color: spoken
                                    ? colors.textTertiary
                                    : colors.textSecondary,
                                },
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
                <Card
                  variant="default"
                  padding="lg"
                  style={styles.emptyBoothCard}
                >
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
                    profile={effectiveProfile}
                    elapsedPhrase={elapsed.boothPhrase}
                    showParallelText={showParallelText}
                    defaultParallelLabel={activeRite.parallelLanguageLabel}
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

                  {showParallelText && activeContrition.parallelText ? (
                    <View
                      style={[
                        styles.parallelBox,
                        {
                          backgroundColor: colors.bgSurfaceSubtle,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      {activeContrition.parallelLabel ??
                      activeRite.parallelLanguageLabel ? (
                        <Text
                          style={[type.caption, { color: colors.statusGold }]}
                        >
                          {(
                            activeContrition.parallelLabel ??
                            activeRite.parallelLanguageLabel ??
                            ""
                          ).toUpperCase()}
                        </Text>
                      ) : null}
                      <Text
                        style={[
                          type.prayerQuote,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {activeContrition.parallelText}
                      </Text>
                    </View>
                  ) : null}

                  {activeContrition.copyrightNotice ? (
                    <Text
                      style={[type.caption, { color: colors.textTertiary }]}
                    >
                      {activeContrition.copyrightNotice}
                    </Text>
                  ) : null}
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
                  Absolution &amp; Peace
                </Text>
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {activeRite.source}
                </Text>
                {activeRite.copyrightNotice ? (
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    {activeRite.copyrightNotice}
                  </Text>
                ) : null}
              </View>

              {partitionedRite.sealSteps.map((step) => (
                <RiteStepCard
                  key={step.id}
                  step={step}
                  profile={effectiveProfile}
                  elapsedPhrase={elapsed.boothPhrase}
                  showParallelText={showParallelText}
                  defaultParallelLabel={activeRite.parallelLanguageLabel}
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
                  Record &amp; Remember
                </Text>

                <View style={styles.fieldGroup}>
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {effectiveProfile.terminology.penanceLabel} (Optional)
                  </Text>
                  <TextInput
                    value={penanceText}
                    onChangeText={setPenanceText}
                    placeholder={
                      settings.kidModeEnabled
                        ? "e.g., Say 3 Hail Marys or an Our Father"
                        : "e.g., Three Hail Marys, One Decade of the Rosary, or Psalm 51"
                    }
                    placeholderTextColor={colors.textTertiary}
                    autoCorrect={false}
                    importantForAutofill="no"
                    multiline
                    accessibilityLabel={`${effectiveProfile.terminology.penanceLabel}, optional`}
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
                    {settings.kidModeEnabled
                      ? "What Father Said (Optional)"
                      : "Confessor's Counsel (Optional)"}
                  </Text>
                  <TextInput
                    value={counselText}
                    onChangeText={setCounselText}
                    placeholder={
                      settings.kidModeEnabled
                        ? "Something kind Father reminded you to remember"
                        : "Optional scripture verse, encouragement, or guidance"
                    }
                    placeholderTextColor={colors.textTertiary}
                    autoCorrect={false}
                    importantForAutofill="no"
                    multiline
                    accessibilityLabel={
                      settings.kidModeEnabled
                        ? "What Father said, optional"
                        : "Confessor's counsel, optional"
                    }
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
                    {settings.kidModeEnabled
                      ? "Jesus forgives all your sins right away when Father gives absolution! Saving now remembers your prayers for Today."
                      : "Absolution forgives your sins immediately (CCC §1449). Recording now resets your elapsed cadence and saves any penance above to Today."}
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

        {/* Bottom Prev / Next Step Navigation Bar (inside KeyboardAvoidingView so no dead gap opens above keyboard) */}
        <View
          style={[
            styles.bottomBarOuter,
            {
              backgroundColor: colors.bgSurface,
              borderTopColor: colors.borderSubtle,
              paddingBottom: isKeyboardVisible
                ? spacing.sm
                : Math.max(insets.bottom, spacing.md),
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
                  {activeStep === 2 ? "Finish Confession" : `Next: ${STEP_TABS[activeStep + 1].shortName}`}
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
      </KeyboardAvoidingView>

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
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  topActionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  chromeIconBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  parallelTogglePill: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  riteSelectorPill: {
    flex: 1,
    minWidth: 0,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: spacing.sm,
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
    flexShrink: 0,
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
  parallelPanelToggleRow: {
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
  stepTabsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  stepTabPill: {
    flex: 1,
    minWidth: 0,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepTabText: {
    textAlign: "center",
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
  stepHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  stepHeadingTitle: {
    flex: 1,
  },
  riteCard: {
    gap: spacing.md,
  },
  riteCardHeader: {
    gap: spacing.sm,
  },
  parallelBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.xs,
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
