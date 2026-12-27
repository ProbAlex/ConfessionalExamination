import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  UIManager,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flame,
  Heart,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { NOVENA_PRESETS, type NovenaPreset } from "@/liturgy/devotions";
import { formatSlotTime12h, getLocalDateKey } from "@/services/domain";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import { layout, radii, spacing, useTheme } from "@/theme";
import type { NovenaRecord, PrayerIntention, ReminderTime } from "@/types";

if (
  Platform.OS === "android" &&
  typeof UIManager.setLayoutAnimationEnabledExperimental === "function"
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Mounted in both TodayStack and PrayStack
type Props = NativeStackScreenProps<any, "PrayerIntentions">;

type TabKey = "intentions" | "novenas";
type IntentionFilter = "all" | "living" | "deceased";

const NOVENA_DAY_ROWS: ReadonlyArray<readonly number[]> = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9],
];

const NOVENA_TIME_PRESETS: ReadonlyArray<{ label: string; time: ReminderTime }> = [
  { label: "7:00 AM", time: { hour: 7, minute: 0 } },
  { label: "9:00 AM", time: { hour: 9, minute: 0 } },
  { label: "12:00 PM", time: { hour: 12, minute: 0 } },
  { label: "3:00 PM", time: { hour: 15, minute: 0 } },
  { label: "8:00 PM", time: { hour: 20, minute: 0 } },
];

function stepReminderTime(time: ReminderTime, deltaMinutes: number): ReminderTime {
  const total =
    (time.hour * 60 + time.minute + deltaMinutes + 24 * 60) % (24 * 60);
  return {
    hour: Math.floor(total / 60),
    minute: total % 60,
  };
}

function findNovenaPreset(presetId: string): NovenaPreset {
  return (
    NOVENA_PRESETS.find((preset) => preset.id === presetId) ??
    NOVENA_PRESETS[NOVENA_PRESETS.length - 1]
  );
}

export function PrayerIntentionsScreen({ navigation, route }: Props) {
  const { colors, type } = useTheme();
  const effectiveProfile = useEffectiveProfile();
  const {
    prayerIntentions,
    novenas,
    settings,
    addPrayerIntention,
    updatePrayerIntention,
    deletePrayerIntentionWithUndo,
    startNovena,
    updateNovena,
    markNovenaDayComplete,
    toggleNovenaDay,
    toggleNovenaReminder,
    updateNovenaReminderTime,
    deleteNovenaWithUndo,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const routeInitialTab = (route.params as { initialTab?: TabKey } | undefined)
    ?.initialTab;

  const [activeTab, setActiveTab] = useState<TabKey>(
    routeInitialTab ?? "intentions",
  );

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const addIntentionFormYRef = useRef(0);
  const startNovenaFormYRef = useRef(0);

  // Sync tab when navigated with explicit initialTab param
  useEffect(() => {
    if (routeInitialTab) {
      setActiveTab(routeInitialTab);
    }
  }, [routeInitialTab]);

  // Intentions form state — auto-expanded ONLY when list is empty
  const [addFormExpanded, setAddFormExpanded] = useState(
    prayerIntentions.length === 0,
  );
  const [intentionName, setIntentionName] = useState("");
  const [intentionCategory, setIntentionCategory] = useState<
    "living" | "deceased"
  >("living");
  const [intentionNote, setIntentionNote] = useState("");
  const [intentionFilter, setIntentionFilter] = useState<IntentionFilter>("all");
  const [isAddingIntention, setIsAddingIntention] = useState(false);

  // Inline edit state for saved intentions
  const [editingIntentionId, setEditingIntentionId] = useState<string | null>(null);
  const [editIntentionName, setEditIntentionName] = useState("");
  const [editIntentionCategory, setEditIntentionCategory] = useState<
    "living" | "deceased"
  >("living");
  const [editIntentionNote, setEditIntentionNote] = useState("");
  const [isSavingIntentionEdit, setIsSavingIntentionEdit] = useState(false);

  // Inline edit state for novenas
  const [editingNovenaId, setEditingNovenaId] = useState<string | null>(null);
  const [editNovenaTitle, setEditNovenaTitle] = useState("");
  const [editNovenaIntention, setEditNovenaIntention] = useState("");
  const [isSavingNovenaEdit, setIsSavingNovenaEdit] = useState(false);

  // Day preview overrides per novena (1..9) so users can read any day without unmarking
  const [previewDayByNovena, setPreviewDayByNovena] = useState<
    Record<string, number>
  >({});

  // Auto-expand if user removes their last saved intention
  useEffect(() => {
    if (prayerIntentions.length === 0) {
      setAddFormExpanded(true);
    }
  }, [prayerIntentions.length]);

  // Novena picker state
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    NOVENA_PRESETS[0]?.id ?? "divine_mercy",
  );
  const [customNovenaTitle, setCustomNovenaTitle] = useState("");
  const [novenaIntention, setNovenaIntention] = useState("");
  const [startWithReminder, setStartWithReminder] = useState(false);
  const [startReminderTime, setStartReminderTime] = useState<ReminderTime>({
    hour: 9,
    minute: 0,
  });
  const [isStartingNovena, setIsStartingNovena] = useState(false);

  const todayKey = getLocalDateKey();

  const livingIntentions = useMemo(
    () => prayerIntentions.filter((item) => item.category === "living"),
    [prayerIntentions],
  );
  const deceasedIntentions = useMemo(
    () => prayerIntentions.filter((item) => item.category === "deceased"),
    [prayerIntentions],
  );

  const showOfferIndulgenceAction =
    effectiveProfile.features.supportsIndulgences &&
    settings.showIndulgences &&
    !settings.kidModeEnabled;

  const selectedPreset = useMemo(
    () => findNovenaPreset(selectedPresetId),
    [selectedPresetId],
  );

  const toggleAddForm = () => {
    if (Platform.OS !== "web") {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    triggerHaptic("selection");
    setAddFormExpanded((prev) => !prev);
  };

  const scrollToAddIntention = (presetCategory?: "living" | "deceased") => {
    triggerHaptic("selection");
    if (presetCategory) {
      setIntentionCategory(presetCategory);
    }
    if (!addFormExpanded) {
      if (Platform.OS !== "web") {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      }
      setAddFormExpanded(true);
    }
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, addIntentionFormYRef.current - spacing.md),
        animated: true,
      });
    }, 60);
  };

  const scrollToStartNovena = () => {
    triggerHaptic("selection");
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, startNovenaFormYRef.current - spacing.md),
        animated: true,
      });
    });
  };

  const handlePrayRosary = (intentionLabel: string) => {
    triggerHaptic("selection");
    navigation.navigate("PrayTab", {
      screen: "PrayerCompanion",
      params: {
        initialMode: settings.kidModeEnabled ? "kid_decade" : "rosary",
        intentionLabel,
      },
      initial: false,
    });
  };

  const handleOfferIndulgence = (beneficiaryName: string) => {
    triggerHaptic("selection");
    navigation.navigate("TodayTab", {
      screen: "Indulgences",
      params: {
        prefillAppliedTo: "deceased_soul",
        prefillBeneficiaryName: beneficiaryName,
      },
      initial: false,
    });
  };

  const handleStartEditIntention = (item: PrayerIntention) => {
    triggerHaptic("selection");
    setEditingIntentionId(item.id);
    setEditIntentionName(item.name);
    setEditIntentionCategory(item.category);
    setEditIntentionNote(item.note ?? "");
  };

  const handleCancelEditIntention = () => {
    triggerHaptic("selection");
    setEditingIntentionId(null);
  };

  const handleSaveEditIntention = async (id: string) => {
    const trimmed = editIntentionName.trim();
    if (!trimmed || isSavingIntentionEdit) {
      return;
    }
    setIsSavingIntentionEdit(true);
    try {
      await updatePrayerIntention(id, {
        name: trimmed,
        category: editIntentionCategory,
        note: editIntentionNote.trim(),
      });
      triggerHaptic("success");
      showToast("Prayer intention updated");
      setEditingIntentionId(null);
    } finally {
      setIsSavingIntentionEdit(false);
    }
  };

  const handleStartEditNovena = (novena: NovenaRecord) => {
    triggerHaptic("selection");
    setEditingNovenaId(novena.id);
    setEditNovenaTitle(novena.title);
    setEditNovenaIntention(novena.intention ?? "");
  };

  const handleCancelEditNovena = () => {
    triggerHaptic("selection");
    setEditingNovenaId(null);
  };

  const handleSaveEditNovena = async (id: string) => {
    const trimmedTitle = editNovenaTitle.trim();
    if (!trimmedTitle || isSavingNovenaEdit) {
      return;
    }
    setIsSavingNovenaEdit(true);
    try {
      await updateNovena(id, {
        title: trimmedTitle,
        intention: editNovenaIntention.trim(),
      });
      triggerHaptic("success");
      showToast("Novena updated");
      setEditingNovenaId(null);
    } finally {
      setIsSavingNovenaEdit(false);
    }
  };

  const handlePrayNovenaAgain = async (novena: NovenaRecord) => {
    triggerHaptic("success");
    await startNovena(
      novena.presetId,
      novena.title,
      novena.intention,
      novena.reminderEnabled,
      novena.reminderTime,
    );
    showToast(`Started ${novena.title} again`);
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
  };

  const handleAddIntention = async () => {
    const trimmed = intentionName.trim();
    if (!trimmed || isAddingIntention) {
      return;
    }

    setIsAddingIntention(true);
    try {
      await addPrayerIntention(
        trimmed,
        intentionCategory,
        intentionNote.trim() || undefined,
      );
      triggerHaptic("success");
      showToast(
        intentionCategory === "deceased"
          ? "Added to Faithful Departed intentions"
          : "Prayer intention saved",
      );
      setIntentionName("");
      setIntentionNote("");
    } finally {
      setIsAddingIntention(false);
    }
  };

  const handleToggleStartReminder = async (nextEnabled: boolean) => {
    if (nextEnabled) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        triggerHaptic("warning");
        showToast(
          "Enable notifications in device settings to receive daily novena cues",
        );
        return;
      }
    }
    triggerHaptic("selection");
    setStartWithReminder(nextEnabled);
  };

  const handleStartNovena = async () => {
    const resolvedTitle = selectedPreset.isCustom
      ? customNovenaTitle.trim()
      : selectedPreset.title;
    if (!resolvedTitle || isStartingNovena) {
      return;
    }

    setIsStartingNovena(true);
    try {
      await startNovena(
        selectedPreset.id,
        resolvedTitle,
        novenaIntention.trim() || undefined,
        startWithReminder,
        startReminderTime,
      );
      triggerHaptic("success");
      showToast(`Started ${resolvedTitle}`);
      setCustomNovenaTitle("");
      setNovenaIntention("");
    } finally {
      setIsStartingNovena(false);
    }
  };

  const handleMarkNovenaDay = async (novena: NovenaRecord) => {
    const dayToMark = novena.currentDay;
    triggerHaptic("success");
    await markNovenaDayComplete(novena.id, dayToMark);
    setPreviewDayByNovena((prev) => {
      if (!(novena.id in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[novena.id];
      return next;
    });
    const completedCount = new Set([...novena.completedDays, dayToMark]).size;
    showToast(
      completedCount >= 9
        ? "Novena complete — Deo gratias!"
        : `Day ${dayToMark} marked prayed`,
    );
  };

  const handleToggleNovenaDot = async (novena: NovenaRecord, dayNum: number) => {
    const wasDone = novena.completedDays.includes(dayNum);
    triggerHaptic(wasDone ? "selection" : "success");
    await toggleNovenaDay(novena.id, dayNum);
    showToast(
      wasDone
        ? `Day ${dayNum} unmarked`
        : `Day ${dayNum} marked prayed`,
    );
  };

  const handleToggleNovenaReminder = async (
    novena: NovenaRecord,
    nextEnabled: boolean,
  ) => {
    if (nextEnabled) {
      const granted = await requestNotificationPermissionsOnOptIn();
      if (!granted) {
        triggerHaptic("warning");
        showToast(
          "Enable notifications in device settings to receive daily novena cues",
        );
        return;
      }
    }

    triggerHaptic("selection");
    await toggleNovenaReminder(novena.id, nextEnabled);
    showToast(
      nextEnabled
        ? "Gentle daily novena reminder enabled"
        : "Novena reminder turned off",
    );
  };

  const handleUpdateNovenaTime = async (
    novena: NovenaRecord,
    nextTime: ReminderTime,
  ) => {
    triggerHaptic("selection");
    await updateNovenaReminderTime(novena.id, nextTime);
  };

  const canSubmitNovena = selectedPreset.isCustom
    ? customNovenaTitle.trim().length > 0 && !isStartingNovena
    : !isStartingNovena;

  const renderIntentionCard = (
    item: PrayerIntention,
    variant: "default" | "tintedGold",
  ) => {
    const isEditing = editingIntentionId === item.id;
    const isDeceased = item.category === "deceased";

    return (
      <Card key={item.id} variant={isEditing ? "tintedPrimary" : variant} padding="md">
        {isEditing ? (
          <View style={styles.inlineEditBody}>
            <View style={styles.inlineEditHeader}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Edit Prayer Intention
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel editing intention"
                onPress={handleCancelEditIntention}
                style={styles.deleteBtn}
              >
                <X size={18} color={colors.textSecondary} strokeWidth={2.2} />
              </Pressable>
            </View>

            <View style={styles.categoryRow}>
              <Pressable
                accessibilityRole="radio"
                accessibilityLabel="Living intention"
                accessibilityState={{ selected: editIntentionCategory === "living" }}
                onPress={() => {
                  triggerHaptic("selection");
                  setEditIntentionCategory("living");
                }}
                style={({ pressed }) => [
                  styles.categoryPill,
                  {
                    backgroundColor:
                      editIntentionCategory === "living"
                        ? colors.accentFill
                        : colors.bgSurface,
                    borderColor:
                      editIntentionCategory === "living"
                        ? colors.accentFill
                        : colors.borderInteractive,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Heart
                  size={15}
                  color={
                    editIntentionCategory === "living"
                      ? colors.onAccentFill
                      : colors.accentPrimary
                  }
                  strokeWidth={2.1}
                />
                <Text
                  style={[
                    type.subhead,
                    {
                      color:
                        editIntentionCategory === "living"
                          ? colors.onAccentFill
                          : colors.textPrimary,
                      fontWeight: "600",
                    },
                  ]}
                >
                  Living
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="radio"
                accessibilityLabel="Deceased — Faithful Departed"
                accessibilityState={{
                  selected: editIntentionCategory === "deceased",
                }}
                onPress={() => {
                  triggerHaptic("selection");
                  setEditIntentionCategory("deceased");
                }}
                style={({ pressed }) => [
                  styles.categoryPill,
                  {
                    backgroundColor:
                      editIntentionCategory === "deceased"
                        ? colors.accentFill
                        : colors.bgSurface,
                    borderColor:
                      editIntentionCategory === "deceased"
                        ? colors.accentFill
                        : colors.borderInteractive,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Flame
                  size={15}
                  color={
                    editIntentionCategory === "deceased"
                      ? colors.onAccentFill
                      : colors.statusGold
                  }
                  strokeWidth={2.1}
                />
                <Text
                  style={[
                    type.subhead,
                    {
                      color:
                        editIntentionCategory === "deceased"
                          ? colors.onAccentFill
                          : colors.textPrimary,
                      fontWeight: "600",
                    },
                  ]}
                >
                  Deceased
                </Text>
              </Pressable>
            </View>

            <TextInput
              value={editIntentionName}
              onChangeText={setEditIntentionName}
              placeholder="Name or intention"
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              importantForAutofill="no"
              accessibilityLabel="Edit intention name"
              style={[
                type.body,
                styles.textInput,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderInteractive,
                  color: colors.textPrimary,
                },
              ]}
            />

            <TextInput
              value={editIntentionNote}
              onChangeText={setEditIntentionNote}
              placeholder="Optional note"
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              importantForAutofill="no"
              accessibilityLabel="Edit intention note"
              style={[
                type.body,
                styles.textInput,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderInteractive,
                  color: colors.textPrimary,
                },
              ]}
            />

            <View style={styles.inlineEditActions}>
              <Button
                title="Cancel"
                variant="secondary"
                size="sm"
                style={styles.flexBtn}
                onPress={handleCancelEditIntention}
              />
              <Button
                title="Save Changes"
                variant="primary"
                size="sm"
                style={styles.flexBtn}
                disabled={
                  editIntentionName.trim().length === 0 || isSavingIntentionEdit
                }
                loading={isSavingIntentionEdit}
                onPress={() => {
                  void handleSaveEditIntention(item.id);
                }}
                icon={
                  <Check
                    size={16}
                    color={colors.onAccentFill}
                    strokeWidth={2.4}
                  />
                }
              />
            </View>
          </View>
        ) : (
          <View style={styles.intentionCardBody}>
            <View style={styles.intentionRow}>
              <View style={styles.flexCol}>
                {isDeceased ? (
                  <View style={styles.deceasedTitleRow}>
                    <Flame
                      size={16}
                      color={colors.statusGold}
                      strokeWidth={2.1}
                    />
                    <Text
                      style={[
                        type.bodyStrong,
                        styles.flexCol,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {item.name}
                    </Text>
                  </View>
                ) : (
                  <Text
                    style={[type.bodyStrong, { color: colors.textPrimary }]}
                  >
                    {item.name}
                  </Text>
                )}
                {item.note ? (
                  <Text
                    style={[type.subhead, { color: colors.textSecondary }]}
                  >
                    {item.note}
                  </Text>
                ) : null}
              </View>

              <View style={styles.cardActionBtns}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit intention for ${item.name}`}
                  onPress={() => handleStartEditIntention(item)}
                  style={({ pressed }) => [
                    styles.deleteBtn,
                    {
                      backgroundColor: pressed
                        ? colors.bgTintPrimary
                        : "transparent",
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <Pencil
                    size={17}
                    color={colors.textSecondary}
                    strokeWidth={2}
                  />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete intention for ${item.name}`}
                  onPress={() => {
                    triggerHaptic("light");
                    void deletePrayerIntentionWithUndo(item.id);
                  }}
                  style={({ pressed }) => [
                    styles.deleteBtn,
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

            <View style={styles.cardActionRow}>
              <Button
                title={
                  settings.kidModeEnabled ? "Pray a Decade" : "Pray Rosary"
                }
                variant="secondary"
                size="sm"
                onPress={() => handlePrayRosary(item.name)}
                icon={
                  <Heart
                    size={15}
                    color={colors.accentPrimary}
                    strokeWidth={2.2}
                  />
                }
              />

              {isDeceased && showOfferIndulgenceAction ? (
                <Button
                  title="Offer Indulgence"
                  variant="secondary"
                  size="sm"
                  onPress={() => handleOfferIndulgence(item.name)}
                  icon={
                    <Sparkles
                      size={15}
                      color={colors.statusGold}
                      strokeWidth={2.2}
                    />
                  }
                />
              ) : null}
            </View>
          </View>
        )}
      </Card>
    );
  };

  return (
    <Screen
      scrollRef={scrollRef}
      keyboardVerticalOffset={96}
      contentPaddingBottom={spacing.xxl}
    >
      {/* Segmented Control: Intentions | 9-Day Novenas */}
      <View
        style={[
          styles.segmentedTrack,
          {
            backgroundColor: colors.bgSurfaceSubtle,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel={`Intentions, ${prayerIntentions.length} saved`}
          accessibilityState={{ selected: activeTab === "intentions" }}
          onPress={() => {
            triggerHaptic("selection");
            setActiveTab("intentions");
          }}
          style={({ pressed }) => [
            styles.segmentBtn,
            {
              backgroundColor:
                activeTab === "intentions" ? colors.accentFill : "transparent",
              opacity: pressed ? 0.82 : 1,
            },
          ]}
        >
          <Text
            style={[
              type.bodyStrong,
              {
                color:
                  activeTab === "intentions"
                    ? colors.onAccentFill
                    : colors.textPrimary,
              },
            ]}
          >
            Intentions
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel={`9-Day Novenas, ${novenas.length} active`}
          accessibilityState={{ selected: activeTab === "novenas" }}
          onPress={() => {
            triggerHaptic("selection");
            setActiveTab("novenas");
          }}
          style={({ pressed }) => [
            styles.segmentBtn,
            {
              backgroundColor:
                activeTab === "novenas" ? colors.accentFill : "transparent",
              opacity: pressed ? 0.82 : 1,
            },
          ]}
        >
          <Text
            style={[
              type.bodyStrong,
              {
                color:
                  activeTab === "novenas"
                    ? colors.onAccentFill
                    : colors.textPrimary,
              },
            ]}
          >
            9-Day Novenas
          </Text>
        </Pressable>
      </View>

      {activeTab === "intentions" ? (
        <>
          {/* Filter Pills + Quick "+ Add Intention" Shortcut ABOVE saved list */}
          {prayerIntentions.length > 0 ? (
            <View style={styles.topUtilityRow}>
              <View style={styles.filterRow}>
                {(
                  [
                    { id: "all", label: `All (${prayerIntentions.length})` },
                    { id: "living", label: `Living (${livingIntentions.length})` },
                    {
                      id: "deceased",
                      label: `Faithful Departed (${deceasedIntentions.length})`,
                    },
                  ] as const
                ).map((chip) => {
                  const selected = intentionFilter === chip.id;
                  return (
                    <Pressable
                      key={chip.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        setIntentionFilter(chip.id);
                      }}
                      style={({ pressed }) => [
                        styles.filterChip,
                        {
                          backgroundColor: selected
                            ? colors.bgTintPrimary
                            : colors.bgSurface,
                          borderColor: selected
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
                            color: selected
                              ? colors.accentPrimary
                              : colors.textSecondary,
                            fontWeight: "700",
                          },
                        ]}
                      >
                        {chip.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add new prayer intention"
                onPress={() =>
                  scrollToAddIntention(
                    intentionFilter === "deceased" ? "deceased" : "living",
                  )
                }
                style={({ pressed }) => [
                  styles.topShortcutBtn,
                  {
                    backgroundColor: colors.bgTintPrimary,
                    borderColor: colors.accentPrimary,
                    opacity: pressed ? 0.76 : 1,
                  },
                ]}
              >
                <Plus size={15} color={colors.accentPrimary} strokeWidth={2.4} />
                <Text
                  style={[
                    type.caption,
                    { color: colors.accentPrimary, fontWeight: "700" },
                  ]}
                >
                  Add Intention
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Saved Intentions List FIRST (above collapsible form) */}
          {prayerIntentions.length === 0 ? (
            <EmptyState
              icon={<Users size={26} color={colors.accentPrimary} strokeWidth={1.9} />}
              title="No prayer intentions yet"
              description="Keep a private list of living loved ones and the Holy Souls in Purgatory (CCC 1030–1032) to remember in Mass, Rosary, and daily prayer."
            />
          ) : intentionFilter === "living" && livingIntentions.length === 0 ? (
            <Card variant="subtle" padding="md">
              <View style={styles.emptyFilterBody}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  No living intentions yet
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Add family members, friends, priests, or personal needs to remember in daily prayer.
                </Text>
                <Button
                  title="Add Living Intention"
                  variant="secondary"
                  size="sm"
                  onPress={() => scrollToAddIntention("living")}
                  icon={
                    <Plus size={16} color={colors.accentPrimary} strokeWidth={2.2} />
                  }
                />
              </View>
            </Card>
          ) : intentionFilter === "deceased" &&
            deceasedIntentions.length === 0 ? (
            <Card variant="subtle" padding="md">
              <View style={styles.emptyFilterBody}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  No Faithful Departed intentions yet
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Remember deceased loved ones and the Holy Souls in Purgatory (CCC 1030–1032) in Mass, Rosary, and suffrage.
                </Text>
                <Button
                  title="Add Faithful Departed Intention"
                  variant="secondary"
                  size="sm"
                  onPress={() => scrollToAddIntention("deceased")}
                  icon={
                    <Flame size={16} color={colors.statusGold} strokeWidth={2.2} />
                  }
                />
              </View>
            </Card>
          ) : (
            <>
              {/* Living Intentions Section */}
              {(intentionFilter === "all" || intentionFilter === "living") &&
              livingIntentions.length > 0 ? (
                <View style={styles.sectionBlock}>
                  <SectionHeader
                    title="Living Intentions"
                    subtitle="Interceding for family, friends, the Church, and those in need"
                  />
                  <View style={styles.listGap}>
                    {livingIntentions.map((item) =>
                      renderIntentionCard(item, "default"),
                    )}
                  </View>
                </View>
              ) : null}

              {/* Faithful Departed (Holy Souls in Purgatory — CCC 1030–1032) */}
              {(intentionFilter === "all" || intentionFilter === "deceased") &&
              deceasedIntentions.length > 0 ? (
                <View style={styles.sectionBlock}>
                  <SectionHeader
                    title="Faithful Departed (Holy Souls)"
                    subtitle="CCC 1030–1032 · Eternal rest grant unto them, O Lord, and let perpetual light shine upon them."
                  />
                  <View style={styles.listGap}>
                    {deceasedIntentions.map((item) =>
                      renderIntentionCard(item, "tintedGold"),
                    )}
                  </View>
                </View>
              ) : null}
            </>
          )}

          {/* Collapsible Add Prayer Intention Card */}
          <View
            onLayout={(event) => {
              addIntentionFormYRef.current = event.nativeEvent.layout.y;
            }}
          >
          <Card variant="default" padding="md">
            <View style={styles.formBody}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add Prayer Intention"
                accessibilityState={{ expanded: addFormExpanded }}
                onPress={toggleAddForm}
                style={({ pressed }) => [
                  styles.collapsibleHeader,
                  { opacity: pressed ? 0.76 : 1 },
                ]}
              >
                <View style={styles.collapsibleTitleRow}>
                  <View
                    style={[
                      styles.addIconPill,
                      { backgroundColor: colors.bgTintPrimary },
                    ]}
                  >
                    <Plus
                      size={18}
                      color={colors.accentPrimary}
                      strokeWidth={2.4}
                    />
                  </View>
                  <View style={styles.flexCol}>
                    <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                      Add Prayer Intention
                    </Text>
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      Hold the living and the faithful departed in your daily prayers
                    </Text>
                  </View>
                </View>
                {addFormExpanded ? (
                  <ChevronUp
                    size={20}
                    color={colors.textSecondary}
                    strokeWidth={2}
                  />
                ) : (
                  <ChevronDown
                    size={20}
                    color={colors.textSecondary}
                    strokeWidth={2}
                  />
                )}
              </Pressable>

              {addFormExpanded ? (
                <View style={styles.formBody}>
                  {/* Category Toggle: Living | Deceased */}
                  <View style={styles.categoryRow}>
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityLabel="Living intention"
                      accessibilityState={{
                        selected: intentionCategory === "living",
                      }}
                      onPress={() => {
                        triggerHaptic("selection");
                        setIntentionCategory("living");
                      }}
                      style={({ pressed }) => [
                        styles.categoryPill,
                        {
                          backgroundColor:
                            intentionCategory === "living"
                              ? colors.accentFill
                              : colors.bgSurfaceSubtle,
                          borderColor:
                            intentionCategory === "living"
                              ? colors.accentFill
                              : colors.borderInteractive,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <Heart
                        size={16}
                        color={
                          intentionCategory === "living"
                            ? colors.onAccentFill
                            : colors.accentPrimary
                        }
                        strokeWidth={2.1}
                      />
                      <Text
                        style={[
                          type.subhead,
                          {
                            color:
                              intentionCategory === "living"
                                ? colors.onAccentFill
                                : colors.textPrimary,
                            fontWeight: "600",
                          },
                        ]}
                      >
                        Living
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="radio"
                      accessibilityLabel="Deceased — Faithful Departed"
                      accessibilityState={{
                        selected: intentionCategory === "deceased",
                      }}
                      onPress={() => {
                        triggerHaptic("selection");
                        setIntentionCategory("deceased");
                      }}
                      style={({ pressed }) => [
                        styles.categoryPill,
                        {
                          backgroundColor:
                            intentionCategory === "deceased"
                              ? colors.accentFill
                              : colors.bgSurfaceSubtle,
                          borderColor:
                            intentionCategory === "deceased"
                              ? colors.accentFill
                              : colors.borderInteractive,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <Flame
                        size={16}
                        color={
                          intentionCategory === "deceased"
                            ? colors.onAccentFill
                            : colors.statusGold
                        }
                        strokeWidth={2.1}
                      />
                      <Text
                        style={[
                          type.subhead,
                          {
                            color:
                              intentionCategory === "deceased"
                                ? colors.onAccentFill
                                : colors.textPrimary,
                            fontWeight: "600",
                          },
                        ]}
                      >
                        Deceased
                      </Text>
                    </Pressable>
                  </View>

                  <TextInput
                    value={intentionName}
                    onChangeText={setIntentionName}
                    placeholder={
                      intentionCategory === "deceased"
                        ? "Name of loved one (e.g., Grandma Mary)"
                        : "Person or intention (e.g., Family peace, Fr. Thomas)"
                    }
                    placeholderTextColor={colors.textTertiary}
                    autoCorrect={false}
                    importantForAutofill="no"
                    accessibilityLabel="Prayer intention name"
                    style={[
                      type.body,
                      styles.textInput,
                      {
                        backgroundColor: colors.bgSurfaceSubtle,
                        borderColor: colors.borderInteractive,
                        color: colors.textPrimary,
                      },
                    ]}
                  />

                  <TextInput
                    value={intentionNote}
                    onChangeText={setIntentionNote}
                    placeholder="Optional brief note (e.g., healing, discernment, death anniversary)"
                    placeholderTextColor={colors.textTertiary}
                    autoCorrect={false}
                    importantForAutofill="no"
                    accessibilityLabel="Optional intention note"
                    style={[
                      type.body,
                      styles.textInput,
                      {
                        backgroundColor: colors.bgSurfaceSubtle,
                        borderColor: colors.borderInteractive,
                        color: colors.textPrimary,
                      },
                    ]}
                  />

                  <Button
                    title={
                      intentionCategory === "deceased"
                        ? "Add to Faithful Departed"
                        : "Add Prayer Intention"
                    }
                    variant="primary"
                    fullWidth
                    disabled={
                      intentionName.trim().length === 0 || isAddingIntention
                    }
                    loading={isAddingIntention}
                    onPress={() => {
                      void handleAddIntention();
                    }}
                    icon={
                      <Plus
                        size={18}
                        color={colors.onAccentFill}
                        strokeWidth={2.2}
                      />
                    }
                  />
                </View>
              ) : null}
            </View>
          </Card>
          </View>
        </>
      ) : (
        <>
          {/* Non-Punitive Novena Guarantee Banner */}
          <Card variant="tintedPrimary" padding="md">
            <View style={styles.rowStart}>
              <Heart
                size={20}
                color={colors.accentPrimary}
                strokeWidth={2}
                style={styles.topIcon}
              />
              <View style={styles.flexCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Peaceful 9-Day Prayer Rhythm
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  If you miss a day, simply resume on the next day without guilt —
                  God receives every prayer with love.
                </Text>
              </View>
            </View>
          </Card>

          {/* Active Novenas */}
          {novenas.length > 0 ? (
            <View style={styles.sectionBlock}>
              <View style={styles.novenaSectionHeaderRow}>
                <View style={styles.flexCol}>
                  <SectionHeader
                    title="Your Novenas"
                    subtitle={`${novenas.length} ${
                      novenas.length === 1 ? "novena" : "novenas"
                    } on this device`}
                  />
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Start a new 9-day novena"
                  onPress={scrollToStartNovena}
                  style={({ pressed }) => [
                    styles.topShortcutBtn,
                    {
                      backgroundColor: colors.bgTintPrimary,
                      borderColor: colors.accentPrimary,
                      opacity: pressed ? 0.76 : 1,
                    },
                  ]}
                >
                  <Plus
                    size={15}
                    color={colors.accentPrimary}
                    strokeWidth={2.4}
                  />
                  <Text
                    style={[
                      type.caption,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    Start Novena
                  </Text>
                </Pressable>
              </View>

              <View style={styles.listGap}>
                {novenas.map((novena) => {
                  const preset = findNovenaPreset(novena.presetId);
                  const isFinished =
                    Boolean(novena.completedAt) ||
                    novena.completedDays.length >= 9;
                  const activeDayNumber = Math.max(
                    1,
                    Math.min(9, novena.currentDay),
                  );
                  const previewDayNumber = Math.max(
                    1,
                    Math.min(9, previewDayByNovena[novena.id] ?? activeDayNumber),
                  );
                  const prayedToday = novena.lastPrayedDate === todayKey;
                  const dayPrompt =
                    preset.days[previewDayNumber - 1] ?? preset.days[0];
                  const reminderTime: ReminderTime = novena.reminderTime ?? {
                    hour: 9,
                    minute: 0,
                  };
                  const isEditingThisNovena = editingNovenaId === novena.id;

                  return (
                    <Card
                      key={novena.id}
                      variant={isEditingThisNovena ? "tintedPrimary" : "default"}
                      padding="md"
                    >
                      <View style={styles.novenaCardBody}>
                        {isEditingThisNovena ? (
                          <View style={styles.inlineEditBody}>
                            <View style={styles.inlineEditHeader}>
                              <Text
                                style={[
                                  type.bodyStrong,
                                  { color: colors.textPrimary },
                                ]}
                              >
                                Edit Novena
                              </Text>
                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Cancel editing novena"
                                onPress={handleCancelEditNovena}
                                style={styles.deleteBtn}
                              >
                                <X
                                  size={18}
                                  color={colors.textSecondary}
                                  strokeWidth={2.2}
                                />
                              </Pressable>
                            </View>

                            <TextInput
                              value={editNovenaTitle}
                              onChangeText={setEditNovenaTitle}
                              placeholder="Novena title"
                              placeholderTextColor={colors.textTertiary}
                              autoCorrect={false}
                              importantForAutofill="no"
                              accessibilityLabel="Edit novena title"
                              style={[
                                type.body,
                                styles.textInput,
                                {
                                  backgroundColor: colors.bgSurface,
                                  borderColor: colors.borderInteractive,
                                  color: colors.textPrimary,
                                },
                              ]}
                            />

                            <TextInput
                              value={editNovenaIntention}
                              onChangeText={setEditNovenaIntention}
                              placeholder="Optional personal intention"
                              placeholderTextColor={colors.textTertiary}
                              autoCorrect={false}
                              importantForAutofill="no"
                              accessibilityLabel="Edit novena intention"
                              style={[
                                type.body,
                                styles.textInput,
                                {
                                  backgroundColor: colors.bgSurface,
                                  borderColor: colors.borderInteractive,
                                  color: colors.textPrimary,
                                },
                              ]}
                            />

                            <View style={styles.inlineEditActions}>
                              <Button
                                title="Cancel"
                                variant="secondary"
                                size="sm"
                                style={styles.flexBtn}
                                onPress={handleCancelEditNovena}
                              />
                              <Button
                                title="Save Changes"
                                variant="primary"
                                size="sm"
                                style={styles.flexBtn}
                                disabled={
                                  editNovenaTitle.trim().length === 0 ||
                                  isSavingNovenaEdit
                                }
                                loading={isSavingNovenaEdit}
                                onPress={() => {
                                  void handleSaveEditNovena(novena.id);
                                }}
                                icon={
                                  <Check
                                    size={16}
                                    color={colors.onAccentFill}
                                    strokeWidth={2.4}
                                  />
                                }
                              />
                            </View>
                          </View>
                        ) : (
                          <View style={styles.intentionRow}>
                            <View style={styles.flexCol}>
                              <View style={styles.novenaTitleRow}>
                                <Text
                                  style={[
                                    type.cardTitle,
                                    styles.flexCol,
                                    { color: colors.textPrimary },
                                  ]}
                                >
                                  {novena.title}
                                </Text>
                              </View>
                              <View style={styles.novenaBadgeRow}>
                                <Badge
                                  label={
                                    isFinished
                                      ? "Completed"
                                      : `Day ${activeDayNumber} of 9`
                                  }
                                  tone={isFinished ? "success" : "gold"}
                                />
                                {prayedToday ? (
                                  <Badge
                                    label="Prayed today"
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
                              </View>
                              {novena.intention ? (
                                <Text
                                  style={[
                                    type.caption,
                                    { color: colors.accentPrimary },
                                  ]}
                                >
                                  Intention: {novena.intention}
                                </Text>
                              ) : null}
                            </View>

                            <View style={styles.cardActionBtns}>
                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Edit ${novena.title}`}
                                onPress={() => handleStartEditNovena(novena)}
                                style={({ pressed }) => [
                                  styles.deleteBtn,
                                  {
                                    backgroundColor: pressed
                                      ? colors.bgTintPrimary
                                      : "transparent",
                                    opacity: pressed ? 0.78 : 1,
                                  },
                                ]}
                              >
                                <Pencil
                                  size={17}
                                  color={colors.textSecondary}
                                  strokeWidth={2}
                                />
                              </Pressable>

                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Delete ${novena.title}`}
                                onPress={() => {
                                  triggerHaptic("light");
                                  void deleteNovenaWithUndo(novena.id);
                                }}
                                style={({ pressed }) => [
                                  styles.deleteBtn,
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
                        )}

                        {/* Tappable Day 1–9 Progress Dots (Spacious 2-row 5+4 grid, 44x44 targets, no hitSlop) */}
                        <View style={styles.dotsWrapper}>
                          <View style={styles.dotsGrid}>
                            {NOVENA_DAY_ROWS.map((row, rowIdx) => (
                              <View key={rowIdx} style={styles.dotsRow}>
                                {row.map((dayNum) => {
                                  const done =
                                    novena.completedDays.includes(dayNum);
                                  const isCurrent =
                                    !isFinished && dayNum === activeDayNumber;
                                  return (
                                    <Pressable
                                      key={dayNum}
                                      accessibilityRole="button"
                                      accessibilityLabel={
                                        done
                                          ? `Day ${dayNum}, prayed. Tap to undo.`
                                          : `Day ${dayNum}, not yet prayed. Tap to mark complete.`
                                      }
                                      accessibilityState={{ selected: done }}
                                      onPress={() => {
                                        void handleToggleNovenaDot(
                                          novena,
                                          dayNum,
                                        );
                                      }}
                                      style={({ pressed }) => [
                                        styles.dayDotBtn,
                                        { opacity: pressed ? 0.7 : 1 },
                                      ]}
                                    >
                                      <View
                                        style={[
                                          styles.dayDot,
                                          {
                                            backgroundColor: done
                                              ? colors.accentFill
                                              : isCurrent
                                                ? colors.bgTintGold
                                                : colors.bgSurfaceSubtle,
                                            borderColor: done
                                              ? colors.accentFill
                                              : isCurrent
                                                ? colors.statusGold
                                                : colors.borderSubtle,
                                          },
                                        ]}
                                      >
                                        {done ? (
                                          <Check
                                            size={15}
                                            color={colors.onAccentFill}
                                            strokeWidth={2.6}
                                          />
                                        ) : (
                                          <Text
                                            style={[
                                              type.caption,
                                              {
                                                color: isCurrent
                                                  ? colors.statusGold
                                                  : colors.textTertiary,
                                                fontWeight: "700",
                                              },
                                            ]}
                                          >
                                            {dayNum}
                                          </Text>
                                        )}
                                      </View>
                                    </Pressable>
                                  );
                                })}
                              </View>
                            ))}
                          </View>
                          <Text
                            style={[
                              type.caption,
                              { color: colors.textTertiary },
                            ]}
                          >
                            Tap any day (1–9) to mark prayed or undo
                          </Text>
                        </View>

                        {/* Daily Prompt with < Prev Day | Day X | Next Day > Preview */}
                        {dayPrompt ? (
                          <View
                            style={[
                              styles.dayPromptBox,
                              {
                                backgroundColor: colors.bgSurfaceSubtle,
                                borderColor: colors.borderSubtle,
                              },
                            ]}
                          >
                            <View style={styles.promptNavRow}>
                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Previous novena day prayer"
                                accessibilityState={{
                                  disabled: previewDayNumber <= 1,
                                }}
                                disabled={previewDayNumber <= 1}
                                onPress={() => {
                                  triggerHaptic("selection");
                                  setPreviewDayByNovena((prev) => ({
                                    ...prev,
                                    [novena.id]: Math.max(
                                      1,
                                      previewDayNumber - 1,
                                    ),
                                  }));
                                }}
                                style={({ pressed }) => [
                                  styles.promptNavBtn,
                                  {
                                    backgroundColor: colors.bgSurface,
                                    borderColor: colors.borderSubtle,
                                    opacity:
                                      previewDayNumber <= 1
                                        ? 0.35
                                        : pressed
                                          ? 0.72
                                          : 1,
                                  },
                                ]}
                              >
                                <ChevronLeft
                                  size={16}
                                  color={colors.textPrimary}
                                  strokeWidth={2.2}
                                />
                              </Pressable>

                              <View style={styles.promptNavCenter}>
                                <View style={styles.promptLabelRow}>
                                  <BookOpen
                                    size={14}
                                    color={colors.accentPrimary}
                                    strokeWidth={2.1}
                                  />
                                  <Text
                                    style={[
                                      type.caption,
                                      {
                                        color: colors.accentPrimary,
                                        fontWeight: "700",
                                      },
                                    ]}
                                  >
                                    DAY {dayPrompt.day} OF 9
                                  </Text>
                                </View>
                                <Text
                                  numberOfLines={1}
                                  style={[
                                    type.caption,
                                    { color: colors.textSecondary, fontWeight: "600" },
                                  ]}
                                >
                                  {dayPrompt.theme}
                                </Text>
                              </View>

                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Next novena day prayer"
                                accessibilityState={{
                                  disabled: previewDayNumber >= 9,
                                }}
                                disabled={previewDayNumber >= 9}
                                onPress={() => {
                                  triggerHaptic("selection");
                                  setPreviewDayByNovena((prev) => ({
                                    ...prev,
                                    [novena.id]: Math.min(
                                      9,
                                      previewDayNumber + 1,
                                    ),
                                  }));
                                }}
                                style={({ pressed }) => [
                                  styles.promptNavBtn,
                                  {
                                    backgroundColor: colors.bgSurface,
                                    borderColor: colors.borderSubtle,
                                    opacity:
                                      previewDayNumber >= 9
                                        ? 0.35
                                        : pressed
                                          ? 0.72
                                          : 1,
                                  },
                                ]}
                              >
                                <ChevronRight
                                  size={16}
                                  color={colors.textPrimary}
                                  strokeWidth={2.2}
                                />
                              </Pressable>
                            </View>

                            <Text
                              style={[
                                type.subhead,
                                { color: colors.textSecondary },
                              ]}
                            >
                              {dayPrompt.reflection}
                            </Text>

                            <Text
                              style={[
                                type.prayerQuote,
                                { color: colors.textPrimary },
                              ]}
                            >
                              {dayPrompt.prayer}
                            </Text>
                          </View>
                        ) : null}

                        {/* Mark Day X Prayed Button OR Completed + Pray Again */}
                        {!isFinished ? (
                          <Button
                            title={`Mark Day ${activeDayNumber} Prayed`}
                            variant="primary"
                            fullWidth
                            onPress={() => {
                              void handleMarkNovenaDay(novena);
                            }}
                            icon={
                              <Check
                                size={18}
                                color={colors.onAccentFill}
                                strokeWidth={2.4}
                              />
                            }
                          />
                        ) : (
                          <View style={styles.completedSection}>
                            <View
                              style={[
                                styles.completedBanner,
                                {
                                  backgroundColor: colors.bgTintSuccess,
                                  borderColor: colors.borderSubtle,
                                },
                              ]}
                            >
                              <Check
                                size={16}
                                color={colors.statusSuccess}
                                strokeWidth={2.4}
                              />
                              <Text
                                style={[
                                  type.subhead,
                                  styles.flexCol,
                                  {
                                    color: colors.statusSuccess,
                                    fontWeight: "600",
                                  },
                                ]}
                              >
                                All 9 days prayed in gratitude — Deo gratias!
                              </Text>
                            </View>

                            <Button
                              title="Pray Again"
                              variant="secondary"
                              size="sm"
                              fullWidth
                              onPress={() => {
                                void handlePrayNovenaAgain(novena);
                              }}
                              icon={
                                <RotateCcw
                                  size={15}
                                  color={colors.accentPrimary}
                                  strokeWidth={2.2}
                                />
                              }
                            />
                          </View>
                        )}

                        {/* Optional Gentle Daily Reminder Switch & Editable Time */}
                        {!isFinished ? (
                          <View
                            style={[
                              styles.reminderBlock,
                              { borderTopColor: colors.borderSubtle },
                            ]}
                          >
                            <View style={styles.reminderRow}>
                              <View style={styles.reminderLabelGroup}>
                                <Bell
                                  size={16}
                                  color={
                                    novena.reminderEnabled
                                      ? colors.accentPrimary
                                      : colors.textTertiary
                                  }
                                  strokeWidth={2}
                                />
                                <Text
                                  style={[
                                    type.subhead,
                                    styles.flexCol,
                                    { color: colors.textPrimary },
                                  ]}
                                >
                                  Gentle daily prayer reminder
                                </Text>
                              </View>
                              <Switch
                                accessibilityLabel={`Gentle daily reminder for ${novena.title}`}
                                value={novena.reminderEnabled}
                                onValueChange={(nextValue) => {
                                  void handleToggleNovenaReminder(
                                    novena,
                                    nextValue,
                                  );
                                }}
                                trackColor={{
                                  false: colors.borderSubtle,
                                  true: colors.accentFill,
                                }}
                                thumbColor={colors.bgSurface}
                              />
                            </View>

                            {novena.reminderEnabled ? (
                              <View style={styles.reminderTimeControls}>
                                <View
                                  style={[
                                    styles.stepperBox,
                                    {
                                      backgroundColor: colors.bgSurfaceSubtle,
                                      borderColor: colors.borderSubtle,
                                    },
                                  ]}
                                >
                                  <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel="15 minutes earlier"
                                    onPress={() => {
                                      void handleUpdateNovenaTime(
                                        novena,
                                        stepReminderTime(reminderTime, -15),
                                      );
                                    }}
                                    style={styles.stepperBtn}
                                  >
                                    <Minus
                                      size={16}
                                      color={colors.textPrimary}
                                      strokeWidth={2.2}
                                    />
                                  </Pressable>
                                  <View style={styles.timeReadoutRow}>
                                    <Clock
                                      size={15}
                                      color={colors.accentPrimary}
                                      strokeWidth={2.2}
                                    />
                                    <Text
                                      style={[
                                        type.bodyStrong,
                                        styles.tabularText,
                                        { color: colors.textPrimary },
                                      ]}
                                    >
                                      {formatSlotTime12h(
                                        reminderTime.hour,
                                        reminderTime.minute,
                                      )}
                                    </Text>
                                  </View>
                                  <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel="15 minutes later"
                                    onPress={() => {
                                      void handleUpdateNovenaTime(
                                        novena,
                                        stepReminderTime(reminderTime, 15),
                                      );
                                    }}
                                    style={styles.stepperBtn}
                                  >
                                    <Plus
                                      size={16}
                                      color={colors.textPrimary}
                                      strokeWidth={2.2}
                                    />
                                  </Pressable>
                                </View>

                                <View style={styles.presetChipRow}>
                                  {NOVENA_TIME_PRESETS.map((tp) => {
                                    const active =
                                      tp.time.hour === reminderTime.hour &&
                                      tp.time.minute === reminderTime.minute;
                                    return (
                                      <Pressable
                                        key={tp.label}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: active }}
                                        onPress={() => {
                                          void handleUpdateNovenaTime(
                                            novena,
                                            tp.time,
                                          );
                                        }}
                                        style={({ pressed }) => [
                                          styles.timePresetChip,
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
                                          {tp.label}
                                        </Text>
                                      </Pressable>
                                    );
                                  })}
                                </View>
                              </View>
                            ) : null}
                          </View>
                        ) : null}
                      </View>
                    </Card>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Start New Novena Picker */}
          <View
            onLayout={(event) => {
              startNovenaFormYRef.current = event.nativeEvent.layout.y;
            }}
          >
          <Card variant="default" padding="md">
            <View style={styles.formBody}>
              <SectionHeader
                title="Start a 9-Day Novena"
                subtitle="Choose a traditional Catholic novena or create your own"
              />

              <View style={styles.presetList}>
                {NOVENA_PRESETS.map((preset) => {
                  const selected = selectedPresetId === preset.id;
                  return (
                    <Pressable
                      key={preset.id}
                      accessibilityRole="radio"
                      accessibilityLabel={`${preset.title}. ${preset.subtitle}`}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        triggerHaptic("selection");
                        setSelectedPresetId(preset.id);
                      }}
                      style={({ pressed }) => [
                        styles.presetOption,
                        {
                          backgroundColor: selected
                            ? colors.bgTintPrimary
                            : colors.bgSurfaceSubtle,
                          borderColor: selected
                            ? colors.accentPrimary
                            : colors.borderSubtle,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          selected ? type.bodyStrong : type.body,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {preset.title}
                      </Text>
                      <Text
                        style={[type.caption, { color: colors.textSecondary }]}
                      >
                        {preset.subtitle}
                      </Text>
                      {preset.feastNote ? (
                        <Text
                          style={[type.caption, { color: colors.textTertiary }]}
                        >
                          {preset.feastNote}
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>

              {selectedPreset.isCustom ? (
                <TextInput
                  value={customNovenaTitle}
                  onChangeText={setCustomNovenaTitle}
                  placeholder="Custom novena title (e.g., Novena to St. Thérèse)"
                  placeholderTextColor={colors.textTertiary}
                  autoCorrect={false}
                  importantForAutofill="no"
                  accessibilityLabel="Custom novena title"
                  style={[
                    type.body,
                    styles.textInput,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderInteractive,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              ) : null}

              <TextInput
                value={novenaIntention}
                onChangeText={setNovenaIntention}
                placeholder="Optional personal intention for these nine days..."
                placeholderTextColor={colors.textTertiary}
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Optional personal intention for novena"
                style={[
                  type.body,
                  styles.textInput,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />

              {/* Optional Daily Reminder Toggle & Time Picker inside Start Novena */}
              <View
                style={[
                  styles.inlineReminderBox,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.reminderRow}>
                  <View style={styles.reminderLabelGroup}>
                    <Bell
                      size={16}
                      color={
                        startWithReminder
                          ? colors.accentPrimary
                          : colors.textTertiary
                      }
                      strokeWidth={2}
                    />
                    <Text
                      style={[
                        type.bodyStrong,
                        styles.flexCol,
                        { color: colors.textPrimary },
                      ]}
                    >
                      Daily Novena Reminder
                    </Text>
                  </View>
                  <Switch
                    accessibilityLabel="Enable daily reminder when starting this novena"
                    value={startWithReminder}
                    onValueChange={(val) => {
                      void handleToggleStartReminder(val);
                    }}
                    trackColor={{
                      false: colors.borderInteractive,
                      true: colors.accentFill,
                    }}
                    thumbColor={colors.bgSurface}
                  />
                </View>

                {startWithReminder ? (
                  <View style={styles.reminderTimeControls}>
                    <View
                      style={[
                        styles.stepperBox,
                        {
                          backgroundColor: colors.bgSurface,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="15 minutes earlier"
                        onPress={() => {
                          triggerHaptic("selection");
                          setStartReminderTime((prev) =>
                            stepReminderTime(prev, -15),
                          );
                        }}
                        style={styles.stepperBtn}
                      >
                        <Minus
                          size={16}
                          color={colors.textPrimary}
                          strokeWidth={2.2}
                        />
                      </Pressable>
                      <View style={styles.timeReadoutRow}>
                        <Clock
                          size={15}
                          color={colors.accentPrimary}
                          strokeWidth={2.2}
                        />
                        <Text
                          style={[
                            type.bodyStrong,
                            styles.tabularText,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {formatSlotTime12h(
                            startReminderTime.hour,
                            startReminderTime.minute,
                          )}
                        </Text>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="15 minutes later"
                        onPress={() => {
                          triggerHaptic("selection");
                          setStartReminderTime((prev) =>
                            stepReminderTime(prev, 15),
                          );
                        }}
                        style={styles.stepperBtn}
                      >
                        <Plus
                          size={16}
                          color={colors.textPrimary}
                          strokeWidth={2.2}
                        />
                      </Pressable>
                    </View>

                    <View style={styles.presetChipRow}>
                      {NOVENA_TIME_PRESETS.map((tp) => {
                        const active =
                          tp.time.hour === startReminderTime.hour &&
                          tp.time.minute === startReminderTime.minute;
                        return (
                          <Pressable
                            key={tp.label}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            onPress={() => {
                              triggerHaptic("selection");
                              setStartReminderTime(tp.time);
                            }}
                            style={({ pressed }) => [
                              styles.timePresetChip,
                              {
                                backgroundColor: active
                                  ? colors.bgTintPrimary
                                  : colors.bgSurface,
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
                              {tp.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}
              </View>

              <Button
                title="Start 9-Day Novena"
                variant="primary"
                fullWidth
                disabled={!canSubmitNovena}
                loading={isStartingNovena}
                onPress={() => {
                  void handleStartNovena();
                }}
                icon={
                  <Sparkles
                    size={18}
                    color={colors.onAccentFill}
                    strokeWidth={2.2}
                  />
                }
              />
            </View>
          </Card>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmentedTrack: {
    flexDirection: "row",
    padding: spacing.xs,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  segmentBtn: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  formBody: {
    gap: spacing.md,
  },
  collapsibleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: layout.minTouchTarget,
    gap: spacing.sm,
  },
  collapsibleTitleRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  addIconPill: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  categoryPill: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
  },
  textInput: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  topUtilityRow: {
    gap: spacing.sm,
  },
  topShortcutBtn: {
    alignSelf: "flex-start",
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  emptyFilterBody: {
    gap: spacing.sm,
    alignItems: "flex-start",
  },
  inlineEditBody: {
    gap: spacing.sm,
  },
  inlineEditHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  inlineEditActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  flexBtn: {
    flex: 1,
  },
  cardActionBtns: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: -spacing.xs,
    marginRight: -spacing.xs,
  },
  novenaSectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  filterChip: {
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
  listGap: {
    gap: spacing.sm,
  },
  intentionCardBody: {
    gap: spacing.md,
  },
  intentionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  cardActionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  flexCol: {
    flex: 1,
    gap: 2,
  },
  deceasedTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  deleteBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  rowStart: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  topIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  novenaCardBody: {
    gap: spacing.md,
  },
  novenaTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  novenaBadgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: 4,
  },
  dotsWrapper: {
    gap: spacing.xs,
  },
  dotsGrid: {
    gap: spacing.xs,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: spacing.xs,
  },
  dayDotBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  dayDot: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  dayPromptBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.sm,
  },
  promptNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  promptNavBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  promptNavCenter: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  promptLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  completedSection: {
    gap: spacing.sm,
  },
  completedBanner: {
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
  reminderBlock: {
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  reminderLabelGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  reminderTimeControls: {
    gap: spacing.xs,
  },
  stepperBox: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  stepperBtn: {
    width: layout.minTouchTarget,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  timeReadoutRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  tabularText: {
    fontVariant: ["tabular-nums"],
  },
  presetChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  timePresetChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  inlineReminderBox: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  presetList: {
    gap: spacing.sm,
  },
  presetOption: {
    minHeight: layout.minTouchTarget,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    gap: spacing.xs,
  },
});
