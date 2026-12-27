import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { format } from "date-fns";
import {
  BookOpen,
  ChevronRight,
  CloudRain,
  Compass,
  Eye,
  Flame,
  Heart,
  Minus,
  Plus,
  ScrollText,
  Search,
  Share2,
  Sun,
  Target,
  Users,
  X,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import type { JournalStackParamList } from "@/navigation/types";
import {
  JOURNAL_MODE_LABELS,
  exportJournalFile,
  journalEntryPreview,
  parseLocalDateOrIso,
} from "@/services/domain";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";
import type { ConsolationState, JournalEntry, JournalMode } from "@/types";

type JournalFilterKey = "all" | JournalMode | "consolation" | "desolation";

interface FilterChipOption {
  key: JournalFilterKey;
  label: string;
}

const CORE_JOURNAL_MODES: readonly JournalMode[] = [
  "examen",
  "lectio_divina",
  "ignatian_discernment",
  "spiritual_direction",
];

const ALL_JOURNAL_MODES: readonly JournalMode[] = [
  "examen",
  "lectio_divina",
  "ignatian_discernment",
  "spiritual_direction",
  "particular_examen",
  "mental_prayer",
  "salesian_bouquet",
  "nepsis_watchfulness",
];

const MODE_SHORT_LABELS: Record<JournalMode, string> = {
  examen: "Daily Examen",
  ignatian_discernment: "Discernment",
  spiritual_direction: "Direction",
  lectio_divina: "Lectio Divina",
  mental_prayer: "Mental Prayer",
  particular_examen: "Particular Examen",
  salesian_bouquet: "Spiritual Bouquet",
  nepsis_watchfulness: "Watchfulness",
};

function isJournalModeFilter(key: JournalFilterKey): key is JournalMode {
  return key !== "all" && key !== "consolation" && key !== "desolation";
}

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

function formatEntryDate(isoDate: string): string {
  const parsed = parseLocalDateOrIso(isoDate);
  if (!parsed) {
    return isoDate;
  }
  return format(parsed, "EEE, MMM d, yyyy · h:mm a");
}

function entryMatchesQuery(entry: JournalEntry, normalizedQuery: string): boolean {
  if (!normalizedQuery) {
    return true;
  }
  const haystackParts: string[] = [
    entry.title ?? "",
    entry.directorGuidance ?? "",
    formatEntryDate(entry.date),
    JOURNAL_MODE_LABELS[entry.mode] ?? entry.mode,
    MODE_SHORT_LABELS[entry.mode] ?? "",
    entry.mood ?? "",
    ...Object.values(entry.sections ?? {}),
  ];
  return haystackParts.join(" ").toLowerCase().includes(normalizedQuery);
}

export function JournalScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<JournalStackParamList, "JournalHome">>();
  const { colors, type } = useTheme();
  const { journalEntries, settings, triggerHaptic, showToast } = useAppStore();
  const effectiveProfile = useEffectiveProfile();
  const tabBarHeight = useSafeBottomTabBarHeight();
  const isKidMode = settings.kidModeEnabled;

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<JournalFilterKey>("all");
  const [isExporting, setIsExporting] = useState(false);

  const visibleBaseEntries = useMemo(
    () =>
      isKidMode
        ? journalEntries.filter((entry) => entry.mode === "examen")
        : journalEntries,
    [isKidMode, journalEntries],
  );

  const filterChips = useMemo<FilterChipOption[]>(() => {
    if (isKidMode) {
      return [
        { key: "all", label: "All" },
        { key: "examen", label: "Daily Reflection" },
      ];
    }

    const modeSet = new Set<JournalMode>();
    const orderedModes: JournalMode[] = [];

    const addMode = (mode: JournalMode) => {
      if (!modeSet.has(mode)) {
        modeSet.add(mode);
        orderedModes.push(mode);
      }
    };

    // Prioritize active charism's modes first, then 4 core Catholic modes, then all remaining Catholic modes
    for (const mode of effectiveProfile.spirituality?.journalModesAdded ?? []) {
      addMode(mode);
    }
    for (const mode of CORE_JOURNAL_MODES) {
      addMode(mode);
    }
    for (const mode of ALL_JOURNAL_MODES) {
      addMode(mode);
    }

    return [
      { key: "all", label: "All" },
      ...orderedModes.map((mode) => ({
        key: mode,
        label: MODE_SHORT_LABELS[mode],
      })),
      { key: "consolation", label: "Consolation" },
      { key: "desolation", label: "Desolation" },
    ];
  }, [effectiveProfile.spirituality?.journalModesAdded, isKidMode]);

  const validFilterKeys = useMemo(
    () => new Set<JournalFilterKey>(filterChips.map((chip) => chip.key)),
    [filterChips],
  );

  useEffect(() => {
    if (!validFilterKeys.has(activeFilter)) {
      setActiveFilter("all");
    }
  }, [activeFilter, validFilterKeys]);

  const effectiveFilter: JournalFilterKey = validFilterKeys.has(activeFilter)
    ? activeFilter
    : "all";

  const filteredEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return visibleBaseEntries.filter((entry) => {
      if (effectiveFilter === "consolation") {
        if (entry.mood !== "consolation") {
          return false;
        }
      } else if (effectiveFilter === "desolation") {
        if (entry.mood !== "desolation") {
          return false;
        }
      } else if (isJournalModeFilter(effectiveFilter)) {
        if (entry.mode !== effectiveFilter) {
          return false;
        }
      }
      return entryMatchesQuery(entry, normalizedQuery);
    });
  }, [effectiveFilter, searchQuery, visibleBaseEntries]);

  const handleComposeNew = useCallback(() => {
    triggerHaptic("light");
    const initialMode: JournalMode = isKidMode
      ? "examen"
      : effectiveFilter === "consolation" || effectiveFilter === "desolation"
        ? "ignatian_discernment"
        : isJournalModeFilter(effectiveFilter)
          ? effectiveFilter
          : "examen";
    navigation.navigate("JournalEditor", { initialMode });
  }, [effectiveFilter, isKidMode, navigation, triggerHaptic]);

  const handleExportJournal = useCallback(async () => {
    if (isExporting || journalEntries.length === 0) {
      return;
    }
    triggerHaptic("light");
    setIsExporting(true);
    try {
      const result = await exportJournalFile(journalEntries);
      if (result.ok) {
        showToast(
          Platform.OS === "web"
            ? "Journal downloaded as Markdown"
            : "Journal exported",
        );
      } else {
        showToast(result.reason ?? "Could not export journal");
      }
    } finally {
      setIsExporting(false);
    }
  }, [isExporting, journalEntries, showToast, triggerHaptic]);

  const handleClearSearchAndFilters = useCallback(() => {
    triggerHaptic("selection");
    setSearchQuery("");
    setActiveFilter("all");
  }, [triggerHaptic]);

  const handleWriteExamen = useCallback(() => {
    triggerHaptic("light");
    navigation.navigate("JournalEditor", { initialMode: "examen" });
  }, [navigation, triggerHaptic]);

  const handleSelectEntry = useCallback(
    (entryId: string) => {
      triggerHaptic("selection");
      navigation.navigate("JournalDetail", { entryId });
    },
    [navigation, triggerHaptic],
  );

  const handleSelectFilter = useCallback(
    (key: JournalFilterKey) => {
      triggerHaptic("selection");
      setActiveFilter(key);
    },
    [triggerHaptic],
  );

  const renderChipIcon = useCallback(
    (key: JournalFilterKey, isSelected: boolean) => {
      const iconColor = isSelected ? colors.onAccentFill : colors.textSecondary;
      if (key === "consolation") {
        return <Sun size={14} color={iconColor} strokeWidth={2.1} />;
      }
      if (key === "desolation") {
        return <CloudRain size={14} color={iconColor} strokeWidth={2.1} />;
      }
      return null;
    },
    [colors.onAccentFill, colors.textSecondary],
  );

  const renderEntryCard = useCallback(
    ({ item }: ListRenderItemInfo<JournalEntry>) => {
      const formattedDate = formatEntryDate(item.date);
      const modeMeta = getModeMeta(item.mode, colors);
      const moodMeta = item.mood ? getMoodMeta(item.mood, colors) : null;
      const preview = journalEntryPreview(item, 150);
      const heading = item.title?.trim();

      const accessibilitySummary = [
        heading || modeMeta.label,
        formattedDate,
        moodMeta ? moodMeta.label : null,
        preview || null,
      ]
        .filter(Boolean)
        .join(". ");

      return (
        <Card
          onPress={() => handleSelectEntry(item.id)}
          padding="md"
          accessibilityLabel={accessibilitySummary}
          accessibilityHint="Opens full journal entry"
        >
          <View style={styles.cardBody}>
            <View style={styles.cardTopRow}>
              <Text
                style={[type.caption, styles.dateText, { color: colors.textTertiary }]}
                numberOfLines={1}
              >
                {formattedDate}
              </Text>
              <ChevronRight
                size={18}
                color={colors.textTertiary}
                strokeWidth={2}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
            </View>

            <View style={styles.badgesRow}>
              <Badge label={modeMeta.label} tone={modeMeta.tone} icon={modeMeta.icon} />
              {moodMeta ? (
                <Badge label={moodMeta.label} tone={moodMeta.tone} icon={moodMeta.icon} />
              ) : null}
            </View>

            {heading ? (
              <Text
                style={[type.cardTitle, { color: colors.textPrimary }]}
                numberOfLines={2}
              >
                {heading}
              </Text>
            ) : null}

            {preview ? (
              <Text
                style={[
                  type.body,
                  { color: heading ? colors.textSecondary : colors.textPrimary },
                ]}
                numberOfLines={3}
              >
                {preview}
              </Text>
            ) : null}
          </View>
        </Card>
      );
    },
    [colors, handleSelectEntry, type],
  );

  const isFilteredEmpty =
    visibleBaseEntries.length > 0 && filteredEntries.length === 0;

  return (
    <Screen
      scrollable={false}
      edges={["top", "left", "right"]}
      keyboardAvoiding={false}
    >
      {/* Editorial Serif Header + Export & Compose Buttons */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleColumn}>
          <Text
            accessibilityRole="header"
            style={[type.screenTitle, { color: colors.textPrimary }]}
          >
            {isKidMode ? "My Journal" : "Spiritual Journal"}
          </Text>
          <Text style={[type.subhead, { color: colors.textSecondary }]}>
            {visibleBaseEntries.length === 0
              ? isKidMode
                ? "Daily Reflection"
                : effectiveProfile.terminology.journalExamenTitle
              : `${visibleBaseEntries.length} ${
                  visibleBaseEntries.length === 1 ? "reflection" : "reflections"
                } · private on this device`}
          </Text>
        </View>

        <View style={styles.headerActionsGroup}>
          {!isKidMode && journalEntries.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Export journal as Markdown"
              accessibilityHint="Exports all journal reflections privately from this device"
              accessibilityState={{ disabled: isExporting, busy: isExporting }}
              disabled={isExporting}
              onPress={() => void handleExportJournal()}
              style={({ pressed }) => [
                styles.exportButton,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  opacity: isExporting ? 0.5 : pressed ? 0.78 : 1,
                },
              ]}
            >
              <Share2
                size={18}
                color={colors.textPrimary}
                strokeWidth={2.1}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New journal entry"
            accessibilityHint="Opens the spiritual journal editor"
            accessibilityState={{ disabled: false }}
            onPress={handleComposeNew}
            style={({ pressed }) => [
              styles.newButton,
              {
                backgroundColor: colors.accentFill,
                opacity: pressed ? 0.78 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <Plus
              size={18}
              color={colors.onAccentFill}
              strokeWidth={2.4}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            />
            <Text style={[type.bodyStrong, { color: colors.onAccentFill }]}>New</Text>
          </Pressable>
        </View>
      </View>

      {/* Search Bar */}
      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: colors.bgSurface,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <Search
          size={18}
          color={colors.textTertiary}
          strokeWidth={2}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search reflections, graces, or counsel…"
          placeholderTextColor={colors.textTertiary}
          accessibilityLabel="Search journal entries"
          returnKeyType="search"
          autoCorrect={false}
          importantForAutofill="no"
          style={[type.body, styles.searchInput, { color: colors.textPrimary }]}
        />
        {searchQuery.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            accessibilityState={{ disabled: false }}
            onPress={() => {
              triggerHaptic("selection");
              setSearchQuery("");
            }}
            style={({ pressed }) => [
              styles.clearSearchButton,
              { opacity: pressed ? 0.65 : 1 },
            ]}
          >
            <X size={18} color={colors.textSecondary} strokeWidth={2.2} />
          </Pressable>
        ) : null}
      </View>

      {/* Horizontal Scrollable Filter Chips */}
      <View style={styles.chipsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContent}
          keyboardShouldPersistTaps="handled"
        >
          {filterChips.map((chip) => {
            const isSelected = effectiveFilter === chip.key;
            const chipIcon = renderChipIcon(chip.key, isSelected);
            return (
              <Pressable
                key={chip.key}
                accessibilityRole="button"
                accessibilityLabel={chip.label}
                accessibilityState={{ selected: isSelected }}
                onPress={() => handleSelectFilter(chip.key)}
                style={({ pressed }) => [
                  styles.chip,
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
                {chipIcon}
                <Text
                  style={[
                    type.subhead,
                    styles.chipLabel,
                    {
                      color: isSelected
                        ? colors.onAccentFill
                        : colors.textSecondary,
                      fontWeight: isSelected ? "600" : "500",
                    },
                  ]}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Single Vertical FlatList with Bottom Tab-Bar Clearance */}
      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => item.id}
        renderItem={renderEntryCard}
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: tabBarHeight + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListEmptyComponent={
          <EmptyState
            icon={
              isFilteredEmpty ? (
                <Search size={28} color={colors.accentPrimary} strokeWidth={1.9} />
              ) : (
                <BookOpen size={28} color={colors.accentPrimary} strokeWidth={1.9} />
              )
            }
            title={
              isFilteredEmpty
                ? "No Matching Reflections"
                : isKidMode
                  ? "Your Reflection Journal"
                  : "Your Spiritual Journal is Quiet"
            }
            description={
              isFilteredEmpty
                ? "No entries matched your current search or filter. Clear your filters to see all reflections or start a new one."
                : isKidMode
                  ? "Take a quiet minute to thank Jesus for the good parts of your day and talk with Him about tomorrow."
                  : "Pause at day's end to trace God's quiet graces, record discernment, or note counsel from spiritual direction. Everything stays strictly on this device."
            }
            actionLabel={
              isFilteredEmpty
                ? "Clear Search & Filters"
                : isKidMode
                  ? "Write Today's Reflection"
                  : "Write Today's Examen"
            }
            onAction={
              isFilteredEmpty ? handleClearSearchAndFilters : handleWriteExamen
            }
            secondaryLabel={
              isFilteredEmpty
                ? isKidMode
                  ? "Write Today's Reflection"
                  : "Write Today's Examen"
                : undefined
            }
            onSecondaryAction={isFilteredEmpty ? handleWriteExamen : undefined}
          />
        }
      />
    </Screen>
  );
}

export default JournalScreen;

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  headerTitleColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  headerActionsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flexShrink: 0,
  },
  exportButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  newButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    flexShrink: 0,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingVertical: spacing.sm,
  },
  clearSearchButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
  },
  chipsWrapper: {
    marginBottom: spacing.md,
    marginHorizontal: -spacing.lg,
  },
  chipsContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignItems: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  chipLabel: {
    includeFontPadding: false,
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  cardBody: {
    gap: spacing.sm,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  dateText: {
    flex: 1,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
  },
});
