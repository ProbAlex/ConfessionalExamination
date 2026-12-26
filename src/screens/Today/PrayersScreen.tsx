import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe,
  Info,
  Sparkles,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import type { PrayStackParamList } from "@/navigation/types";
import { layout, radii, spacing, useTheme } from "@/theme";
import { getPrayersForRite } from "@/traditions";
import type { PrayerEntry } from "@/traditions/types";

type Props = NativeStackScreenProps<PrayStackParamList, "Prayers">;

interface PrayerGroupDefinition {
  id: string;
  title: string;
  match: (prayer: PrayerEntry) => boolean;
}

export function PrayersScreen({ route }: Props) {
  const { colors, type } = useTheme();
  const { settings, updateSettings, triggerHaptic, showToast } = useAppStore();
  const effectiveProfile = useEffectiveProfile();

  const initialPrayerId = route.params?.initialPrayerId;

  const ritePrayers = useMemo(() => {
    const raw = getPrayersForRite(settings.riteId, settings.spiritualityId);
    const filtered = settings.kidModeEnabled
      ? raw.filter(
          (prayer) =>
            prayer.category !== "perfect_contrition" &&
            prayer.category !== "indulgence",
        )
      : raw;

    if (!settings.kidModeEnabled) {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      const aKid = a.isKidFriendly ? 1 : 0;
      const bKid = b.isKidFriendly ? 1 : 0;
      return bKid - aKid;
    });
  }, [settings.riteId, settings.spiritualityId, settings.kidModeEnabled]);

  const groups = useMemo(() => {
    const definitions: PrayerGroupDefinition[] = [
      {
        id: "contrition",
        title: "Acts of Contrition",
        match: (p) => p.category === "contrition",
      },
      {
        id: "before_examen",
        title: "Before Examination",
        match: (p) => p.category === "before_examen",
      },
      {
        id: "before_after",
        title: "Before & After Confession",
        match: (p) =>
          p.category === "before_confession" || p.category === "after_confession",
      },
      {
        id: "spiritual_communion_perfect",
        title: "Spiritual Communion & Perfect Contrition",
        match: (p) =>
          p.category === "perfect_contrition" ||
          p.id === "catholic_spiritual_communion",
      },
      {
        id: "charism_devotions",
        title: "Charism & Traditional Devotions",
        match: (p) =>
          p.category === "charism" ||
          (p.category === "devotional" &&
            p.id !== "catholic_spiritual_communion"),
      },
      {
        id: "indulgence",
        title: "Indulgence Prayers",
        match: (p) => p.category === "indulgence",
      },
    ];

    return definitions
      .map((def) => ({
        id: def.id,
        title: def.title,
        items: ritePrayers.filter(def.match),
      }))
      .filter((group) => group.items.length > 0);
  }, [ritePrayers]);

  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    if (initialPrayerId) {
      return { [initialPrayerId]: true };
    }
    return { [settings.actOfContritionId]: true };
  });

  const [parallelVisibleMap, setParallelVisibleMap] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    if (initialPrayerId) {
      setExpandedMap((prev) => ({ ...prev, [initialPrayerId]: true }));
    }
  }, [initialPrayerId]);

  const toggleExpanded = (id: string) => {
    triggerHaptic("selection");
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isParallelShown = (prayerId: string): boolean => {
    if (parallelVisibleMap[prayerId] !== undefined) {
      return parallelVisibleMap[prayerId];
    }
    return settings.calendarConfig.showParallelLiturgicalText;
  };

  const toggleParallel = (prayerId: string) => {
    triggerHaptic("selection");
    setParallelVisibleMap((prev) => ({
      ...prev,
      [prayerId]: !(
        prev[prayerId] ?? settings.calendarConfig.showParallelLiturgicalText
      ),
    }));
  };

  const handleSetDefaultContrition = async (prayer: PrayerEntry) => {
    await updateSettings({ actOfContritionId: prayer.id });
    triggerHaptic("success");
    showToast(`Default Act of Contrition: ${prayer.title}`);
  };

  return (
    <Screen contentPaddingBottom={spacing.xxl}>
      {/* Rite & Charism Header Note */}
      <Card variant="subtle" padding="md">
        <View style={styles.introRow}>
          <BookOpen
            size={20}
            color={colors.accentPrimary}
            strokeWidth={2}
            style={styles.topIcon}
          />
          <View style={styles.flexCol}>
            <View style={styles.introBadges}>
              <Badge label={effectiveProfile.rite.shortName} tone="primary" />
              {effectiveProfile.spirituality ? (
                <Badge
                  label={`${effectiveProfile.spirituality.shortName} Charism`}
                  tone="gold"
                />
              ) : null}
              {settings.kidModeEnabled ? (
                <Badge
                  label="Kid-Friendly First"
                  tone="success"
                  icon={
                    <Sparkles
                      size={13}
                      color={colors.statusSuccess}
                      strokeWidth={2.2}
                    />
                  }
                />
              ) : null}
            </View>
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              Tap any prayer below to read in calm, large-print serif typography. Choose
              your preferred Act of Contrition for Booth Mode.
            </Text>
          </View>
        </View>
      </Card>

      {groups.map((group) => (
        <View key={group.id} style={styles.groupSection}>
          <SectionHeader title={group.title} />

          <View style={styles.prayerStack}>
            {group.items.map((prayer) => {
              const isExpanded = Boolean(expandedMap[prayer.id]);
              const isDefaultContrition =
                prayer.category === "contrition" &&
                settings.actOfContritionId === prayer.id;
              const parallelLabel =
                prayer.parallelLabel ??
                effectiveProfile.rite.parallelLanguageLabel ??
                "Original Text";
              const showingParallel = Boolean(
                prayer.parallelText && isParallelShown(prayer.id),
              );

              return (
                <Card
                  key={prayer.id}
                  variant={
                    initialPrayerId === prayer.id ? "tintedPrimary" : "default"
                  }
                  padding="sm"
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${prayer.title}${
                      prayer.subtitle ? `. ${prayer.subtitle}` : ""
                    }`}
                    accessibilityState={{ expanded: isExpanded }}
                    onPress={() => toggleExpanded(prayer.id)}
                    style={({ pressed }) => [
                      styles.prayerHeader,
                      { opacity: pressed ? 0.78 : 1 },
                    ]}
                  >
                    <View style={styles.headerTextCol}>
                      <View style={styles.titleBadgeRow}>
                        <Text
                          style={[type.cardTitle, { color: colors.textPrimary }]}
                        >
                          {prayer.title}
                        </Text>
                      </View>

                      {prayer.subtitle ? (
                        <Text
                          style={[type.subhead, { color: colors.textSecondary }]}
                        >
                          {prayer.subtitle}
                        </Text>
                      ) : null}

                      {isDefaultContrition ||
                      prayer.isKidFriendly ||
                      Boolean(prayer.parallelText) ? (
                        <View style={styles.badgeLine}>
                          {isDefaultContrition ? (
                            <Badge
                              label="Default in Booth Mode"
                              tone="gold"
                              icon={
                                <CheckCircle2
                                  size={13}
                                  color={colors.statusGold}
                                  strokeWidth={2.2}
                                />
                              }
                            />
                          ) : null}
                          {prayer.isKidFriendly ? (
                            <Badge label="Kid-Friendly" tone="success" />
                          ) : null}
                          {prayer.parallelText ? (
                            <Badge label={parallelLabel} tone="neutral" />
                          ) : null}
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.chevronWrap}>
                      {isExpanded ? (
                        <ChevronUp
                          size={20}
                          color={colors.textSecondary}
                          strokeWidth={2.2}
                        />
                      ) : (
                        <ChevronDown
                          size={20}
                          color={colors.textSecondary}
                          strokeWidth={2.2}
                        />
                      )}
                    </View>
                  </Pressable>

                  {isExpanded ? (
                    <View
                      style={[
                        styles.expandedBody,
                        { borderTopColor: colors.borderSubtle },
                      ]}
                    >
                      {prayer.rubricNote ? (
                        <View
                          style={[
                            styles.rubricBox,
                            {
                              backgroundColor: colors.bgSurfaceSubtle,
                              borderColor: colors.borderSubtle,
                            },
                          ]}
                        >
                          <Info
                            size={16}
                            color={colors.accentPrimary}
                            strokeWidth={2.2}
                            style={styles.topIcon}
                          />
                          <Text
                            style={[
                              type.subhead,
                              styles.flexCol,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {prayer.rubricNote}
                          </Text>
                        </View>
                      ) : null}

                      {prayer.parallelText ? (
                        <Pressable
                          accessibilityRole="switch"
                          accessibilityLabel={`Toggle ${parallelLabel} parallel text for ${prayer.title}`}
                          accessibilityState={{ checked: showingParallel }}
                          onPress={() => toggleParallel(prayer.id)}
                          style={({ pressed }) => [
                            styles.parallelToggle,
                            {
                              backgroundColor: showingParallel
                                ? colors.bgTintPrimary
                                : colors.bgSurfaceSubtle,
                              borderColor: showingParallel
                                ? colors.accentPrimary
                                : colors.borderSubtle,
                              opacity: pressed ? 0.78 : 1,
                            },
                          ]}
                        >
                          <Globe
                            size={15}
                            color={
                              showingParallel
                                ? colors.accentPrimary
                                : colors.textSecondary
                            }
                            strokeWidth={2.2}
                          />
                          <Text
                            style={[
                              type.caption,
                              {
                                color: showingParallel
                                  ? colors.accentPrimary
                                  : colors.textSecondary,
                                fontWeight: "700",
                              },
                            ]}
                          >
                            {showingParallel
                              ? `Hide ${parallelLabel}`
                              : `Show Parallel ${parallelLabel}`}
                          </Text>
                        </Pressable>
                      ) : null}

                      <Text
                        style={[type.prayerBody, { color: colors.textPrimary }]}
                      >
                        {prayer.text}
                      </Text>

                      {showingParallel && prayer.parallelText ? (
                        <View
                          style={[
                            styles.parallelBox,
                            {
                              backgroundColor: colors.bgSurfaceSubtle,
                              borderColor: colors.borderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              type.caption,
                              { color: colors.textTertiary, fontWeight: "700" },
                            ]}
                          >
                            {parallelLabel.toUpperCase()}
                          </Text>
                          <Text
                            style={[
                              type.prayerQuote,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {prayer.parallelText}
                          </Text>
                        </View>
                      ) : null}

                      {prayer.source ? (
                        <Text
                          style={[type.caption, { color: colors.textTertiary }]}
                        >
                          Source: {prayer.source}
                        </Text>
                      ) : null}

                      {prayer.copyrightNotice ? (
                        <View
                          style={[
                            styles.copyrightBox,
                            {
                              backgroundColor: colors.bgSurfaceSubtle,
                              borderColor: colors.borderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={[type.caption, { color: colors.textTertiary }]}
                          >
                            {prayer.copyrightNotice}
                          </Text>
                        </View>
                      ) : null}

                      {prayer.category === "contrition" ? (
                        <View style={styles.contritionAction}>
                          {isDefaultContrition ? (
                            <View style={styles.selectedDefaultRow}>
                              <CheckCircle2
                                size={17}
                                color={colors.statusSuccess}
                                strokeWidth={2.2}
                              />
                              <Text
                                style={[
                                  type.subhead,
                                  {
                                    color: colors.statusSuccess,
                                    fontWeight: "600",
                                  },
                                ]}
                              >
                                Selected as your default in Booth Mode
                              </Text>
                            </View>
                          ) : (
                            <Button
                              title="Set as Default in Booth Mode"
                              variant="secondary"
                              size="sm"
                              onPress={() => {
                                void handleSetDefaultContrition(prayer);
                              }}
                            />
                          )}
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                </Card>
              );
            })}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  introRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  topIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  flexCol: {
    flex: 1,
    gap: spacing.xs,
  },
  introBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  groupSection: {
    gap: spacing.sm,
  },
  prayerStack: {
    gap: spacing.sm,
  },
  prayerHeader: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  headerTextCol: {
    flex: 1,
    gap: 4,
  },
  titleBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  badgeLine: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: 2,
  },
  chevronWrap: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  expandedBody: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  rubricBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  parallelToggle: {
    minHeight: layout.minTouchTarget,
    alignSelf: "flex-start",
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
    gap: spacing.xs,
  },
  copyrightBox: {
    padding: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  contritionAction: {
    paddingTop: spacing.xs,
    alignItems: "flex-start",
  },
  selectedDefaultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: layout.minTouchTarget,
  },
});
