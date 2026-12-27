import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { format } from "date-fns";
import {
  BookOpen,
  Check,
  Clock,
  Compass,
  Heart,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react-native";

import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { VIRTUE_PAIRINGS, type VirtuePairing } from "@/liturgy/devotions";
import type {
  MainTabParamList,
  RootStackParamList,
  TodayStackParamList,
} from "@/navigation/types";
import { getLocalDateKey, parseLocalDateOrIso } from "@/services/domain";
import { layout, radii, spacing, useTheme } from "@/theme";
import type { VirtueReflectionOutcome } from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<TodayStackParamList, "Patterns">,
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, "TodayTab">,
    NativeStackScreenProps<RootStackParamList>
  >
>;

interface TimeBucket {
  id: "morning" | "afternoon" | "evening" | "late_night";
  label: string;
  rangeLabel: string;
  count: number;
}

const OUTCOME_META: Record<
  VirtueReflectionOutcome,
  { label: string; tone: BadgeTone }
> = {
  practiced_with_grace: { label: "Practiced with grace", tone: "success" },
  kept_trying: { label: "Kept trying", tone: "gold" },
  entrusted_to_mercy: { label: "Entrusted to mercy", tone: "primary" },
};

function formatHourLabel(hour: number): string {
  const safeHour = ((Math.floor(hour) % 24) + 24) % 24;
  const suffix = safeHour >= 12 ? "PM" : "AM";
  const twelveHour = safeHour % 12 === 0 ? 12 : safeHour % 12;
  return `${twelveHour}:00 ${suffix}`;
}

export function PatternsScreen({ navigation }: Props) {
  const { colors, type } = useTheme();
  const effectiveProfile = useEffectiveProfile();
  const {
    settings,
    habitualSinsNote,
    temptationLogs,
    virtueFocus,
    setHabitualSinsNote,
    logTemptationWithUndo,
    deleteTemptationWithUndo,
    setActiveVirtue,
    renewVirtueIntention,
    logVirtueCheckIn,
    deleteVirtueCheckIn,
    clearVirtueFocus,
    clearGranularData,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const prefersEasternPassions =
    effectiveProfile.canonicalCode === "cceo_1990" ||
    settings.spiritualityId === "hesychast";

  const [showAllVirtues, setShowAllVirtues] = useState(false);
  const [virtuePickerOpen, setVirtuePickerOpen] = useState(false);
  const [intentionDraft, setIntentionDraft] = useState(
    virtueFocus?.intentionNote ?? "",
  );

  const [noteDraft, setNoteDraft] = useState(habitualSinsNote);
  const [saveStatus, setSaveStatus] = useState<"saved" | "dirty" | "saving">("saved");
  const [temptationNote, setTemptationNote] = useState("");
  const [showAllLogs, setShowAllLogs] = useState(false);

  const noteDraftRef = useRef(noteDraft);
  const savedNoteRef = useRef(habitualSinsNote);
  const intentionDraftRef = useRef(intentionDraft);
  const savedIntentionRef = useRef(virtueFocus?.intentionNote ?? "");
  const hasActiveVirtueRef = useRef(Boolean(virtueFocus));
  const virtueFocusRef = useRef(virtueFocus);

  useEffect(() => {
    noteDraftRef.current = noteDraft;
  }, [noteDraft]);

  useEffect(() => {
    intentionDraftRef.current = intentionDraft;
  }, [intentionDraft]);

  useEffect(() => {
    hasActiveVirtueRef.current = Boolean(virtueFocus);
    virtueFocusRef.current = virtueFocus;
  }, [virtueFocus]);

  useEffect(() => {
    if (habitualSinsNote !== savedNoteRef.current) {
      savedNoteRef.current = habitualSinsNote;
      setNoteDraft(habitualSinsNote);
      setSaveStatus("saved");
    }
  }, [habitualSinsNote]);

  useEffect(() => {
    const nextIntention = virtueFocus?.intentionNote ?? "";
    savedIntentionRef.current = nextIntention;
    setIntentionDraft(nextIntention);
  }, [virtueFocus?.activeVirtueId, virtueFocus?.intentionNote]);

  // Persist any unsaved drafts cleanly if the user navigates away before blur.
  useEffect(() => {
    return () => {
      if (noteDraftRef.current !== savedNoteRef.current) {
        void setHabitualSinsNote(noteDraftRef.current);
      }
      if (
        hasActiveVirtueRef.current &&
        intentionDraftRef.current.trim() !== savedIntentionRef.current.trim()
      ) {
        void renewVirtueIntention(intentionDraftRef.current, false);
      }
    };
  }, [renewVirtueIntention, setHabitualSinsNote]);

  const activeVirtue = useMemo<VirtuePairing | null>(() => {
    if (!virtueFocus?.activeVirtueId) {
      return null;
    }
    return (
      VIRTUE_PAIRINGS.find((v) => v.id === virtueFocus.activeVirtueId) ?? null
    );
  }, [virtueFocus?.activeVirtueId]);

  const displayedVirtues = useMemo<VirtuePairing[]>(() => {
    if (showAllVirtues) {
      return VIRTUE_PAIRINGS;
    }
    return VIRTUE_PAIRINGS.filter((item) =>
      prefersEasternPassions ? Boolean(item.easternPassions) : !item.easternPassions,
    );
  }, [prefersEasternPassions, showAllVirtues]);

  const todayKey = getLocalDateKey();
  const isRenewedToday = virtueFocus?.renewedDate === todayKey;

  const recentCheckIns = useMemo(() => {
    if (!virtueFocus) {
      return [];
    }
    return virtueFocus.checkIns
      .filter((item) => item.virtueId === virtueFocus.activeVirtueId)
      .slice(0, 6);
  }, [virtueFocus]);

  const todayCheckIn = useMemo(() => {
    if (!virtueFocus) {
      return null;
    }
    return (
      virtueFocus.checkIns.find(
        (item) =>
          item.virtueId === virtueFocus.activeVirtueId &&
          item.date === todayKey,
      ) ?? null
    );
  }, [todayKey, virtueFocus]);

  const handleSelectVirtue = async (pairing: VirtuePairing) => {
    triggerHaptic("success");
    const isDifferentVirtue = virtueFocus?.activeVirtueId !== pairing.id;
    if (isDifferentVirtue) {
      setIntentionDraft("");
      savedIntentionRef.current = "";
      await setActiveVirtue(pairing.id, undefined);
    } else {
      await setActiveVirtue(pairing.id, intentionDraft.trim() || undefined);
    }
    setVirtuePickerOpen(false);
    showToast(`Virtue focus set to ${pairing.virtue}`);
  };

  const handleClearVirtueFocus = async () => {
    triggerHaptic("selection");
    setIntentionDraft("");
    savedIntentionRef.current = "";
    setVirtuePickerOpen(false);
    await clearVirtueFocus();
    showToast("Virtue focus cleared — choose again anytime");
  };

  const handleRenewIntention = async () => {
    triggerHaptic("light");
    const trimmed = intentionDraft.trim();
    savedIntentionRef.current = trimmed;
    await renewVirtueIntention(trimmed, true);
    showToast("Morning intention renewed in grace");
  };

  const handleIntentionBlur = () => {
    if (!virtueFocus) {
      return;
    }
    const trimmed = intentionDraft.trim();
    if (trimmed !== savedIntentionRef.current.trim()) {
      savedIntentionRef.current = trimmed;
      void renewVirtueIntention(trimmed, false);
    }
  };

  const handleVirtueCheckIn = async (outcome: VirtueReflectionOutcome) => {
    const prevTopId = virtueFocusRef.current?.checkIns[0]?.id;
    triggerHaptic("success");
    await logVirtueCheckIn(outcome);
    showToast(`Reflection noted: ${OUTCOME_META[outcome].label}`, () => {
      const latest = virtueFocusRef.current?.checkIns[0];
      if (latest && latest.id !== prevTopId) {
        void deleteVirtueCheckIn(latest.id);
      }
    });
  };

  const handleDeleteCheckIn = async (id: string) => {
    triggerHaptic("light");
    await deleteVirtueCheckIn(id);
    showToast("Reflection removed");
  };

  const handleSaveNote = async () => {
    if (noteDraft === savedNoteRef.current) {
      setSaveStatus("saved");
      return;
    }
    setSaveStatus("saving");
    try {
      await setHabitualSinsNote(noteDraft);
      savedNoteRef.current = noteDraft;
      setSaveStatus("saved");
      triggerHaptic("light");
    } catch {
      setSaveStatus("dirty");
    }
  };

  const handleLogTemptation = async () => {
    triggerHaptic("light");
    await logTemptationWithUndo(temptationNote.trim() || undefined);
    setTemptationNote("");
  };

  const handleClearHistory = () => {
    if (temptationLogs.length === 0) {
      return;
    }

    const performClear = async () => {
      triggerHaptic("warning");
      await clearGranularData("temptations");
      showToast("Temptation history cleared");
    };

    if (Platform.OS === "web") {
      void performClear();
      return;
    }

    Alert.alert(
      "Clear Temptation History",
      "Remove all logged temptation timestamps from this device?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear History",
          style: "destructive",
          onPress: () => {
            void performClear();
          },
        },
      ],
    );
  };

  const distribution = useMemo(() => {
    const counts: Record<TimeBucket["id"], number> = {
      morning: 0,
      afternoon: 0,
      evening: 0,
      late_night: 0,
    };
    const hourCounts = new Map<number, number>();

    for (const log of temptationLogs) {
      const h = ((Math.floor(log.hour) % 24) + 24) % 24;
      hourCounts.set(h, (hourCounts.get(h) ?? 0) + 1);

      if (h >= 5 && h <= 11) {
        counts.morning += 1;
      } else if (h >= 12 && h <= 16) {
        counts.afternoon += 1;
      } else if (h >= 17 && h <= 21) {
        counts.evening += 1;
      } else {
        counts.late_night += 1;
      }
    }

    const buckets: TimeBucket[] = [
      {
        id: "morning",
        label: "Morning",
        rangeLabel: "5 AM – 12 PM",
        count: counts.morning,
      },
      {
        id: "afternoon",
        label: "Afternoon",
        rangeLabel: "12 PM – 5 PM",
        count: counts.afternoon,
      },
      {
        id: "evening",
        label: "Evening",
        rangeLabel: "5 PM – 10 PM",
        count: counts.evening,
      },
      {
        id: "late_night",
        label: "Late Night",
        rangeLabel: "10 PM – 5 AM",
        count: counts.late_night,
      },
    ];

    let peakHour: number | null = null;
    let peakCount = 0;
    for (const [hour, count] of hourCounts.entries()) {
      if (count > peakCount) {
        peakHour = hour;
        peakCount = count;
      }
    }

    const maxBucketCount = Math.max(1, ...buckets.map((b) => b.count));

    return { buckets, peakHour, peakCount, maxBucketCount };
  }, [temptationLogs]);

  const handleBringToSpiritualDirection = () => {
    triggerHaptic("selection");

    const questionLines: string[] = [];
    const liveIntention = intentionDraft.trim();
    if (activeVirtue) {
      questionLines.push(
        `Particular Examen focus: ${activeVirtue.virtue} (growing beyond ${activeVirtue.vice}).`,
      );
      if (liveIntention) {
        questionLines.push(`Morning intention: ${liveIntention}`);
      }
    }
    if (distribution.peakHour !== null) {
      questionLines.push(
        `Noticeable hours of restlessness/temptation: around ${formatHourLabel(
          distribution.peakHour,
        )}.`,
      );
    }
    questionLines.push(
      "How can I guard my peace and practice this virtue with greater gentleness and trust?",
    );

    const takeawayLines: string[] = [];
    if (noteDraft.trim()) {
      takeawayLines.push(`Personal pattern notes:\n${noteDraft.trim()}`);
    }
    if (recentCheckIns.length > 0) {
      const recentSummary = recentCheckIns
        .slice(0, 3)
        .map((c) => `${c.date}: ${OUTCOME_META[c.outcome].label}`)
        .join("; ");
      takeawayLines.push(`Recent Particular Examen reflections: ${recentSummary}`);
    }

    navigation.navigate("JournalTab", {
      screen: "JournalEditor",
      params: {
        initialMode: "spiritual_direction",
        prefillTitle: "Particular Examen & Patterns",
        prefillSections: {
          questions: questionLines.join("\n\n"),
          takeaways: takeawayLines.join("\n\n"),
        },
      },
      initial: false,
    });
  };

  const displayedLogs = showAllLogs
    ? temptationLogs
    : temptationLogs.slice(0, 10);

  if (settings.kidModeEnabled) {
    return (
      <Screen contentPaddingBottom={spacing.xxl}>
        <Card variant="tintedGold" padding="lg">
          <View style={styles.kidGuardBody}>
            <Sparkles size={26} color={colors.statusGold} strokeWidth={2} />
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              Virtue &amp; Patterns (Adult Tools)
            </Text>
            <Text style={[type.body, { color: colors.textSecondary }]}>
              This section is for older teens and adults practicing the Particular Examen.
              If you ever feel worried or tempted, you can take 3 slow breaths and talk to Jesus right now!
            </Text>
            <Button
              title="Open Peaceful Pause"
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => {
                triggerHaptic("light");
                navigation.navigate("CalmAnchor");
              }}
              icon={<Shield size={19} color={colors.onAccentFill} strokeWidth={2.2} />}
            />
            <Button
              title="Go Back"
              variant="secondary"
              size="lg"
              fullWidth
              onPress={() => {
                triggerHaptic("selection");
                navigation.goBack();
              }}
            />
          </View>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen keyboardVerticalOffset={96} contentPaddingBottom={spacing.xxl}>
      {/* Compassionate CCC 2847 & 1735 Pastoral Note + Calm Anchor CTA */}
      <Card variant="tintedPrimary" padding="md">
        <View style={styles.pastoralCardBody}>
          <View style={styles.rowStart}>
            <Heart
              size={20}
              color={colors.accentPrimary}
              strokeWidth={2}
              style={styles.topIcon}
            />
            <View style={styles.flexCol}>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                Temptation Is Not Sin
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Temptation itself is not sin. Recognizing patterns helps you pray, guard
                your peace, and bring honest awareness to spiritual direction.
              </Text>
              <Text style={[type.caption, { color: colors.accentPrimary }]}>
                Catechism of the Catholic Church §§2847, 1735
              </Text>
            </View>
          </View>

          <Button
            title="Need Peace?"
            variant="secondary"
            size="sm"
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("CalmAnchor");
            }}
            icon={<Shield size={16} color={colors.accentPrimary} strokeWidth={2.1} />}
          />
        </View>
      </Card>

      {/* Current Virtue Focus (Particular Examen) Card */}
      <Card variant="default" padding="md">
        <View style={styles.cardBody}>
          <SectionHeader
            title="Current Virtue Focus"
            subtitle="Particular Examen — grow gently in one virtue at a time (no streaks or guilt)"
            actionLabel={
              virtuePickerOpen
                ? "Done"
                : activeVirtue
                  ? "Change"
                  : undefined
            }
            onActionPress={
              activeVirtue || virtuePickerOpen
                ? () => {
                    triggerHaptic("selection");
                    setVirtuePickerOpen((prev) => !prev);
                  }
                : undefined
            }
          />

          {activeVirtue && !virtuePickerOpen ? (
            <View style={styles.virtueActiveBody}>
              <View
                style={[
                  styles.virtueHeroBox,
                  {
                    backgroundColor: colors.bgTintGold,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.virtueTitleRow}>
                  <Badge
                    label={`${activeVirtue.virtue} vs. ${activeVirtue.vice}`}
                    tone="gold"
                    icon={
                      <Sparkles
                        size={13}
                        color={colors.statusGold}
                        strokeWidth={2.2}
                      />
                    }
                  />
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    {activeVirtue.cccRef}
                  </Text>
                </View>

                <Text style={[type.body, { color: colors.textPrimary }]}>
                  {activeVirtue.description}
                </Text>

                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Daily practice: {activeVirtue.dailyPractice}
                </Text>

                <Text style={[type.prayerQuote, { color: colors.accentPrimary }]}>
                  “{activeVirtue.aspiration}”
                </Text>
              </View>

              {/* Morning Intention */}
              <View style={styles.subSection}>
                <View style={styles.morningHeaderRow}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Morning Intention
                  </Text>
                  {isRenewedToday ? (
                    <Badge
                      label="Renewed today"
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

                <TextInput
                  value={intentionDraft}
                  onChangeText={setIntentionDraft}
                  onBlur={handleIntentionBlur}
                  placeholder="Optional short morning intention (e.g., Pause before answering when tired)"
                  placeholderTextColor={colors.textTertiary}
                  autoCorrect={false}
                  importantForAutofill="no"
                  accessibilityLabel="Optional morning virtue intention note"
                  style={[
                    type.body,
                    styles.singleInput,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderInteractive,
                      color: colors.textPrimary,
                    },
                  ]}
                />

                <Button
                  title="Renew Morning Intention"
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    void handleRenewIntention();
                  }}
                  icon={
                    <RefreshCw
                      size={15}
                      color={colors.textPrimary}
                      strokeWidth={2.1}
                    />
                  }
                />
              </View>

              {/* Evening Qualitative Check-In (Non-Punitive) */}
              <View style={styles.subSection}>
                <View style={styles.morningHeaderRow}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Evening Reflection
                  </Text>
                  {todayCheckIn ? (
                    <Badge
                      label="Logged today"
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
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  Offer your day honestly to God — every honest step counts as growth in grace.
                </Text>

                <View style={styles.checkInButtonsCol}>
                  {(
                    [
                      "practiced_with_grace",
                      "kept_trying",
                      "entrusted_to_mercy",
                    ] as const
                  ).map((outcome) => {
                    const isLoggedToday = todayCheckIn?.outcome === outcome;
                    return (
                      <Pressable
                        key={outcome}
                        accessibilityRole="button"
                        accessibilityLabel={`Log evening reflection: ${OUTCOME_META[outcome].label}`}
                        accessibilityState={{ selected: isLoggedToday }}
                        onPress={() => {
                          void handleVirtueCheckIn(outcome);
                        }}
                        style={({ pressed }) => [
                          styles.checkInOption,
                          {
                            backgroundColor: isLoggedToday
                              ? colors.bgTintPrimary
                              : colors.bgSurfaceSubtle,
                            borderColor: isLoggedToday
                              ? colors.accentPrimary
                              : colors.borderInteractive,
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            type.subhead,
                            {
                              color: isLoggedToday
                                ? colors.accentPrimary
                                : colors.textPrimary,
                              fontWeight: isLoggedToday ? "700" : "600",
                            },
                          ]}
                        >
                          {OUTCOME_META[outcome].label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {recentCheckIns.length > 0 ? (
                  <View style={styles.recentReflectionsBlock}>
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      Recent reflections · Tap any chip to remove
                    </Text>
                    <View style={styles.reflectionChipsRow}>
                      {recentCheckIns.map((item) => {
                        const parsed = parseLocalDateOrIso(item.date);
                        const shortDate = parsed
                          ? format(parsed, "MMM d")
                          : item.date;
                        const meta = OUTCOME_META[item.outcome];
                        return (
                          <Pressable
                            key={item.id}
                            accessibilityRole="button"
                            accessibilityLabel={`Remove reflection from ${shortDate}: ${meta.label}`}
                            onPress={() => {
                              void handleDeleteCheckIn(item.id);
                            }}
                            style={({ pressed }) => [
                              styles.reflectionChipBtn,
                              {
                                backgroundColor: colors.bgSurfaceSubtle,
                                borderColor: colors.borderSubtle,
                                opacity: pressed ? 0.7 : 1,
                              },
                            ]}
                          >
                            <Badge
                              label={`${shortDate} · ${meta.label}`}
                              tone={meta.tone}
                            />
                            <X
                              size={14}
                              color={colors.textTertiary}
                              strokeWidth={2.2}
                            />
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}
              </View>

              <View style={styles.clearFocusRow}>
                <Button
                  title="Clear Focus"
                  variant="ghost"
                  size="sm"
                  onPress={() => {
                    void handleClearVirtueFocus();
                  }}
                  icon={<X size={15} color={colors.textSecondary} strokeWidth={2.2} />}
                />
              </View>
            </View>
          ) : !activeVirtue && !virtuePickerOpen ? (
            <View style={styles.emptyVirtueBody}>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Select one Catholic virtue to practice gently each morning and review in peace each evening.
              </Text>
              <Button
                title="Choose a Virtue Focus"
                variant="primary"
                fullWidth
                onPress={() => {
                  triggerHaptic("selection");
                  setVirtuePickerOpen(true);
                }}
                icon={
                  <Sparkles
                    size={17}
                    color={colors.onAccentFill}
                    strokeWidth={2.2}
                  />
                }
              />
            </View>
          ) : (
            <View style={styles.pickerBody}>
              <View style={styles.pickerToggleRow}>
                <Text
                  style={[
                    type.caption,
                    styles.flexCol,
                    { color: colors.textSecondary },
                  ]}
                >
                  {showAllVirtues
                    ? "Showing all 15 Catholic virtue traditions"
                    : prefersEasternPassions
                      ? "Eastern Catholic Passions & Virtues"
                      : "Seven Heavenly Virtues vs. Capital Sins"}
                </Text>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showAllVirtues
                      ? "Show virtues for my rite"
                      : "Show all Catholic virtues"
                  }
                  onPress={() => {
                    triggerHaptic("selection");
                    setShowAllVirtues((prev) => !prev);
                  }}
                  style={({ pressed }) => [
                    styles.filterToggleBtn,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      type.caption,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    {showAllVirtues ? "For my rite" : "Show all"}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.virtueList}>
                {displayedVirtues.map((pairing) => {
                  const isCurrent = virtueFocus?.activeVirtueId === pairing.id;
                  return (
                    <Pressable
                      key={pairing.id}
                      accessibilityRole="radio"
                      accessibilityLabel={`${pairing.virtue} versus ${pairing.vice}`}
                      accessibilityState={{ selected: isCurrent }}
                      onPress={() => {
                        void handleSelectVirtue(pairing);
                      }}
                      style={({ pressed }) => [
                        styles.virtueOption,
                        {
                          backgroundColor: isCurrent
                            ? colors.bgTintPrimary
                            : colors.bgSurfaceSubtle,
                          borderColor: isCurrent
                            ? colors.accentPrimary
                            : colors.borderSubtle,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <View style={styles.virtueOptionHeader}>
                        <Text
                          style={[
                            type.bodyStrong,
                            styles.flexCol,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {pairing.virtue} vs. {pairing.vice}
                        </Text>
                        {pairing.easternPassions ? (
                          <Badge label="Eastern" tone="neutral" />
                        ) : null}
                      </View>
                      <Text
                        style={[type.caption, { color: colors.textSecondary }]}
                      >
                        {pairing.description}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {activeVirtue ? (
                <Button
                  title="Clear Focus"
                  variant="ghost"
                  size="sm"
                  fullWidth
                  onPress={() => {
                    void handleClearVirtueFocus();
                  }}
                  icon={<X size={15} color={colors.textSecondary} strokeWidth={2.2} />}
                />
              ) : null}
            </View>
          )}

          {/* Spiritual Direction Handoff */}
          <View
            style={[
              styles.directionHandoffWrap,
              { borderTopColor: colors.borderSubtle },
            ]}
          >
            <Button
              title="Bring to Spiritual Direction"
              variant="ghost"
              size="sm"
              fullWidth
              onPress={handleBringToSpiritualDirection}
              icon={
                <BookOpen
                  size={16}
                  color={colors.accentPrimary}
                  strokeWidth={2.1}
                />
              }
            />
          </View>
        </View>
      </Card>

      {/* Habitual Struggles Note Card */}
      <Card variant="default" padding="md">
        <View style={styles.cardBody}>
          <SectionHeader
            title="Habitual Struggles Note"
            subtitle="Private notes on near occasions, triggers, or counsel to bring to spiritual direction"
          />

          <TextInput
            value={noteDraft}
            onChangeText={(text) => {
              setNoteDraft(text);
              setSaveStatus(text === savedNoteRef.current ? "saved" : "dirty");
            }}
            onBlur={() => {
              void handleSaveNote();
            }}
            placeholder="Write quietly about recurring patterns, moments of vulnerability, or practical safeguards that help you stay peaceful..."
            placeholderTextColor={colors.textTertiary}
            multiline
            textAlignVertical="top"
            autoCorrect={false}
            importantForAutofill="no"
            accessibilityLabel="Habitual struggles note"
            style={[
              type.body,
              styles.noteInput,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderInteractive,
                color: colors.textPrimary,
              },
            ]}
          />

          <View style={styles.noteFooter}>
            <View style={styles.saveIndicator}>
              {saveStatus === "saved" ? (
                <Check size={15} color={colors.statusSuccess} strokeWidth={2.4} />
              ) : (
                <ShieldCheck size={15} color={colors.textTertiary} strokeWidth={2} />
              )}
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  type.caption,
                  {
                    color:
                      saveStatus === "saved"
                        ? colors.statusSuccess
                        : colors.textSecondary,
                  },
                ]}
              >
                {saveStatus === "saving"
                  ? "Saving locally..."
                  : saveStatus === "dirty"
                    ? "Unsaved changes"
                    : "Saved locally on device"}
              </Text>
            </View>

            <Button
              title="Save Note"
              variant="secondary"
              size="sm"
              disabled={saveStatus === "saved" || saveStatus === "saving"}
              loading={saveStatus === "saving"}
              onPress={() => {
                void handleSaveNote();
              }}
            />
          </View>
        </View>
      </Card>

      {/* Hours of Temptation Card */}
      <Card variant="default" padding="md">
        <View style={styles.cardBody}>
          <SectionHeader
            title="Hours of Temptation"
            subtitle="Notice when restlessness or temptation tends to visit"
          />

          <View style={styles.logForm}>
            <TextInput
              value={temptationNote}
              onChangeText={setTemptationNote}
              placeholder="Optional context (e.g., fatigue, stress, scrolling)"
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              importantForAutofill="no"
              accessibilityLabel="Optional temptation context note"
              style={[
                type.body,
                styles.singleInput,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderInteractive,
                  color: colors.textPrimary,
                },
              ]}
            />

            <Button
              title="Log Temptation Now"
              variant="primary"
              fullWidth
              onPress={() => {
                void handleLogTemptation();
              }}
              icon={<Plus size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
            />
          </View>

          {temptationLogs.length > 0 ? (
            <>
              {/* 24-Hour Distribution Summary */}
              <View
                style={[
                  styles.summaryBox,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.peakRow}>
                  <View style={styles.peakTitleRow}>
                    <Clock size={16} color={colors.accentPrimary} strokeWidth={2.2} />
                    <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                      24-Hour Distribution
                    </Text>
                  </View>
                  {distribution.peakHour !== null ? (
                    <Badge
                      label={`Peak: ${formatHourLabel(distribution.peakHour)}`}
                      tone="gold"
                    />
                  ) : null}
                </View>

                <View style={styles.bucketList}>
                  {distribution.buckets.map((bucket) => {
                    const widthPct = Math.round(
                      (bucket.count / distribution.maxBucketCount) * 100,
                    );
                    return (
                      <View
                        key={bucket.id}
                        accessible
                        accessibilityLabel={`${bucket.label}, ${bucket.rangeLabel}: ${bucket.count} ${
                          bucket.count === 1 ? "log" : "logs"
                        }`}
                        style={styles.bucketRow}
                      >
                        <View style={styles.bucketMeta}>
                          <Text style={[type.subhead, { color: colors.textPrimary }]}>
                            {bucket.label}
                          </Text>
                          <Text style={[type.caption, { color: colors.textTertiary }]}>
                            {bucket.rangeLabel}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.barTrack,
                            { backgroundColor: colors.bgSurface },
                          ]}
                        >
                          <View
                            style={[
                              styles.barFill,
                              {
                                backgroundColor:
                                  bucket.count > 0
                                    ? colors.accentFill
                                    : "transparent",
                                width: bucket.count > 0 ? `${Math.max(8, widthPct)}%` : "0%",
                              },
                            ]}
                          />
                        </View>

                        <Text
                          style={[
                            type.bodyStrong,
                            styles.bucketCount,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {bucket.count}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Recent Entries */}
              <View style={styles.logsSection}>
                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  Recent Entries ({temptationLogs.length})
                </Text>

                <View
                  style={[
                    styles.logList,
                    {
                      borderColor: colors.borderSubtle,
                      backgroundColor: colors.bgSurface,
                    },
                  ]}
                >
                  {displayedLogs.map((log, index) => {
                    const parsed = parseLocalDateOrIso(log.timestamp);
                    const formattedTime = parsed
                      ? format(parsed, "MMM d, yyyy · h:mm a")
                      : log.timestamp;

                    return (
                      <View
                        key={log.id}
                        style={[
                          styles.logRow,
                          index > 0
                            ? {
                                borderTopWidth: StyleSheet.hairlineWidth,
                                borderTopColor: colors.borderSubtle,
                              }
                            : null,
                        ]}
                      >
                        <View style={styles.flexCol}>
                          <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                            {formattedTime}
                          </Text>
                          {log.note ? (
                            <Text style={[type.subhead, { color: colors.textSecondary }]}>
                              {log.note}
                            </Text>
                          ) : null}
                        </View>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Delete temptation entry from ${formattedTime}`}
                          onPress={() => {
                            triggerHaptic("light");
                            void deleteTemptationWithUndo(log.id);
                          }}
                          style={({ pressed }) => [
                            styles.deleteBtn,
                            {
                              backgroundColor: pressed
                                ? colors.bgTintDanger
                                : "transparent",
                              opacity: pressed ? 0.76 : 1,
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
                    );
                  })}
                </View>

                {temptationLogs.length > 10 ? (
                  <Button
                    title={
                      showAllLogs
                        ? "Show Fewer"
                        : `Show All ${temptationLogs.length} Entries`
                    }
                    variant="ghost"
                    size="sm"
                    onPress={() => setShowAllLogs((prev) => !prev)}
                  />
                ) : null}
              </View>

              <Button
                title="Clear Temptation History"
                variant="danger"
                size="sm"
                fullWidth
                onPress={handleClearHistory}
                icon={
                  <Trash2
                    size={16}
                    color={
                      colors.scheme === "light"
                        ? colors.onAccentFill
                        : colors.statusDanger
                    }
                    strokeWidth={2.2}
                  />
                }
              />
            </>
          ) : (
            <View style={styles.emptyTemptationRow}>
              <Compass size={16} color={colors.textTertiary} strokeWidth={2} />
              <Text style={[type.subhead, styles.flexCol, { color: colors.textSecondary }]}>
                No temptation timestamps recorded yet. Tap “Log Temptation Now” whenever
                you want to note a recurring time of vulnerability.
              </Text>
            </View>
          )}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kidGuardBody: {
    gap: spacing.md,
    alignItems: "flex-start",
  },
  emptyVirtueBody: {
    gap: spacing.md,
  },
  clearFocusRow: {
    alignItems: "flex-start",
  },
  reflectionChipBtn: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.sm,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  pastoralCardBody: {
    gap: spacing.md,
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
  flexCol: {
    flex: 1,
    gap: spacing.xs,
  },
  cardBody: {
    gap: spacing.md,
  },
  virtueActiveBody: {
    gap: spacing.md,
  },
  virtueHeroBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.sm,
  },
  virtueTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  subSection: {
    gap: spacing.sm,
  },
  morningHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  checkInButtonsCol: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  checkInOption: {
    minHeight: layout.minTouchTarget,
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  recentReflectionsBlock: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  reflectionChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  pickerBody: {
    gap: spacing.sm,
  },
  pickerToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  filterToggleBtn: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  virtueList: {
    gap: spacing.sm,
  },
  virtueOption: {
    minHeight: layout.minTouchTarget,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    gap: spacing.xs,
  },
  virtueOptionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  directionHandoffWrap: {
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  noteInput: {
    minHeight: 128,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  noteFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  saveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flex: 1,
  },
  logForm: {
    gap: spacing.sm,
  },
  singleInput: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  summaryBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.md,
  },
  peakRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  peakTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  bucketList: {
    gap: spacing.sm,
  },
  bucketRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  bucketMeta: {
    width: 96,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: radii.pill,
  },
  bucketCount: {
    width: 28,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  logsSection: {
    gap: spacing.sm,
  },
  logList: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  logRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
  },
  deleteBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTemptationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
});
