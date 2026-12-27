import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Bell,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe,
  Info,
  ScrollText,
  Search,
  Sparkles,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import {
  DevotionScheduleModal,
  formatDevotionScheduleSummary,
} from "@/components/DevotionScheduleModal";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import type { PrayStackParamList } from "@/navigation/types";
import { layout, radii, spacing, useTheme } from "@/theme";
import {
  getDefaultRiteForRite,
  getPrayersForRite,
  getRiteById,
  getRitesForRite,
} from "@/traditions";
import type { PrayerEntry, RiteVariant } from "@/traditions/types";
import type { BookmarkedDevotion } from "@/types";

type Props = NativeStackScreenProps<PrayStackParamList, "Prayers">;

type FilterId =
  | "all"
  | "bookmarked"
  | "contrition"
  | "litany"
  | "before_after_mass"
  | "marian"
  | "saints_angels"
  | "holy_souls"
  | "daily_blessings"
  | "confession"
  | "eastern_treasury"
  | "rite_charism";

interface FilterChipDef {
  id: FilterId;
  label: string;
  hideInKidMode?: boolean;
}

const FILTER_CHIPS: ReadonlyArray<FilterChipDef> = [
  { id: "all", label: "All" },
  { id: "bookmarked", label: "Bookmarked", hideInKidMode: true },
  { id: "contrition", label: "Acts of Contrition" },
  { id: "litany", label: "Litanies", hideInKidMode: true },
  { id: "before_after_mass", label: "Before & After Mass" },
  { id: "marian", label: "Marian" },
  { id: "saints_angels", label: "Saints & Angels" },
  { id: "holy_souls", label: "Holy Souls", hideInKidMode: true },
  { id: "daily_blessings", label: "Daily & Creeds" },
  { id: "confession", label: "Before & After Confession", hideInKidMode: true },
  { id: "eastern_treasury", label: "Eastern Catholic", hideInKidMode: true },
  { id: "rite_charism", label: "Rite & Charism", hideInKidMode: true },
];

const KID_HIDDEN_FILTER_IDS = new Set<FilterId>(
  FILTER_CHIPS.filter((c) => c.hideInKidMode).map((c) => c.id),
);

const KID_EXCLUDED_CATEGORIES = new Set<string>([
  "perfect_contrition",
  "indulgence",
  "litany",
  "holy_souls",
]);

const KID_EXCLUDED_IDS = new Set<string>([
  "mass_sacred_heart_reparation",
  "marian_stabat_mater",
  "mass_before_crucifix",
  "mass_st_thomas_before",
  "mass_st_ambrose_before",
  "mass_st_bonaventure_after",
  "byzantine_catholic_st_ephrem",
  "maronite_st_ephrem_hymn",
  "charism_dominican_aquinas",
  "charism_ignatian_suscipe",
  "daily_veni_creator",
  "daily_te_deum",
  "daily_creed_nicene",
  "saints_st_patrick_breastplate",
  "marian_my_queen_my_mother",
  "eastern_byzantine_pre_communion",
  "ordinariate_contrition_pd",
  "ordinariate_humble_access",
]);

function resolveInitialFilter(raw?: string): FilterId {
  if (!raw) {
    return "all";
  }
  switch (raw) {
    case "bookmarked":
    case "contrition":
    case "litany":
    case "before_after_mass":
    case "marian":
    case "saints_angels":
    case "holy_souls":
    case "daily_blessings":
    case "eastern_treasury":
      return raw;
    case "confession":
    case "before_confession":
    case "after_confession":
    case "before_examen":
    case "perfect_contrition":
      return "confession";
    case "rite_charism":
    case "rite_guide":
    case "charism":
    case "liturgical":
    case "devotional":
    case "indulgence":
      return "rite_charism";
    default:
      return "all";
  }
}

function getCategoryLabel(prayer: PrayerEntry): string {
  switch (prayer.category) {
    case "contrition":
      return "Contrition";
    case "before_examen":
      return "Before Examen";
    case "before_confession":
      return "Before Confession";
    case "after_confession":
      return "After Confession";
    case "before_after_mass":
      return "Mass & Eucharist";
    case "litany":
      return "Litany";
    case "marian":
      return "Marian";
    case "saints_angels":
      return "Saints & Angels";
    case "holy_souls":
      return "Holy Souls";
    case "daily_blessings":
      return "Daily & Creeds";
    case "eastern_treasury":
      return "Eastern Catholic";
    case "charism":
      return "Charism";
    case "indulgence":
      return "Indulgence";
    case "perfect_contrition":
      return "Perfect Contrition";
    default:
      return "Devotional";
  }
}

function extractCccTag(prayer: PrayerEntry): string | null {
  const hay = `${prayer.source ?? ""} ${prayer.rubricNote ?? ""} ${prayer.subtitle ?? ""}`;
  const cccMatch = hay.match(/CCC\s*§§?\s*\d+(?:[–-]\d+)?/i);
  if (cccMatch) {
    return cccMatch[0].replace(/\s+/g, " ");
  }
  const enchMatch = hay.match(/Enchiridion[^,;)·]*/i);
  if (enchMatch) {
    return enchMatch[0].trim();
  }
  return null;
}

function matchesFilter(prayer: PrayerEntry, filter: FilterId, bookmarkedIds: Set<string>): boolean {
  switch (filter) {
    case "all":
      return true;
    case "bookmarked":
      return bookmarkedIds.has(prayer.id);
    case "contrition":
      return prayer.category === "contrition";
    case "litany":
      return prayer.category === "litany";
    case "before_after_mass":
      return (
        prayer.category === "before_after_mass" ||
        prayer.id === "catholic_spiritual_communion" ||
        prayer.id === "ordinariate_humble_access"
      );
    case "marian":
      return prayer.category === "marian";
    case "saints_angels":
      return prayer.category === "saints_angels";
    case "holy_souls":
      return prayer.category === "holy_souls";
    case "daily_blessings":
      return prayer.category === "daily_blessings";
    case "confession":
      return (
        prayer.category === "before_confession" ||
        prayer.category === "after_confession" ||
        prayer.category === "before_examen" ||
        prayer.category === "perfect_contrition"
      );
    case "eastern_treasury":
      return (
        prayer.category === "eastern_treasury" ||
        Boolean(
          prayer.rites?.some(
            (r) =>
              r === "byzantine_catholic" ||
              r === "maronite" ||
              r === "syro_malabar",
          ),
        )
      );
    case "rite_charism":
      return (
        prayer.category === "charism" ||
        prayer.category === "devotional" ||
        prayer.category === "indulgence" ||
        Boolean(prayer.rites && prayer.rites.length > 0)
      );
  }
}

export function PrayersScreen({ route }: Props) {
  const { colors, type } = useTheme();
  const {
    settings,
    updateSettings,
    bookmarkedDevotions,
    triggerHaptic,
    showToast,
  } = useAppStore();
  const effectiveProfile = useEffectiveProfile();

  const touchMinHeight = settings.kidModeEnabled ? 56 : layout.minTouchTarget;

  const initialPrayerId = route.params?.initialPrayerId;
  const initialCategory = route.params?.initialCategory;

  const [activeFilter, setActiveFilter] = useState<FilterId>(() =>
    resolveInitialFilter(initialCategory),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    if (initialPrayerId) {
      return { [initialPrayerId]: true };
    }
    return {};
  });
  const [parallelVisibleMap, setParallelVisibleMap] = useState<
    Record<string, boolean>
  >({});
  const [riteGuideExpanded, setRiteGuideExpanded] = useState<boolean>(
    () => resolveInitialFilter(initialCategory) === "rite_charism",
  );
  const [bookmarkTarget, setBookmarkTarget] = useState<{
    prayer: PrayerEntry;
    defaultReminderOn: boolean;
  } | null>(null);

  const listRef = useRef<FlatList<PrayerEntry>>(null);
  const scrolledToInitialRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialCategory) {
      const next = resolveInitialFilter(initialCategory);
      setActiveFilter(next);
      if (next === "rite_charism") {
        setRiteGuideExpanded(true);
      }
    }
  }, [initialCategory]);

  useEffect(() => {
    if (initialPrayerId) {
      setActiveFilter("all");
      setSearchQuery("");
      setExpandedMap((prev) => ({ ...prev, [initialPrayerId]: true }));
      scrolledToInitialRef.current = null;
    }
  }, [initialPrayerId]);

  const ritePrayers = useMemo(() => {
    const raw = getPrayersForRite(settings.riteId, settings.spiritualityId);
    if (!settings.kidModeEnabled) {
      return raw;
    }
    const kidSafe = raw.filter(
      (prayer) =>
        prayer.isKidFriendly ||
        (!KID_EXCLUDED_CATEGORIES.has(prayer.category) &&
          !KID_EXCLUDED_IDS.has(prayer.id)),
    );
    return [...kidSafe].sort((a, b) => {
      const aKid = a.isKidFriendly ? 1 : 0;
      const bKid = b.isKidFriendly ? 1 : 0;
      return bKid - aKid;
    });
  }, [settings.riteId, settings.spiritualityId, settings.kidModeEnabled]);

  const bookmarksByTargetId = useMemo(() => {
    const map = new Map<string, BookmarkedDevotion>();
    for (const item of bookmarkedDevotions) {
      if (item.kind === "prayer") {
        map.set(item.targetId, item);
      }
    }
    return map;
  }, [bookmarkedDevotions]);

  const bookmarkedPrayerIds = useMemo(
    () => new Set<string>(bookmarksByTargetId.keys()),
    [bookmarksByTargetId],
  );

  const bookmarkedCountInList = useMemo(
    () => ritePrayers.filter((p) => bookmarksByTargetId.has(p.id)).length,
    [ritePrayers, bookmarksByTargetId],
  );

  const visibleChips = useMemo(
    () =>
      FILTER_CHIPS.filter((chip) =>
        settings.kidModeEnabled ? !chip.hideInKidMode : true,
      ),
    [settings.kidModeEnabled],
  );

  useEffect(() => {
    if (settings.kidModeEnabled && KID_HIDDEN_FILTER_IDS.has(activeFilter)) {
      setActiveFilter("all");
    }
  }, [settings.kidModeEnabled, activeFilter]);

  const filteredPrayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ritePrayers.filter((prayer) => {
      if (!matchesFilter(prayer, activeFilter, bookmarkedPrayerIds)) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = [
        prayer.title,
        prayer.subtitle,
        prayer.text,
        prayer.parallelText,
        prayer.source,
        prayer.rubricNote,
        getCategoryLabel(prayer),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [ritePrayers, activeFilter, bookmarkedPrayerIds, searchQuery]);

  // If an initialPrayerId is passed and hidden by the active filter, show all so user lands on it cleanly.
  useEffect(() => {
    if (!initialPrayerId) {
      return;
    }
    const existsInPool = ritePrayers.some((p) => p.id === initialPrayerId);
    const existsInFiltered = filteredPrayers.some(
      (p) => p.id === initialPrayerId,
    );
    if (existsInPool && !existsInFiltered && activeFilter !== "all") {
      setActiveFilter("all");
    }
  }, [initialPrayerId, ritePrayers, filteredPrayers, activeFilter]);

  useEffect(() => {
    if (!initialPrayerId || scrolledToInitialRef.current === initialPrayerId) {
      return;
    }
    const idx = filteredPrayers.findIndex((p) => p.id === initialPrayerId);
    if (idx < 0) {
      return;
    }
    scrolledToInitialRef.current = initialPrayerId;
    const timer = setTimeout(() => {
      try {
        listRef.current?.scrollToIndex({
          index: idx,
          animated: true,
          viewPosition: 0.1,
        });
      } catch {
        // Safe fallback handled by onScrollToIndexFailed
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [initialPrayerId, filteredPrayers]);

  const activeRiteGuide: RiteVariant = useMemo(() => {
    if (settings.kidModeEnabled) {
      const candidates = getRitesForRite(settings.riteId);
      const kidRite = candidates.find((r) => r.isKidFriendly);
      if (kidRite) {
        return kidRite;
      }
    }
    return (
      getRiteById(settings.riteVariantId) ??
      getDefaultRiteForRite(settings.riteId)
    );
  }, [settings.riteId, settings.riteVariantId, settings.kidModeEnabled]);

  const autoExpandSearch =
    searchQuery.trim().length > 0 && filteredPrayers.length <= 3;

  const toggleExpanded = useCallback(
    (id: string) => {
      triggerHaptic("selection");
      setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
    },
    [triggerHaptic],
  );

  const isParallelShown = useCallback(
    (prayerId: string): boolean => {
      if (parallelVisibleMap[prayerId] !== undefined) {
        return parallelVisibleMap[prayerId];
      }
      return settings.calendarConfig.showParallelLiturgicalText;
    },
    [parallelVisibleMap, settings.calendarConfig.showParallelLiturgicalText],
  );

  const toggleParallel = useCallback(
    (prayerId: string) => {
      triggerHaptic("selection");
      setParallelVisibleMap((prev) => ({
        ...prev,
        [prayerId]: !(
          prev[prayerId] ?? settings.calendarConfig.showParallelLiturgicalText
        ),
      }));
    },
    [settings.calendarConfig.showParallelLiturgicalText, triggerHaptic],
  );

  const handleSetDefaultContrition = useCallback(
    async (prayer: PrayerEntry) => {
      await updateSettings({ actOfContritionId: prayer.id });
      triggerHaptic("success");
      showToast(`Default Act of Contrition: ${prayer.title}`);
    },
    [updateSettings, triggerHaptic, showToast],
  );

  const showRiteGuideCard =
    searchQuery.trim().length === 0 &&
    (activeFilter === "all" || activeFilter === "rite_charism");

  const renderPrayerCard = useCallback(
    ({ item: prayer }: { item: PrayerEntry }) => {
      const isExpanded = Boolean(expandedMap[prayer.id] || autoExpandSearch);
      const isDefaultContrition =
        prayer.category === "contrition" &&
        settings.actOfContritionId === prayer.id;
      const bookmarkItem = bookmarksByTargetId.get(prayer.id);
      const isBookmarked = Boolean(bookmarkItem);
      const hasSchedule = Boolean(
        bookmarkItem?.schedule?.enabled &&
          bookmarkItem.schedule.frequency !== "none",
      );
      const parallelLabel =
        prayer.parallelLabel ??
        effectiveProfile.rite.parallelLanguageLabel ??
        "Latin / Traditional Text";
      const showingParallel = Boolean(
        prayer.parallelText && isParallelShown(prayer.id),
      );
      const cccTag = extractCccTag(prayer);

      return (
        <View style={styles.cardWrap}>
          <Card
            variant={
              initialPrayerId === prayer.id ? "tintedPrimary" : "default"
            }
            padding="sm"
          >
            <View style={styles.cardHeaderContainer}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${prayer.title}${
                  prayer.subtitle ? `. ${prayer.subtitle}` : ""
                }`}
                accessibilityState={{ expanded: isExpanded }}
                onPress={() => toggleExpanded(prayer.id)}
                style={({ pressed }) => [
                  styles.prayerHeaderMain,
                  {
                    minHeight: touchMinHeight,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                <View style={styles.headerTextCol}>
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    {prayer.title}
                  </Text>

                  {prayer.subtitle ? (
                    <Text
                      style={[type.caption, { color: colors.textSecondary }]}
                      numberOfLines={isExpanded ? undefined : 1}
                    >
                      {prayer.subtitle}
                    </Text>
                  ) : null}

                  <View style={styles.badgeLine}>
                    <Badge label={getCategoryLabel(prayer)} tone="neutral" />
                    {cccTag ? <Badge label={cccTag} tone="primary" /> : null}
                    {isDefaultContrition ? (
                      <Badge
                        label="Booth Default"
                        tone="gold"
                        icon={
                          <CheckCircle2
                            size={12}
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
                </View>

                <View style={styles.chevronWrap}>
                  {isExpanded ? (
                    <ChevronUp
                      size={19}
                      color={colors.textSecondary}
                      strokeWidth={2.2}
                    />
                  ) : (
                    <ChevronDown
                      size={19}
                      color={colors.textSecondary}
                      strokeWidth={2.2}
                    />
                  )}
                </View>
              </Pressable>

              {!settings.kidModeEnabled ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isBookmarked
                      ? `Manage bookmark and schedule for ${prayer.title}`
                      : `Bookmark and schedule ${prayer.title}`
                  }
                  onPress={() => {
                    triggerHaptic("selection");
                    setBookmarkTarget({
                      prayer,
                      defaultReminderOn: false,
                    });
                  }}
                  style={({ pressed }) => [
                    styles.bookmarkBtn,
                    {
                      minWidth: touchMinHeight,
                      minHeight: touchMinHeight,
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <Bookmark
                    size={20}
                    color={
                      isBookmarked ? colors.accentPrimary : colors.textTertiary
                    }
                    fill={isBookmarked ? colors.accentPrimary : "none"}
                    strokeWidth={2.1}
                  />
                  {hasSchedule ? (
                    <View
                      style={[
                        styles.bellDot,
                        {
                          backgroundColor: colors.statusGold,
                          borderColor: colors.bgSurface,
                        },
                      ]}
                    />
                  ) : null}
                </Pressable>
              ) : null}
            </View>

            {/* Tappable Reminder / Cadence Edit Pill (sibling outside header toggle) */}
            {!settings.kidModeEnabled && hasSchedule && bookmarkItem?.schedule ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Edit reminder schedule for ${prayer.title}: ${formatDevotionScheduleSummary(
                  bookmarkItem.schedule,
                )}`}
                onPress={() => {
                  triggerHaptic("selection");
                  setBookmarkTarget({
                    prayer,
                    defaultReminderOn: true,
                  });
                }}
                style={({ pressed }) => [
                  styles.scheduleEditPill,
                  {
                    backgroundColor: colors.bgTintGold,
                    borderColor: colors.statusGold,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Bell
                  size={14}
                  color={colors.statusGold}
                  strokeWidth={2.2}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    type.caption,
                    styles.scheduleEditText,
                    { color: colors.statusGold, fontWeight: "700" },
                  ]}
                >
                  {formatDevotionScheduleSummary(bookmarkItem.schedule)} · Edit
                </Text>
              </Pressable>
            ) : null}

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
                    accessibilityLabel={`Toggle ${parallelLabel} for ${prayer.title}`}
                    accessibilityState={{ checked: showingParallel }}
                    onPress={() => toggleParallel(prayer.id)}
                    style={({ pressed }) => [
                      styles.parallelToggle,
                      {
                        minHeight: touchMinHeight,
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
                        : `Show ${parallelLabel}`}
                    </Text>
                  </Pressable>
                ) : null}

                <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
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
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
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

                {/* Explicit Bookmark & Reminder Action inside expanded card (Adult Mode only) */}
                {!settings.kidModeEnabled ? (
                  <View style={styles.expandedActionsRow}>
                    <Button
                      title={
                        isBookmarked
                          ? "Edit Reminder & Bookmark"
                          : "Bookmark & Set Reminder"
                      }
                      variant={hasSchedule ? "gold" : "secondary"}
                      size="sm"
                      icon={
                        <Bell
                          size={15}
                          color={
                            hasSchedule
                              ? colors.statusGold
                              : colors.accentPrimary
                          }
                          strokeWidth={2.2}
                        />
                      }
                      onPress={() => {
                        triggerHaptic("selection");
                        setBookmarkTarget({
                          prayer,
                          defaultReminderOn: true,
                        });
                      }}
                    />
                  </View>
                ) : null}

                {prayer.category === "contrition" ? (
                  <View style={styles.contritionAction}>
                    {isDefaultContrition ? (
                      <View
                        style={[
                          styles.selectedDefaultRow,
                          { minHeight: touchMinHeight },
                        ]}
                      >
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
        </View>
      );
    },
    [
      autoExpandSearch,
      bookmarksByTargetId,
      colors,
      effectiveProfile.rite.parallelLanguageLabel,
      expandedMap,
      handleSetDefaultContrition,
      initialPrayerId,
      isParallelShown,
      settings.actOfContritionId,
      settings.kidModeEnabled,
      toggleExpanded,
      toggleParallel,
      touchMinHeight,
      triggerHaptic,
      type,
    ],
  );

  const renderHeader = (
    <View style={styles.listHeader}>
      {/* Compact Intro Banner */}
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
                  label="Kid-Friendly Treasury"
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
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {settings.kidModeEnabled
                ? "Tap any prayer to read along with Jesus and your family."
                : "Tap any prayer to read in serif print, or bookmark to schedule gentle reminders."}
            </Text>
          </View>
        </View>
      </Card>

      {/* Search Bar */}
      <View
        style={[
          styles.searchBar,
          {
            minHeight: touchMinHeight,
            backgroundColor: colors.bgSurface,
            borderColor: searchQuery
              ? colors.accentPrimary
              : colors.borderInteractive,
          },
        ]}
      >
        <Search size={18} color={colors.textTertiary} strokeWidth={2.1} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={
            settings.kidModeEnabled
              ? "Search prayers or saints..."
              : "Search prayers, Latin, CCC, saints..."
          }
          placeholderTextColor={colors.textTertiary}
          accessibilityLabel="Search Catholic prayers"
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          style={[styles.searchInput, type.body, { color: colors.textPrimary }]}
        />
        {searchQuery.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => {
              triggerHaptic("selection");
              setSearchQuery("");
            }}
            style={[
              styles.clearBtn,
              { minWidth: touchMinHeight, minHeight: touchMinHeight },
            ]}
          >
            <X size={18} color={colors.textSecondary} strokeWidth={2.2} />
          </Pressable>
        ) : null}
      </View>

      {/* Horizontal Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {visibleChips.map((chip) => {
          const active = activeFilter === chip.id;
          const isBookmarkedChip = chip.id === "bookmarked";
          return (
            <Pressable
              key={chip.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={
                isBookmarkedChip
                  ? `Bookmarked prayers, ${bookmarkedCountInList} saved`
                  : chip.label
              }
              onPress={() => {
                triggerHaptic("selection");
                setActiveFilter(chip.id);
                if (chip.id === "rite_charism") {
                  setRiteGuideExpanded(true);
                }
              }}
              style={({ pressed }) => [
                styles.filterChip,
                {
                  minHeight: touchMinHeight,
                  backgroundColor: active
                    ? colors.accentFill
                    : colors.bgSurface,
                  borderColor: active
                    ? colors.accentFill
                    : colors.borderSubtle,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              {isBookmarkedChip ? (
                <Bookmark
                  size={14}
                  color={active ? colors.onAccentFill : colors.accentPrimary}
                  fill={active ? colors.onAccentFill : "none"}
                  strokeWidth={2.2}
                />
              ) : null}
              <Text
                style={[
                  type.subhead,
                  {
                    color: active ? colors.onAccentFill : colors.textPrimary,
                    fontWeight: active ? "700" : "600",
                  },
                ]}
              >
                {chip.label}
              </Text>
              {isBookmarkedChip ? (
                <View
                  style={[
                    styles.countPill,
                    {
                      backgroundColor: active
                        ? colors.onAccentFill
                        : colors.bgTintPrimary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      type.caption,
                      {
                        color: active
                          ? colors.accentFill
                          : colors.accentPrimary,
                        fontWeight: "700",
                        fontSize: 11,
                      },
                    ]}
                  >
                    {bookmarkedCountInList}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Collapsible Confession Rite Guide Card */}
      {showRiteGuideCard ? (
        <Card variant="subtle" padding="sm">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle Confession Rite Guide"
            accessibilityState={{ expanded: riteGuideExpanded }}
            onPress={() => {
              triggerHaptic("selection");
              setRiteGuideExpanded((prev) => !prev);
            }}
            style={({ pressed }) => [
              styles.riteGuideHeader,
              { minHeight: touchMinHeight, opacity: pressed ? 0.78 : 1 },
            ]}
          >
            <ScrollText
              size={18}
              color={colors.accentPrimary}
              strokeWidth={2.1}
            />
            <View style={styles.flexCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Confession Rite Guide
              </Text>
              <Text style={[type.caption, { color: colors.textSecondary }]}>
                {activeRiteGuide.title}
              </Text>
            </View>
            {riteGuideExpanded ? (
              <ChevronUp
                size={18}
                color={colors.textSecondary}
                strokeWidth={2.2}
              />
            ) : (
              <ChevronDown
                size={18}
                color={colors.textSecondary}
                strokeWidth={2.2}
              />
            )}
          </Pressable>

          {riteGuideExpanded ? (
            <View
              style={[
                styles.riteGuideBody,
                { borderTopColor: colors.borderSubtle },
              ]}
            >
              {activeRiteGuide.openingNote ? (
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {activeRiteGuide.openingNote}
                </Text>
              ) : null}
              {activeRiteGuide.steps.map((step, idx) => (
                <View
                  key={step.id}
                  style={[
                    styles.riteStepRow,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <View style={styles.badgeLine}>
                    <Badge label={`${idx + 1}`} tone="neutral" />
                    <Badge
                      label={
                        step.speaker === "penitent"
                          ? "You"
                          : step.speaker === "confessor"
                            ? effectiveProfile.terminology.confessorTitle
                            : step.speaker === "both"
                              ? "Together"
                              : "Rubric"
                      }
                      tone={step.speaker === "penitent" ? "primary" : "gold"}
                    />
                  </View>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {step.title}
                  </Text>
                  {step.rubric ? (
                    <Text
                      style={[type.caption, { color: colors.textSecondary }]}
                    >
                      {step.rubric}
                    </Text>
                  ) : null}
                  <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                    {step.text.replace(
                      "{{ELAPSED_PHRASE}}",
                      "since my last confession",
                    )}
                  </Text>
                  {step.responseText ? (
                    <Text
                      style={[
                        type.prayerQuote,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Response: {step.responseText}
                    </Text>
                  ) : null}
                </View>
              ))}
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Source: {activeRiteGuide.source}
              </Text>
            </View>
          ) : null}
        </Card>
      ) : null}

      {/* Result Count Bar */}
      <View style={styles.countRow}>
        <Text style={[type.caption, { color: colors.textTertiary }]}>
          {filteredPrayers.length}{" "}
          {filteredPrayers.length === 1 ? "prayer" : "prayers"}
          {searchQuery.trim()
            ? ` matching "${searchQuery.trim()}"`
            : activeFilter === "all"
              ? ` in your ${effectiveProfile.rite.shortName} treasury`
              : ""}
        </Text>
        {autoExpandSearch ? (
          <Text
            style={[
              type.caption,
              { color: colors.accentPrimary, fontWeight: "600" },
            ]}
          >
            Auto-expanded
          </Text>
        ) : null}
      </View>
    </View>
  );

  const renderEmpty = (
    <Card variant="subtle" padding="lg">
      <View style={styles.emptyCol}>
        {activeFilter === "bookmarked" && searchQuery.trim().length === 0 ? (
          <>
            <Bookmark
              size={28}
              color={colors.textTertiary}
              strokeWidth={1.8}
            />
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              No bookmarked prayers yet
            </Text>
            <Text
              style={[
                type.subhead,
                styles.emptyCopy,
                { color: colors.textSecondary },
              ]}
            >
              Tap the bookmark icon on any prayer to save it here and set
              optional daily, weekly, or monthly reminders.
            </Text>
            <Button
              title="Browse All Prayers"
              variant="secondary"
              size="sm"
              onPress={() => {
                triggerHaptic("selection");
                setActiveFilter("all");
                setSearchQuery("");
              }}
            />
          </>
        ) : (
          <>
            <Search size={28} color={colors.textTertiary} strokeWidth={1.8} />
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              No matching prayers found
            </Text>
            <Text
              style={[
                type.subhead,
                styles.emptyCopy,
                { color: colors.textSecondary },
              ]}
            >
              Try a shorter word, a saint’s name, or clear your search to view
              available prayers.
            </Text>
            <Button
              title={
                activeFilter === "bookmarked"
                  ? "Clear Search"
                  : "Clear Search & Filters"
              }
              variant="secondary"
              size="sm"
              onPress={() => {
                triggerHaptic("selection");
                setSearchQuery("");
                if (activeFilter !== "bookmarked") {
                  setActiveFilter("all");
                }
              }}
            />
          </>
        )}
      </View>
    </Card>
  );

  return (
    <Screen scrollable={false}>
      <FlatList
        ref={listRef}
        data={filteredPrayers}
        extraData={{
          bookmarksByTargetId,
          expandedMap,
          parallelVisibleMap,
          actOfContritionId: settings.actOfContritionId,
        }}
        keyExtractor={(item) => item.id}
        renderItem={renderPrayerCard}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        onScrollToIndexFailed={(info) => {
          listRef.current?.scrollToOffset({
            offset: Math.max(0, info.averageItemLength * info.index),
            animated: false,
          });
          setTimeout(() => {
            try {
              listRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
                viewPosition: 0.1,
              });
            } catch {
              // Offset scroll already brought target near viewport
            }
          }, 150);
        }}
      />

      {!settings.kidModeEnabled && bookmarkTarget ? (
        <DevotionScheduleModal
          visible={Boolean(bookmarkTarget)}
          onClose={() => setBookmarkTarget(null)}
          kind="prayer"
          targetId={bookmarkTarget.prayer.id}
          title={bookmarkTarget.prayer.title}
          subtitle={bookmarkTarget.prayer.subtitle}
          defaultReminderOn={bookmarkTarget.defaultReminderOn}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  listHeader: {
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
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
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
  },
  clearBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  chipsScroll: {
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  countPill: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  riteGuideHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  riteGuideBody: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  riteStepRow: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  countRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
  },
  cardWrap: {
    marginBottom: spacing.xs,
  },
  cardHeaderContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 2,
  },
  prayerHeaderMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  headerTextCol: {
    flex: 1,
    gap: 4,
  },
  badgeLine: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: 2,
  },
  chevronWrap: {
    minWidth: 28,
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  bookmarkBtn: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bellDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  scheduleEditPill: {
    marginTop: spacing.xs,
    marginHorizontal: spacing.xs,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    alignSelf: "flex-start",
  },
  scheduleEditText: {
    flexShrink: 1,
  },
  expandedActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
    paddingTop: spacing.xs,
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
  },
  emptyCol: {
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyCopy: {
    textAlign: "center",
  },
});
