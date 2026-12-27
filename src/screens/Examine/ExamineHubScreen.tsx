import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { formatDistanceToNow } from "date-fns";
import {
  Baby,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  FileText,
  Flame,
  Heart,
  Layers,
  LayoutList,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { buildExamenCategories } from "@/data/examenCatalog";
import type {
  ExamineStackParamList,
  MainTabParamList,
  RootStackParamList,
} from "@/navigation/types";
import { parseLocalDateOrIso } from "@/services/domain";
import { layout, radii, spacing, useTheme } from "@/theme";
import { getPrayerById, getPrayersForRite } from "@/traditions";
import type { EffectiveTraditionProfile } from "@/traditions/types";
import type { ExamenPresetId, VocationPackId } from "@/types";

export type ExamineHubScreenProps = CompositeScreenProps<
  NativeStackScreenProps<ExamineStackParamList, "ExamineHub">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "ExamineTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

interface PresetDefinition {
  preset: ExamenPresetId;
  title: string;
  description: string;
  footnote?: string;
  questionCount: number;
  estimatedMinutes: string;
  highlighted?: boolean;
  highlightBadge?: string;
  showVocationSettingsLink?: boolean;
}

const VOCATION_LABELS: Record<Exclude<VocationPackId, "general" | "children">, string> = {
  single: "Single",
  married: "Married",
  parent: "Parent",
  teen_student: "Teen / Student",
  clergy_religious: "Clergy / Religious",
};

function formatEstimatedTime(preset: ExamenPresetId, questionCount: number): string {
  if (preset === "quick") {
    return "~5 min";
  }
  if (preset === "children") {
    return "~5–8 min";
  }
  if (preset === "beatitudes") {
    return "~5–7 min";
  }
  const minMinutes = Math.max(4, Math.round(questionCount * 0.16));
  const maxMinutes = Math.max(minMinutes + 2, Math.round(questionCount * 0.24));
  if (minMinutes === maxMinutes) {
    return `~${minMinutes} min`;
  }
  return `~${minMinutes}–${maxMinutes} min`;
}

function getPresetDisplayTitle(
  preset: ExamenPresetId,
  profile: EffectiveTraditionProfile,
  kidMode: boolean,
): string {
  switch (preset) {
    case "quick":
      return "Quick Examination";
    case "full":
      return "Full Ten Commandments";
    case "vocation":
      return "State of Life";
    case "beatitudes":
      return kidMode ? "Beatitudes & Kindness" : "Beatitudes & Works of Mercy";
    case "tradition_special":
      return profile.terminology.specialExamenPackTitle;
    case "charism_special":
      return (
        profile.spirituality?.examenPackTitle ??
        "Spiritual Charism Examination"
      );
    case "children":
      return "Children / First Confession";
  }
}

function countCategoriesQuestions(
  profile: EffectiveTraditionProfile,
  preset: ExamenPresetId,
  enabledVocations: VocationPackId[],
  kidMode: boolean,
): number {
  const categories = buildExamenCategories(
    profile,
    preset,
    enabledVocations,
    kidMode,
  );
  return categories.reduce((sum, category) => sum + category.questions.length, 0);
}

export function ExamineHubScreen({ navigation }: ExamineHubScreenProps) {
  const { colors, type } = useTheme();
  const {
    settings,
    examenDraft,
    updateSettings,
    clearExamenDraft,
    saveExamenDraft,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [prayerExpanded, setPrayerExpanded] = useState(false);

  const effectiveProfile = useEffectiveProfile();

  const beforeExamenPrayer = useMemo(() => {
    const ritePrayers = getPrayersForRite(
      settings.riteId,
      settings.spiritualityId,
    );
    return (
      ritePrayers.find(
        (prayer) =>
          prayer.category === "before_examen" &&
          Boolean(prayer.rites?.includes(settings.riteId)),
      ) ??
      ritePrayers.find((prayer) => prayer.category === "before_examen") ??
      getPrayerById("catholic_before_examen")
    );
  }, [settings.riteId, settings.spiritualityId]);

  const activeDraftInfo = useMemo(() => {
    if (!examenDraft) {
      return null;
    }
    if (
      settings.kidModeEnabled &&
      examenDraft.presetId !== "children"
    ) {
      return null;
    }
    const flaggedCount = Object.values(examenDraft.responses).filter(
      (response) => response.severity !== null,
    ).length;
    if (flaggedCount === 0) {
      return null;
    }

    const updatedDate = parseLocalDateOrIso(examenDraft.updatedAt);
    const updatedLabel = updatedDate
      ? `Updated ${formatDistanceToNow(updatedDate, { addSuffix: true })}`
      : "Saved draft";

    return {
      draft: examenDraft,
      flaggedCount,
      presetTitle: getPresetDisplayTitle(
        examenDraft.presetId,
        effectiveProfile,
        settings.kidModeEnabled,
      ),
      updatedLabel,
    };
  }, [effectiveProfile, examenDraft, settings.kidModeEnabled]);

  const activeAdultVocations = useMemo(
    () =>
      settings.enabledVocations.filter(
        (vocation): vocation is Exclude<VocationPackId, "general" | "children"> =>
          vocation !== "general" && vocation !== "children",
      ),
    [settings.enabledVocations],
  );

  const presets = useMemo<PresetDefinition[]>(() => {
    if (settings.kidModeEnabled) {
      const childrenCount = countCategoriesQuestions(
        effectiveProfile,
        "children",
        settings.enabledVocations,
        true,
      );

      return [
        {
          preset: "children",
          title: "Children / First Confession",
          description:
            "Warm, age-appropriate questions about loving God, family, truth, and kindness.",
          questionCount: childrenCount,
          estimatedMinutes: formatEstimatedTime("children", childrenCount),
          highlighted: true,
          highlightBadge: "Recommended",
        },
      ];
    }

    const quickCount = countCategoriesQuestions(
      effectiveProfile,
      "quick",
      settings.enabledVocations,
      false,
    );
    const fullCount = countCategoriesQuestions(
      effectiveProfile,
      "full",
      settings.enabledVocations,
      false,
    );
    const vocationCount = countCategoriesQuestions(
      effectiveProfile,
      "vocation",
      settings.enabledVocations,
      false,
    );
    const beatitudesCount = countCategoriesQuestions(
      effectiveProfile,
      "beatitudes",
      settings.enabledVocations,
      false,
    );
    const specialCount = countCategoriesQuestions(
      effectiveProfile,
      "tradition_special",
      settings.enabledVocations,
      false,
    );
    const charismCount =
      effectiveProfile.spirituality !== null
        ? countCategoriesQuestions(
            effectiveProfile,
            "charism_special",
            settings.enabledVocations,
            false,
          )
        : 0;
    const childrenCount = countCategoriesQuestions(
      effectiveProfile,
      "children",
      settings.enabledVocations,
      false,
    );

    const numberingLabel =
      effectiveProfile.commandmentNumbering === "augustinian"
        ? "Augustinian numbering (I–X)"
        : "Septuagint / Philonic numbering (I–X)";

    const vocationDescription =
      activeAdultVocations.length > 0
        ? `Tailored to your enabled vocations: ${activeAdultVocations
            .map((item) => VOCATION_LABELS[item])
            .join(", ")}.`
        : "Includes all adult states of life. Pick your specific vocation in Settings to personalize.";

    const vocationTileFootnote =
      activeAdultVocations.length > 0
        ? activeAdultVocations.map((item) => VOCATION_LABELS[item]).join(" · ")
        : "All adult states";

    const adultPresets: PresetDefinition[] = [
      {
        preset: "quick",
        title: "Quick Examination",
        description:
          "Concise walk through the Ten Commandments for regular confession or busy days.",
        questionCount: quickCount,
        estimatedMinutes: formatEstimatedTime("quick", quickCount),
        highlighted: true,
        highlightBadge: "~5 min",
      },
      {
        preset: "full",
        title: "Full Ten Commandments",
        description:
          "Thorough examination across the Decalogue, rite pack, and active state-of-life duties.",
        footnote: numberingLabel,
        questionCount: fullCount,
        estimatedMinutes: formatEstimatedTime("full", fullCount),
      },
      {
        preset: "vocation",
        title: "State of Life",
        description: vocationDescription,
        footnote: vocationTileFootnote,
        questionCount: vocationCount,
        estimatedMinutes: formatEstimatedTime("vocation", vocationCount),
        showVocationSettingsLink: true,
      },
      {
        preset: "beatitudes",
        title: "Beatitudes & Works of Mercy",
        description:
          "Positive Gospel examination in the light of Christ's Sermon on the Mount and love of neighbor.",
        questionCount: beatitudesCount,
        estimatedMinutes: formatEstimatedTime("beatitudes", beatitudesCount),
      },
      {
        preset: "tradition_special",
        title: effectiveProfile.terminology.specialExamenPackTitle,
        description: effectiveProfile.terminology.specialExamenPackDescription,
        footnote: effectiveProfile.rite.shortName,
        questionCount: specialCount,
        estimatedMinutes: formatEstimatedTime("tradition_special", specialCount),
      },
    ];

    if (effectiveProfile.spirituality !== null && charismCount > 0) {
      adultPresets.push({
        preset: "charism_special",
        title: effectiveProfile.spirituality.examenPackTitle,
        description: effectiveProfile.spirituality.examenPackDescription,
        footnote: `${effectiveProfile.spirituality.name} Charism`,
        highlightBadge: effectiveProfile.spirituality.shortName,
        questionCount: charismCount,
        estimatedMinutes: formatEstimatedTime("charism_special", charismCount),
      });
    }

    adultPresets.push({
      preset: "children",
      title: "Children / First Confession",
      description:
        "Gentle, family-friendly examination for children and parents preparing for First Reconciliation.",
      questionCount: childrenCount,
      estimatedMinutes: formatEstimatedTime("children", childrenCount),
    });

    return adultPresets;
  }, [
    activeAdultVocations,
    effectiveProfile,
    settings.enabledVocations,
    settings.kidModeEnabled,
  ]);

  const handleSelectViewMode = (mode: "checklist" | "cards") => {
    if (settings.defaultExamenView === mode) {
      return;
    }
    triggerHaptic("selection");
    void updateSettings({ defaultExamenView: mode });
  };

  const handleStartPreset = (preset: ExamenPresetId) => {
    triggerHaptic("light");
    navigation.navigate("ExamineSession", {
      preset,
      resumeDraft: false,
      initialView: settings.defaultExamenView,
    });
  };

  const handleResumeDraft = () => {
    if (!activeDraftInfo) {
      return;
    }
    triggerHaptic("light");
    navigation.navigate("ExamineSession", {
      preset: activeDraftInfo.draft.presetId,
      resumeDraft: true,
      initialView:
        activeDraftInfo.draft.viewMode ?? settings.defaultExamenView,
    });
  };

  const handleDiscardDraft = async () => {
    if (!activeDraftInfo) {
      return;
    }
    const previousDraft = activeDraftInfo.draft;
    triggerHaptic("light");
    await clearExamenDraft();
    showToast("Examination draft discarded", () => {
      void saveExamenDraft(previousDraft);
    });
  };

  const primaryPresets = useMemo(
    () =>
      presets.filter(
        (item) => item.preset === "quick" || item.preset === "full" || settings.kidModeEnabled,
      ),
    [presets, settings.kidModeEnabled],
  );

  const secondaryPresets = useMemo(
    () =>
      settings.kidModeEnabled
        ? []
        : presets.filter(
            (item) => item.preset !== "quick" && item.preset !== "full",
          ),
    [presets, settings.kidModeEnabled],
  );

  const hasVocationPreset = useMemo(
    () => secondaryPresets.some((item) => item.showVocationSettingsLink),
    [secondaryPresets],
  );

  const renderPresetIcon = (preset: ExamenPresetId, isHighlighted?: boolean) => {
    const iconColor = isHighlighted ? colors.accentPrimary : colors.statusGold;
    const iconSize = 20;
    switch (preset) {
      case "quick":
        return <Clock size={iconSize} color={iconColor} strokeWidth={2} />;
      case "full":
        return <ScrollText size={iconSize} color={iconColor} strokeWidth={2} />;
      case "vocation":
        return <Users size={iconSize} color={iconColor} strokeWidth={2} />;
      case "beatitudes":
        return <Heart size={iconSize} color={iconColor} strokeWidth={2} />;
      case "tradition_special":
        return <Flame size={iconSize} color={iconColor} strokeWidth={2} />;
      case "charism_special":
        return <Sparkles size={iconSize} color={iconColor} strokeWidth={2} />;
      case "children":
        return <Baby size={iconSize} color={iconColor} strokeWidth={2} />;
    }
  };

  return (
    <Screen edges={["top", "left", "right"]}>
      {/* Editorial Title & Tradition / Kid Mode Badge */}
      <View style={styles.headerBlock}>
        <View style={styles.headerTopRow}>
          <Text
            accessibilityRole="header"
            style={[type.displayTitle, styles.titleText, { color: colors.textPrimary }]}
          >
            Examine Conscience
          </Text>
          {settings.kidModeEnabled ? (
            <Badge
              label="Kid Mode"
              tone="gold"
              icon={<Sparkles size={13} color={colors.statusGold} strokeWidth={2.2} />}
            />
          ) : (
            <Badge
              label={effectiveProfile.rite.shortName}
              tone="primary"
              icon={<Compass size={13} color={colors.accentPrimary} strokeWidth={2.2} />}
            />
          )}
        </View>
        <Text style={[type.subhead, { color: colors.textSecondary }]}>
          {settings.kidModeEnabled
            ? "Take a quiet moment with Jesus to think about your choices with peace and honesty."
            : `Prepare calmly for ${effectiveProfile.terminology.sacramentName} without rush or anxiety.`}
        </Text>
      </View>

      {/* Auto-Saved Draft Banner */}
      {activeDraftInfo ? (
        <Card variant="tintedPrimary" padding="md" style={styles.draftCard}>
          <View style={styles.draftHeaderRow}>
            <View
              style={[
                styles.draftIconWrap,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                },
              ]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <FileText size={18} color={colors.accentPrimary} strokeWidth={2} />
            </View>
            <View style={styles.draftMetaColumn}>
              <Text style={[type.caption, { color: colors.accentPrimary }]}>
                IN-PROGRESS DRAFT
              </Text>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                {activeDraftInfo.presetTitle}
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                {activeDraftInfo.flaggedCount}{" "}
                {activeDraftInfo.flaggedCount === 1 ? "item" : "items"} noted ·{" "}
                {activeDraftInfo.updatedLabel}
              </Text>
            </View>
          </View>

          <View style={styles.draftActionsRow}>
            <Button
              title="Resume"
              variant="primary"
              size="sm"
              onPress={handleResumeDraft}
              style={styles.resumeButton}
              accessibilityLabel={`Resume ${activeDraftInfo.presetTitle} draft with ${activeDraftInfo.flaggedCount} noted items`}
            />
            <Button
              title="Discard"
              variant="ghost"
              size="sm"
              onPress={() => void handleDiscardDraft()}
              accessibilityLabel="Discard saved examination draft"
            />
          </View>
        </Card>
      ) : null}

      {/* Default View Mode Segmented Control */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Examination Style"
          subtitle={
            settings.defaultExamenView === "checklist"
              ? "Browse by section with quick search and category jump chips."
              : "Reflect unhurriedly on one question at a time."
          }
        />
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Default examination view mode"
          style={[
            styles.segmentedTrack,
            {
              backgroundColor: colors.bgSurfaceSubtle,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Pressable
            accessibilityRole="radio"
            accessibilityLabel="Checklist view"
            accessibilityState={{
              selected: settings.defaultExamenView === "checklist",
            }}
            onPress={() => handleSelectViewMode("checklist")}
            style={({ pressed }) => [
              styles.segmentedOption,
              settings.kidModeEnabled ? styles.kidTouchTarget : null,
              settings.defaultExamenView === "checklist"
                ? {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderInteractive,
                  }
                : {
                    backgroundColor: "transparent",
                    borderColor: "transparent",
                  },
              { opacity: pressed ? 0.78 : 1 },
            ]}
          >
            <LayoutList
              size={17}
              color={
                settings.defaultExamenView === "checklist"
                  ? colors.accentPrimary
                  : colors.textSecondary
              }
              strokeWidth={2.1}
            />
            <Text
              style={[
                type.bodyStrong,
                {
                  color:
                    settings.defaultExamenView === "checklist"
                      ? colors.textPrimary
                      : colors.textSecondary,
                },
              ]}
            >
              Checklist
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="radio"
            accessibilityLabel="Guided Cards view"
            accessibilityState={{
              selected: settings.defaultExamenView === "cards",
            }}
            onPress={() => handleSelectViewMode("cards")}
            style={({ pressed }) => [
              styles.segmentedOption,
              settings.kidModeEnabled ? styles.kidTouchTarget : null,
              settings.defaultExamenView === "cards"
                ? {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderInteractive,
                  }
                : {
                    backgroundColor: "transparent",
                    borderColor: "transparent",
                  },
              { opacity: pressed ? 0.78 : 1 },
            ]}
          >
            <Layers
              size={17}
              color={
                settings.defaultExamenView === "cards"
                  ? colors.accentPrimary
                  : colors.textSecondary
              }
              strokeWidth={2.1}
            />
            <Text
              style={[
                type.bodyStrong,
                {
                  color:
                    settings.defaultExamenView === "cards"
                      ? colors.textPrimary
                      : colors.textSecondary,
                },
              ]}
            >
              Guided Cards
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Primary Examination Presets (above the fold) */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title={settings.kidModeEnabled ? "Choose Your Guide" : "Examination Guides"}
          subtitle={
            settings.kidModeEnabled
              ? "Kid Mode hides adult examination packs automatically."
              : "All notes remain private on this device."
          }
        />

        <View style={styles.presetList}>
          {primaryPresets.map((item) => (
            <Card
              key={item.preset}
              variant={item.highlighted ? "tintedPrimary" : "default"}
              padding="md"
              onPress={() => handleStartPreset(item.preset)}
              accessibilityLabel={`${item.title}, ${item.questionCount} questions, ${item.estimatedMinutes}`}
              accessibilityHint="Opens examination session"
              style={settings.kidModeEnabled ? styles.kidPresetCard : undefined}
            >
              <View style={styles.presetRow}>
                <View
                  style={[
                    styles.presetIconMedallion,
                    {
                      backgroundColor: item.highlighted
                        ? colors.bgSurface
                        : colors.bgTintGold,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  {renderPresetIcon(item.preset, item.highlighted)}
                </View>

                <View style={styles.presetTextColumn}>
                  <View style={styles.presetTitleRow}>
                    <Text
                      style={[
                        type.cardTitle,
                        styles.presetTitle,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {item.title}
                    </Text>
                    {item.highlightBadge ? (
                      <Badge
                        label={item.highlightBadge}
                        tone={item.highlighted ? "primary" : "gold"}
                      />
                    ) : null}
                  </View>

                  <Text style={[type.subhead, { color: colors.textSecondary }]}>
                    {item.description}
                  </Text>

                  <View style={styles.presetMetaRow}>
                    <Text style={[type.caption, { color: colors.textTertiary }]}>
                      {item.questionCount}{" "}
                      {item.questionCount === 1 ? "question" : "questions"} ·{" "}
                      {item.estimatedMinutes}
                    </Text>
                    {item.footnote ? (
                      <Text style={[type.caption, { color: colors.accentPrimary }]}>
                        · {item.footnote}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View
                  style={styles.presetChevron}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  <ChevronRight
                    size={20}
                    color={colors.textTertiary}
                    strokeWidth={2.1}
                  />
                </View>
              </View>
            </Card>
          ))}
        </View>
      </View>

      {/* Collapsible Before Examination Prayer Card */}
      {beforeExamenPrayer ? (
        <Card variant="subtle" padding="md" style={styles.prayerCard}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${beforeExamenPrayer.title}, ${
              prayerExpanded ? "expanded, tap to collapse" : "collapsed, tap to read prayer"
            }`}
            accessibilityState={{ expanded: prayerExpanded }}
            onPress={() => {
              triggerHaptic("selection");
              setPrayerExpanded((prev) => !prev);
            }}
            style={({ pressed }) => [
              styles.prayerHeaderRow,
              { opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <View
              style={[
                styles.prayerIconWrap,
                {
                  backgroundColor: colors.bgTintGold,
                  borderColor: colors.borderSubtle,
                },
              ]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <BookOpen size={18} color={colors.statusGold} strokeWidth={2} />
            </View>
            <View style={styles.prayerTitleCol}>
              <Text style={[type.caption, { color: colors.statusGold }]}>
                BEFORE EXAMINATION
              </Text>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                {beforeExamenPrayer.title}
              </Text>
              {beforeExamenPrayer.subtitle ? (
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {beforeExamenPrayer.subtitle}
                </Text>
              ) : null}
            </View>
            <View style={styles.chevronTouch}>
              {prayerExpanded ? (
                <ChevronUp size={20} color={colors.textSecondary} strokeWidth={2.2} />
              ) : (
                <ChevronDown size={20} color={colors.textSecondary} strokeWidth={2.2} />
              )}
            </View>
          </Pressable>

          {prayerExpanded ? (
            <View
              style={[
                styles.prayerBodyWrap,
                { borderTopColor: colors.borderSubtle },
              ]}
            >
              <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                {beforeExamenPrayer.text}
              </Text>
              {beforeExamenPrayer.source ? (
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {beforeExamenPrayer.source}
                </Text>
              ) : null}
            </View>
          ) : null}
        </Card>
      ) : null}

      {/* Secondary Examination Guides */}
      {secondaryPresets.length > 0 ? (
        <View style={styles.secondarySection}>
          <Text
            accessibilityRole="header"
            style={[type.caption, { color: colors.textSecondary }]}
          >
            MORE EXAMINATION GUIDES
          </Text>

          <View style={styles.compactGrid}>
            {secondaryPresets.map((item) => (
              <Card
                key={item.preset}
                variant="default"
                padding="md"
                onPress={() => handleStartPreset(item.preset)}
                accessibilityLabel={`${item.title}, ${item.questionCount} questions, ${item.estimatedMinutes}${
                  item.footnote ? `, ${item.footnote}` : ""
                }`}
                accessibilityHint="Opens examination session"
                style={styles.compactTile}
              >
                <View style={styles.compactTileTop}>
                  <View
                    style={[
                      styles.compactIconMedallion,
                      {
                        backgroundColor: colors.bgTintGold,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  >
                    {renderPresetIcon(item.preset, false)}
                  </View>
                  <ChevronRight
                    size={16}
                    color={colors.textTertiary}
                    strokeWidth={2}
                  />
                </View>

                <Text
                  numberOfLines={2}
                  style={[type.bodyStrong, { color: colors.textPrimary }]}
                >
                  {item.title}
                </Text>

                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {item.questionCount}{" "}
                  {item.questionCount === 1 ? "q" : "qs"} · {item.estimatedMinutes}
                </Text>

                {item.highlightBadge ? (
                  <View style={styles.compactTileBadge}>
                    <Badge label={item.highlightBadge} tone="gold" />
                  </View>
                ) : item.footnote ? (
                  <Text
                    numberOfLines={1}
                    style={[type.caption, { color: colors.accentPrimary }]}
                  >
                    {item.footnote}
                  </Text>
                ) : null}
              </Card>
            ))}
          </View>

          {hasVocationPreset ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Customize state of life vocations in Settings"
              onPress={() => {
                triggerHaptic("selection");
                navigation.navigate("Settings");
              }}
              style={({ pressed }) => [
                styles.vocationCustomizeBtn,
                {
                  backgroundColor: pressed
                    ? colors.bgSurfaceSubtle
                    : "transparent",
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <SlidersHorizontal
                size={15}
                color={colors.accentPrimary}
                strokeWidth={2.1}
              />
              <Text style={[type.caption, { color: colors.accentPrimary }]}>
                {activeAdultVocations.length > 0
                  ? "Edit active vocations in Settings"
                  : "Select your state of life in Settings"}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Subtle link to Particular Examen & Virtue Focus (hidden in Kid Mode) */}
      {!settings.kidModeEnabled ? (
        <Card
          variant="subtle"
          padding="md"
          onPress={() => {
            triggerHaptic("selection");
            navigation.navigate("TodayTab", { screen: "Patterns" });
          }}
          accessibilityLabel="Open Particular Examen and Virtue Focus"
          accessibilityHint="Opens virtue focus and temptation patterns screen"
        >
          <View style={styles.virtueLinkRow}>
            <View
              style={[
                styles.virtueLinkIcon,
                {
                  backgroundColor: colors.bgTintPrimary,
                  borderColor: colors.borderSubtle,
                },
              ]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Compass size={18} color={colors.accentPrimary} strokeWidth={2} />
            </View>
            <View style={styles.virtueLinkTextCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Particular Examen &amp; Virtue Focus
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                Grow steadily in one virtue and note recurring patterns
              </Text>
            </View>
            <ChevronRight
              size={18}
              color={colors.textTertiary}
              strokeWidth={2.1}
            />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    gap: spacing.xs,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  titleText: {
    flexShrink: 1,
  },
  draftCard: {
    gap: spacing.md,
  },
  draftHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  draftIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  draftMetaColumn: {
    flex: 1,
    gap: 2,
  },
  draftActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  resumeButton: {
    flex: 1,
  },
  sectionBlock: {
    gap: spacing.md,
  },
  segmentedTrack: {
    flexDirection: "row",
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  segmentedOption: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  prayerCard: {
    gap: spacing.md,
  },
  prayerHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: layout.minTouchTarget,
  },
  prayerIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  prayerTitleCol: {
    flex: 1,
    gap: 2,
  },
  chevronTouch: {
    minWidth: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  prayerBodyWrap: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  presetList: {
    gap: spacing.md,
  },
  kidTouchTarget: {
    minHeight: 56,
  },
  kidPresetCard: {
    minHeight: 88,
    justifyContent: "center",
  },
  secondarySection: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  compactGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  compactTile: {
    width: "48.5%",
    minHeight: 118,
    gap: spacing.xs,
  },
  compactTileTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  compactIconMedallion: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  compactTileBadge: {
    alignSelf: "flex-start",
    marginTop: 2,
  },
  virtueLinkRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  virtueLinkIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  virtueLinkTextCol: {
    flex: 1,
    gap: 2,
  },
  presetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  presetIconMedallion: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  presetTextColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  presetTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  presetTitle: {
    flexShrink: 1,
  },
  presetMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: 2,
  },
  presetChevron: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  vocationCustomizeBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
  },
});

export default ExamineHubScreen;
