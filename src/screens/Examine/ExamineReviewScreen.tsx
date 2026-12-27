import React, { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { CommonActions, type CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  AlertCircle,
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  Circle,
  DoorOpen,
  Heart,
  HelpCircle,
  Minus,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import {
  useAppStore,
  useEffectiveProfile,
  type NewSinInput,
} from "@/context/AppStoreContext";
import {
  buildExamenCategories,
  findExamenQuestionById,
} from "@/data/examenCatalog";
import type {
  ExamineStackParamList,
  MainTabParamList,
  RootStackParamList,
} from "@/navigation/types";
import { formatSinSentence, isGraveSeverity } from "@/services/domain";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";
import type {
  ClassificationTone,
  EffectiveTraditionProfile,
  ExamenQuestion,
  SinClassificationOption,
  SinSeverityKey,
} from "@/traditions/types";
import type { ExamenResponse, SinEntry } from "@/types";

export type ExamineReviewScreenProps = CompositeScreenProps<
  NativeStackScreenProps<ExamineStackParamList, "ExamineReview">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "ExamineTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

interface ResolvedFlaggedItem {
  questionId: string;
  question: ExamenQuestion;
  categoryTitle: string;
  severity: SinSeverityKey;
  response: ExamenResponse;
  sentence: string;
}

interface SeverityGroup {
  option: SinClassificationOption;
  title: string;
  items: ResolvedFlaggedItem[];
}

function mapToneToBadgeTone(tone: ClassificationTone): BadgeTone {
  switch (tone) {
    case "danger":
      return "danger";
    case "warning":
      return "warning";
    case "info":
      return "primary";
    case "neutral":
      return "gold";
  }
}

function getToneIconColor(tone: ClassificationTone, colors: ColorPalette): string {
  switch (tone) {
    case "danger":
      return colors.statusDanger;
    case "warning":
      return colors.statusWarning;
    case "info":
      return colors.accentPrimary;
    case "neutral":
      return colors.statusGold;
  }
}

function renderSeverityBadgeIcon(
  tone: ClassificationTone,
  colors: ColorPalette,
  size = 13,
) {
  const color = getToneIconColor(tone, colors);
  switch (tone) {
    case "danger":
      return <AlertTriangle size={size} color={color} strokeWidth={2.2} />;
    case "warning":
      return <AlertCircle size={size} color={color} strokeWidth={2.2} />;
    case "info":
      return <HelpCircle size={size} color={color} strokeWidth={2.2} />;
    case "neutral":
      return <Circle size={size} color={color} strokeWidth={2.2} />;
  }
}

function humanizeCategoryId(categoryId: string): string {
  return categoryId
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function resolveTraditionSeverity(
  severity: SinSeverityKey,
  profile: EffectiveTraditionProfile,
): SinSeverityKey {
  if (profile.sinClassifications.some((opt) => opt.key === severity)) {
    return severity;
  }
  return isGraveSeverity(severity)
    ? profile.defaultGraveSeverity
    : profile.defaultLightSeverity;
}

const REVIEW_FREQUENCY_CHIPS: ReadonlyArray<{
  label: string;
  value: string | null;
}> = [
  { label: "Numeric", value: null },
  { label: "Several", value: "several times" },
  { label: "Habitual", value: "habitually" },
];

export function ExamineReviewScreen({ navigation, route }: ExamineReviewScreenProps) {
  const { preset, responses: initialResponses } = route.params;
  const { colors, type } = useTheme();
  const {
    settings,
    examenDraft,
    addSinsBatch,
    saveExamenDraft,
    clearExamenDraft,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [reviewResponses, setReviewResponses] = useState<
    Record<string, ExamenResponse>
  >(() => ({ ...initialResponses }));
  const [editingIds, setEditingIds] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Idempotency guard so double-taps can never save duplicates
  const saveInFlightRef = useRef(false);

  const effectiveProfile = useEffectiveProfile();

  const effectiveKidMode = settings.kidModeEnabled;
  const showCounts =
    effectiveProfile.features.showSinCountPicker && !settings.kidModeEnabled;

  // Build O(1) question + category title lookup preserving presentation order
  const questionLookup = useMemo(() => {
    const map = new Map<
      string,
      { question: ExamenQuestion; categoryTitle: string; order: number }
    >();
    let order = 0;

    const primaryCategories = buildExamenCategories(
      effectiveProfile,
      preset,
      settings.enabledVocations,
      effectiveKidMode,
    );
    for (const category of primaryCategories) {
      for (const question of category.questions) {
        if (!map.has(question.id)) {
          map.set(question.id, {
            question,
            categoryTitle: category.title,
            order: order++,
          });
        }
      }
    }

    // Secondary lookup across full + beatitudes + charism + children so resumed drafts always resolve cleanly
    if (!effectiveKidMode) {
      const secondaryCategories = [
        ...buildExamenCategories(
          effectiveProfile,
          "full",
          settings.enabledVocations,
          false,
        ),
        ...buildExamenCategories(
          effectiveProfile,
          "beatitudes",
          settings.enabledVocations,
          false,
        ),
        ...(effectiveProfile.spirituality !== null
          ? buildExamenCategories(
              effectiveProfile,
              "charism_special",
              settings.enabledVocations,
              false,
            )
          : []),
        ...buildExamenCategories(
          effectiveProfile,
          "children",
          settings.enabledVocations,
          false,
        ),
      ];
      for (const category of secondaryCategories) {
        for (const question of category.questions) {
          if (!map.has(question.id)) {
            map.set(question.id, {
              question,
              categoryTitle: category.title,
              order: order++,
            });
          }
        }
      }
    }

    return map;
  }, [effectiveKidMode, effectiveProfile, preset, settings.enabledVocations]);

  const flaggedItems = useMemo<ResolvedFlaggedItem[]>(() => {
    const resolved: Array<ResolvedFlaggedItem & { order: number }> = [];

    for (const [questionId, response] of Object.entries(reviewResponses)) {
      if (response.severity === null) {
        continue;
      }

      const indexed = questionLookup.get(questionId);
      const question = indexed?.question ?? findExamenQuestionById(questionId);
      if (!question) {
        continue;
      }

      const categoryTitle =
        indexed?.categoryTitle ?? humanizeCategoryId(question.categoryId);
      const normalizedSeverity = settings.kidModeEnabled
        ? effectiveProfile.defaultLightSeverity
        : resolveTraditionSeverity(response.severity, effectiveProfile);

      const isCountable = question.phraseStyle !== "state";
      const previewEntry: SinEntry = {
        id: question.id,
        category: categoryTitle,
        description: question.confessionPhrase,
        severity: normalizedSeverity,
        count: showCounts && isCountable ? response.count : null,
        frequencyNote: showCounts && isCountable ? response.frequencyNote : undefined,
        circumstances: response.circumstances,
        phraseStyle: question.phraseStyle,
        questionId: question.id,
        timestamp: "",
      };

      resolved.push({
        questionId,
        question,
        categoryTitle,
        severity: normalizedSeverity,
        response,
        sentence: formatSinSentence(previewEntry, showCounts),
        order: indexed?.order ?? Number.MAX_SAFE_INTEGER,
      });
    }

    resolved.sort((a, b) => a.order - b.order);
    return resolved;
  }, [
    effectiveProfile,
    questionLookup,
    reviewResponses,
    settings.kidModeEnabled,
    showCounts,
  ]);

  const groupedSections = useMemo<SeverityGroup[]>(() => {
    if (flaggedItems.length === 0) {
      return [];
    }

    if (settings.kidModeEnabled) {
      const defaultOption =
        effectiveProfile.sinClassifications.find(
          (opt) => opt.key === effectiveProfile.defaultLightSeverity,
        ) ?? effectiveProfile.sinClassifications[0];

      return [
        {
          option: defaultOption,
          title: "Things to Tell Jesus",
          items: flaggedItems,
        },
      ];
    }

    return effectiveProfile.sinClassifications
      .map((option) => ({
        option,
        title: option.label,
        items: flaggedItems.filter((item) => item.severity === option.key),
      }))
      .filter((group) => group.items.length > 0);
  }, [effectiveProfile, flaggedItems, settings.kidModeEnabled]);

  const resetExamineStackToHub = useCallback(() => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "ExamineHub" }],
      }),
    );
  }, [navigation]);

  const handleAdjustCount = useCallback(
    (questionId: string, delta: number) => {
      triggerHaptic("selection");
      setReviewResponses((prev) => {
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

  const handleSetFrequencyNote = useCallback(
    (questionId: string, noteValue: string | null) => {
      triggerHaptic("selection");
      setReviewResponses((prev) => {
        const existing = prev[questionId];
        if (!existing || existing.severity === null) {
          return prev;
        }
        return {
          ...prev,
          [questionId]: {
            ...existing,
            frequencyNote: noteValue ?? undefined,
            count: Math.max(1, existing.count || 1),
          },
        };
      });
    },
    [triggerHaptic],
  );

  const handleUpdateCircumstances = useCallback(
    (questionId: string, text: string) => {
      setReviewResponses((prev) => {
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

  const handleToggleItemEdit = useCallback(
    (questionId: string) => {
      triggerHaptic("selection");
      setEditingIds((prev) => ({
        ...prev,
        [questionId]: !prev[questionId],
      }));
    },
    [triggerHaptic],
  );

  const handleRemoveItem = useCallback(
    (questionId: string) => {
      const removed = reviewResponses[questionId];
      if (!removed) {
        return;
      }
      triggerHaptic("light");
      setReviewResponses((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
      showToast("Removed from review", () => {
        setReviewResponses((curr) => ({
          ...curr,
          [questionId]: removed,
        }));
      });
    },
    [reviewResponses, showToast, triggerHaptic],
  );

  const handleSaveAndNavigate = useCallback(
    async (destination: "confess" | "booth") => {
      if (saveInFlightRef.current || flaggedItems.length === 0) {
        return;
      }

      saveInFlightRef.current = true;
      setIsSaving(true);

      try {
        const inputs: NewSinInput[] = flaggedItems.map((item) => {
          const isCountable = item.question.phraseStyle !== "state";
          return {
            category: item.categoryTitle,
            description: item.question.confessionPhrase,
            severity: item.severity,
            count: showCounts && isCountable ? item.response.count : null,
            frequencyNote:
              showCounts && isCountable ? item.response.frequencyNote : undefined,
            circumstances: item.response.circumstances,
            phraseStyle: item.question.phraseStyle,
            questionId: item.question.id,
          };
        });

        await addSinsBatch(inputs);
        await clearExamenDraft();

        triggerHaptic("success");
        showToast(
          inputs.length === 1
            ? "1 item saved to your confession list"
            : `${inputs.length} items saved to your confession list`,
        );

        resetExamineStackToHub();

        if (destination === "booth") {
          navigation.navigate("BoothMode");
        } else {
          navigation.navigate("ConfessTab", { screen: "ConfessHome" });
        }
      } catch {
        saveInFlightRef.current = false;
        setIsSaving(false);
        showToast("Could not save confession list. Please try again.");
      }
    },
    [
      addSinsBatch,
      clearExamenDraft,
      flaggedItems,
      navigation,
      resetExamineStackToHub,
      showCounts,
      showToast,
      triggerHaptic,
    ],
  );

  const handleSaveDraftAndExit = useCallback(async () => {
    if (saveInFlightRef.current) {
      return;
    }
    triggerHaptic("light");
    if (flaggedItems.length > 0) {
      await saveExamenDraft({
        updatedAt: new Date().toISOString(),
        presetId: preset,
        responses: reviewResponses,
        cardIndex: route.params.cardIndex ?? examenDraft?.cardIndex,
        viewMode: route.params.viewMode ?? examenDraft?.viewMode,
      });
      showToast("Draft saved");
    } else {
      await clearExamenDraft();
    }
    resetExamineStackToHub();
  }, [
    clearExamenDraft,
    examenDraft?.cardIndex,
    examenDraft?.viewMode,
    flaggedItems.length,
    preset,
    resetExamineStackToHub,
    reviewResponses,
    route.params.cardIndex,
    route.params.viewMode,
    saveExamenDraft,
    showToast,
    triggerHaptic,
  ]);

  const handleReturnToToday = useCallback(() => {
    triggerHaptic("light");
    void clearExamenDraft();
    resetExamineStackToHub();
    navigation.navigate("TodayTab", { screen: "TodayHome" });
  }, [clearExamenDraft, navigation, resetExamineStackToHub, triggerHaptic]);

  const handleOpenPrayers = useCallback(() => {
    triggerHaptic("light");
    void clearExamenDraft();
    resetExamineStackToHub();
    navigation.navigate("PrayTab", { screen: "Prayers" });
  }, [clearExamenDraft, navigation, resetExamineStackToHub, triggerHaptic]);

  const footerNode =
    flaggedItems.length > 0 ? (
      <View
        style={[
          styles.actionFooter,
          {
            backgroundColor: colors.bgSurface,
            borderTopColor: colors.borderSubtle,
          },
        ]}
      >
        <Button
          title="Save to Confession List"
          variant="primary"
          size="lg"
          fullWidth
          loading={isSaving}
          disabled={isSaving}
          onPress={() => void handleSaveAndNavigate("confess")}
          icon={
            <CheckCircle2
              size={19}
              color={colors.onAccentFill}
              strokeWidth={2.2}
            />
          }
          accessibilityLabel={`Save ${flaggedItems.length} noted items to confession list`}
        />

        <View style={styles.secondaryActionsRow}>
          <Button
            title="Booth Mode"
            variant="gold"
            size="sm"
            disabled={isSaving}
            onPress={() => void handleSaveAndNavigate("booth")}
            icon={
              <DoorOpen
                size={16}
                color={
                  colors.scheme === "light"
                    ? colors.onAccentFill
                    : colors.statusGold
                }
                strokeWidth={2.1}
              />
            }
            style={styles.secondaryActionButton}
            accessibilityLabel="Save items and open Booth Mode"
          />

          <Button
            title="Save Draft"
            variant="ghost"
            size="sm"
            disabled={isSaving}
            onPress={() => void handleSaveDraftAndExit()}
            icon={
              <Bookmark
                size={16}
                color={colors.accentPrimary}
                strokeWidth={2.1}
              />
            }
            style={styles.secondaryActionButton}
            accessibilityLabel="Save examination draft and return to Examine hub"
          />
        </View>
      </View>
    ) : undefined;

  return (
    <Screen edges={["left", "right"]} keyboardVerticalOffset={96} footer={footerNode}>
      {flaggedItems.length === 0 ? (
        <View style={styles.emptyWrap}>
          <EmptyState
            icon={<Heart size={28} color={colors.accentPrimary} strokeWidth={2} />}
            title="Peace in Christ"
            description="Nothing flagged in this examination. Give thanks for God's grace and continue in peace."
            actionLabel="Return to Today"
            onAction={handleReturnToToday}
            secondaryLabel="Open Prayers"
            onSecondaryAction={handleOpenPrayers}
          />
        </View>
      ) : (
        <>
          <View style={styles.introBlock}>
            <View style={styles.introTopRow}>
              <Text
                accessibilityRole="header"
                style={[type.screenTitle, { color: colors.textPrimary }]}
              >
                Ready to Confess
              </Text>
              <Badge
                label={`${flaggedItems.length} ${flaggedItems.length === 1 ? "item" : "items"}`}
                tone="primary"
              />
            </View>
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {settings.kidModeEnabled
                ? "Review the things you want to bring to Jesus. You can remove anything before saving."
                : `Review your prepared phrases below. Everything stays stored privately on this device for ${effectiveProfile.terminology.shortSacramentName}.`}
            </Text>
          </View>

          {groupedSections.map((group) => (
            <View key={group.option.key} style={styles.groupBlock}>
              <SectionHeader
                title={`${group.title} (${group.items.length})`}
                subtitle={
                  settings.kidModeEnabled ? undefined : group.option.description
                }
              />

              <View style={styles.groupItems}>
                {group.items.map((item) => {
                  const isCountable = item.question.phraseStyle !== "state";
                  const canAdjustCount = showCounts && isCountable;
                  const count = item.response.count;
                  const hasFrequencyNote = Boolean(item.response.frequencyNote);
                  const isEditing = Boolean(editingIds[item.questionId]);

                  return (
                    <Card key={item.questionId} variant="default" padding="md">
                      <View style={styles.itemTopRow}>
                        <View style={styles.itemBadgeRow}>
                          <Badge
                            label={
                              settings.kidModeEnabled
                                ? "Note"
                                : group.option.shortLabel
                            }
                            tone={
                              settings.kidModeEnabled
                                ? "primary"
                                : mapToneToBadgeTone(group.option.tone)
                            }
                            icon={
                              settings.kidModeEnabled ? undefined : (
                                renderSeverityBadgeIcon(group.option.tone, colors)
                              )
                            }
                          />
                          <Text
                            style={[
                              type.caption,
                              styles.categoryCaption,
                              { color: colors.textTertiary },
                            ]}
                            numberOfLines={1}
                          >
                            {item.categoryTitle}
                          </Text>
                        </View>

                        <View style={styles.itemTopActions}>
                          {!settings.kidModeEnabled ? (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={
                                isEditing
                                  ? `Finish editing details for "${item.sentence}"`
                                  : `Edit context or frequency for "${item.sentence}"`
                              }
                              accessibilityState={{ expanded: isEditing }}
                              onPress={() => handleToggleItemEdit(item.questionId)}
                              style={({ pressed }) => [
                                styles.editToggleButton,
                                {
                                  backgroundColor: isEditing
                                    ? colors.bgTintPrimary
                                    : pressed
                                      ? colors.bgSurfaceSubtle
                                      : "transparent",
                                  opacity: pressed ? 0.78 : 1,
                                },
                              ]}
                            >
                              {isEditing ? (
                                <Check
                                  size={15}
                                  color={colors.accentPrimary}
                                  strokeWidth={2.3}
                                />
                              ) : (
                                <Pencil
                                  size={15}
                                  color={colors.accentPrimary}
                                  strokeWidth={2}
                                />
                              )}
                              <Text
                                style={[
                                  type.caption,
                                  {
                                    color: colors.accentPrimary,
                                    fontWeight: "600",
                                  },
                                ]}
                              >
                                {isEditing ? "Done" : "Edit"}
                              </Text>
                            </Pressable>
                          ) : null}

                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Remove "${item.sentence}"`}
                            onPress={() => handleRemoveItem(item.questionId)}
                            style={({ pressed }) => [
                              styles.removeButton,
                              {
                                backgroundColor: pressed
                                  ? colors.bgTintDanger
                                  : "transparent",
                                opacity: pressed ? 0.78 : 1,
                              },
                            ]}
                          >
                            <Trash2
                              size={18}
                              color={colors.textSecondary}
                              strokeWidth={2}
                            />
                          </Pressable>
                        </View>
                      </View>

                      <Text
                        style={[
                          type.bodyStrong,
                          styles.sentencePreview,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {item.sentence}
                      </Text>

                      {item.response.circumstances && !isEditing ? (
                        <Text
                          style={[
                            type.subhead,
                            styles.circumstancesPreview,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {item.response.circumstances}
                        </Text>
                      ) : null}

                      {isEditing && !settings.kidModeEnabled ? (
                        <View
                          style={[
                            styles.inlineEditPanel,
                            { borderTopColor: colors.borderSubtle },
                          ]}
                        >
                          {canAdjustCount ? (
                            <View style={styles.editFieldGroup}>
                              <Text
                                style={[type.caption, { color: colors.textSecondary }]}
                              >
                                Frequency style
                              </Text>
                              <View style={styles.frequencyChipsRow}>
                                {REVIEW_FREQUENCY_CHIPS.map((chip) => {
                                  const chipActive =
                                    chip.value === null
                                      ? !item.response.frequencyNote
                                      : item.response.frequencyNote === chip.value;
                                  return (
                                    <Pressable
                                      key={chip.label}
                                      accessibilityRole="button"
                                      accessibilityLabel={`Set frequency to ${chip.label}`}
                                      accessibilityState={{ selected: chipActive }}
                                      onPress={() =>
                                        handleSetFrequencyNote(
                                          item.questionId,
                                          chip.value,
                                        )
                                      }
                                      style={({ pressed }) => [
                                        styles.frequencyChip,
                                        chipActive
                                          ? {
                                              backgroundColor: colors.bgTintPrimary,
                                              borderColor: colors.accentPrimary,
                                            }
                                          : {
                                              backgroundColor: colors.bgSurfaceSubtle,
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
                          ) : null}

                          <View style={styles.editFieldGroup}>
                            <Text
                              style={[type.caption, { color: colors.textSecondary }]}
                            >
                              Brief context / circumstances (CCC §1456)
                            </Text>
                            <TextInput
                              value={item.response.circumstances ?? ""}
                              onChangeText={(text) =>
                                handleUpdateCircumstances(item.questionId, text)
                              }
                              placeholder="Brief context if helpful (optional)..."
                              placeholderTextColor={colors.textTertiary}
                              multiline
                              autoCorrect={false}
                              importantForAutofill="no"
                              accessibilityLabel={`Brief context or circumstances for "${item.question.confessionPhrase}"`}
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
                          </View>
                        </View>
                      ) : null}

                      {canAdjustCount ? (
                        <View
                          style={[
                            styles.countAdjustRow,
                            { borderTopColor: colors.borderSubtle },
                          ]}
                        >
                          <Text style={[type.caption, { color: colors.textSecondary }]}>
                            {hasFrequencyNote
                              ? `Frequency: ${item.response.frequencyNote}`
                              : "Approximate count"}
                          </Text>
                          <View style={styles.stepperControls}>
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Decrease count for "${item.question.confessionPhrase}"`}
                              accessibilityState={{
                                disabled: !hasFrequencyNote && count <= 1,
                              }}
                              disabled={!hasFrequencyNote && count <= 1}
                              onPress={() => handleAdjustCount(item.questionId, -1)}
                              style={({ pressed }) => [
                                styles.stepperButton,
                                {
                                  backgroundColor: colors.bgSurfaceSubtle,
                                  borderColor: colors.borderInteractive,
                                  opacity:
                                    !hasFrequencyNote && count <= 1
                                      ? 0.4
                                      : pressed
                                        ? 0.75
                                        : 1,
                                },
                              ]}
                            >
                              <Minus
                                size={17}
                                color={colors.textPrimary}
                                strokeWidth={2.2}
                              />
                            </Pressable>

                            <View
                              accessible
                              accessibilityLabel={
                                hasFrequencyNote
                                  ? `Frequency ${item.response.frequencyNote}`
                                  : `Count ${count}`
                              }
                              style={styles.stepperCountWrap}
                            >
                              <Text
                                style={[
                                  type.bodyStrong,
                                  styles.stepperCountText,
                                  { color: colors.textPrimary },
                                ]}
                              >
                                {hasFrequencyNote ? "—" : String(count)}
                              </Text>
                            </View>

                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Increase count for "${item.question.confessionPhrase}"`}
                              onPress={() => handleAdjustCount(item.questionId, 1)}
                              style={({ pressed }) => [
                                styles.stepperButton,
                                {
                                  backgroundColor: colors.bgSurfaceSubtle,
                                  borderColor: colors.borderInteractive,
                                  opacity: pressed ? 0.75 : 1,
                                },
                              ]}
                            >
                              <Plus
                                size={17}
                                color={colors.textPrimary}
                                strokeWidth={2.2}
                              />
                            </Pressable>
                          </View>
                        </View>
                      ) : null}
                    </Card>
                  );
                })}
              </View>
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: spacing.xl,
  },
  introBlock: {
    gap: spacing.xs,
  },
  introTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  groupBlock: {
    gap: spacing.md,
  },
  groupItems: {
    gap: spacing.md,
  },
  itemTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  itemBadgeRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  categoryCaption: {
    flexShrink: 1,
  },
  itemTopActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 0,
  },
  editToggleButton: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginTop: -spacing.xs,
  },
  removeButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    marginRight: -spacing.xs,
    marginTop: -spacing.xs,
  },
  sentencePreview: {
    lineHeight: 23,
  },
  circumstancesPreview: {
    marginTop: spacing.xs,
  },
  inlineEditPanel: {
    borderTopWidth: 1,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  editFieldGroup: {
    gap: spacing.xs,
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
  circumstancesInput: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    textAlignVertical: "top",
  },
  countAdjustRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    borderTopWidth: 1,
    marginTop: spacing.md,
    paddingTop: spacing.md,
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
  stepperCountWrap: {
    minWidth: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperCountText: {
    fontVariant: ["tabular-nums"],
  },
  actionFooter: {
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  secondaryActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  secondaryActionButton: {
    flex: 1,
  },
});

export default ExamineReviewScreen;
