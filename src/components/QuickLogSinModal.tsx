import React, { useEffect, useMemo, useRef, useState } from "react";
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
import {
  Check,
  Edit3,
  HelpCircle,
  Minus,
  Plus,
  Search,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { MortalDiscernmentModal } from "@/components/MortalDiscernmentModal";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import {
  buildExamenCategories,
  findExamenQuestionById,
  getAllQuestionsForTradition,
} from "@/data/examenCatalog";
import { layout, radii, spacing, useTheme } from "@/theme";
import type {
  ExamenCategory,
  ExamenQuestion,
  PhraseStyle,
  SinEntry,
  SinSeverityKey,
  VocationPackId,
} from "@/types";

export interface QuickLogSinModalProps {
  visible: boolean;
  editingSin?: SinEntry | null;
  onClose: () => void;
}

const FREQUENCY_CHIPS: readonly string[] = [
  "~2–3 times",
  "Several times",
  "Habitual",
];

const ALL_ADULT_VOCATIONS: VocationPackId[] = [
  "general",
  "single",
  "married",
  "parent",
  "teen_student",
  "clergy_religious",
];

const MAX_VISIBLE_BANK_RESULTS = 30;

export function QuickLogSinModal({
  visible,
  editingSin = null,
  onClose,
}: QuickLogSinModalProps) {
  const { colors, type } = useTheme();
  const { settings, addSin, updateSin, triggerHaptic, showToast } = useAppStore();
  const effectiveProfile = useEffectiveProfile();
  const insets = useSafeAreaInsets();

  const allQuestions = useMemo(
    () => getAllQuestionsForTradition(effectiveProfile, settings.kidModeEnabled),
    [effectiveProfile, settings.kidModeEnabled],
  );

  const categories = useMemo<ExamenCategory[]>(() => {
    if (settings.kidModeEnabled) {
      return buildExamenCategories(
        effectiveProfile,
        "children",
        ["children"],
        true,
      );
    }
    const full = buildExamenCategories(
      effectiveProfile,
      "full",
      ALL_ADULT_VOCATIONS,
      false,
    );
    const beatitudes = buildExamenCategories(
      effectiveProfile,
      "beatitudes",
      ALL_ADULT_VOCATIONS,
      false,
    );
    const seen = new Set<string>();
    const combined: ExamenCategory[] = [];
    for (const cat of [...full, ...beatitudes]) {
      if (!seen.has(cat.id)) {
        seen.add(cat.id);
        combined.push(cat);
      }
    }
    return combined;
  }, [effectiveProfile, settings.kidModeEnabled]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, ExamenCategory>();
    for (const cat of categories) {
      map.set(cat.id, cat);
    }
    return map;
  }, [categories]);

  const [isCustomMode, setIsCustomMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [selectedQuestion, setSelectedQuestion] = useState<ExamenQuestion | null>(null);

  const [description, setDescription] = useState("");
  const [categoryTitle, setCategoryTitle] = useState("Personal");
  const [phraseStyle, setPhraseStyle] = useState<PhraseStyle>("countable");
  const [severity, setSeverity] = useState<SinSeverityKey>(
    effectiveProfile.defaultLightSeverity,
  );
  const [count, setCount] = useState<number>(1);
  const [frequencyNote, setFrequencyNote] = useState<string>("");
  const [circumstances, setCircumstances] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  // Separate flag for MortalDiscernmentModal so iOS never stacks two native Modals.
  const [showDiscernment, setShowDiscernment] = useState(false);
  const [discernmentModalReady, setDiscernmentModalReady] = useState(false);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Reset form fields only when the modal opens or target editingSin changes.
  useEffect(() => {
    if (!visible) {
      setShowDiscernment(false);
      setDiscernmentModalReady(false);
      return;
    }

    setSearchQuery("");
    setSelectedCategoryId("all");
    setIsSaving(false);

    if (editingSin) {
      const matchedQuestion = editingSin.questionId
        ? findExamenQuestionById(editingSin.questionId) ?? null
        : null;
      setSelectedQuestion(matchedQuestion);
      setIsCustomMode(editingSin.phraseStyle === "custom" || !matchedQuestion);
      setDescription(editingSin.description);
      setCategoryTitle(editingSin.category || "Personal");
      setPhraseStyle(editingSin.phraseStyle ?? "custom");
      setSeverity(editingSin.severity);
      setCount(editingSin.count && editingSin.count > 0 ? editingSin.count : 1);
      setFrequencyNote(editingSin.frequencyNote ?? "");
      setCircumstances(editingSin.circumstances ?? "");
    } else {
      setSelectedQuestion(null);
      setIsCustomMode(false);
      setDescription("");
      setCategoryTitle("Personal");
      setPhraseStyle("countable");
      setSeverity(effectiveProfile.defaultLightSeverity);
      setCount(1);
      setFrequencyNote("");
      setCircumstances("");
    }
  }, [visible, editingSin, effectiveProfile.defaultLightSeverity]);

  const openDiscernment = () => {
    triggerHaptic("selection");
    setShowDiscernment(true);
    if (Platform.OS === "ios") {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
      transitionTimerRef.current = setTimeout(() => {
        setDiscernmentModalReady(true);
      }, 220);
    } else {
      setDiscernmentModalReady(true);
    }
  };

  const closeDiscernment = () => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    setDiscernmentModalReady(false);
    setShowDiscernment(false);
  };

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (selectedCategoryId !== "all" && q.categoryId !== selectedCategoryId) {
        return false;
      }
      if (!query) {
        return true;
      }
      const cat = categoryMap.get(q.categoryId);
      const catText = `${cat?.title ?? ""} ${cat?.shortTitle ?? ""}`.toLowerCase();
      return (
        q.confessionPhrase.toLowerCase().includes(query) ||
        q.questionText.toLowerCase().includes(query) ||
        catText.includes(query)
      );
    });
  }, [allQuestions, categoryMap, searchQuery, selectedCategoryId]);

  const visibleQuestions = useMemo(
    () => filteredQuestions.slice(0, MAX_VISIBLE_BANK_RESULTS),
    [filteredQuestions],
  );

  const handleSelectBankQuestion = (question: ExamenQuestion) => {
    triggerHaptic("selection");
    const cat = categoryMap.get(question.categoryId);
    setSelectedQuestion(question);
    setIsCustomMode(false);
    setDescription(question.confessionPhrase);
    setCategoryTitle(cat?.title ?? "Examination");
    setPhraseStyle(question.phraseStyle ?? "countable");

    if (!editingSin) {
      if (settings.kidModeEnabled) {
        setSeverity(effectiveProfile.defaultLightSeverity);
      } else if (question.matterGravity === "grave") {
        setSeverity(effectiveProfile.defaultGraveSeverity);
      } else {
        setSeverity(effectiveProfile.defaultLightSeverity);
      }
    }
  };

  const handleToggleCustomMode = () => {
    triggerHaptic("selection");
    setIsCustomMode((prev) => {
      const next = !prev;
      if (next) {
        setPhraseStyle("custom");
        if (!selectedQuestion && !editingSin) {
          setCategoryTitle("Personal");
        }
      }
      return next;
    });
  };

  const handleDecrementCount = () => {
    triggerHaptic("selection");
    setFrequencyNote("");
    setCount((prev) => Math.max(1, prev - 1));
  };

  const handleIncrementCount = () => {
    triggerHaptic("selection");
    setFrequencyNote("");
    setCount((prev) => Math.min(999, prev + 1));
  };

  const handleToggleFrequency = (chip: string) => {
    triggerHaptic("selection");
    setFrequencyNote((prev) => (prev === chip ? "" : chip));
  };

  const trimmedDescription = description.trim();
  const canSave = trimmedDescription.length > 0 && !isSaving;

  const handleSave = async () => {
    if (!canSave) {
      return;
    }

    setIsSaving(true);
    try {
      const resolvedSeverity: SinSeverityKey = settings.kidModeEnabled
        ? effectiveProfile.defaultLightSeverity
        : severity;

      const resolvedPhraseStyle: PhraseStyle = isCustomMode
        ? "custom"
        : phraseStyle;

      const resolvedCount: number | null =
        effectiveProfile.features.showSinCountPicker &&
        resolvedPhraseStyle !== "state" &&
        !frequencyNote.trim()
          ? count
          : null;

      const payload = {
        category: categoryTitle || "Personal",
        description: trimmedDescription,
        severity: resolvedSeverity,
        count: resolvedCount,
        frequencyNote:
          effectiveProfile.features.showSinCountPicker && frequencyNote.trim()
            ? frequencyNote.trim()
            : undefined,
        circumstances:
          effectiveProfile.features.showSinCountPicker && circumstances.trim()
            ? circumstances.trim()
            : undefined,
        phraseStyle: resolvedPhraseStyle,
        questionId: isCustomMode ? undefined : selectedQuestion?.id,
      };

      if (editingSin) {
        await updateSin(editingSin.id, payload);
        triggerHaptic("success");
        showToast("Updated confession entry");
      } else {
        await addSin(payload);
        triggerHaptic("success");
        showToast("Added to confession list");
      }

      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const selectedClassification = effectiveProfile.sinClassifications.find(
    (option) => option.key === severity,
  );

  const isIos = Platform.OS === "ios";
  const showMainModal = visible && !showDiscernment;

  const modalInner = (
    <View
      accessibilityViewIsModal
      style={[
        styles.sheet,
        {
          backgroundColor: colors.bgCanvas,
          paddingTop: isIos ? spacing.lg : insets.top + spacing.md,
        },
      ]}
    >
      <View style={styles.chromeOuter}>
        <View style={[styles.headerInner, { borderBottomColor: colors.borderSubtle }]}>
          <View style={styles.headerTextCol}>
            <Text
              accessibilityRole="header"
              style={[type.screenTitle, { color: colors.textPrimary }]}
            >
              {editingSin ? "Edit Entry" : "Quick Log Sin"}
            </Text>
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {settings.kidModeEnabled
                ? "Kid-Friendly First Confession List"
                : `${effectiveProfile.rite.shortName} · Saved privately on this device`}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close quick log modal"
            accessibilityState={{ disabled: isSaving }}
            disabled={isSaving}
            onPress={onClose}
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <X size={22} color={colors.textSecondary} strokeWidth={2.2} />
          </Pressable>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={isIos ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.centeredColumn}>
            {/* Search Bar + Custom Entry Toggle */}
            <View style={styles.searchSection}>
              <View style={styles.searchRow}>
                <View
                  style={[
                    styles.searchBox,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderInteractive,
                    },
                  ]}
                >
                  <Search size={18} color={colors.textTertiary} strokeWidth={2} />
                  <TextInput
                    value={searchQuery}
                    onChangeText={(text) => {
                      setSearchQuery(text);
                      if (isCustomMode && text.trim().length > 0) {
                        setIsCustomMode(false);
                      }
                    }}
                    placeholder="Search examination phrases..."
                    placeholderTextColor={colors.textTertiary}
                    autoCorrect={false}
                    importantForAutofill="no"
                    returnKeyType="search"
                    accessibilityLabel="Search examination phrases"
                    style={[type.body, styles.searchInput, { color: colors.textPrimary }]}
                  />
                  {searchQuery.length > 0 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear search"
                      onPress={() => setSearchQuery("")}
                      style={({ pressed }) => [
                        styles.clearSearchButton,
                        { opacity: pressed ? 0.65 : 1 },
                      ]}
                    >
                      <X size={16} color={colors.textSecondary} strokeWidth={2.2} />
                    </Pressable>
                  ) : null}
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Toggle custom entry mode"
                  accessibilityState={{ selected: isCustomMode }}
                  onPress={handleToggleCustomMode}
                  style={({ pressed }) => [
                    styles.customToggle,
                    {
                      backgroundColor: isCustomMode
                        ? colors.accentFill
                        : colors.bgSurfaceSubtle,
                      borderColor: isCustomMode
                        ? colors.accentFill
                        : colors.borderInteractive,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <Edit3
                    size={16}
                    color={isCustomMode ? colors.onAccentFill : colors.textPrimary}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={[
                      type.caption,
                      {
                        color: isCustomMode ? colors.onAccentFill : colors.textPrimary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    Custom Entry
                  </Text>
                </Pressable>
              </View>

              {/* Single-row horizontal category chips */}
              {!isCustomMode ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsScroll}
                  keyboardShouldPersistTaps="handled"
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="All categories"
                    accessibilityState={{ selected: selectedCategoryId === "all" }}
                    onPress={() => {
                      triggerHaptic("selection");
                      setSelectedCategoryId("all");
                    }}
                    style={({ pressed }) => [
                      styles.categoryChip,
                      {
                        backgroundColor:
                          selectedCategoryId === "all"
                            ? colors.accentFill
                            : colors.bgSurface,
                        borderColor:
                          selectedCategoryId === "all"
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
                          color:
                            selectedCategoryId === "all"
                              ? colors.onAccentFill
                              : colors.textSecondary,
                          fontWeight: "600",
                        },
                      ]}
                    >
                      All
                    </Text>
                  </Pressable>

                  {categories.map((cat) => {
                    const isSelected = selectedCategoryId === cat.id;
                    const label = cat.shortTitle ?? cat.title;
                    return (
                      <Pressable
                        key={cat.id}
                        accessibilityRole="button"
                        accessibilityLabel={cat.title}
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => {
                          triggerHaptic("selection");
                          setSelectedCategoryId(cat.id);
                        }}
                        style={({ pressed }) => [
                          styles.categoryChip,
                          {
                            backgroundColor: isSelected
                              ? colors.accentFill
                              : colors.bgSurface,
                            borderColor: isSelected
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
                              color: isSelected
                                ? colors.onAccentFill
                                : colors.textSecondary,
                              fontWeight: "600",
                            },
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              ) : null}
            </View>

            {/* Custom Entry Editor OR Examination Phrase Bank */}
            {isCustomMode ? (
              <View style={styles.sectionBlock}>
                <Text
                  accessibilityRole="header"
                  style={[type.sectionHeader, { color: colors.textSecondary }]}
                >
                  Write in Your Own Words
                </Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Describe briefly what you want to confess..."
                  placeholderTextColor={colors.textTertiary}
                  multiline
                  textAlignVertical="top"
                  autoCorrect={false}
                  importantForAutofill="no"
                  accessibilityLabel="Custom confession entry description"
                  style={[
                    type.body,
                    styles.multilineInput,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderInteractive,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>
            ) : (
              <View style={styles.sectionBlock}>
                <View style={styles.bankHeaderRow}>
                  <Text
                    accessibilityRole="header"
                    style={[type.sectionHeader, { color: colors.textSecondary }]}
                  >
                    Examination Bank
                  </Text>
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    {filteredQuestions.length}{" "}
                    {filteredQuestions.length === 1 ? "phrase" : "phrases"}
                  </Text>
                </View>

                {selectedQuestion ? (
                  <View
                    style={[
                      styles.selectedPreview,
                      {
                        backgroundColor: colors.bgTintPrimary,
                        borderColor: colors.accentPrimary,
                      },
                    ]}
                  >
                    <View style={styles.selectedPreviewHeader}>
                      <Badge label={categoryTitle} tone="primary" />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Edit selected phrase wording"
                        onPress={() => {
                          triggerHaptic("selection");
                          setIsCustomMode(true);
                          setPhraseStyle("custom");
                        }}
                        style={({ pressed }) => [
                          styles.inlineEditBtn,
                          { opacity: pressed ? 0.7 : 1 },
                        ]}
                      >
                        <Text
                          style={[type.caption, { color: colors.accentPrimary, fontWeight: "700" }]}
                        >
                          Edit wording
                        </Text>
                      </Pressable>
                    </View>
                    <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                      {description}
                    </Text>
                  </View>
                ) : null}

                {visibleQuestions.length === 0 ? (
                  <View
                    style={[
                      styles.emptyBankBox,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text style={[type.subhead, { color: colors.textSecondary }]}>
                      No phrases matched "{searchQuery.trim()}".
                    </Text>
                    <Button
                      title="Use as Custom Entry"
                      variant="secondary"
                      size="sm"
                      onPress={() => {
                        setDescription(searchQuery.trim());
                        setPhraseStyle("custom");
                        setCategoryTitle("Personal");
                        setSelectedQuestion(null);
                        setIsCustomMode(true);
                      }}
                    />
                  </View>
                ) : (
                  <View
                    style={[
                      styles.bankList,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    {visibleQuestions.map((question, idx) => {
                      const isSelected = selectedQuestion?.id === question.id;
                      const cat = categoryMap.get(question.categoryId);
                      return (
                        <Pressable
                          key={question.id}
                          accessibilityRole="radio"
                          accessibilityLabel={question.confessionPhrase}
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => handleSelectBankQuestion(question)}
                          style={({ pressed }) => [
                            styles.bankItem,
                            idx > 0
                              ? {
                                  borderTopWidth: StyleSheet.hairlineWidth,
                                  borderTopColor: colors.borderSubtle,
                                }
                              : null,
                            {
                              backgroundColor: isSelected
                                ? colors.bgTintPrimary
                                : pressed
                                  ? colors.bgSurfaceSubtle
                                  : "transparent",
                            },
                          ]}
                        >
                          <View style={styles.bankItemText}>
                            <Text
                              style={[
                                isSelected ? type.bodyStrong : type.body,
                                { color: colors.textPrimary },
                              ]}
                            >
                              {question.confessionPhrase}
                            </Text>
                            <Text style={[type.caption, { color: colors.textTertiary }]}>
                              {cat?.shortTitle ?? cat?.title ?? "Examination"}
                            </Text>
                          </View>

                          {isSelected ? (
                            <Check
                              size={18}
                              color={colors.accentPrimary}
                              strokeWidth={2.5}
                            />
                          ) : null}
                        </Pressable>
                      );
                    })}
                    {filteredQuestions.length > MAX_VISIBLE_BANK_RESULTS ? (
                      <View
                        style={[
                          styles.moreResultsFooter,
                          { borderTopColor: colors.borderSubtle },
                        ]}
                      >
                        <Text style={[type.caption, { color: colors.textTertiary }]}>
                          Showing {MAX_VISIBLE_BANK_RESULTS} of {filteredQuestions.length}{" "}
                          phrases — search or pick a category to narrow.
                        </Text>
                      </View>
                    ) : null}
                  </View>
                )}
              </View>
            )}

            {/* Tradition-specific Severity Pills (hidden in Kid Mode) */}
            {!settings.kidModeEnabled ? (
              <View style={styles.sectionBlock}>
                <View style={styles.severityHeaderRow}>
                  <Text
                    accessibilityRole="header"
                    style={[type.sectionHeader, { color: colors.textSecondary }]}
                  >
                    Classification
                  </Text>

                  {effectiveProfile.features.showMortalVenialDiscernment ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Not sure if mortal? Open discernment guide"
                      onPress={openDiscernment}
                      style={({ pressed }) => [
                        styles.discernLink,
                        { opacity: pressed ? 0.72 : 1 },
                      ]}
                    >
                      <HelpCircle
                        size={16}
                        color={colors.accentPrimary}
                        strokeWidth={2.2}
                      />
                      <Text
                        style={[
                          type.subhead,
                          { color: colors.accentPrimary, fontWeight: "600" },
                        ]}
                      >
                        Not sure if mortal?
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.pillRow}>
                  {effectiveProfile.sinClassifications.map((option) => {
                    const isSelected = severity === option.key;
                    const activeBg =
                      option.tone === "danger"
                        ? colors.bgTintDanger
                        : option.tone === "warning"
                          ? colors.bgTintWarning
                          : colors.bgTintPrimary;
                    const activeColor =
                      option.tone === "danger"
                        ? colors.statusDanger
                        : option.tone === "warning"
                          ? colors.statusWarning
                          : colors.accentPrimary;

                    return (
                      <Pressable
                        key={option.key}
                        accessibilityRole="radio"
                        accessibilityLabel={option.label}
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => {
                          triggerHaptic("selection");
                          setSeverity(option.key);
                        }}
                        style={({ pressed }) => [
                          styles.severityPill,
                          {
                            backgroundColor: isSelected ? activeBg : colors.bgSurface,
                            borderColor: isSelected ? activeColor : colors.borderSubtle,
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            type.subhead,
                            {
                              color: isSelected ? activeColor : colors.textPrimary,
                              fontWeight: isSelected ? "700" : "500",
                            },
                          ]}
                        >
                          {option.shortLabel}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {selectedClassification ? (
                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {selectedClassification.description}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {/* Count, Approximate Frequency & Circumstances (when profile supports sin count picker) */}
            {effectiveProfile.features.showSinCountPicker ? (
              <View style={styles.sectionBlock}>
                <Text
                  accessibilityRole="header"
                  style={[type.sectionHeader, { color: colors.textSecondary }]}
                >
                  Approximate Number &amp; Context
                </Text>

                {phraseStyle !== "state" ? (
                  <View
                    style={[
                      styles.countCard,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <View style={styles.stepperRow}>
                      <View style={styles.flex}>
                        <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                          Count
                        </Text>
                        <Text style={[type.caption, { color: colors.textSecondary }]}>
                          {frequencyNote
                            ? `Using "${frequencyNote}" instead of exact count`
                            : "Approximate number is always sufficient"}
                        </Text>
                      </View>

                      <View style={styles.stepperControls}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Decrease count"
                          accessibilityState={{ disabled: count <= 1 }}
                          disabled={count <= 1}
                          onPress={handleDecrementCount}
                          style={({ pressed }) => [
                            styles.stepperBtn,
                            {
                              backgroundColor: colors.bgSurfaceSubtle,
                              borderColor: colors.borderInteractive,
                              opacity: count <= 1 ? 0.4 : pressed ? 0.72 : 1,
                            },
                          ]}
                        >
                          <Minus size={18} color={colors.textPrimary} strokeWidth={2.2} />
                        </Pressable>

                        <Text
                          accessibilityLabel={`Count ${count}`}
                          style={[
                            type.cardTitle,
                            styles.countValue,
                            {
                              color: frequencyNote
                                ? colors.textTertiary
                                : colors.textPrimary,
                            },
                          ]}
                        >
                          {count}
                        </Text>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Increase count"
                          onPress={handleIncrementCount}
                          style={({ pressed }) => [
                            styles.stepperBtn,
                            {
                              backgroundColor: colors.bgSurfaceSubtle,
                              borderColor: colors.borderInteractive,
                              opacity: pressed ? 0.72 : 1,
                            },
                          ]}
                        >
                          <Plus size={18} color={colors.textPrimary} strokeWidth={2.2} />
                        </Pressable>
                      </View>
                    </View>

                    <View style={styles.freqChipsRow}>
                      {FREQUENCY_CHIPS.map((chip) => {
                        const active = frequencyNote === chip;
                        return (
                          <Pressable
                            key={chip}
                            accessibilityRole="button"
                            accessibilityLabel={`Approximate frequency ${chip}`}
                            accessibilityState={{ selected: active }}
                            onPress={() => handleToggleFrequency(chip)}
                            style={({ pressed }) => [
                              styles.freqChip,
                              {
                                backgroundColor: active
                                  ? colors.bgTintPrimary
                                  : colors.bgSurfaceSubtle,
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
                                  fontWeight: active ? "700" : "500",
                                },
                              ]}
                            >
                              {chip}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                <TextInput
                  value={circumstances}
                  onChangeText={setCircumstances}
                  placeholder="Optional circumstances note (kept only on this device)"
                  placeholderTextColor={colors.textTertiary}
                  autoCorrect={false}
                  importantForAutofill="no"
                  accessibilityLabel="Optional circumstances note"
                  style={[
                    type.body,
                    styles.singleLineInput,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderInteractive,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>
            ) : null}
          </View>
        </ScrollView>

        {/* Pinned Footer */}
        <View
          style={[
            styles.footerOuter,
            {
              backgroundColor: colors.bgCanvas,
              borderTopColor: colors.borderSubtle,
              paddingBottom: Math.max(insets.bottom, spacing.md),
            },
          ]}
        >
          <View style={styles.footerInner}>
            {!trimmedDescription ? (
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Select an examination phrase above or switch to Custom Entry to save.
              </Text>
            ) : null}

            <View style={styles.footerButtons}>
              <Button
                title="Cancel"
                variant="secondary"
                onPress={onClose}
                disabled={isSaving}
                style={styles.footerBtn}
              />
              <Button
                title={editingSin ? "Save Changes" : "Save"}
                variant="primary"
                disabled={!canSave}
                loading={isSaving}
                onPress={() => {
                  void handleSave();
                }}
                style={styles.footerBtn}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );

  return (
    <>
      <Modal
        visible={showMainModal}
        presentationStyle={isIos ? "pageSheet" : "overFullScreen"}
        transparent={!isIos}
        animationType="slide"
        statusBarTranslucent={!isIos}
        supportedOrientations={[
          "portrait",
          "portrait-upside-down",
          "landscape",
          "landscape-left",
          "landscape-right",
        ]}
        onRequestClose={onClose}
      >
        {isIos ? (
          modalInner
        ) : (
          <View style={[styles.androidScrim, { backgroundColor: colors.overlayScrim }]}>
            <View style={styles.androidSheetWrap}>{modalInner}</View>
          </View>
        )}
      </Modal>

      <MortalDiscernmentModal
        visible={visible && discernmentModalReady}
        question={selectedQuestion}
        onSelectSeverity={(nextSeverity) => {
          setSeverity(nextSeverity);
        }}
        onClose={closeDiscernment}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  androidScrim: {
    flex: 1,
    justifyContent: "flex-end",
  },
  androidSheetWrap: {
    flex: 1,
    marginTop: spacing.xl,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    overflow: "hidden",
  },
  sheet: {
    flex: 1,
  },
  chromeOuter: {
    width: "100%",
    alignItems: "center",
  },
  headerInner: {
    width: "100%",
    maxWidth: layout.maxContentWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  iconButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    alignItems: "center",
  },
  centeredColumn: {
    width: "100%",
    maxWidth: layout.maxContentWidth,
    gap: spacing.lg,
  },
  searchSection: {
    gap: spacing.sm,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  searchBox: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingVertical: spacing.xs,
  },
  clearSearchButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  customToggle: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  chipsScroll: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingVertical: 2,
  },
  categoryChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  bankHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectedPreview: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  selectedPreviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  inlineEditBtn: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    justifyContent: "center",
  },
  bankList: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  bankItem: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  bankItemText: {
    flex: 1,
    gap: 2,
  },
  moreResultsFooter: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  emptyBankBox: {
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    gap: spacing.md,
  },
  multilineInput: {
    minHeight: 112,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  singleLineInput: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  severityHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  discernLink: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  severityPill: {
    minHeight: layout.minTouchTarget,
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  countCard: {
    padding: spacing.md,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.md,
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
  stepperBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  countValue: {
    minWidth: 36,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  freqChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  freqChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  footerOuter: {
    width: "100%",
    alignItems: "center",
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  footerInner: {
    width: "100%",
    maxWidth: layout.maxContentWidth,
    gap: spacing.sm,
  },
  footerButtons: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  footerBtn: {
    flex: 1,
  },
});
