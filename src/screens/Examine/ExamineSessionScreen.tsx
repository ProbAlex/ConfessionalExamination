import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
  type SectionListData,
  type SectionListProps,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  HeartHandshake,
  HelpCircle,
  Info,
  Layers,
  LayoutList,
  Minus,
  Plus,
  Scale,
  Search,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { MortalDiscernmentModal } from "@/components/MortalDiscernmentModal";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { buildExamenCategories } from "@/data/examenCatalog";
import type {
  ExamineStackParamList,
  MainTabParamList,
  RootStackParamList,
} from "@/navigation/types";
import { isGraveSeverity } from "@/services/domain";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";
import type {
  ClassificationTone,
  EffectiveTraditionProfile,
  ExamenCategory,
  ExamenQuestion,
  MatterGravity,
  SinClassificationOption,
  SinSeverityKey,
} from "@/traditions/types";
import type { ExamenPresetId, ExamenResponse } from "@/types";

export type ExamineSessionScreenProps = CompositeScreenProps<
  NativeStackScreenProps<ExamineStackParamList, "ExamineSession">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "ExamineTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

interface FrequencyChipOption {
  label: string;
  value: string;
  impliedCount?: number;
}

const FREQUENCY_CHIPS: readonly FrequencyChipOption[] = [
  { label: "~3 times", value: "about 3 times", impliedCount: 3 },
  { label: "Several", value: "several times" },
  { label: "Habitual", value: "habitually" },
];

interface ChecklistSection {
  category: ExamenCategory;
  totalInCategory: number;
  flaggedInCategory: number;
  isCollapsed: boolean;
  data: ExamenQuestion[];
}

interface FlatQuestionItem {
  question: ExamenQuestion;
  category: ExamenCategory;
}

function getMatterGravityLabel(gravity: MatterGravity): string {
  switch (gravity) {
    case "grave":
      return "Grave matter";
    case "context_dependent":
      return "Depends on context";
    case "light":
      return "Usually venial";
  }
}

function getSessionHeaderTitle(
  preset: ExamenPresetId,
  profile: EffectiveTraditionProfile,
  kidMode: boolean,
): string {
  switch (preset) {
    case "quick":
      return "Quick Examination";
    case "full":
      return "Full Examination";
    case "vocation":
      return "State of Life";
    case "beatitudes":
      return kidMode ? "Beatitudes & Kindness" : "Beatitudes";
    case "tradition_special":
      return profile.terminology.specialExamenPackTitle;
    case "charism_special":
      return (
        profile.spirituality?.examenPackTitle ??
        "Spiritual Charism"
      );
    case "children":
      return "First Confession";
  }
}

function normalizeSeverityForProfile(
  severity: SinSeverityKey,
  profile: EffectiveTraditionProfile,
): SinSeverityKey {
  if (profile.sinClassifications.some((option) => option.key === severity)) {
    return severity;
  }
  if (isGraveSeverity(severity)) {
    return profile.defaultGraveSeverity;
  }
  if (severity === "unsure") {
    return profile.defaultUncertainSeverity;
  }
  return profile.defaultLightSeverity;
}

function getSelectedOptionColors(tone: ClassificationTone, colors: ColorPalette) {
  switch (tone) {
    case "danger":
      return {
        backgroundColor: colors.bgTintDanger,
        borderColor: colors.statusDanger,
        foregroundColor: colors.statusDanger,
      };
    case "warning":
      return {
        backgroundColor: colors.bgTintWarning,
        borderColor: colors.statusWarning,
        foregroundColor: colors.statusWarning,
      };
    case "info":
      return {
        backgroundColor: colors.bgTintPrimary,
        borderColor: colors.accentPrimary,
        foregroundColor: colors.accentPrimary,
      };
    case "neutral":
      return {
        backgroundColor: colors.bgTintGold,
        borderColor: colors.statusGold,
        foregroundColor: colors.statusGold,
      };
  }
}

function renderToneIcon(
  tone: ClassificationTone,
  selected: boolean,
  color: string,
  size = 15,
) {
  if (selected) {
    return <Check size={size} color={color} strokeWidth={2.4} />;
  }
  switch (tone) {
    case "danger":
      return <AlertTriangle size={size} color={color} strokeWidth={2} />;
    case "warning":
      return <AlertCircle size={size} color={color} strokeWidth={2} />;
    case "info":
      return <HelpCircle size={size} color={color} strokeWidth={2} />;
    case "neutral":
      return <Circle size={size} color={color} strokeWidth={2} />;
  }
}

interface QuestionCardItemProps {
  question: ExamenQuestion;
  response?: ExamenResponse;
  classifications: SinClassificationOption[];
  kidMode: boolean;
  kidDefaultSeverity: SinSeverityKey;
  showGravityHint: boolean;
  showDiscernmentHelper: boolean;
  showCountPicker: boolean;
  isGuidedCard?: boolean;
  onToggleSeverity: (questionId: string, severity: SinSeverityKey) => void;
  onAdjustCount: (questionId: string, delta: number) => void;
  onToggleFrequencyNote: (
    questionId: string,
    noteValue: string,
    impliedCount?: number,
  ) => void;
  onUpdateCircumstances: (questionId: string, text: string) => void;
  onOpenDiscernment: (question: ExamenQuestion) => void;
}

const QuestionCardItem = memo(function QuestionCardItem({
  question,
  response,
  classifications,
  kidMode,
  kidDefaultSeverity,
  showGravityHint,
  showDiscernmentHelper,
  showCountPicker,
  isGuidedCard = false,
  onToggleSeverity,
  onAdjustCount,
  onToggleFrequencyNote,
  onUpdateCircumstances,
  onOpenDiscernment,
}: QuestionCardItemProps) {
  const { colors, type } = useTheme();
  const [noteOpen, setNoteOpen] = useState(isGuidedCard && Boolean(question.pastoralNote));
  const [circumstancesOpen, setCircumstancesOpen] = useState(
    Boolean(response?.circumstances),
  );

  useEffect(() => {
    setNoteOpen(isGuidedCard && Boolean(question.pastoralNote));
  }, [question.id, question.pastoralNote, isGuidedCard]);

  useEffect(() => {
    setCircumstancesOpen(Boolean(response?.circumstances));
  }, [question.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedSeverity = response?.severity ?? null;
  const isSelected = selectedSeverity !== null;
  const count = response?.count ?? 1;
  const frequencyNote = response?.frequencyNote;

  const selectedOption = isSelected
    ? classifications.find((option) => option.key === selectedSeverity)
    : undefined;
  const selectedVisual = selectedOption
    ? getSelectedOptionColors(selectedOption.tone, colors)
    : null;

  const hasNoteOrRef = Boolean(question.pastoralNote || question.cccRef);
  const canShowDiscernment =
    showDiscernmentHelper && !kidMode && question.matterGravity !== "light";
  const isCountable = question.phraseStyle !== "state";

  return (
    <View
      style={[
        styles.questionCard,
        {
          backgroundColor: colors.bgSurface,
          borderColor:
            isSelected && selectedVisual
              ? selectedVisual.borderColor
              : colors.borderSubtle,
        },
        isGuidedCard ? styles.guidedCardSurface : null,
      ]}
    >
      {/* Question prompt */}
      <Text
        style={[
          isGuidedCard ? type.screenTitle : type.body,
          isGuidedCard ? styles.guidedQuestionText : styles.checklistQuestionText,
          { color: colors.textPrimary },
        ]}
      >
        {question.questionText}
      </Text>

      {/* Subtle matter gravity hint & CCC / pastoral note disclosure */}
      {(showGravityHint || hasNoteOrRef) && !kidMode ? (
        <View style={styles.metaRow}>
          {showGravityHint ? (
            <View
              accessible
              accessibilityLabel={`Matter guidance: ${getMatterGravityLabel(question.matterGravity)}`}
              style={[
                styles.gravityPill,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Scale size={12} color={colors.textSecondary} strokeWidth={2} />
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                {getMatterGravityLabel(question.matterGravity)}
              </Text>
            </View>
          ) : null}

          {hasNoteOrRef ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                noteOpen
                  ? "Hide pastoral note"
                  : `Read pastoral note${question.cccRef ? `, ${question.cccRef}` : ""}`
              }
              accessibilityState={{ expanded: noteOpen }}
              hitSlop={6}
              onPress={() => setNoteOpen((prev) => !prev)}
              style={({ pressed }) => [
                styles.noteToggleButton,
                {
                  backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <BookOpen size={13} color={colors.accentPrimary} strokeWidth={2} />
              <Text style={[type.caption, { color: colors.accentPrimary }]}>
                {question.cccRef ?? "Pastoral note"}
              </Text>
              {noteOpen ? (
                <ChevronUp size={14} color={colors.accentPrimary} strokeWidth={2.2} />
              ) : (
                <ChevronDown size={14} color={colors.accentPrimary} strokeWidth={2.2} />
              )}
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Expanded pastoral note */}
      {noteOpen && hasNoteOrRef && !kidMode ? (
        <View
          style={[
            styles.pastoralNoteBox,
            {
              backgroundColor: colors.bgSurfaceSubtle,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          {question.pastoralNote ? (
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {question.pastoralNote}
            </Text>
          ) : null}
          {question.cccRef ? (
            <Text style={[type.caption, { color: colors.textTertiary }]}>
              Reference: {question.cccRef}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Compassionate crisis-sensitive note + support modal trigger */}
      {question.isCrisisSensitive ? (
        <View
          style={[
            styles.crisisCallout,
            {
              backgroundColor: colors.bgTintGold,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <View style={styles.crisisHeaderRow}>
            <HeartHandshake size={18} color={colors.statusGold} strokeWidth={2} />
            <Text style={[type.subhead, styles.crisisBodyText, { color: colors.textPrimary }]}>
              God loves you deeply and wants you safe. Anguish or fear can greatly lessen
              culpability (CCC 1735, 2282).
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open compassionate guidance and crisis support information"
            onPress={() => onOpenDiscernment(question)}
            style={({ pressed }) => [
              styles.crisisHelpButton,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderInteractive,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Info size={15} color={colors.accentPrimary} strokeWidth={2.1} />
            <Text style={[type.subhead, styles.crisisHelpLabel, { color: colors.accentPrimary }]}>
              Compassionate guidance & support (988)
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Severity selection pills (calm outline when unselected; semantic tint when selected) */}
      <View style={styles.pillsRow}>
        {kidMode ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isSelected
                ? "Added to my list. Tap to remove."
                : "Yes, add to my list to tell Jesus"
            }
            accessibilityState={{ selected: isSelected }}
            onPress={() => onToggleSeverity(question.id, kidDefaultSeverity)}
            style={({ pressed }) => [
              styles.severityPill,
              styles.kidPill,
              isSelected
                ? {
                    backgroundColor: colors.bgTintPrimary,
                    borderColor: colors.accentPrimary,
                  }
                : {
                    backgroundColor: colors.bgCanvas,
                    borderColor: colors.borderInteractive,
                  },
              { opacity: pressed ? 0.75 : 1 },
            ]}
          >
            {isSelected ? (
              <Check size={16} color={colors.accentPrimary} strokeWidth={2.4} />
            ) : (
              <Circle size={16} color={colors.textSecondary} strokeWidth={2} />
            )}
            <Text
              style={[
                type.bodyStrong,
                {
                  color: isSelected ? colors.accentPrimary : colors.textSecondary,
                },
              ]}
            >
              {isSelected ? "Added to my list" : "Yes, tell Jesus"}
            </Text>
          </Pressable>
        ) : (
          <>
            {classifications.map((option) => {
              const active = selectedSeverity === option.key;
              const activeVisual = getSelectedOptionColors(option.tone, colors);
              const fgColor = active
                ? activeVisual.foregroundColor
                : colors.textSecondary;

              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="button"
                  accessibilityLabel={`${option.label}, ${
                    active ? "selected, tap to deselect" : "not selected"
                  }`}
                  accessibilityState={{ selected: active }}
                  onPress={() => onToggleSeverity(question.id, option.key)}
                  style={({ pressed }) => [
                    styles.severityPill,
                    active
                      ? {
                          backgroundColor: activeVisual.backgroundColor,
                          borderColor: activeVisual.borderColor,
                        }
                      : {
                          backgroundColor: colors.bgCanvas,
                          borderColor: colors.borderInteractive,
                        },
                    { opacity: pressed ? 0.75 : 1 },
                  ]}
                >
                  {renderToneIcon(option.tone, active, fgColor, 15)}
                  <Text
                    style={[
                      type.subhead,
                      styles.severityPillLabel,
                      {
                        color: fgColor,
                        fontWeight: active ? "700" : "500",
                      },
                    ]}
                  >
                    {option.shortLabel}
                  </Text>
                </Pressable>
              );
            })}

            {canShowDiscernment ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Help discern mortal versus venial sin"
                onPress={() => onOpenDiscernment(question)}
                style={({ pressed }) => [
                  styles.discernButton,
                  {
                    backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <HelpCircle size={15} color={colors.accentPrimary} strokeWidth={2.1} />
                <Text style={[type.caption, { color: colors.accentPrimary }]}>
                  Help discern
                </Text>
              </Pressable>
            ) : null}
          </>
        )}
      </View>

      {/* Inline Count Stepper & Frequency Chips (revealed when selected & enabled for tradition) */}
      {isSelected && showCountPicker && !kidMode ? (
        isCountable ? (
          <View
            style={[
              styles.countDrawer,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <View style={styles.stepperRow}>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                Approximate times
              </Text>
              <View style={styles.stepperControls}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Decrease count"
                  accessibilityState={{ disabled: !frequencyNote && count <= 1 }}
                  disabled={!frequencyNote && count <= 1}
                  onPress={() => onAdjustCount(question.id, -1)}
                  style={({ pressed }) => [
                    styles.stepperButton,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderInteractive,
                      opacity: !frequencyNote && count <= 1 ? 0.4 : pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Minus size={18} color={colors.textPrimary} strokeWidth={2.2} />
                </Pressable>

                <View
                  accessible
                  accessibilityLabel={
                    frequencyNote
                      ? `Frequency: ${frequencyNote}`
                      : `Count: ${count} ${count === 1 ? "time" : "times"}`
                  }
                  style={styles.stepperValueWrap}
                >
                  <Text
                    style={[
                      type.bodyStrong,
                      styles.stepperValueText,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {frequencyNote ? "—" : String(count)}
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Increase count"
                  onPress={() => onAdjustCount(question.id, 1)}
                  style={({ pressed }) => [
                    styles.stepperButton,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderInteractive,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Plus size={18} color={colors.textPrimary} strokeWidth={2.2} />
                </Pressable>
              </View>
            </View>

            <View style={styles.frequencyChipsRow}>
              {FREQUENCY_CHIPS.map((chip) => {
                const chipActive = frequencyNote === chip.value;
                return (
                  <Pressable
                    key={chip.label}
                    accessibilityRole="button"
                    accessibilityLabel={`Set frequency to ${chip.label}`}
                    accessibilityState={{ selected: chipActive }}
                    onPress={() =>
                      onToggleFrequencyNote(question.id, chip.value, chip.impliedCount)
                    }
                    style={({ pressed }) => [
                      styles.frequencyChip,
                      chipActive
                        ? {
                            backgroundColor: colors.bgTintPrimary,
                            borderColor: colors.accentPrimary,
                          }
                        : {
                            backgroundColor: colors.bgSurface,
                            borderColor: colors.borderInteractive,
                          },
                      { opacity: pressed ? 0.75 : 1 },
                    ]}
                  >
                    <Text
                      style={[
                        type.caption,
                        {
                          color: chipActive
                            ? colors.accentPrimary
                            : colors.textSecondary,
                          fontWeight: chipActive ? "700" : "500",
                        },
                      ]}
                    >
                      {chip.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : (
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            Ongoing disposition — exact numeric count is not required.
          </Text>
        )
      ) : null}

      {/* Optional Circumstances / Context Disclosure (CCC §1456) */}
      {isSelected && !kidMode ? (
        <View style={styles.circumstancesSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              circumstancesOpen
                ? "Hide brief context or circumstances"
                : "Add brief context or circumstances, optional"
            }
            accessibilityState={{ expanded: circumstancesOpen }}
            onPress={() => setCircumstancesOpen((prev) => !prev)}
            style={({ pressed }) => [
              styles.circumstancesToggle,
              { opacity: pressed ? 0.72 : 1 },
            ]}
          >
            <Text style={[type.caption, { color: colors.accentPrimary, fontWeight: "600" }]}>
              {circumstancesOpen
                ? "Hide brief context / circumstances"
                : response?.circumstances
                  ? "Edit brief context / circumstances"
                  : "+ Add brief context / circumstances (optional)"}
            </Text>
          </Pressable>

          {circumstancesOpen ? (
            <View style={styles.circumstancesInputWrap}>
              <TextInput
                value={response?.circumstances ?? ""}
                onChangeText={(text) => onUpdateCircumstances(question.id, text)}
                placeholder="Brief context if helpful (CCC §1456)..."
                placeholderTextColor={colors.textTertiary}
                multiline
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Brief context or circumstances, optional"
                style={[
                  type.subhead,
                  styles.circumstancesInput,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Optional — note circumstances that change the nature of a grave sin (CCC §1456).
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
});

export function ExamineSessionScreen({ navigation, route }: ExamineSessionScreenProps) {
  const { preset, resumeDraft = false, initialView } = route.params;
  const { colors, type } = useTheme();
  const {
    settings,
    examenDraft,
    saveExamenDraft,
    clearExamenDraft,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const effectiveProfile = useEffectiveProfile();

  const effectiveKidMode = settings.kidModeEnabled;

  const categories = useMemo(
    () =>
      buildExamenCategories(
        effectiveProfile,
        preset,
        settings.enabledVocations,
        effectiveKidMode,
      ),
    [effectiveProfile, preset, settings.enabledVocations, effectiveKidMode],
  );

  const sessionHeaderTitle = useMemo(
    () => getSessionHeaderTitle(preset, effectiveProfile, settings.kidModeEnabled),
    [effectiveProfile, preset, settings.kidModeEnabled],
  );

  const flatQuestions = useMemo<FlatQuestionItem[]>(
    () =>
      categories.flatMap((category) =>
        category.questions.map((question) => ({ question, category })),
      ),
    [categories],
  );

  const [viewMode, setViewMode] = useState<"checklist" | "cards">(
    initialView ?? settings.defaultExamenView,
  );
  const [responses, setResponses] = useState<Record<string, ExamenResponse>>(() => {
    if (resumeDraft && examenDraft?.responses) {
      return { ...examenDraft.responses };
    }
    return {};
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>(
    {},
  );
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(
    categories[0]?.id ?? null,
  );
  const [cardIndex, setCardIndex] = useState(() => {
    if (resumeDraft && examenDraft?.cardIndex !== undefined) {
      return Math.max(
        0,
        Math.min(examenDraft.cardIndex, Math.max(0, flatQuestions.length - 1)),
      );
    }
    return 0;
  });
  const [discernmentQuestion, setDiscernmentQuestion] = useState<ExamenQuestion | null>(
    null,
  );

  const sectionListRef = useRef<SectionList<ExamenQuestion, ChecklistSection> | null>(
    null,
  );
  const pendingJumpSectionIndexRef = useRef<number | null>(null);
  const responsesRef = useRef(responses);
  responsesRef.current = responses;
  const cardIndexRef = useRef(cardIndex);
  cardIndexRef.current = cardIndex;
  const viewModeRef = useRef(viewMode);
  viewModeRef.current = viewMode;
  const hasInteractedRef = useRef(false);
  const skipBeforeRemoveSaveRef = useRef(false);

  const viewabilityConfigRef = useRef({
    itemVisiblePercentThreshold: 20,
    minimumViewTime: 100,
  });

  const onViewableItemsChangedRef = useRef<
    NonNullable<
      SectionListProps<ExamenQuestion, ChecklistSection>["onViewableItemsChanged"]
    >
  >((info) => {
    for (const token of info.viewableItems) {
      if (!token.isViewable) {
        continue;
      }
      const sectionData = (
        token as {
          section?: SectionListData<ExamenQuestion, ChecklistSection>;
        }
      ).section;
      if (sectionData?.category?.id) {
        setActiveCategoryId(sectionData.category.id);
        return;
      }
    }
  });

  // Clamp cardIndex if tradition/categories change while mounted
  useEffect(() => {
    if (flatQuestions.length > 0 && cardIndex >= flatQuestions.length) {
      setCardIndex(flatQuestions.length - 1);
    }
  }, [cardIndex, flatQuestions.length]);

  const flaggedStats = useMemo(() => {
    let total = 0;
    let grave = 0;
    for (const response of Object.values(responses)) {
      if (response.severity !== null) {
        total += 1;
        if (isGraveSeverity(response.severity)) {
          grave += 1;
        }
      }
    }
    return { total, grave };
  }, [responses]);

  // Auto-save draft whenever user changes responses, card position, or view mode (never deletes draft on open!)
  useEffect(() => {
    if (!settings.autoSaveExamenDraft) {
      return;
    }

    const activeCount = Object.values(responses).filter(
      (item) => item.severity !== null,
    ).length;

    if (!hasInteractedRef.current && !(resumeDraft && activeCount > 0)) {
      return;
    }

    if (activeCount > 0) {
      void saveExamenDraft({
        updatedAt: new Date().toISOString(),
        presetId: preset,
        responses,
        cardIndex,
        viewMode,
      });
    } else if (resumeDraft || examenDraft?.presetId === preset) {
      void clearExamenDraft();
    }
  }, [
    responses,
    cardIndex,
    viewMode,
    settings.autoSaveExamenDraft,
    preset,
    resumeDraft,
    examenDraft?.presetId,
    saveExamenDraft,
    clearExamenDraft,
  ]);

  // Save draft & announce toast if user leaves via swipe/hardware back
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", () => {
      if (skipBeforeRemoveSaveRef.current) {
        return;
      }
      const current = responsesRef.current;
      const activeCount = Object.values(current).filter(
        (item) => item.severity !== null,
      ).length;
      if (activeCount > 0 && settings.autoSaveExamenDraft) {
        void saveExamenDraft({
          updatedAt: new Date().toISOString(),
          presetId: preset,
          responses: current,
          cardIndex: cardIndexRef.current,
          viewMode: viewModeRef.current,
        });
        showToast("Draft saved");
      }
    });
    return unsubscribe;
  }, [navigation, preset, saveExamenDraft, settings.autoSaveExamenDraft, showToast]);

  const handleBackExit = useCallback(async () => {
    triggerHaptic("light");
    const current = responsesRef.current;
    const activeCount = Object.values(current).filter(
      (item) => item.severity !== null,
    ).length;
    skipBeforeRemoveSaveRef.current = true;
    if (activeCount > 0 && settings.autoSaveExamenDraft) {
      await saveExamenDraft({
        updatedAt: new Date().toISOString(),
        presetId: preset,
        responses: current,
        cardIndex: cardIndexRef.current,
        viewMode: viewModeRef.current,
      });
      showToast("Draft saved");
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate("ExamineHub");
    }
  }, [
    navigation,
    preset,
    saveExamenDraft,
    settings.autoSaveExamenDraft,
    showToast,
    triggerHaptic,
  ]);

  const handleToggleSeverity = useCallback(
    (questionId: string, severity: SinSeverityKey) => {
      hasInteractedRef.current = true;
      const previous = responsesRef.current[questionId];
      const isDeselecting = previous?.severity === severity;
      triggerHaptic(isDeselecting ? "light" : "selection");

      setResponses((prev) => {
        const existing = prev[questionId];
        if (existing?.severity === severity) {
          const next = { ...prev };
          delete next[questionId];
          return next;
        }

        return {
          ...prev,
          [questionId]: {
            questionId,
            severity,
            count: existing?.count && existing.count > 0 ? existing.count : 1,
            frequencyNote: existing?.frequencyNote,
            circumstances: existing?.circumstances,
            note: existing?.note,
          },
        };
      });

      if (
        isDeselecting &&
        previous &&
        (Boolean(previous.circumstances?.trim()) ||
          Boolean(previous.frequencyNote) ||
          previous.count > 1)
      ) {
        showToast("Item cleared", () => {
          hasInteractedRef.current = true;
          setResponses((curr) => ({
            ...curr,
            [questionId]: previous,
          }));
        });
      }
    },
    [showToast, triggerHaptic],
  );

  const handleModalSelectSeverity = useCallback(
    (severity: SinSeverityKey) => {
      if (!discernmentQuestion) {
        return;
      }
      hasInteractedRef.current = true;
      triggerHaptic("selection");
      const qId = discernmentQuestion.id;
      const mappedSeverity = normalizeSeverityForProfile(
        severity,
        effectiveProfile,
      );
      setResponses((prev) => {
        const existing = prev[qId];
        return {
          ...prev,
          [qId]: {
            questionId: qId,
            severity: mappedSeverity,
            count: existing?.count && existing.count > 0 ? existing.count : 1,
            frequencyNote: existing?.frequencyNote,
            circumstances: existing?.circumstances,
            note: existing?.note,
          },
        };
      });
      setDiscernmentQuestion(null);
    },
    [discernmentQuestion, effectiveProfile, triggerHaptic],
  );

  const handleCloseDiscernment = useCallback(() => {
    setDiscernmentQuestion(null);
  }, []);

  const handleOpenDiscernment = useCallback(
    (question: ExamenQuestion) => {
      triggerHaptic("light");
      setDiscernmentQuestion(question);
    },
    [triggerHaptic],
  );

  const handleAdjustCount = useCallback(
    (questionId: string, delta: number) => {
      hasInteractedRef.current = true;
      triggerHaptic("selection");
      setResponses((prev) => {
        const existing = prev[questionId];
        if (!existing || existing.severity === null) {
          return prev;
        }
        const nextCount = existing.frequencyNote
          ? Math.max(1, existing.count + (delta > 0 ? 1 : 0))
          : Math.max(1, existing.count + delta);
        return {
          ...prev,
          [questionId]: {
            ...existing,
            count: nextCount,
            frequencyNote: undefined,
          },
        };
      });
    },
    [triggerHaptic],
  );

  const handleToggleFrequencyNote = useCallback(
    (questionId: string, noteValue: string, impliedCount?: number) => {
      hasInteractedRef.current = true;
      triggerHaptic("selection");
      setResponses((prev) => {
        const existing = prev[questionId];
        if (!existing || existing.severity === null) {
          return prev;
        }
        const clearing = existing.frequencyNote === noteValue;
        return {
          ...prev,
          [questionId]: {
            ...existing,
            frequencyNote: clearing ? undefined : noteValue,
            count: !clearing && impliedCount ? impliedCount : existing.count,
          },
        };
      });
    },
    [triggerHaptic],
  );

  const handleUpdateCircumstances = useCallback(
    (questionId: string, text: string) => {
      hasInteractedRef.current = true;
      setResponses((prev) => {
        const existing = prev[questionId];
        if (!existing || existing.severity === null) {
          return prev;
        }
        return {
          ...prev,
          [questionId]: {
            ...existing,
            circumstances: text.length > 0 ? text : undefined,
          },
        };
      });
    },
    [],
  );

  const handleToggleViewMode = useCallback(() => {
    triggerHaptic("selection");
    setViewMode((prev) => {
      const next = prev === "checklist" ? "cards" : "checklist";
      if (next === "cards") {
        setSearchOpen(false);
        setSearchQuery("");
      }
      return next;
    });
  }, [triggerHaptic]);

  const handleToggleSearch = useCallback(() => {
    triggerHaptic("selection");
    setSearchOpen((prev) => {
      if (prev) {
        setSearchQuery("");
      }
      return !prev;
    });
  }, [triggerHaptic]);

  const handleToggleCategoryCollapse = useCallback(
    (categoryId: string) => {
      triggerHaptic("selection");
      setCollapsedCategories((prev) => ({
        ...prev,
        [categoryId]: !prev[categoryId],
      }));
    },
    [triggerHaptic],
  );

  const handleContinueToReview = useCallback(() => {
    triggerHaptic("light");
    navigation.navigate("ExamineReview", {
      preset,
      responses: responsesRef.current,
      cardIndex: cardIndexRef.current,
      viewMode: viewModeRef.current,
    });
  }, [navigation, preset, triggerHaptic]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const sections = useMemo<ChecklistSection[]>(() => {
    return categories
      .map((category) => {
        const matchingQuestions = isSearching
          ? category.questions.filter(
              (question) =>
                question.questionText.toLowerCase().includes(normalizedQuery) ||
                question.confessionPhrase.toLowerCase().includes(normalizedQuery) ||
                category.title.toLowerCase().includes(normalizedQuery) ||
                (question.pastoralNote?.toLowerCase().includes(normalizedQuery) ?? false),
            )
          : category.questions;

        const flaggedInCategory = category.questions.reduce(
          (sum, question) =>
            sum + (responses[question.id]?.severity ? 1 : 0),
          0,
        );

        const isCollapsed = !isSearching && Boolean(collapsedCategories[category.id]);

        return {
          category,
          totalInCategory: matchingQuestions.length,
          flaggedInCategory,
          isCollapsed,
          data: isCollapsed ? [] : matchingQuestions,
        };
      })
      .filter((section) => !isSearching || section.totalInCategory > 0);
  }, [categories, collapsedCategories, isSearching, normalizedQuery, responses]);

  const matchingCount = useMemo(
    () => sections.reduce((sum, section) => sum + section.totalInCategory, 0),
    [sections],
  );

  const handleJumpToCategory = useCallback(
    (categoryId: string) => {
      triggerHaptic("selection");
      setActiveCategoryId(categoryId);

      const sectionIndex = sections.findIndex(
        (section) => section.category.id === categoryId,
      );
      if (sectionIndex === -1) {
        return;
      }

      const wasCollapsed = Boolean(collapsedCategories[categoryId]);
      if (wasCollapsed) {
        setCollapsedCategories((prev) => ({
          ...prev,
          [categoryId]: false,
        }));
      }

      const scrollNow = () => {
        pendingJumpSectionIndexRef.current = sectionIndex;
        try {
          sectionListRef.current?.scrollToLocation({
            sectionIndex,
            itemIndex: 0,
            animated: true,
            viewOffset: spacing.sm,
          });
        } catch {
          // Safe guard if section list is mid-layout
        }
      };

      if (wasCollapsed) {
        requestAnimationFrame(() => {
          requestAnimationFrame(scrollNow);
        });
      } else {
        scrollNow();
      }
    },
    [collapsedCategories, sections, triggerHaptic],
  );

  const showGravityHint =
    effectiveProfile.features.showMortalVenialDiscernment &&
    settings.showGravityHints &&
    !settings.kidModeEnabled;
  const showDiscernmentHelper =
    effectiveProfile.features.showMortalVenialDiscernment && !settings.kidModeEnabled;
  const showCountPicker =
    effectiveProfile.features.showSinCountPicker && !settings.kidModeEnabled;

  const renderSectionHeader = useCallback(
    ({ section }: { section: SectionListData<ExamenQuestion, ChecklistSection> }) => {
      const { category, totalInCategory, flaggedInCategory, isCollapsed } = section;
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${category.title}, ${totalInCategory} questions, ${flaggedInCategory} noted. ${
            isCollapsed ? "Collapsed, tap to expand" : "Expanded, tap to collapse"
          }`}
          accessibilityState={{ expanded: !isCollapsed }}
          onPress={() => handleToggleCategoryCollapse(category.id)}
          style={({ pressed }) => [
            styles.sectionHeaderBar,
            {
              backgroundColor: colors.bgCanvas,
              borderBottomColor: colors.borderSubtle,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <View style={styles.sectionHeaderTextCol}>
            <View style={styles.sectionHeaderTitleRow}>
              <Text
                accessibilityRole="header"
                style={[type.cardTitle, { color: colors.textPrimary }]}
              >
                {category.title}
              </Text>
              {flaggedInCategory > 0 ? (
                <Badge
                  label={`${flaggedInCategory} noted`}
                  tone="primary"
                />
              ) : null}
            </View>
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {category.description}
            </Text>
          </View>
          <View style={styles.sectionChevronWrap}>
            {isCollapsed ? (
              <ChevronDown size={20} color={colors.textSecondary} strokeWidth={2.2} />
            ) : (
              <ChevronUp size={20} color={colors.textSecondary} strokeWidth={2.2} />
            )}
          </View>
        </Pressable>
      );
    },
    [colors, handleToggleCategoryCollapse, type],
  );

  const renderQuestionItem = useCallback(
    ({ item }: { item: ExamenQuestion }) => (
      <View style={styles.checklistItemWrap}>
        <QuestionCardItem
          question={item}
          response={responses[item.id]}
          classifications={effectiveProfile.sinClassifications}
          kidMode={settings.kidModeEnabled}
          kidDefaultSeverity={effectiveProfile.defaultLightSeverity}
          showGravityHint={showGravityHint}
          showDiscernmentHelper={showDiscernmentHelper}
          showCountPicker={showCountPicker}
          onToggleSeverity={handleToggleSeverity}
          onAdjustCount={handleAdjustCount}
          onToggleFrequencyNote={handleToggleFrequencyNote}
          onUpdateCircumstances={handleUpdateCircumstances}
          onOpenDiscernment={handleOpenDiscernment}
        />
      </View>
    ),
    [
      effectiveProfile.defaultLightSeverity,
      effectiveProfile.sinClassifications,
      handleAdjustCount,
      handleOpenDiscernment,
      handleToggleFrequencyNote,
      handleToggleSeverity,
      handleUpdateCircumstances,
      responses,
      settings.kidModeEnabled,
      showCountPicker,
      showDiscernmentHelper,
      showGravityHint,
    ],
  );

  const currentCard = flatQuestions[cardIndex] ?? null;
  const isCurrentCardFlagged = currentCard
    ? Boolean(responses[currentCard.question.id]?.severity)
    : false;
  const cardProgressRatio =
    flatQuestions.length > 0 ? (cardIndex + 1) / flatQuestions.length : 0;

  const headerNode = (
    <View
      style={[
        styles.topHeaderContainer,
        {
          backgroundColor: colors.bgCanvas,
          borderBottomColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.topHeaderRow}>
        {/* Left: Back / Save & Exit */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save and exit examination"
          onPress={() => void handleBackExit()}
          style={({ pressed }) => [
            styles.headerIconButton,
            {
              backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
              opacity: pressed ? 0.72 : 1,
            },
          ]}
        >
          <ArrowLeft size={22} color={colors.textPrimary} strokeWidth={2.2} />
        </Pressable>

        {/* Center: Progress indicator */}
        <View style={styles.headerCenter} accessible>
          <Text
            style={[
              type.bodyStrong,
              styles.headerProgressTitle,
              { color: colors.textPrimary },
            ]}
            numberOfLines={1}
          >
            {viewMode === "cards" && flatQuestions.length > 0
              ? `Card ${cardIndex + 1} / ${flatQuestions.length}`
              : sessionHeaderTitle}
          </Text>
          <Text
            style={[
              type.caption,
              styles.headerNotedText,
              {
                color:
                  flaggedStats.total > 0 ? colors.accentPrimary : colors.textSecondary,
              },
            ]}
          >
            {viewMode === "checklist"
              ? `${categories.length} ${categories.length === 1 ? "Section" : "Sections"} · ${flaggedStats.total} noted`
              : `${flaggedStats.total} noted`}
          </Text>
        </View>

        {/* Right: Search toggle (checklist) + View Mode switcher */}
        <View style={styles.headerRightActions}>
          {viewMode === "checklist" ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={searchOpen ? "Close search" : "Search questions"}
              accessibilityState={{ expanded: searchOpen }}
              onPress={handleToggleSearch}
              style={({ pressed }) => [
                styles.headerIconButton,
                {
                  backgroundColor:
                    searchOpen || pressed ? colors.bgSurfaceSubtle : "transparent",
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              {searchOpen ? (
                <X size={20} color={colors.accentPrimary} strokeWidth={2.2} />
              ) : (
                <Search size={20} color={colors.textPrimary} strokeWidth={2.1} />
              )}
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              viewMode === "checklist"
                ? "Switch to Guided Cards view"
                : "Switch to Checklist view"
            }
            onPress={handleToggleViewMode}
            style={({ pressed }) => [
              styles.headerIconButton,
              {
                backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            {viewMode === "checklist" ? (
              <Layers size={20} color={colors.textPrimary} strokeWidth={2.1} />
            ) : (
              <LayoutList size={20} color={colors.textPrimary} strokeWidth={2.1} />
            )}
          </Pressable>
        </View>
      </View>

      {/* Search bar (Checklist mode) */}
      {viewMode === "checklist" && searchOpen ? (
        <View style={styles.searchBarWrap}>
          <View
            style={[
              styles.searchInputContainer,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderInteractive,
              },
            ]}
          >
            <Search size={17} color={colors.textTertiary} strokeWidth={2} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search questions or topics..."
              placeholderTextColor={colors.textTertiary}
              accessibilityLabel="Search examination questions"
              returnKeyType="search"
              autoCorrect={false}
              importantForAutofill="no"
              autoFocus
              style={[type.body, styles.searchInput, { color: colors.textPrimary }]}
            />
            {searchQuery.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search text"
                onPress={() => setSearchQuery("")}
                style={({ pressed }) => [
                  styles.searchClearButton,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <X size={16} color={colors.textSecondary} strokeWidth={2.2} />
              </Pressable>
            ) : null}
          </View>
          {isSearching ? (
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {matchingCount} {matchingCount === 1 ? "matching question" : "matching questions"}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Horizontal Category Jump Chips (Checklist mode) */}
      {viewMode === "checklist" && sections.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.jumpChipsContent}
          style={styles.jumpChipsScroll}
        >
          {sections.map((section) => {
            const isCurrent = activeCategoryId === section.category.id;
            const hasFlags = section.flaggedInCategory > 0;
            const label = section.category.shortTitle ?? section.category.title;

            return (
              <Pressable
                key={section.category.id}
                accessibilityRole="button"
                accessibilityLabel={`Jump to ${section.category.title}${
                  hasFlags ? `, ${section.flaggedInCategory} noted` : ""
                }`}
                accessibilityState={{ selected: isCurrent }}
                onPress={() => handleJumpToCategory(section.category.id)}
                style={({ pressed }) => [
                  styles.jumpChip,
                  isCurrent
                    ? {
                        backgroundColor: colors.bgTintPrimary,
                        borderColor: colors.accentPrimary,
                      }
                    : {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderSubtle,
                      },
                  { opacity: pressed ? 0.75 : 1 },
                ]}
              >
                <Text
                  style={[
                    type.caption,
                    {
                      color: isCurrent ? colors.accentPrimary : colors.textSecondary,
                      fontWeight: isCurrent || hasFlags ? "700" : "500",
                    },
                  ]}
                >
                  {label}
                </Text>
                {hasFlags ? (
                  <View
                    style={[
                      styles.jumpChipBadge,
                      { backgroundColor: colors.accentFill },
                    ]}
                  >
                    <Text
                      style={[
                        styles.jumpChipBadgeText,
                        { color: colors.onAccentFill },
                      ]}
                    >
                      {section.flaggedInCategory}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );

  const footerNode = (
    <View
      style={[
        styles.stickyFooter,
        {
          backgroundColor: colors.bgSurface,
          borderTopColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.footerSummaryCol}>
        <Text
          style={[
            type.bodyStrong,
            styles.footerCountText,
            { color: colors.textPrimary },
          ]}
        >
          {flaggedStats.total} {flaggedStats.total === 1 ? "item" : "items"} noted
        </Text>
        {!settings.kidModeEnabled && flaggedStats.grave > 0 ? (
          <Text style={[type.caption, { color: colors.statusDanger }]}>
            {flaggedStats.grave} {effectiveProfile.terminology.graveSinTerm.toLowerCase()}
          </Text>
        ) : (
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            {settings.autoSaveExamenDraft ? "Auto-saved privately" : "Saved locally"}
          </Text>
        )}
      </View>

      <Button
        title={
          flaggedStats.total > 0
            ? `Review (${flaggedStats.total})`
            : "Review & Continue"
        }
        variant="primary"
        size="md"
        onPress={handleContinueToReview}
        icon={<ArrowRight size={17} color={colors.onAccentFill} strokeWidth={2.2} />}
        iconPosition="right"
        accessibilityLabel={`Review and continue with ${flaggedStats.total} noted items`}
      />
    </View>
  );

  return (
    <Screen
      scrollable={false}
      edges={["top", "left", "right"]}
      keyboardVerticalOffset={96}
      header={headerNode}
      footer={footerNode}
      contentContainerStyle={styles.screenFixedContainer}
    >
      {viewMode === "checklist" ? (
        <SectionList<ExamenQuestion, ChecklistSection>
          ref={sectionListRef}
          sections={sections}
          keyExtractor={(item) => item.id}
          renderSectionHeader={renderSectionHeader}
          renderItem={renderQuestionItem}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={12}
          maxToRenderPerBatch={10}
          windowSize={9}
          viewabilityConfig={viewabilityConfigRef.current}
          onViewableItemsChanged={onViewableItemsChangedRef.current}
          contentContainerStyle={styles.checklistContent}
          onScrollToIndexFailed={() => {
            const targetSection = pendingJumpSectionIndexRef.current;
            if (targetSection === null) {
              return;
            }
            setTimeout(() => {
              try {
                sectionListRef.current?.scrollToLocation({
                  sectionIndex: targetSection,
                  itemIndex: 0,
                  animated: false,
                  viewOffset: spacing.sm,
                });
              } catch {
                // Ignore if unmounted
              }
            }, 80);
          }}
          ListEmptyComponent={
            <EmptyState
              icon={<Search size={28} color={colors.accentPrimary} strokeWidth={2} />}
              title="No matching questions"
              description="Try a simpler word or clear your search to see all examination prompts."
              actionLabel="Clear search"
              onAction={() => setSearchQuery("")}
            />
          }
        />
      ) : (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.guidedScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {currentCard ? (
            <>
              {/* Thin calm progress bar */}
              <View style={styles.guidedProgressSection}>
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
                        backgroundColor: colors.accentFill,
                        width: `${Math.round(cardProgressRatio * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <View style={styles.guidedCategoryRow}>
                  <Badge label={currentCard.category.title} tone="gold" />
                  <Text
                    style={[
                      type.caption,
                      styles.cardCounterCaption,
                      { color: colors.textTertiary },
                    ]}
                  >
                    {cardIndex + 1} of {flatQuestions.length}
                  </Text>
                </View>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {currentCard.category.description}
                </Text>
              </View>

              {/* Active guided question card */}
              <QuestionCardItem
                question={currentCard.question}
                response={responses[currentCard.question.id]}
                classifications={effectiveProfile.sinClassifications}
                kidMode={settings.kidModeEnabled}
                kidDefaultSeverity={effectiveProfile.defaultLightSeverity}
                showGravityHint={showGravityHint}
                showDiscernmentHelper={showDiscernmentHelper}
                showCountPicker={showCountPicker}
                isGuidedCard
                onToggleSeverity={handleToggleSeverity}
                onAdjustCount={handleAdjustCount}
                onToggleFrequencyNote={handleToggleFrequencyNote}
                onUpdateCircumstances={handleUpdateCircumstances}
                onOpenDiscernment={handleOpenDiscernment}
              />

              {/* Clean 2-button Previous / dynamic Skip or Next navigation controls */}
              <View style={styles.guidedNavRow}>
                <Button
                  title="Previous"
                  variant="secondary"
                  size="md"
                  disabled={cardIndex === 0}
                  onPress={() => {
                    triggerHaptic("light");
                    setCardIndex((prev) => Math.max(0, prev - 1));
                  }}
                  icon={
                    <ChevronLeft
                      size={18}
                      color={colors.textPrimary}
                      strokeWidth={2.2}
                    />
                  }
                  style={styles.guidedNavButton}
                  accessibilityLabel="Previous question"
                />

                <Button
                  title={
                    cardIndex < flatQuestions.length - 1
                      ? isCurrentCardFlagged
                        ? "Next"
                        : "Skip"
                      : "Review"
                  }
                  variant="primary"
                  size="md"
                  onPress={() => {
                    triggerHaptic("light");
                    if (cardIndex < flatQuestions.length - 1) {
                      setCardIndex((prev) => prev + 1);
                    } else {
                      handleContinueToReview();
                    }
                  }}
                  icon={
                    <ChevronRight
                      size={18}
                      color={colors.onAccentFill}
                      strokeWidth={2.2}
                    />
                  }
                  iconPosition="right"
                  style={styles.guidedNavButton}
                  accessibilityLabel={
                    cardIndex < flatQuestions.length - 1
                      ? isCurrentCardFlagged
                        ? "Next question"
                        : "Skip to next question"
                      : "Continue to review"
                  }
                />
              </View>
            </>
          ) : (
            <EmptyState
              icon={<BookOpen size={28} color={colors.accentPrimary} strokeWidth={2} />}
              title="No questions available"
              description="Return to the Examine hub to choose another examination guide."
              actionLabel="Back to Examine"
              onAction={() => void handleBackExit()}
            />
          )}
        </ScrollView>
      )}

      {/* Mortal vs. Venial & Crisis Compassionate Discernment Modal */}
      <MortalDiscernmentModal
        visible={discernmentQuestion !== null}
        question={discernmentQuestion}
        onSelectSeverity={handleModalSelectSeverity}
        onClose={handleCloseDiscernment}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screenFixedContainer: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  topHeaderContainer: {
    borderBottomWidth: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
  topHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    gap: spacing.xs,
  },
  headerIconButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  headerProgressTitle: {
    fontVariant: ["tabular-nums"],
  },
  headerNotedText: {
    fontVariant: ["tabular-nums"],
  },
  headerRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  searchBarWrap: {
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radii.md,
    borderCurve: "continuous",
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    minHeight: layout.minTouchTarget,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
  },
  searchClearButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  jumpChipsScroll: {
    flexGrow: 0,
  },
  jumpChipsContent: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  jumpChip: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  jumpChipBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: radii.pill,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  jumpChipBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  checklistContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  sectionHeaderBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    marginBottom: spacing.sm,
    borderBottomWidth: 1,
    minHeight: layout.minTouchTarget,
    gap: spacing.sm,
  },
  sectionHeaderTextCol: {
    flex: 1,
    gap: spacing.xs,
  },
  sectionHeaderTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  sectionChevronWrap: {
    width: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  checklistItemWrap: {
    marginBottom: spacing.md,
  },
  questionCard: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  guidedCardSurface: {
    padding: spacing.xl,
  },
  checklistQuestionText: {
    fontWeight: "500",
  },
  guidedQuestionText: {
    lineHeight: 34,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  gravityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  noteToggleButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
  },
  pastoralNoteBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  crisisCallout: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  crisisHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  crisisBodyText: {
    flex: 1,
  },
  crisisHelpButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  crisisHelpLabel: {
    fontWeight: "600",
  },
  pillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  severityPill: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1.25,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  kidPill: {
    paddingHorizontal: spacing.lg,
  },
  severityPillLabel: {
    flexShrink: 1,
  },
  discernButton: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  countDrawer: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  stepperControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  stepperButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValueWrap: {
    minWidth: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValueText: {
    fontVariant: ["tabular-nums"],
  },
  frequencyChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  frequencyChip: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  circumstancesSection: {
    gap: spacing.xs,
  },
  circumstancesToggle: {
    minHeight: layout.minTouchTarget,
    alignSelf: "flex-start",
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  circumstancesInputWrap: {
    gap: spacing.xs,
  },
  circumstancesInput: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    textAlignVertical: "top",
  },
  guidedScrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  guidedProgressSection: {
    gap: spacing.sm,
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
  guidedCategoryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  cardCounterCaption: {
    fontVariant: ["tabular-nums"],
  },
  guidedNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  guidedNavButton: {
    flex: 1,
  },
  stickyFooter: {
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  footerSummaryCol: {
    flex: 1,
    gap: 2,
  },
  footerCountText: {
    fontVariant: ["tabular-nums"],
  },
});

export default ExamineSessionScreen;
