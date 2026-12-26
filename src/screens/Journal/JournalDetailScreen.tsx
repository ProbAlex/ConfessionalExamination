import React, { useCallback, useLayoutEffect, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { format } from "date-fns";
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CloudRain,
  Compass,
  Eye,
  Flame,
  Heart,
  MessageSquareQuote,
  Minus,
  Pencil,
  ScrollText,
  Sun,
  Target,
  Trash2,
  Users,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import type { JournalStackParamList } from "@/navigation/types";
import {
  JOURNAL_MODE_LABELS,
  getOrderedJournalSections,
  parseLocalDateOrIso,
} from "@/services/domain";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";
import type { ConsolationState, JournalMode } from "@/types";

const EDITORIAL_SECTION_LABELS: Record<string, string> = {
  gratitude: "Gratitude",
  petition: "Petition for Light",
  review: "Review of the Day",
  sorrow: "Sorrow & Forgiveness",
  renewal: "Renewal & Tomorrow",
  topic: "Matter of Discernment",
  movements: "Movements of the Spirit",
  freedom: "Interior Freedom & Attachments",
  guidance: "Director's Guidance",
  response: "Response / Perseverance",
  questions: "Topics to Bring",
  takeaways: "Key Graces & Movements",
  commitments: "Director's Counsel & Next Steps",
  note: "Reflection",
};

function useSafeBottomTabBarHeight(): number {
  try {
    return useBottomTabBarHeight();
  } catch {
    return 0;
  }
}

function getModeMeta(
  mode: JournalMode,
  colors: ColorPalette,
): { label: string; tone: BadgeTone; icon: React.ReactNode } {
  switch (mode) {
    case "examen":
      return {
        label: JOURNAL_MODE_LABELS.examen,
        tone: "primary",
        icon: <BookOpen size={13} color={colors.accentPrimary} strokeWidth={2.1} />,
      };
    case "ignatian_discernment":
      return {
        label: JOURNAL_MODE_LABELS.ignatian_discernment,
        tone: "gold",
        icon: <Compass size={13} color={colors.statusGold} strokeWidth={2.1} />,
      };
    case "spiritual_direction":
      return {
        label: JOURNAL_MODE_LABELS.spiritual_direction,
        tone: "neutral",
        icon: <Users size={13} color={colors.textSecondary} strokeWidth={2.1} />,
      };
    case "lectio_divina":
      return {
        label: JOURNAL_MODE_LABELS.lectio_divina,
        tone: "primary",
        icon: <ScrollText size={13} color={colors.accentPrimary} strokeWidth={2.1} />,
      };
    case "mental_prayer":
      return {
        label: JOURNAL_MODE_LABELS.mental_prayer,
        tone: "gold",
        icon: <Flame size={13} color={colors.statusGold} strokeWidth={2.1} />,
      };
    case "particular_examen":
      return {
        label: JOURNAL_MODE_LABELS.particular_examen,
        tone: "primary",
        icon: <Target size={13} color={colors.accentPrimary} strokeWidth={2.1} />,
      };
    case "salesian_bouquet":
      return {
        label: JOURNAL_MODE_LABELS.salesian_bouquet,
        tone: "success",
        icon: <Heart size={13} color={colors.statusSuccess} strokeWidth={2.1} />,
      };
    case "nepsis_watchfulness":
      return {
        label: JOURNAL_MODE_LABELS.nepsis_watchfulness,
        tone: "gold",
        icon: <Eye size={13} color={colors.statusGold} strokeWidth={2.1} />,
      };
  }
}

function getMoodMeta(
  mood: ConsolationState,
  colors: ColorPalette,
): { label: string; tone: BadgeTone; icon: React.ReactNode } {
  switch (mood) {
    case "consolation":
      return {
        label: "Consolation",
        tone: "success",
        icon: <Sun size={13} color={colors.statusSuccess} strokeWidth={2.1} />,
      };
    case "desolation":
      return {
        label: "Desolation",
        tone: "warning",
        icon: <CloudRain size={13} color={colors.statusWarning} strokeWidth={2.1} />,
      };
    case "neutral":
      return {
        label: "Neutral",
        tone: "neutral",
        icon: <Minus size={13} color={colors.textSecondary} strokeWidth={2.1} />,
      };
  }
}

function formatFullDate(isoDate: string): string {
  const parsed = parseLocalDateOrIso(isoDate);
  if (!parsed) {
    return isoDate;
  }
  return format(parsed, "EEEE, MMMM d, yyyy · h:mm a");
}

export function JournalDetailScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<JournalStackParamList, "JournalDetail">>();
  const route = useRoute<RouteProp<JournalStackParamList, "JournalDetail">>();
  const { colors, type } = useTheme();
  const { journalEntries, deleteJournalEntryWithUndo, triggerHaptic } =
    useAppStore();
  const effectiveProfile = useEffectiveProfile();
  const tabBarHeight = useSafeBottomTabBarHeight();

  const entry = useMemo(
    () => journalEntries.find((item) => item.id === route.params.entryId),
    [journalEntries, route.params.entryId],
  );

  const handleBack = useCallback(() => {
    triggerHaptic("selection");
    navigation.goBack();
  }, [navigation, triggerHaptic]);

  const handleEdit = useCallback(() => {
    if (!entry) {
      return;
    }
    triggerHaptic("light");
    navigation.navigate("JournalEditor", { entryId: entry.id });
  }, [entry, navigation, triggerHaptic]);

  const handleDelete = useCallback(() => {
    if (!entry) {
      return;
    }
    triggerHaptic("warning");
    void deleteJournalEntryWithUndo(entry.id);
    navigation.goBack();
  }, [deleteJournalEntryWithUndo, entry, navigation, triggerHaptic]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: entry
        ? () => (
            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit journal entry"
                accessibilityState={{ disabled: false }}
                onPress={handleEdit}
                style={({ pressed }) => [
                  styles.actionButton,
                  {
                    backgroundColor: pressed
                      ? colors.bgSurfaceSubtle
                      : "transparent",
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Pencil
                  size={16}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
                <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                  Edit
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete journal entry"
                accessibilityState={{ disabled: false }}
                onPress={handleDelete}
                style={({ pressed }) => [
                  styles.actionButton,
                  {
                    backgroundColor: pressed ? colors.bgTintDanger : "transparent",
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Trash2
                  size={16}
                  color={colors.statusDanger}
                  strokeWidth={2.1}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
                <Text style={[type.bodyStrong, { color: colors.statusDanger }]}>
                  Delete
                </Text>
              </Pressable>
            </View>
          )
        : undefined,
    });
  }, [colors, entry, handleDelete, handleEdit, navigation, type.bodyStrong]);

  if (!entry) {
    return (
      <Screen
        scrollable={false}
        edges={["left", "right"]}
        keyboardAvoiding={false}
      >
        <View style={styles.emptyWrap}>
          <EmptyState
            icon={<BookOpen size={28} color={colors.accentPrimary} strokeWidth={1.9} />}
            title="Reflection Unavailable"
            description="This journal entry could not be found or has been removed."
            actionLabel="Back to Journal"
            onAction={handleBack}
          />
        </View>
      </Screen>
    );
  }

  const modeMeta = getModeMeta(entry.mode, colors);
  const moodMeta = entry.mood ? getMoodMeta(entry.mood, colors) : null;
  const orderedSections = getOrderedJournalSections(entry);

  // Strictly prevent v1's duplicate Director's Guidance rendering:
  // never show standalone directorGuidance if it already appears in sections.
  const trimmedGuidance = entry.directorGuidance?.trim() ?? "";
  const guidanceAlreadyInSections =
    trimmedGuidance.length > 0 &&
    orderedSections.some(
      (section) =>
        section.key === "guidance" ||
        section.value.trim().toLowerCase() === trimmedGuidance.toLowerCase(),
    );
  const showStandaloneGuidance =
    trimmedGuidance.length > 0 && !guidanceAlreadyInSections;

  const fallbackHeading =
    entry.mode === "examen"
      ? effectiveProfile.terminology.journalExamenTitle
      : JOURNAL_MODE_LABELS[entry.mode];

  const displayTitle = entry.title?.trim() || fallbackHeading;

  const updatedLabel =
    entry.updatedAt && entry.updatedAt !== entry.date
      ? (() => {
          const parsedUpdated = parseLocalDateOrIso(entry.updatedAt);
          return parsedUpdated
            ? `Edited ${format(parsedUpdated, "MMM d, yyyy · h:mm a")}`
            : null;
        })()
      : null;

  return (
    <Screen
      scrollable={true}
      edges={["left", "right"]}
      keyboardAvoiding={false}
      contentPaddingBottom={tabBarHeight + spacing.xxl}
    >
      {/* Editorial Entry Header */}
      <View style={styles.editorialHeader}>
        <View style={styles.dateRow}>
          <Calendar
            size={15}
            color={colors.textTertiary}
            strokeWidth={2}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
          <Text style={[type.subhead, { color: colors.textTertiary, flex: 1 }]}>
            {formatFullDate(entry.date)}
          </Text>
        </View>

        <Text
          accessibilityRole="header"
          style={[type.displayTitle, { color: colors.textPrimary }]}
        >
          {displayTitle}
        </Text>

        <View style={styles.badgesRow}>
          <Badge label={modeMeta.label} tone={modeMeta.tone} icon={modeMeta.icon} />
          {moodMeta ? (
            <Badge label={moodMeta.label} tone={moodMeta.tone} icon={moodMeta.icon} />
          ) : null}
          {entry.followsDirectionSession ? (
            <Badge
              label="Follows Spiritual Direction"
              tone="neutral"
              icon={<Users size={13} color={colors.textSecondary} strokeWidth={2.1} />}
            />
          ) : null}
        </View>

        {updatedLabel ? (
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            {updatedLabel}
          </Text>
        ) : null}
      </View>

      {/* Reassuring Rule 5 Note when revisiting a Desolation reflection */}
      {entry.mode === "ignatian_discernment" && entry.mood === "desolation" ? (
        <Card
          variant="tintedGold"
          padding="md"
          style={{ borderColor: colors.statusGold }}
        >
          <View style={styles.rule5Row}>
            <AlertTriangle
              size={18}
              color={colors.statusGold}
              strokeWidth={2.2}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            />
            <View style={styles.rule5Copy}>
              <Text style={[type.bodyStrong, { color: colors.statusGold }]}>
                St. Ignatius's Rule 5 (SpEx §318)
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                In time of desolation, remain steady in prior resolutions made in
                consolation; spiritual dryness is not mortal sin (Rule 9, SpEx §322).
              </Text>
            </View>
          </View>
        </Card>
      ) : null}

      {/* Ordered Non-Empty Sections (Each Rendered Cleanly Once) */}
      {orderedSections.length > 0 ? (
        <View style={styles.sectionsStack}>
          {orderedSections.map((section) => {
            const label = EDITORIAL_SECTION_LABELS[section.key] ?? section.label;
            return (
              <Card key={section.key} variant="default" padding="md">
                <View style={styles.sectionBlock}>
                  <Text
                    accessibilityRole="header"
                    style={[type.sectionHeader, { color: colors.accentPrimary }]}
                  >
                    {label}
                  </Text>
                  <Text
                    selectable
                    style={[type.body, styles.sectionBody, { color: colors.textPrimary }]}
                  >
                    {section.value}
                  </Text>
                </View>
              </Card>
            );
          })}
        </View>
      ) : null}

      {/* Standalone Director's Guidance (Only if Not Already Rendered in Sections) */}
      {showStandaloneGuidance ? (
        <Card variant="subtle" padding="md">
          <View style={styles.sectionBlock}>
            <View style={styles.guidanceHeader}>
              <MessageSquareQuote
                size={16}
                color={colors.accentPrimary}
                strokeWidth={2.1}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
              <Text
                accessibilityRole="header"
                style={[type.sectionHeader, { color: colors.accentPrimary }]}
              >
                Director's Guidance
              </Text>
            </View>
            <Text
              selectable
              style={[type.body, styles.sectionBody, { color: colors.textPrimary }]}
            >
              {trimmedGuidance}
            </Text>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

export default JournalDetailScreen;

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
  },
  editorialHeader: {
    gap: spacing.sm,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
  },
  rule5Row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  rule5Copy: {
    flex: 1,
    gap: spacing.xs,
  },
  sectionsStack: {
    gap: spacing.md,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  guidanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  sectionBody: {
    lineHeight: 24,
  },
});
