import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Sparkles,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import type { TodayStackParamList } from "@/navigation/types";
import { layout, radii, spacing, useTheme } from "@/theme";
import { getPrayersForTradition, getTraditionProfile } from "@/traditions";
import type { PrayerCategory, PrayerEntry } from "@/traditions/types";

type Props = NativeStackScreenProps<TodayStackParamList, "Prayers">;

interface PrayerGroupDefinition {
  id: string;
  title: string;
  categories: readonly PrayerCategory[];
}

export function PrayersScreen({ route }: Props) {
  const { colors, type } = useTheme();
  const { settings, updateSettings, triggerHaptic, showToast } = useAppStore();

  const initialPrayerId = route.params?.initialPrayerId;
  const profile = useMemo(
    () => getTraditionProfile(settings.tradition),
    [settings.tradition],
  );

  const traditionPrayers = useMemo(() => {
    const list = getPrayersForTradition(settings.tradition);
    if (!settings.kidModeEnabled) {
      return list;
    }
    return [...list].sort((a, b) => {
      const aKid = a.isKidFriendly ? 1 : 0;
      const bKid = b.isKidFriendly ? 1 : 0;
      return bKid - aKid;
    });
  }, [settings.tradition, settings.kidModeEnabled]);

  const groups = useMemo(() => {
    const devotionalGroupTitle =
      settings.tradition === "catholic"
        ? "Spiritual Communion & Perfect Contrition"
        : "Devotional & Assurance Prayers";

    const definitions: PrayerGroupDefinition[] = [
      {
        id: "contrition",
        title: "Acts of Contrition",
        categories: ["contrition"],
      },
      {
        id: "before_examen",
        title: "Before Examination",
        categories: ["before_examen"],
      },
      {
        id: "before_after",
        title: "Before & After Confession",
        categories: ["before_confession", "after_confession"],
      },
      {
        id: "devotional_perfect",
        title: devotionalGroupTitle,
        categories: ["devotional", "perfect_contrition"],
      },
      {
        id: "indulgence",
        title: "Indulgence Prayers",
        categories: ["indulgence"],
      },
    ];

    return definitions
      .map((def) => {
        const items = traditionPrayers.filter((prayer) =>
          def.categories.includes(prayer.category),
        );
        return { ...def, items };
      })
      .filter((group) => group.items.length > 0);
  }, [settings.tradition, traditionPrayers]);

  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    if (initialPrayerId) {
      return { [initialPrayerId]: true };
    }
    return { [settings.actOfContritionId]: true };
  });

  useEffect(() => {
    if (initialPrayerId) {
      setExpandedMap((prev) => ({ ...prev, [initialPrayerId]: true }));
    }
  }, [initialPrayerId]);

  const toggleExpanded = (id: string) => {
    triggerHaptic("selection");
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSetDefaultContrition = async (prayer: PrayerEntry) => {
    await updateSettings({ actOfContritionId: prayer.id });
    triggerHaptic("success");
    showToast(`Default Act of Contrition: ${prayer.title}`);
  };

  return (
    <Screen contentPaddingBottom={spacing.xxl}>
      {/* Tradition Header Note */}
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
              <Badge label={profile.name} tone="primary" />
              {settings.kidModeEnabled ? (
                <Badge
                  label="Kid-Friendly First"
                  tone="gold"
                  icon={<Sparkles size={13} color={colors.statusGold} strokeWidth={2.2} />}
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
                        <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                          {prayer.title}
                        </Text>
                      </View>

                      {prayer.subtitle ? (
                        <Text style={[type.subhead, { color: colors.textSecondary }]}>
                          {prayer.subtitle}
                        </Text>
                      ) : null}

                      {isDefaultContrition || prayer.isKidFriendly ? (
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

                      <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                        {prayer.text}
                      </Text>

                      {prayer.source ? (
                        <Text style={[type.caption, { color: colors.textTertiary }]}>
                          Source: {prayer.source}
                        </Text>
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
                                  { color: colors.statusSuccess, fontWeight: "600" },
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
