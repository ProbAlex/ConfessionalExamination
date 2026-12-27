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
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  Clock,
  Feather,
  Heart,
  HelpCircle,
  History,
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
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import type {
  ConfessStackParamList,
  MainTabParamList,
  RootStackParamList,
} from "@/navigation/types";
import {
  computeConfessionElapsed,
  computeNextParishConfessionSlot,
  formatSinSentence,
  isGraveSeverity,
  parseLocalDateOrIso,
  resolvePenancePrayTarget,
  type PenancePrayTarget,
} from "@/services/domain";
import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";
import {
  getRiteProfile,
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
  kidModeEnabled: boolean;
  showCounts: boolean;
  showStepper: boolean;
  onEdit: (sin: SinEntry) => void;
  onDelete: (id: string) => void;
  onStepCount: (sin: SinEntry, delta: number) => void;
}

function SinRowItem({
  sin,
  classification,
  kidModeEnabled,
  showCounts,
  showStepper,
  onEdit,
  onDelete,
  onStepCount,
}: SinRowItemProps) {
  const { colors, type } = useTheme();
  const sentence = formatSinSentence(sin, showCounts);
  const badgeTone = kidModeEnabled
    ? "primary"
    : mapClassificationToneToBadge(classification.tone);
  const currentCount = sin.count ?? 0;
  const hasFrequencyNote = Boolean(sin.frequencyNote?.trim());
  const canDecrement = sin.count !== null && sin.count > 1;

  const renderRightActions = useCallback(
    (
      _progress: unknown,
      _translation: unknown,
      swipeableMethods: SwipeableMethods,
    ) => {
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
              label={kidModeEnabled ? "Note" : classification.shortLabel}
              tone={badgeTone}
              icon={
                kidModeEnabled
                  ? undefined
                  : getSeverityIcon(classification.tone, colors)
              }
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
            hasFrequencyNote ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Frequency: ${sin.frequencyNote}. Tap to edit`}
                accessibilityHint="Opens editor for this confession item"
                onPress={() => onEdit(sin)}
                style={({ pressed }) => [
                  styles.frequencyEditChip,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    opacity: pressed ? 0.74 : 1,
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    type.caption,
                    { color: colors.textPrimary, fontWeight: "600" },
                  ]}
                >
                  {sin.frequencyNote} · Edit
                </Text>
              </Pressable>
            ) : (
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
                  accessibilityLabel={`Count: ${currentCount > 0 ? currentCount : 1}`}
                  style={[
                    type.bodyStrong,
                    styles.stepperValue,
                    { color: colors.textPrimary },
                  ]}
                >
                  {currentCount > 0 ? currentCount : 1}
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
            )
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
  penanceLabel: string;
  kidModeEnabled: boolean;
  onToggle: (penance: AssignedPenance) => void;
  onUpdate: (
    id: string,
    patch: { description?: string; counselNotes?: string },
  ) => Promise<void>;
  onDelete: (id: string) => void;
  onPrayNow: (target: PenancePrayTarget) => void;
}

function PenanceRow({
  penance,
  penanceLabel,
  kidModeEnabled,
  onToggle,
  onUpdate,
  onDelete,
  onPrayNow,
}: PenanceRowProps) {
  const { colors, type } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [editDesc, setEditDesc] = useState(penance.description);
  const [editCounsel, setEditCounsel] = useState(penance.counselNotes ?? "");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const parsedDate = parseLocalDateOrIso(penance.confessionDate);
  const dateLabel = parsedDate ? format(parsedDate, "MMM d, yyyy") : null;
  const prayTarget = useMemo(
    () =>
      penance.completed
        ? null
        : resolvePenancePrayTarget(penance.description, kidModeEnabled),
    [kidModeEnabled, penance.completed, penance.description],
  );

  const handleOpenEdit = () => {
    setEditDesc(penance.description);
    setEditCounsel(penance.counselNotes ?? "");
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    const trimmedDesc = editDesc.trim();
    if (!trimmedDesc || isSavingEdit) {
      return;
    }
    setIsSavingEdit(true);
    try {
      await onUpdate(penance.id, {
        description: trimmedDesc,
        counselNotes: editCounsel.trim() || undefined,
      });
      setIsEditing(false);
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <View
      style={[
        styles.penanceRow,
        {
          backgroundColor: colors.bgSurface,
          borderColor: colors.borderSubtle,
          opacity: penance.completed && !isEditing ? 0.76 : 1,
        },
      ]}
    >
      {isEditing ? (
        <View style={styles.penanceEditBox}>
          <View style={styles.inputField}>
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {penanceLabel}
            </Text>
            <TextInput
              value={editDesc}
              onChangeText={setEditDesc}
              placeholder={
                kidModeEnabled
                  ? "e.g., Say 3 Hail Marys or an Our Father"
                  : "e.g., One decade of the Rosary or Psalm 51"
              }
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              importantForAutofill="no"
              multiline
              accessibilityLabel={`Edit ${penanceLabel}`}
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
              {kidModeEnabled
                ? "What Father Said (Optional)"
                : "Confessor's Counsel (Optional)"}
            </Text>
            <TextInput
              value={editCounsel}
              onChangeText={setEditCounsel}
              placeholder={
                kidModeEnabled
                  ? "Something kind Father reminded you to do"
                  : "Brief encouragement or spiritual advice"
              }
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              importantForAutofill="no"
              multiline
              accessibilityLabel={
                kidModeEnabled
                  ? "Edit what Father said, optional"
                  : "Edit confessor's counsel notes, optional"
              }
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

          <View style={styles.inlineEditActions}>
            <Button
              title="Cancel"
              variant="ghost"
              size="sm"
              disabled={isSavingEdit}
              onPress={() => setIsEditing(false)}
              style={styles.inlineEditBtn}
            />
            <Button
              title="Save Changes"
              variant="primary"
              size="sm"
              disabled={editDesc.trim().length === 0}
              loading={isSavingEdit}
              onPress={() => void handleSaveEdit()}
              style={styles.inlineEditBtn}
            />
          </View>
        </View>
      ) : (
        <>
          <View style={styles.penanceTopRow}>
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
                    {penance.completed
                      ? `Completed · ${dateLabel}`
                      : `Assigned · ${dateLabel}`}
                  </Text>
                ) : null}
              </View>
            </Pressable>

            <View style={styles.rowActionsGroup}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Edit penance: ${penance.description}`}
                accessibilityState={{ disabled: false }}
                onPress={handleOpenEdit}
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
          </View>

          {prayTarget ? (
            <View
              style={[
                styles.penanceActionRow,
                { borderTopColor: colors.borderSubtle },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Pray Now for ${penance.description}`}
                accessibilityState={{ disabled: false }}
                onPress={() => onPrayNow(prayTarget)}
                style={({ pressed }) => [
                  styles.prayNowChip,
                  {
                    backgroundColor: colors.bgTintPrimary,
                    borderColor: colors.accentPrimary,
                    opacity: pressed ? 0.76 : 1,
                  },
                ]}
              >
                <BookOpen
                  size={14}
                  color={colors.accentPrimary}
                  strokeWidth={2.2}
                />
                <Text
                  style={[
                    type.caption,
                    { color: colors.accentPrimary, fontWeight: "700" },
                  ]}
                >
                  Pray Now
                </Text>
                <ChevronRight
                  size={14}
                  color={colors.accentPrimary}
                  strokeWidth={2.2}
                />
              </Pressable>
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

export function ConfessScreen() {
  const navigation = useNavigation<ConfessNavigationProp>();
  const { colors, type } = useTheme();
  const effectiveProfile = useEffectiveProfile();
  const {
    lastConfessionDate,
    sinList,
    penances,
    confessionHistory,
    parishSchedules,
    settings,
    hasUnresolvedGraveSin,
    updateSin,
    removeSinWithUndo,
    clearSinListWithUndo,
    togglePenanceComplete,
    addPenance,
    updatePenance,
    deletePenanceWithUndo,
    updateConfessionRecord,
    deleteConfessionRecordWithUndo,
    triggerHaptic,
  } = useAppStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSin, setEditingSin] = useState<SinEntry | null>(null);
  const [showPenanceForm, setShowPenanceForm] = useState(false);
  const [penanceInput, setPenanceInput] = useState("");
  const [counselInput, setCounselInput] = useState("");
  const [isSavingPenance, setIsSavingPenance] = useState(false);
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [editingHistoryNote, setEditingHistoryNote] = useState("");
  const [isSavingHistoryNote, setIsSavingHistoryNote] = useState(false);

  const elapsed = useMemo(
    () =>
      computeConfessionElapsed(
        lastConfessionDate,
        settings.confessionCadenceDays,
      ),
    [lastConfessionDate, settings.confessionCadenceDays],
  );

  const nextParishSlot = useMemo(
    () => computeNextParishConfessionSlot(parishSchedules, new Date(), "confession"),
    [parishSchedules],
  );

  const showSinCounts =
    effectiveProfile.features.showSinCountPicker && !settings.kidModeEnabled;

  // Group sins by the active Catholic rite's classifications, omitting empty groups.
  const groupedSections = useMemo<GroupedSinSection[]>(() => {
    if (sinList.length === 0) {
      return [];
    }

    const buckets = new Map<string, SinEntry[]>();
    for (const option of effectiveProfile.sinClassifications) {
      buckets.set(option.key, []);
    }

    for (const sin of sinList) {
      if (buckets.has(sin.severity)) {
        buckets.get(sin.severity)?.push(sin);
        continue;
      }

      const fallbackKey = isGraveSeverity(sin.severity)
        ? effectiveProfile.defaultGraveSeverity
        : effectiveProfile.defaultLightSeverity;

      if (buckets.has(fallbackKey)) {
        buckets.get(fallbackKey)?.push(sin);
      } else {
        const firstKey = effectiveProfile.sinClassifications[0]?.key;
        if (firstKey) {
          buckets.get(firstKey)?.push(sin);
        }
      }
    }

    return effectiveProfile.sinClassifications
      .map((option) => ({
        option,
        items: buckets.get(option.key) ?? [],
      }))
      .filter((section) => section.items.length > 0);
  }, [effectiveProfile, sinList]);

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

  const handleOpenParishSchedule = useCallback(() => {
    triggerHaptic("selection");
    navigation.navigate("TodayTab", {
      screen: "ParishSchedule",
    });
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
      navigation.navigate("PrayTab", {
        screen: "Prayers",
        params: { initialPrayerId: prayerId },
      });
    },
    [navigation, triggerHaptic],
  );

  const handlePrayPenanceNow = useCallback(
    (target: PenancePrayTarget) => {
      triggerHaptic("selection");
      switch (target.screen) {
        case "StationsOfTheCross":
          navigation.navigate("PrayTab", {
            screen: "StationsOfTheCross",
          });
          return;
        case "PrayerCompanion":
          navigation.navigate("PrayTab", {
            screen: "PrayerCompanion",
            params: { initialMode: target.params.mode },
          });
          return;
        case "DailyOffice":
          navigation.navigate("PrayTab", {
            screen: "DailyOffice",
            params: target.params,
          });
          return;
        case "LectioDivina":
          navigation.navigate("PrayTab", {
            screen: "LectioDivina",
          });
          return;
        case "Prayers":
          navigation.navigate("PrayTab", {
            screen: "Prayers",
            params: target.params,
          });
          return;
      }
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

  const handleUpdatePenance = useCallback(
    async (
      id: string,
      patch: { description?: string; counselNotes?: string },
    ) => {
      await updatePenance(id, patch);
      triggerHaptic("success");
    },
    [triggerHaptic, updatePenance],
  );

  const handleDeletePenance = useCallback(
    (id: string) => {
      triggerHaptic("warning");
      void deletePenanceWithUndo(id);
    },
    [deletePenanceWithUndo, triggerHaptic],
  );

  const handleStartEditHistoryNote = useCallback(
    (id: string, currentNote?: string) => {
      triggerHaptic("selection");
      setEditingHistoryId(id);
      setEditingHistoryNote(currentNote ?? "");
    },
    [triggerHaptic],
  );

  const handleSaveHistoryNote = useCallback(async () => {
    if (!editingHistoryId || isSavingHistoryNote) {
      return;
    }
    setIsSavingHistoryNote(true);
    try {
      await updateConfessionRecord(editingHistoryId, {
        note: editingHistoryNote.trim() || undefined,
      });
      triggerHaptic("success");
      setEditingHistoryId(null);
      setEditingHistoryNote("");
    } finally {
      setIsSavingHistoryNote(false);
    }
  }, [
    editingHistoryId,
    editingHistoryNote,
    isSavingHistoryNote,
    triggerHaptic,
    updateConfessionRecord,
  ]);

  const handleDeleteHistoryRecord = useCallback(
    (id: string) => {
      triggerHaptic("warning");
      if (editingHistoryId === id) {
        setEditingHistoryId(null);
        setEditingHistoryNote("");
      }
      void deleteConfessionRecordWithUndo(id);
    },
    [deleteConfessionRecordWithUndo, editingHistoryId, triggerHaptic],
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
    effectiveProfile.features.showEucharisticAbstentionNotice &&
    !settings.kidModeEnabled &&
    Boolean(effectiveProfile.terminology.eucharisticNoticeTitle);

  const showPenanceSection =
    effectiveProfile.features.showAssignedPenanceTracker || penances.length > 0;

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
          title={settings.kidModeEnabled ? "Add Note" : "Add Sin"}
          variant="secondary"
          size="sm"
          icon={
            <Plus size={16} color={colors.textPrimary} strokeWidth={2.4} />
          }
          onPress={handleOpenAddModal}
          accessibilityLabel={
            settings.kidModeEnabled
              ? "Add note to my confession list"
              : "Add sin to confession list"
          }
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
              {effectiveProfile.terminology.boothLabel.toUpperCase()}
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

        {/* Parish Confession Times row (always visible outside Kid Mode) */}
        {!settings.kidModeEnabled ? (
          nextParishSlot ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Next Confession: ${nextParishSlot.summaryLabel}. Tap to manage parish times.`}
              onPress={handleOpenParishSchedule}
              style={({ pressed }) => [
                styles.parishSlotBox,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <View style={styles.parishSlotInfoRow}>
                <CalendarClock
                  size={16}
                  color={colors.accentPrimary}
                  strokeWidth={2}
                  accessibilityElementsHidden
                />
                <View style={styles.parishSlotTextCol}>
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    NEXT CONFESSION
                  </Text>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Next Confession: {nextParishSlot.summaryLabel}
                  </Text>
                </View>
                <ChevronRight
                  size={18}
                  color={colors.textTertiary}
                  strokeWidth={2}
                />
              </View>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add your parish Confession times"
              onPress={handleOpenParishSchedule}
              style={({ pressed }) => [
                styles.parishSlotEmptyRow,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <CalendarClock
                size={16}
                color={colors.accentPrimary}
                strokeWidth={2}
                accessibilityElementsHidden
              />
              <Text
                style={[
                  type.subhead,
                  styles.parishSlotTextCol,
                  { color: colors.accentPrimary, fontWeight: "600" },
                ]}
              >
                Add your parish Confession times
              </Text>
              <ChevronRight
                size={16}
                color={colors.accentPrimary}
                strokeWidth={2.2}
              />
            </Pressable>
          )
        ) : null}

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
          accessibilityLabel={`Enter Booth Mode for ${effectiveProfile.terminology.boothLabel}`}
          accessibilityHint="Opens full-screen low-glare guide for confession"
        />
      </Card>

      {/* Contextual Pastoral Banner: Eucharistic Abstention / Preparation (CCC 1385) */}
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
              {effectiveProfile.terminology.eucharisticNoticeTitle}
            </Text>
          </View>

          {effectiveProfile.terminology.eucharisticNoticeBody ? (
            <Text style={[type.body, { color: colors.textPrimary }]}>
              {effectiveProfile.terminology.eucharisticNoticeBody}
            </Text>
          ) : null}

          {effectiveProfile.terminology.eucharisticNoticeRef ? (
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {effectiveProfile.terminology.eucharisticNoticeRef}
            </Text>
          ) : null}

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
              <Heart size={16} color={colors.accentPrimary} strokeWidth={2} />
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
                Guide &amp; Prayer for Perfect Contrition
              </Text>
              <ChevronRight
                size={18}
                color={colors.textTertiary}
                strokeWidth={2}
              />
            </Pressable>

            {effectiveProfile.riteId === "byzantine_catholic" ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Prayer Before the Mystery of Repentance"
                accessibilityState={{ disabled: false }}
                onPress={() =>
                  handleOpenPrayer("byzantine_catholic_before_confession")
                }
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
                  Prayer Before the Mystery of Repentance
                </Text>
                <ChevronRight
                  size={18}
                  color={colors.textTertiary}
                  strokeWidth={2}
                />
              </Pressable>
            ) : null}
          </View>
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
                  {settings.kidModeEnabled
                    ? "Things to Tell Jesus"
                    : group.option.label.toUpperCase()}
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
                    kidModeEnabled={settings.kidModeEnabled}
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
            title={effectiveProfile.terminology.penanceLabel}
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

          <Text style={[type.caption, { color: colors.textSecondary }]}>
            {settings.kidModeEnabled
              ? "Jesus forgives you right away when Father gives absolution. Say your prayers with a thankful heart!"
              : "Forgiveness takes effect immediately upon absolution (CCC 1449). Fulfill your penance with gratitude."}
          </Text>

          {showPenanceForm ? (
            <Card variant="default" padding="md" style={styles.penanceFormCard}>
              <View style={styles.inputField}>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {effectiveProfile.terminology.penanceLabel}
                </Text>
                <TextInput
                  value={penanceInput}
                  onChangeText={setPenanceInput}
                  placeholder={
                    settings.kidModeEnabled
                      ? "e.g., Say 3 Hail Marys or an Our Father"
                      : "e.g., One decade of the Rosary or Psalm 51"
                  }
                  placeholderTextColor={colors.textTertiary}
                  autoCorrect={false}
                  importantForAutofill="no"
                  multiline
                  accessibilityLabel={effectiveProfile.terminology.penanceLabel}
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
                  {settings.kidModeEnabled
                    ? "What Father Said (Optional)"
                    : "Confessor's Counsel (Optional)"}
                </Text>
                <TextInput
                  value={counselInput}
                  onChangeText={setCounselInput}
                  placeholder={
                    settings.kidModeEnabled
                      ? "Something kind Father reminded you to do"
                      : "Brief encouragement or spiritual advice"
                  }
                  placeholderTextColor={colors.textTertiary}
                  autoCorrect={false}
                  importantForAutofill="no"
                  multiline
                  accessibilityLabel={
                    settings.kidModeEnabled
                      ? "What Father said, optional"
                      : "Confessor's counsel notes, optional"
                  }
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
                title={`Save ${effectiveProfile.terminology.penanceLabel}`}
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
                  penanceLabel={effectiveProfile.terminology.penanceLabel}
                  kidModeEnabled={settings.kidModeEnabled}
                  onToggle={handleTogglePenance}
                  onUpdate={handleUpdatePenance}
                  onDelete={handleDeletePenance}
                  onPrayNow={handlePrayPenanceNow}
                />
              ))}
            </View>
          ) : !showPenanceForm ? (
            <Card variant="subtle" padding="md" style={styles.penanceEmptyCard}>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                {effectiveProfile.terminology.penanceEmptyHint}
              </Text>
              <Button
                title={`Record ${effectiveProfile.terminology.penanceLabel}`}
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

      {/* Collapsible Confession History Card (dates, rite, optional note only — never sin details) */}
      <Card variant="subtle" padding="md" style={styles.historyCard}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Confession History, ${confessionHistory.length} ${
            confessionHistory.length === 1 ? "recorded confession" : "recorded confessions"
          }. ${historyExpanded ? "Expanded, tap to collapse" : "Collapsed, tap to expand"}`}
          accessibilityState={{ expanded: historyExpanded }}
          onPress={() => {
            triggerHaptic("selection");
            setHistoryExpanded((prev) => !prev);
          }}
          style={({ pressed }) => [
            styles.historyHeaderRow,
            { opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <View
            style={[
              styles.historyIconWrap,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
              },
            ]}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <History size={18} color={colors.accentPrimary} strokeWidth={2} />
          </View>

          <View style={styles.historyTitleCol}>
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              Confession History
            </Text>
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {confessionHistory.length === 0
                ? "No confessions recorded on this device yet"
                : `${confessionHistory.length} ${
                    confessionHistory.length === 1 ? "confession" : "confessions"
                  } recorded · Private on device`}
            </Text>
          </View>

          <View style={styles.historyChevron}>
            {historyExpanded ? (
              <ChevronUp size={20} color={colors.textSecondary} strokeWidth={2.2} />
            ) : (
              <ChevronDown size={20} color={colors.textSecondary} strokeWidth={2.2} />
            )}
          </View>
        </Pressable>

        {historyExpanded ? (
          <View
            style={[
              styles.historyBody,
              { borderTopColor: colors.borderSubtle },
            ]}
          >
            <Text style={[type.caption, { color: colors.textTertiary }]}>
              Past sin details are never stored or displayed here. Only dates, rite,
              and optional personal notes remain.
            </Text>

            {confessionHistory.length === 0 ? (
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Each time you record Confession from Booth Mode or Today, its date will
                appear quietly here.
              </Text>
            ) : (
              <View style={styles.historyList}>
                {confessionHistory.map((record, index) => {
                  const parsed = parseLocalDateOrIso(record.date);
                  const dateLabel = parsed
                    ? format(parsed, "MMMM d, yyyy")
                    : record.date;
                  const riteLabel = record.riteId
                    ? getRiteProfile(record.riteId).shortName
                    : null;
                  const isEditingRecord = editingHistoryId === record.id;

                  return (
                    <View
                      key={record.id}
                      style={[
                        styles.historyRow,
                        index > 0
                          ? {
                              borderTopWidth: StyleSheet.hairlineWidth,
                              borderTopColor: colors.borderSubtle,
                            }
                          : null,
                      ]}
                    >
                      <View style={styles.historyRowTop}>
                        <View style={styles.historyRowTitleGroup}>
                          <Text
                            style={[type.bodyStrong, { color: colors.textPrimary }]}
                          >
                            {dateLabel}
                          </Text>
                          {riteLabel ? (
                            <Badge label={riteLabel} tone="neutral" />
                          ) : null}
                        </View>

                        <View style={styles.rowActionsGroup}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Edit note for confession on ${dateLabel}`}
                            onPress={() =>
                              handleStartEditHistoryNote(record.id, record.note)
                            }
                            style={({ pressed }) => [
                              styles.rowIconButton,
                              {
                                backgroundColor: pressed
                                  ? colors.bgSurface
                                  : "transparent",
                                opacity: pressed ? 0.72 : 1,
                              },
                            ]}
                          >
                            <Pencil
                              size={16}
                              color={colors.textSecondary}
                              strokeWidth={2}
                            />
                          </Pressable>

                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Delete confession record from ${dateLabel}`}
                            onPress={() => handleDeleteHistoryRecord(record.id)}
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
                            <Trash2
                              size={16}
                              color={colors.statusDanger}
                              strokeWidth={2}
                            />
                          </Pressable>
                        </View>
                      </View>

                      {isEditingRecord ? (
                        <View style={styles.historyEditBox}>
                          <TextInput
                            value={editingHistoryNote}
                            onChangeText={setEditingHistoryNote}
                            placeholder={
                              settings.kidModeEnabled
                                ? "Optional note to remember..."
                                : "Optional personal note or encouragement..."
                            }
                            placeholderTextColor={colors.textTertiary}
                            autoCorrect={false}
                            importantForAutofill="no"
                            multiline
                            accessibilityLabel={`Personal note for confession on ${dateLabel}`}
                            style={[
                              type.subhead,
                              styles.textInput,
                              {
                                color: colors.textPrimary,
                                backgroundColor: colors.bgSurface,
                                borderColor: colors.borderInteractive,
                              },
                            ]}
                          />
                          <View style={styles.inlineEditActions}>
                            <Button
                              title="Cancel"
                              variant="ghost"
                              size="sm"
                              disabled={isSavingHistoryNote}
                              onPress={() => {
                                setEditingHistoryId(null);
                                setEditingHistoryNote("");
                              }}
                              style={styles.inlineEditBtn}
                            />
                            <Button
                              title="Save Note"
                              variant="primary"
                              size="sm"
                              loading={isSavingHistoryNote}
                              onPress={() => void handleSaveHistoryNote()}
                              style={styles.inlineEditBtn}
                            />
                          </View>
                        </View>
                      ) : record.note ? (
                        <Text
                          style={[type.subhead, { color: colors.textSecondary }]}
                        >
                          {record.note}
                        </Text>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : null}
      </Card>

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
  parishSlotBox: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: "center",
  },
  parishSlotEmptyRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  parishSlotInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  parishSlotTextCol: {
    flex: 1,
    gap: 2,
  },
  historyCard: {
    gap: spacing.md,
  },
  historyHeaderRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  historyIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  historyTitleCol: {
    flex: 1,
    gap: 2,
  },
  historyChevron: {
    width: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  historyBody: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  historyList: {
    gap: 0,
  },
  historyRow: {
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  historyRowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  historyRowTitleGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  historyEditBox: {
    gap: spacing.sm,
    marginTop: spacing.xs,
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
  frequencyEditChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 1,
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
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  penanceEditBox: {
    padding: spacing.md,
    gap: spacing.md,
  },
  inlineEditActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  inlineEditBtn: {
    flex: 1,
  },
  penanceTopRow: {
    flexDirection: "row",
    alignItems: "center",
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
  penanceActionRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  prayNowChip: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  penanceEmptyCard: {
    gap: spacing.md,
    alignItems: "flex-start",
  },
  penanceEmptyBtn: {
    alignSelf: "flex-start",
  },
});
