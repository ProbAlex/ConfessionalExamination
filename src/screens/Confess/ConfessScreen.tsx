import { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  useNavigation,
  type CompositeNavigationProp,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { format } from "date-fns";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Feather,
  Heart,
  HelpCircle,
  Info,
  Minus,
  Pencil,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { QuickLogSinModal } from "@/components/QuickLogSinModal";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import type {
  ConfessStackParamList,
  MainTabParamList,
  RootStackParamList,
} from "@/navigation/types";
import {
  computeConfessionElapsed,
  formatSinSentence,
  isGraveSeverity,
  parseLocalDateOrIso,
} from "@/services/domain";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";
import {
  getTraditionProfile,
  type ClassificationTone,
  type SinClassificationOption,
} from "@/traditions";
import type { AssignedPenance, SinEntry } from "@/types";

type ConfessNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<ConfessStackParamList, "ConfessHome">,
  CompositeNavigationProp<
    BottomTabNavigationProp<MainTabParamList, "ConfessTab">,
    NativeStackNavigationProp<RootStackParamList>
  >
>;

interface GroupedSinSection {
  option: SinClassificationOption;
  items: SinEntry[];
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

interface SinRowItemProps {
  sin: SinEntry;
  classification: SinClassificationOption;
  showCounts: boolean;
  showStepper: boolean;
  onEdit: (sin: SinEntry) => void;
  onDelete: (id: string) => void;
  onStepCount: (sin: SinEntry, delta: number) => void;
}

function SinRowItem({
  sin,
  classification,
  showCounts,
  showStepper,
  onEdit,
  onDelete,
  onStepCount,
}: SinRowItemProps) {
  const { colors, type } = useTheme();
  const sentence = formatSinSentence(sin, showCounts);
  const badgeTone = mapClassificationToneToBadge(classification.tone);
  const currentCount = sin.count ?? 0;
  const canDecrement = sin.count !== null && sin.count > 1;

  const renderRightActions = useCallback(
    (_progress: unknown, _translation: unknown, swipeableMethods: SwipeableMethods) => {
      const actionBg =
        colors.scheme === "light" ? colors.statusDanger : colors.bgTintDanger;
      const actionFg =
        colors.scheme === "light" ? colors.onAccentFill : colors.statusDanger;

      return (
        <View style={styles.swipeActionWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${sentence}`}
            accessibilityState={{ disabled: false }}
            onPress={() => {
              swipeableMethods.close();
              onDelete(sin.id);
            }}
            style={({ pressed }) => [
              styles.swipeDeleteButton,
              {
                backgroundColor: actionBg,
                borderColor: colors.statusDanger,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Trash2 size={18} color={actionFg} strokeWidth={2.2} />
            <Text style={[type.caption, { color: actionFg, fontWeight: "700" }]}>
              Delete
            </Text>
          </Pressable>
        </View>
      );
    },
    [colors, onDelete, sentence, sin.id, type.caption],
  );

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={44}
      overshootRight={false}
      renderRightActions={renderRightActions}
      containerStyle={styles.swipeContainer}
    >
      <View
        style={[
          styles.sinCard,
          {
            backgroundColor: colors.bgSurface,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${sentence}. ${classification.label}${
            sin.circumstances ? `. Context: ${sin.circumstances}` : ""
          }`}
          accessibilityHint="Opens editor for this confession item"
          accessibilityState={{ disabled: false }}
          onPress={() => onEdit(sin)}
          style={({ pressed }) => [
            styles.sinCardBody,
            { opacity: pressed ? 0.78 : 1 },
          ]}
        >
          <View style={styles.sinMetaRow}>
            <Badge
              label={classification.shortLabel}
              tone={badgeTone}
              icon={getSeverityIcon(classification.tone, colors)}
            />
            {sin.spokenInBooth ? (
              <Badge
                label="Spoken"
                tone="success"
                icon={
                  <Check
                    size={12}
                    color={colors.statusSuccess}
                    strokeWidth={2.5}
                  />
                }
              />
            ) : null}
            {sin.category ? (
              <Text
                numberOfLines={1}
                style={[
                  type.caption,
                  styles.sinCategoryLabel,
                  { color: colors.textTertiary },
                ]}
              >
                {sin.category}
              </Text>
            ) : null}
          </View>

          <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
            {sentence}
          </Text>

          {sin.circumstances ? (
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {sin.circumstances}
            </Text>
          ) : null}
        </Pressable>

        <View
          style={[
            styles.sinFooterBar,
            { borderTopColor: colors.borderSubtle },
          ]}
        >
          {showStepper ? (
            <View style={styles.stepperGroup}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Decrease count for ${sin.description}`}
                accessibilityState={{ disabled: !canDecrement }}
                disabled={!canDecrement}
                onPress={() => onStepCount(sin, -1)}
                style={({ pressed }) => [
                  styles.stepperButton,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                    opacity: !canDecrement ? 0.38 : pressed ? 0.72 : 1,
                  },
                ]}
              >
                <Minus size={16} color={colors.textPrimary} strokeWidth={2.2} />
              </Pressable>

              <Text
                accessibilityLabel={
                  sin.frequencyNote
                    ? `Frequency: ${sin.frequencyNote}`
                    : `Count: ${currentCount > 0 ? currentCount : 1}`
                }
                style={[
                  type.bodyStrong,
                  styles.stepperValue,
                  { color: colors.textPrimary },
                ]}
              >
                {sin.frequencyNote ? "Note" : currentCount > 0 ? currentCount : 1}
              </Text>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Increase count for ${sin.description}`}
                accessibilityState={{ disabled: false }}
                onPress={() => onStepCount(sin, 1)}
                style={({ pressed }) => [
                  styles.stepperButton,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <Plus size={16} color={colors.textPrimary} strokeWidth={2.2} />
              </Pressable>
            </View>
          ) : (
            <View />
          )}

          <View style={styles.rowActionsGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Edit ${sin.description}`}
              accessibilityState={{ disabled: false }}
              onPress={() => onEdit(sin)}
              style={({ pressed }) => [
                styles.rowIconButton,
                {
                  backgroundColor: pressed
                    ? colors.bgSurfaceSubtle
                    : "transparent",
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Pencil size={17} color={colors.textSecondary} strokeWidth={2} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${sin.description}`}
              accessibilityState={{ disabled: false }}
              onPress={() => onDelete(sin.id)}
              style={({ pressed }) => [
                styles.rowIconButton,
                {
                  backgroundColor: pressed
                    ? colors.bgTintDanger
                    : "transparent",
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Trash2 size={17} color={colors.statusDanger} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      </View>
    </ReanimatedSwipeable>
  );
}

interface PenanceRowProps {
  penance: AssignedPenance;
  onToggle: (penance: AssignedPenance) => void;
  onDelete: (id: string) => void;
}

function PenanceRow({ penance, onToggle, onDelete }: PenanceRowProps) {
  const { colors, type } = useTheme();
  const parsedDate = parseLocalDateOrIso(penance.confessionDate);
  const dateLabel = parsedDate ? format(parsedDate, "MMM d, yyyy") : null;

  return (
    <View
      style={[
        styles.penanceRow,
        {
          backgroundColor: colors.bgSurface,
          borderColor: colors.borderSubtle,
          opacity: penance.completed ? 0.76 : 1,
        },
      ]}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: penance.completed }}
        accessibilityLabel={`${penance.description}${
          penance.completed ? ", completed" : ", pending"
        }`}
        accessibilityHint="Toggles completion status"
        onPress={() => onToggle(penance)}
        style={({ pressed }) => [
          styles.penanceToggleArea,
          { opacity: pressed ? 0.72 : 1 },
        ]}
      >
        <View
          style={styles.penanceIconWrap}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {penance.completed ? (
            <CheckCircle2
              size={22}
              color={colors.statusSuccess}
              strokeWidth={2.2}
            />
          ) : (
            <Circle
              size={22}
              color={colors.borderInteractive}
              strokeWidth={2}
            />
          )}
        </View>

        <View style={styles.penanceTextCol}>
          <Text
            style={[
              type.bodyStrong,
              penance.completed ? styles.penanceCompletedText : null,
              {
                color: penance.completed
                  ? colors.textSecondary
                  : colors.textPrimary,
              },
            ]}
          >
            {penance.description}
          </Text>

          {penance.counselNotes ? (
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              {penance.counselNotes}
            </Text>
          ) : null}

          {dateLabel ? (
            <Text style={[type.caption, { color: colors.textTertiary }]}>
              {penance.completed ? `Completed · ${dateLabel}` : `Assigned · ${dateLabel}`}
            </Text>
          ) : null}
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove penance: ${penance.description}`}
        accessibilityState={{ disabled: false }}
        onPress={() => onDelete(penance.id)}
        style={({ pressed }) => [
          styles.rowIconButton,
          {
            backgroundColor: pressed ? colors.bgTintDanger : "transparent",
            opacity: pressed ? 0.72 : 1,
          },
        ]}
      >
        <Trash2 size={17} color={colors.statusDanger} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

export function ConfessScreen() {
  const navigation = useNavigation<ConfessNavigationProp>();
  const { colors, type } = useTheme();
  const {
    lastConfessionDate,
    sinList,
    penances,
    settings,
    hasUnresolvedGraveSin,
    updateSin,
    removeSinWithUndo,
    clearSinListWithUndo,
    togglePenanceComplete,
    addPenance,
    deletePenanceWithUndo,
    triggerHaptic,
  } = useAppStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSin, setEditingSin] = useState<SinEntry | null>(null);
  const [showPenanceForm, setShowPenanceForm] = useState(false);
  const [penanceInput, setPenanceInput] = useState("");
  const [counselInput, setCounselInput] = useState("");
  const [isSavingPenance, setIsSavingPenance] = useState(false);

  const profile = useMemo(
    () => getTraditionProfile(settings.tradition),
    [settings.tradition],
  );

  const elapsed = useMemo(
    () =>
      computeConfessionElapsed(
        lastConfessionDate,
        settings.confessionCadenceDays,
      ),
    [lastConfessionDate, settings.confessionCadenceDays],
  );

  const showSinCounts =
    profile.features.showSinCountPicker && !settings.kidModeEnabled;

  // Group sins by the active tradition's classifications, omitting empty groups.
  // Items logged under a different tradition's severity key are mapped safely so none disappear.
  const groupedSections = useMemo<GroupedSinSection[]>(() => {
    if (sinList.length === 0) {
      return [];
    }

    const buckets = new Map<string, SinEntry[]>();
    for (const option of profile.sinClassifications) {
      buckets.set(option.key, []);
    }

    for (const sin of sinList) {
      if (buckets.has(sin.severity)) {
        buckets.get(sin.severity)?.push(sin);
        continue;
      }

      const fallbackKey = isGraveSeverity(sin.severity)
        ? profile.defaultGraveSeverity
        : profile.defaultLightSeverity;

      if (buckets.has(fallbackKey)) {
        buckets.get(fallbackKey)?.push(sin);
      } else {
        const firstKey = profile.sinClassifications[0]?.key;
        if (firstKey) {
          buckets.get(firstKey)?.push(sin);
        }
      }
    }

    return profile.sinClassifications
      .map((option) => ({
        option,
        items: buckets.get(option.key) ?? [],
      }))
      .filter((section) => section.items.length > 0);
  }, [profile, sinList]);

  const sortedPenances = useMemo(() => {
    return [...penances].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      return b.confessionDate.localeCompare(a.confessionDate);
    });
  }, [penances]);

  const pendingPenanceCount = useMemo(
    () => penances.filter((p) => !p.completed).length,
    [penances],
  );

  const handleOpenAddModal = useCallback(() => {
    triggerHaptic("light");
    setEditingSin(null);
    setModalVisible(true);
  }, [triggerHaptic]);

  const handleOpenEditModal = useCallback(
    (sin: SinEntry) => {
      triggerHaptic("selection");
      setEditingSin(sin);
      setModalVisible(true);
    },
    [triggerHaptic],
  );

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setEditingSin(null);
  }, []);

  const handleEnterBoothMode = useCallback(() => {
    triggerHaptic("medium");
    navigation.navigate("BoothMode");
  }, [navigation, triggerHaptic]);

  const handleDeleteSin = useCallback(
    (id: string) => {
      triggerHaptic("warning");
      void removeSinWithUndo(id);
    },
    [removeSinWithUndo, triggerHaptic],
  );

  const handleStepCount = useCallback(
    (sin: SinEntry, delta: number) => {
      const baseCount = sin.count !== null && sin.count > 0 ? sin.count : 1;
      const nextCount = Math.max(1, baseCount + delta);
      if (nextCount === sin.count && !sin.frequencyNote) {
        return;
      }
      triggerHaptic("selection");
      void updateSin(sin.id, {
        count: nextCount,
        frequencyNote: undefined,
      });
    },
    [triggerHaptic, updateSin],
  );

  const handleClearList = useCallback(() => {
    triggerHaptic("warning");
    void clearSinListWithUndo();
  }, [clearSinListWithUndo, triggerHaptic]);

  const handleOpenPrayer = useCallback(
    (prayerId: string) => {
      triggerHaptic("selection");
      navigation.navigate("TodayTab", {
        screen: "Prayers",
        params: { initialPrayerId: prayerId },
      });
    },
    [navigation, triggerHaptic],
  );

  const handleBeginExamination = useCallback(() => {
    triggerHaptic("light");
    navigation.navigate("ExamineTab", { screen: "ExamineHub" });
  }, [navigation, triggerHaptic]);

  const handleTogglePenance = useCallback(
    (penance: AssignedPenance) => {
      triggerHaptic(penance.completed ? "selection" : "success");
      void togglePenanceComplete(penance.id);
    },
    [togglePenanceComplete, triggerHaptic],
  );

  const handleDeletePenance = useCallback(
    (id: string) => {
      triggerHaptic("warning");
      void deletePenanceWithUndo(id);
    },
    [deletePenanceWithUndo, triggerHaptic],
  );

  const handleAddPenance = useCallback(async () => {
    const trimmed = penanceInput.trim();
    if (!trimmed || isSavingPenance) {
      return;
    }
    setIsSavingPenance(true);
    try {
      await addPenance(trimmed, counselInput.trim() || undefined);
      triggerHaptic("success");
      setPenanceInput("");
      setCounselInput("");
      setShowPenanceForm(false);
    } finally {
      setIsSavingPenance(false);
    }
  }, [addPenance, counselInput, isSavingPenance, penanceInput, triggerHaptic]);

  const showEucharisticBanner =
    hasUnresolvedGraveSin &&
    profile.features.showEucharisticAbstentionNotice &&
    !settings.kidModeEnabled &&
    Boolean(profile.terminology.eucharisticNoticeTitle);

  const showEnumerationBanner =
    profile.features.showEnumerationFreedomBanner &&
    Boolean(profile.terminology.enumerationBannerText);

  const showPenanceSection =
    profile.features.showAssignedPenanceTracker || penances.length > 0;

  const screenTitle = settings.kidModeEnabled
    ? "My Preparation"
    : "Confession List";

  const countLabel =
    sinList.length === 1 ? "1 item" : `${sinList.length} items`;

  return (
    <Screen
      scrollable
      edges={["top", "left", "right"]}
      maxWidth={layout.maxContentWidth}
      contentPaddingBottom={spacing.xxl * 2}
    >
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          <Text
            accessibilityRole="header"
            style={[type.displayTitle, { color: colors.textPrimary }]}
          >
            {screenTitle}
          </Text>
          <Badge
            label={countLabel}
            tone={sinList.length > 0 ? "primary" : "neutral"}
          />
        </View>

        <Button
          title="Add Sin"
          variant="secondary"
          size="sm"
          icon={
            <Plus size={16} color={colors.textPrimary} strokeWidth={2.4} />
          }
          onPress={handleOpenAddModal}
          accessibilityLabel="Add sin to confession list"
          accessibilityHint="Opens quick entry form"
        />
      </View>

      {/* Hero CTA Card — Enter Booth Mode */}
      <Card variant="tintedPrimary" padding="lg" style={styles.heroCard}>
        <View style={styles.heroHeaderRow}>
          <View
            style={[
              styles.heroMedallion,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
              },
            ]}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Sparkles
              size={22}
              color={colors.accentPrimary}
              strokeWidth={1.9}
            />
          </View>

          <View style={styles.heroTitleCol}>
            <Text style={[type.caption, { color: colors.accentPrimary }]}>
              {profile.terminology.boothLabel.toUpperCase()}
            </Text>
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              {settings.kidModeEnabled
                ? "Ready for Confession"
                : "Step-by-Step Ritual & Prayers"}
            </Text>
          </View>
        </View>

        <View style={styles.heroMetaRow}>
          <View style={styles.heroMetaItem}>
            <Clock
              size={14}
              color={colors.textSecondary}
              strokeWidth={2}
              accessibilityElementsHidden
            />
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              Last confession: {elapsed.formattedSummary}
            </Text>
          </View>

          <Text style={[type.subhead, { color: colors.textSecondary }]}>
            {sinList.length > 0
              ? `${sinList.length} prepared ${
                  sinList.length === 1 ? "item" : "items"
                } ready to check off`
              : "Accessible anytime with rite dialogue & prayers"}
          </Text>
        </View>

        <Button
          title="Enter Booth Mode"
          variant="primary"
          size="lg"
          fullWidth
          icon={
            <BookOpen
              size={20}
              color={colors.onAccentFill}
              strokeWidth={2.1}
            />
          }
          onPress={handleEnterBoothMode}
          accessibilityLabel={`Enter Booth Mode for ${profile.terminology.boothLabel}`}
          accessibilityHint="Opens full-screen low-glare guide for confession"
        />
      </Card>

      {/* Contextual Pastoral Banner: Eucharistic Abstention / Preparation */}
      {showEucharisticBanner ? (
        <Card variant="tintedDanger" padding="md" style={styles.bannerCard}>
          <View style={styles.bannerHeader}>
            <ShieldAlert
              size={20}
              color={colors.statusDanger}
              strokeWidth={2.1}
              accessibilityElementsHidden
            />
            <Text
              accessibilityRole="header"
              style={[
                type.cardTitle,
                styles.bannerTitle,
                { color: colors.statusDanger },
              ]}
            >
              {profile.terminology.eucharisticNoticeTitle}
            </Text>
          </View>

          {profile.terminology.eucharisticNoticeBody ? (
            <Text style={[type.body, { color: colors.textPrimary }]}>
              {profile.terminology.eucharisticNoticeBody}
            </Text>
          ) : null}

          {profile.terminology.eucharisticNoticeRef ? (
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {profile.terminology.eucharisticNoticeRef}
            </Text>
          ) : null}

          {profile.id === "catholic" ? (
            <View style={styles.bannerLinks}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Act of Spiritual Communion prayer"
                accessibilityState={{ disabled: false }}
                onPress={() => handleOpenPrayer("catholic_spiritual_communion")}
                style={({ pressed }) => [
                  styles.bannerLinkRow,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Heart
                  size={16}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                />
                <Text
                  style={[
                    type.bodyStrong,
                    styles.bannerLinkText,
                    { color: colors.textPrimary },
                  ]}
                >
                  Act of Spiritual Communion
                </Text>
                <ChevronRight
                  size={18}
                  color={colors.textTertiary}
                  strokeWidth={2}
                />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Guide and Prayer for Perfect Contrition"
                accessibilityState={{ disabled: false }}
                onPress={() => handleOpenPrayer("catholic_perfect_contrition")}
                style={({ pressed }) => [
                  styles.bannerLinkRow,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <BookOpen
                  size={16}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                />
                <Text
                  style={[
                    type.bodyStrong,
                    styles.bannerLinkText,
                    { color: colors.textPrimary },
                  ]}
                >
                  Guide & Prayer for Perfect Contrition
                </Text>
                <ChevronRight
                  size={18}
                  color={colors.textTertiary}
                  strokeWidth={2}
                />
              </Pressable>
            </View>
          ) : profile.id === "orthodox" ? (
            <View style={styles.bannerLinks}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Prayer Before Confession"
                accessibilityState={{ disabled: false }}
                onPress={() => handleOpenPrayer("orthodox_before_confession")}
                style={({ pressed }) => [
                  styles.bannerLinkRow,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <BookOpen
                  size={16}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                />
                <Text
                  style={[
                    type.bodyStrong,
                    styles.bannerLinkText,
                    { color: colors.textPrimary },
                  ]}
                >
                  Prayer Before Confession
                </Text>
                <ChevronRight
                  size={18}
                  color={colors.textTertiary}
                  strokeWidth={2}
                />
              </Pressable>
            </View>
          ) : null}
        </Card>
      ) : null}

      {/* Contextual Pastoral Banner: Enumeration Freedom (Anglican & Lutheran) */}
      {showEnumerationBanner ? (
        <Card variant="subtle" padding="md" style={styles.bannerCard}>
          <View style={styles.bannerHeader}>
            <Info
              size={18}
              color={colors.accentPrimary}
              strokeWidth={2.1}
              accessibilityElementsHidden
            />
            <Text
              style={[
                type.prayerQuote,
                styles.bannerTitle,
                { color: colors.textPrimary },
              ]}
            >
              {profile.terminology.enumerationBannerText}
            </Text>
          </View>
          {profile.terminology.enumerationBannerRef ? (
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {profile.terminology.enumerationBannerRef}
            </Text>
          ) : null}
        </Card>
      ) : null}

      {/* Prepared Sin List */}
      {sinList.length === 0 ? (
        <Card variant="default" padding="sm">
          <EmptyState
            icon={
              <Feather
                size={26}
                color={colors.accentPrimary}
                strokeWidth={1.9}
              />
            }
            title="Your confession list is clear"
            description={
              settings.kidModeEnabled
                ? "Nothing is on your list right now. You can walk through your questions or add an item yourself."
                : "Walk through a calm Examination of Conscience or add items manually as you prepare."
            }
            actionLabel="Begin Examination"
            onAction={handleBeginExamination}
            secondaryLabel="+ Add Manually"
            onSecondaryAction={handleOpenAddModal}
          />
        </Card>
      ) : (
        <View style={styles.listSection}>
          <SectionHeader
            title="Prepared Items"
            subtitle="Tap an item to edit, or swipe left to remove."
            actionLabel="Clear List"
            onActionPress={handleClearList}
          />

          {groupedSections.map((group) => (
            <View key={group.option.key} style={styles.groupBlock}>
              <View style={styles.groupHeaderRow}>
                <Text
                  accessibilityRole="header"
                  style={[type.caption, { color: colors.textSecondary }]}
                >
                  {group.option.label.toUpperCase()}
                </Text>
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {group.items.length}
                </Text>
              </View>

              <View style={styles.groupItems}>
                {group.items.map((sin) => (
                  <SinRowItem
                    key={sin.id}
                    sin={sin}
                    classification={group.option}
                    showCounts={showSinCounts}
                    showStepper={showSinCounts && sin.phraseStyle !== "state"}
                    onEdit={handleOpenEditModal}
                    onDelete={handleDeleteSin}
                    onStepCount={handleStepCount}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Assigned Penance / Spiritual Rule Tracker */}
      {showPenanceSection ? (
        <View style={styles.penanceSection}>
          <SectionHeader
            title={profile.terminology.penanceLabel}
            subtitle={
              pendingPenanceCount > 0
                ? `${pendingPenanceCount} pending`
                : undefined
            }
            actionLabel={showPenanceForm ? "Cancel" : "+ Add"}
            onActionPress={() => {
              triggerHaptic("selection");
              setShowPenanceForm((prev) => !prev);
            }}
          />

          {profile.id === "catholic" ? (
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              Forgiveness takes effect immediately upon absolution (CCC 1449).
              Fulfill your penance with gratitude.
            </Text>
          ) : null}

          {showPenanceForm ? (
            <Card variant="default" padding="md" style={styles.penanceFormCard}>
              <View style={styles.inputField}>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {profile.terminology.penanceLabel}
                </Text>
                <TextInput
                  value={penanceInput}
                  onChangeText={setPenanceInput}
                  placeholder="e.g., One decade of the Rosary or Psalm 51"
                  placeholderTextColor={colors.textTertiary}
                  autoCorrect={false}
                  multiline
                  accessibilityLabel={profile.terminology.penanceLabel}
                  style={[
                    type.body,
                    styles.textInput,
                    {
                      color: colors.textPrimary,
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderInteractive,
                    },
                  ]}
                />
              </View>

              <View style={styles.inputField}>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Confessor&apos;s Counsel (Optional)
                </Text>
                <TextInput
                  value={counselInput}
                  onChangeText={setCounselInput}
                  placeholder="Brief encouragement or spiritual advice"
                  placeholderTextColor={colors.textTertiary}
                  autoCorrect={false}
                  multiline
                  accessibilityLabel="Confessor's counsel notes, optional"
                  style={[
                    type.body,
                    styles.textInput,
                    {
                      color: colors.textPrimary,
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                />
              </View>

              <Button
                title={`Save ${profile.terminology.penanceLabel}`}
                variant="primary"
                size="md"
                fullWidth
                disabled={penanceInput.trim().length === 0}
                loading={isSavingPenance}
                onPress={() => {
                  void handleAddPenance();
                }}
              />
            </Card>
          ) : null}

          {sortedPenances.length > 0 ? (
            <View style={styles.penanceList}>
              {sortedPenances.map((penance) => (
                <PenanceRow
                  key={penance.id}
                  penance={penance}
                  onToggle={handleTogglePenance}
                  onDelete={handleDeletePenance}
                />
              ))}
            </View>
          ) : !showPenanceForm ? (
            <Card variant="subtle" padding="md" style={styles.penanceEmptyCard}>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                {profile.terminology.penanceEmptyHint}
              </Text>
              <Button
                title={`Record ${profile.terminology.penanceLabel}`}
                variant="secondary"
                size="sm"
                icon={
                  <Plus
                    size={15}
                    color={colors.textPrimary}
                    strokeWidth={2.2}
                  />
                }
                onPress={() => {
                  triggerHaptic("selection");
                  setShowPenanceForm(true);
                }}
                style={styles.penanceEmptyBtn}
              />
            </Card>
          ) : null}
        </View>
      ) : null}

      <QuickLogSinModal
        visible={modalVisible}
        editingSin={editingSin}
        onClose={handleCloseModal}
      />
    </Screen>
  );
}

export default ConfessScreen;

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  headerTitleGroup: {
    flex: 1,
    gap: spacing.xs,
    alignItems: "flex-start",
  },
  heroCard: {
    gap: spacing.md,
  },
  heroHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  heroMedallion: {
    width: 48,
    height: 48,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  heroTitleCol: {
    flex: 1,
    gap: 2,
  },
  heroMetaRow: {
    gap: spacing.xs,
  },
  heroMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  bannerCard: {
    gap: spacing.sm,
  },
  bannerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  bannerTitle: {
    flex: 1,
  },
  bannerLinks: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  bannerLinkRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  bannerLinkText: {
    flex: 1,
  },
  listSection: {
    gap: spacing.md,
  },
  groupBlock: {
    gap: spacing.sm,
  },
  groupHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
  },
  groupItems: {
    gap: spacing.sm,
  },
  swipeContainer: {
    borderRadius: radii.lg,
    overflow: "hidden",
  },
  swipeActionWrap: {
    justifyContent: "center",
    paddingLeft: spacing.sm,
  },
  swipeDeleteButton: {
    flex: 1,
    minWidth: 82,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  sinCard: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  sinCardBody: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  sinMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  sinCategoryLabel: {
    flexShrink: 1,
  },
  sinFooterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  stepperGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  stepperButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValue: {
    minWidth: 36,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  rowActionsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  rowIconButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  penanceSection: {
    gap: spacing.md,
  },
  penanceFormCard: {
    gap: spacing.md,
  },
  inputField: {
    gap: spacing.xs,
  },
  textInput: {
    minHeight: 52,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    textAlignVertical: "top",
  },
  penanceList: {
    gap: spacing.sm,
  },
  penanceRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingRight: spacing.xs,
  },
  penanceToggleArea: {
    flex: 1,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
  },
  penanceIconWrap: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  penanceTextCol: {
    flex: 1,
    gap: 2,
  },
  penanceCompletedText: {
    textDecorationLine: "line-through",
  },
  penanceEmptyCard: {
    gap: spacing.md,
    alignItems: "flex-start",
  },
  penanceEmptyBtn: {
    alignSelf: "flex-start",
  },
});
