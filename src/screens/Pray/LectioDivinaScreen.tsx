import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Award,
  BookHeart,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Highlighter,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sun,
  SunDim,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DevotionScheduleModal } from "@/components/DevotionScheduleModal";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import { useSanctuaryMode, type UseSanctuaryModeResult } from "@/hooks/useSanctuaryMode";
import { getLiturgicalDay } from "@/liturgy/calendars";
import { getScripturePassage } from "@/liturgy/lectionary/bible";
import { getLectionaryForDay, getUsccbReadingsUrl } from "@/liturgy/lectionary/citations";
import type { MainTabParamList, PrayStackParamList } from "@/navigation/types";
import {
  cancelContemplatioCompletionNotification,
  scheduleContemplatioCompletionNotification,
} from "@/services/notifications";
import { layout, radii, spacing, ThemeProvider, useTheme } from "@/theme";
import type { LectioDraft } from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<PrayStackParamList, "LectioDivina">,
  BottomTabScreenProps<MainTabParamList>
>;

type LectioStepIndex = 0 | 1 | 2 | 3 | 4;

const STEPS: ReadonlyArray<{
  index: LectioStepIndex;
  shortTitle: string;
  latin: string;
  english: string;
  guidance: string;
}> = [
  {
    index: 0,
    shortTitle: "1. Lectio",
    latin: "Lectio",
    english: "Sacred Reading",
    guidance:
      "Read today's Gospel slowly. Tap any verse that draws your attention or stirs your heart.",
  },
  {
    index: 1,
    shortTitle: "2. Meditatio",
    latin: "Meditatio",
    english: "Quiet Meditation",
    guidance:
      "Turn the highlighted word over gently in your heart. What is Christ revealing to you today?",
  },
  {
    index: 2,
    shortTitle: "3. Oratio",
    latin: "Oratio",
    english: "Heartfelt Prayer",
    guidance:
      "Respond honestly to Jesus in your own words — with gratitude, trust, contrition, or petition.",
  },
  {
    index: 3,
    shortTitle: "4. Contemplatio",
    latin: "Contemplatio",
    english: "Silent Resting in God",
    guidance:
      "Set aside words for a few quiet minutes and simply rest in God's loving presence.",
  },
  {
    index: 4,
    shortTitle: "5. Actio",
    latin: "Actio",
    english: "Loving Action",
    guidance:
      "Choose one simple, concrete way to live this Gospel in charity today, then save your reflection.",
  },
];

const TIMER_PRESETS_MINUTES: readonly number[] = [2, 5, 10, 30];

function parseDateKeyToLocalNoon(dateKey?: string): Date {
  if (dateKey) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0, 0);
    }
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
}

function formatTimerClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface InnerProps {
  navigation: Props["navigation"];
  route: Props["route"];
  sanctuary: UseSanctuaryModeResult;
}

function LectioDivinaContent({ navigation, route, sanctuary }: InnerProps) {
  const { colors, type } = useTheme();
  const {
    settings,
    isHydrated,
    lectioDraft,
    saveLectioDraft,
    clearLectioDraft,
    saveJournalEntry,
    isDevotionBookmarked,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const targetDate = useMemo(
    () => parseDateKeyToLocalNoon(route.params?.dateKey),
    [route.params?.dateKey],
  );

  const day = useMemo(
    () => getLiturgicalDay(targetDate, settings.riteId, settings.calendarConfig),
    [targetDate, settings.riteId, settings.calendarConfig],
  );

  const lectionary = useMemo(() => getLectionaryForDay(day), [day]);

  const gospelPassage = useMemo(
    () => getScripturePassage(lectionary.gospel.citation),
    [lectionary.gospel.citation],
  );

  const targetDateKey = day.dateKey;
  const isBookmarked = isDevotionBookmarked("lectio", "lectio");

  const [stepIndex, setStepIndex] = useState<LectioStepIndex>(0);
  const [highlightedVerseKeys, setHighlightedVerseKeys] = useState<string[]>(() =>
    lectioDraft?.dateKey === targetDateKey ? lectioDraft.highlightedVerseKeys : [],
  );
  const [customPhrase, setCustomPhrase] = useState<string>("");
  const [meditatioText, setMeditatioText] = useState<string>(() =>
    lectioDraft?.dateKey === targetDateKey ? lectioDraft.meditatio : "",
  );
  const [oratioText, setOratioText] = useState<string>(() =>
    lectioDraft?.dateKey === targetDateKey ? lectioDraft.oratio : "",
  );
  const [contemplatioNote, setContemplatioNote] = useState<string>("");
  const [actioText, setActioText] = useState<string>(() =>
    lectioDraft?.dateKey === targetDateKey ? lectioDraft.actio : "",
  );
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);

  // Contemplatio silent timer state
  const [selectedMinutes, setSelectedMinutes] = useState<number>(5);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(5 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerCompletedOnce, setTimerCompletedOnce] = useState<boolean>(false);
  const endTimeRef = useRef<number | null>(null);
  const timerRunningRef = useRef<boolean>(false);

  // Journal save state
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);

  // Draft hydration & debounced persistence refs
  const hydratedDateKeyRef = useRef<string | null>(null);
  const draftDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirtyDraftRef = useRef<boolean>(false);
  const latestDraftRef = useRef<LectioDraft | null>(null);
  const skipNextAutoSaveRef = useRef<boolean>(true);

  useEffect(() => {
    timerRunningRef.current = timerRunning;
  }, [timerRunning]);

  // Hydrate draft once per targetDateKey after store hydration
  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    if (hydratedDateKeyRef.current === targetDateKey) {
      return;
    }
    hydratedDateKeyRef.current = targetDateKey;
    skipNextAutoSaveRef.current = true;
    setSavedEntryId(null);

    if (lectioDraft && lectioDraft.dateKey === targetDateKey) {
      setHighlightedVerseKeys(
        Array.isArray(lectioDraft.highlightedVerseKeys)
          ? lectioDraft.highlightedVerseKeys
          : [],
      );
      setMeditatioText(lectioDraft.meditatio ?? "");
      setOratioText(lectioDraft.oratio ?? "");
      setActioText(lectioDraft.actio ?? "");
    } else {
      setHighlightedVerseKeys([]);
      setMeditatioText("");
      setOratioText("");
      setActioText("");
    }
  }, [isHydrated, targetDateKey, lectioDraft]);

  // Debounced auto-save for in-progress Lectio Divina draft
  useEffect(() => {
    if (!isHydrated || hydratedDateKeyRef.current !== targetDateKey) {
      return;
    }
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }

    const hasContent =
      highlightedVerseKeys.length > 0 ||
      meditatioText.trim().length > 0 ||
      oratioText.trim().length > 0 ||
      actioText.trim().length > 0;

    if (!hasContent && (!lectioDraft || lectioDraft.dateKey !== targetDateKey)) {
      return;
    }

    const draft: LectioDraft = {
      dateKey: targetDateKey,
      highlightedVerseKeys,
      meditatio: meditatioText,
      oratio: oratioText,
      actio: actioText,
      updatedAt: new Date().toISOString(),
    };
    latestDraftRef.current = draft;
    dirtyDraftRef.current = true;

    if (draftDebounceRef.current) {
      clearTimeout(draftDebounceRef.current);
    }
    draftDebounceRef.current = setTimeout(() => {
      draftDebounceRef.current = null;
      dirtyDraftRef.current = false;
      void saveLectioDraft(draft);
    }, 400);

    return () => {
      if (draftDebounceRef.current) {
        clearTimeout(draftDebounceRef.current);
        draftDebounceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isHydrated,
    targetDateKey,
    highlightedVerseKeys,
    meditatioText,
    oratioText,
    actioText,
    saveLectioDraft,
  ]);

  // Flush unsaved draft on unmount & cancel background notification ONLY when paused
  useEffect(() => {
    return () => {
      if (draftDebounceRef.current) {
        clearTimeout(draftDebounceRef.current);
        draftDebounceRef.current = null;
      }
      if (dirtyDraftRef.current && latestDraftRef.current) {
        dirtyDraftRef.current = false;
        void saveLectioDraft(latestDraftRef.current);
      }
      if (!timerRunningRef.current) {
        void cancelContemplatioCompletionNotification();
      }
    };
  }, [saveLectioDraft]);

  // Contemplatio timer tick loop
  useEffect(() => {
    if (!timerRunning) {
      return;
    }

    const interval = setInterval(() => {
      if (endTimeRef.current === null) {
        return;
      }
      const leftMs = endTimeRef.current - Date.now();
      if (leftMs <= 0) {
        endTimeRef.current = null;
        timerRunningRef.current = false;
        setRemainingSeconds(0);
        setTimerRunning(false);
        setTimerCompletedOnce(true);
        void cancelContemplatioCompletionNotification();
        triggerHaptic("success");
        showToast("Silent contemplation complete — peace be with you.");
      } else {
        setRemainingSeconds(Math.ceil(leftMs / 1000));
      }
    }, 350);

    return () => {
      clearInterval(interval);
    };
  }, [timerRunning, triggerHaptic, showToast]);

  const highlightedVersesText = useMemo(() => {
    const selectedSet = new Set(highlightedVerseKeys);
    const verses = gospelPassage.verses.filter((v) =>
      selectedSet.has(`${v.chapter}:${v.verse}`),
    );
    if (verses.length === 0) {
      return "";
    }
    return verses.map((v) => `${v.verse} ${v.text}`).join(" ");
  }, [gospelPassage.verses, highlightedVerseKeys]);

  const effectiveLectioHighlight = useMemo(() => {
    const custom = customPhrase.trim();
    if (custom && highlightedVersesText) {
      return `"${custom}"\n\n${highlightedVersesText}`;
    }
    if (custom) {
      return `"${custom}"`;
    }
    return highlightedVersesText;
  }, [customPhrase, highlightedVersesText]);

  const handleToggleVerse = (verseKey: string) => {
    triggerHaptic("selection");
    setHighlightedVerseKeys((prev) =>
      prev.includes(verseKey)
        ? prev.filter((k) => k !== verseKey)
        : [...prev, verseKey],
    );
  };

  const handleSelectTimerMinutes = (minutes: number) => {
    triggerHaptic("selection");
    timerRunningRef.current = false;
    setTimerRunning(false);
    endTimeRef.current = null;
    setSelectedMinutes(minutes);
    setRemainingSeconds(minutes * 60);
    setTimerCompletedOnce(false);
    void cancelContemplatioCompletionNotification();
  };

  const handleStartPauseTimer = () => {
    if (timerRunning) {
      triggerHaptic("selection");
      if (endTimeRef.current !== null) {
        const leftSec = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
        setRemainingSeconds(leftSec);
      }
      endTimeRef.current = null;
      timerRunningRef.current = false;
      setTimerRunning(false);
      void cancelContemplatioCompletionNotification();
    } else {
      triggerHaptic("light");
      const baseSeconds = remainingSeconds > 0 ? remainingSeconds : selectedMinutes * 60;
      setRemainingSeconds(baseSeconds);
      endTimeRef.current = Date.now() + baseSeconds * 1000;
      timerRunningRef.current = true;
      setTimerCompletedOnce(false);
      setTimerRunning(true);
      void scheduleContemplatioCompletionNotification(
        baseSeconds,
        settings.discreetNotifications,
      );
    }
  };

  const handleResetTimer = () => {
    triggerHaptic("selection");
    timerRunningRef.current = false;
    setTimerRunning(false);
    endTimeRef.current = null;
    setRemainingSeconds(selectedMinutes * 60);
    setTimerCompletedOnce(false);
    void cancelContemplatioCompletionNotification();
  };

  const handleRecordScriptureIndulgence = () => {
    triggerHaptic("selection");
    navigation.navigate("TodayTab", {
      screen: "Indulgences",
      params: { prefillWorkId: "sacred_scripture" },
    });
  };

  const handleSaveToJournal = async () => {
    if (isSaving) {
      return;
    }
    setIsSaving(true);
    try {
      const contemplatioSummary = [
        timerCompletedOnce
          ? `Completed ${selectedMinutes} minutes of silent resting in God.`
          : remainingSeconds < selectedMinutes * 60
            ? `Spent ${Math.max(1, Math.round((selectedMinutes * 60 - remainingSeconds) / 60))} minute(s) in quiet contemplation.`
            : "",
        contemplatioNote.trim(),
      ]
        .filter(Boolean)
        .join("\n\n");

      const entry = await saveJournalEntry({
        id: savedEntryId ?? undefined,
        mode: "lectio_divina",
        title: `Lectio Divina — ${lectionary.gospel.citation}`,
        sections: {
          passage: `${lectionary.gospel.citation} (${day.title})`,
          lectio: effectiveLectioHighlight || lectionary.gospel.citation,
          meditatio: meditatioText.trim(),
          oratio: oratioText.trim(),
          contemplatio: contemplatioSummary,
          actio: actioText.trim(),
        },
      });

      if (draftDebounceRef.current) {
        clearTimeout(draftDebounceRef.current);
        draftDebounceRef.current = null;
      }
      dirtyDraftRef.current = false;
      latestDraftRef.current = null;
      await clearLectioDraft();

      setSavedEntryId(entry.id);
      triggerHaptic("success");
      showToast("Saved Lectio Divina to Spiritual Journal");
    } finally {
      setIsSaving(false);
    }
  };

  const currentStep = STEPS[stepIndex];
  const canShowScriptureIndulgence =
    settings.showIndulgences && !settings.kidModeEnabled;

  const handlePrevStep = () => {
    if (stepIndex > 0) {
      triggerHaptic("selection");
      setStepIndex((stepIndex - 1) as LectioStepIndex);
    }
  };

  const handleNextStep = () => {
    if (stepIndex < 4) {
      triggerHaptic("selection");
      setStepIndex((stepIndex + 1) as LectioStepIndex);
    }
  };

  return (
    <Screen
      scrollable
      contentPaddingBottom={spacing.xxl}
      header={
        <View
          style={[
            styles.stepStripWrap,
            {
              backgroundColor: colors.bgSurface,
              borderBottomColor: colors.borderSubtle,
            },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stepStrip}
            style={styles.stepScroll}
          >
            {STEPS.map((step) => {
              const active = step.index === stepIndex;
              const visited = step.index < stepIndex;
              return (
                <Pressable
                  key={step.shortTitle}
                  accessibilityRole="tab"
                  accessibilityLabel={`${step.shortTitle}: ${step.english}`}
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    triggerHaptic("selection");
                    setStepIndex(step.index);
                  }}
                  style={({ pressed }) => [
                    styles.stepChip,
                    {
                      backgroundColor: active
                        ? colors.accentFill
                        : visited
                          ? colors.bgTintPrimary
                          : colors.bgSurfaceSubtle,
                      borderColor: active
                        ? colors.accentFill
                        : visited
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
                          ? colors.onAccentFill
                          : visited
                            ? colors.accentPrimary
                            : colors.textSecondary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    {step.shortTitle}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View
            style={[
              styles.headerBookmarkWrap,
              { borderLeftColor: colors.borderSubtle },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isBookmarked
                  ? "Manage Lectio Divina bookmark and reminder schedule"
                  : "Bookmark and schedule Lectio Divina"
              }
              accessibilityState={{ selected: isBookmarked }}
              onPress={() => {
                triggerHaptic("selection");
                setShowScheduleModal(true);
              }}
              style={({ pressed }) => [
                styles.bookmarkButton,
                {
                  backgroundColor: isBookmarked
                    ? colors.bgTintGold
                    : colors.bgSurfaceSubtle,
                  borderColor: isBookmarked
                    ? colors.statusGold
                    : colors.borderSubtle,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Bookmark
                size={18}
                color={isBookmarked ? colors.statusGold : colors.textPrimary}
                fill={isBookmarked ? colors.statusGold : "transparent"}
                strokeWidth={2.1}
              />
            </Pressable>
          </View>
        </View>
      }
      footer={
        <View
          style={[
            styles.footerBar,
            {
              backgroundColor: colors.bgSurface,
              borderTopColor: colors.borderSubtle,
            },
          ]}
        >
          <Button
            title="Previous"
            variant="secondary"
            size="md"
            disabled={stepIndex === 0}
            icon={<ChevronLeft size={18} color={colors.textPrimary} strokeWidth={2.2} />}
            onPress={handlePrevStep}
            style={styles.footerBtn}
          />
          {stepIndex < 4 ? (
            <Button
              title={`Next: ${STEPS[stepIndex + 1].latin}`}
              variant="primary"
              size="md"
              icon={<ChevronRight size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
              onPress={handleNextStep}
              style={styles.footerBtn}
            />
          ) : (
            <Button
              title={savedEntryId ? "Update Journal Entry" : "Save to Journal"}
              variant="primary"
              size="md"
              loading={isSaving}
              icon={<Save size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
              onPress={() => {
                void handleSaveToJournal();
              }}
              style={styles.footerBtn}
            />
          )}
        </View>
      }
    >
      {/* Active Step Guidance Header */}
      <Card variant="subtle" padding="md">
        <View style={styles.stepHeaderCol}>
          <View style={styles.badgeRow}>
            <Badge label={`${currentStep.latin} · ${currentStep.english}`} tone="primary" />
            <Badge label={lectionary.gospel.citation} tone="gold" />
          </View>
          <Text style={[type.body, { color: colors.textSecondary }]}>
            {currentStep.guidance}
          </Text>
        </View>
      </Card>

      {/* ─── STEP 1: LECTIO ────────────────────────────────────────────────── */}
      {stepIndex === 0 ? (
        <View style={styles.sectionStack}>
          <SectionHeader
            title="Today's Gospel"
            subtitle={`${day.title} · Tap any verse to highlight`}
          />

          <Card variant="default" padding="md">
            <View style={styles.versesCol}>
              <View style={styles.gospelMetaRow}>
                <View style={styles.gospelMetaLeft}>
                  <BookOpen size={16} color={colors.accentPrimary} strokeWidth={2.2} />
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {lectionary.gospel.citation}
                  </Text>
                </View>
                <Badge
                  label={
                    highlightedVerseKeys.length > 0
                      ? `${highlightedVerseKeys.length} highlighted`
                      : "Tap verses"
                  }
                  tone={highlightedVerseKeys.length > 0 ? "gold" : "neutral"}
                  icon={
                    <Highlighter
                      size={12}
                      color={
                        highlightedVerseKeys.length > 0
                          ? colors.statusGold
                          : colors.textSecondary
                      }
                      strokeWidth={2.2}
                    />
                  }
                />
              </View>

              {gospelPassage.verses.map((v) => {
                const key = `${v.chapter}:${v.verse}`;
                const selected = highlightedVerseKeys.includes(key);
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityLabel={`Verse ${v.verse}: ${v.text}`}
                    accessibilityState={{ selected }}
                    onPress={() => handleToggleVerse(key)}
                    style={({ pressed }) => [
                      styles.verseRow,
                      {
                        backgroundColor: selected
                          ? colors.bgTintGold
                          : pressed
                            ? colors.bgSurfaceSubtle
                            : "transparent",
                        borderColor: selected ? colors.statusGold : "transparent",
                      },
                    ]}
                  >
                    <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                      <Text
                        style={[
                          type.caption,
                          {
                            color: selected ? colors.statusGold : colors.textTertiary,
                            fontWeight: "700",
                          },
                        ]}
                      >
                        {v.verse}{" "}
                      </Text>
                      {v.text}
                    </Text>
                  </Pressable>
                );
              })}

              <View style={styles.scriptureFooterRow}>
                <Text style={[type.caption, styles.flexCol, { color: colors.textTertiary }]}>
                  {gospelPassage.translationLabel}
                </Text>
                {!settings.kidModeEnabled ? (
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel="Open today's readings on USCCB website"
                    onPress={() => {
                      void Linking.openURL(getUsccbReadingsUrl(day.dateKey));
                    }}
                    style={({ pressed }) => [
                      styles.usccbLink,
                      { opacity: pressed ? 0.72 : 1 },
                    ]}
                  >
                    <ExternalLink size={14} color={colors.accentPrimary} strokeWidth={2.2} />
                    <Text
                      style={[
                        type.caption,
                        { color: colors.accentPrimary, fontWeight: "700" },
                      ]}
                    >
                      USCCB
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          </Card>

          <Card variant="default" padding="md">
            <View style={styles.inputCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                A word or short phrase that stood out (optional)
              </Text>
              <TextInput
                value={customPhrase}
                onChangeText={setCustomPhrase}
                placeholder="Type a short phrase that spoke to your heart..."
                placeholderTextColor={colors.textTertiary}
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Word or phrase that stood out"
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
            </View>
          </Card>
        </View>
      ) : null}

      {/* ─── STEP 2: MEDITATIO ─────────────────────────────────────────────── */}
      {stepIndex === 1 ? (
        <View style={styles.sectionStack}>
          {effectiveLectioHighlight ? (
            <Card variant="tintedGold" padding="md">
              <View style={styles.inputCol}>
                <Badge label={`Highlighted · ${lectionary.gospel.citation}`} tone="gold" />
                <Text style={[type.prayerQuote, { color: colors.textPrimary }]}>
                  {effectiveLectioHighlight}
                </Text>
              </View>
            </Card>
          ) : (
            <Card variant="subtle" padding="md">
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                You did not highlight a specific verse yet — you can return to Lectio anytime or
                reflect freely on {lectionary.gospel.citation}.
              </Text>
            </Card>
          )}

          <Card variant="default" padding="md">
            <View style={styles.inputCol}>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                What is the Lord saying to you today?
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Notice any invitation, consolation, memory, or gentle call to conversion in this
                passage.
              </Text>
              <TextInput
                value={meditatioText}
                onChangeText={setMeditatioText}
                placeholder="Write your meditation quietly here..."
                placeholderTextColor={colors.textTertiary}
                multiline
                textAlignVertical="top"
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Meditatio reflection input"
                style={[
                  type.body,
                  styles.multilineInput,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          </Card>
        </View>
      ) : null}

      {/* ─── STEP 3: ORATIO ────────────────────────────────────────────────── */}
      {stepIndex === 2 ? (
        <View style={styles.sectionStack}>
          {effectiveLectioHighlight ? (
            <Card variant="subtle" padding="md">
              <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
                {effectiveLectioHighlight}
              </Text>
            </Card>
          ) : null}

          <Card variant="default" padding="md">
            <View style={styles.inputCol}>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                Speak to Christ from Your Heart
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                Answer God's Word with simple honesty — praise, thanksgiving, asking for grace, or
                placing a worry into His hands.
              </Text>
              <TextInput
                value={oratioText}
                onChangeText={setOratioText}
                placeholder="Lord Jesus, ..."
                placeholderTextColor={colors.textTertiary}
                multiline
                textAlignVertical="top"
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Oratio prayer to Christ input"
                style={[
                  type.body,
                  styles.multilineInput,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          </Card>
        </View>
      ) : null}

      {/* ─── STEP 4: CONTEMPLATIO (SILENT RESTING TIMER + OLED) ───────────── */}
      {stepIndex === 3 ? (
        <View style={styles.sectionStack}>
          <Card variant="default" padding="lg">
            <View style={styles.timerCardCol}>
              <View style={styles.sanctuaryRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    sanctuary.isOled ? "Disable pure black OLED mode" : "Enable pure black OLED mode"
                  }
                  accessibilityState={{ selected: sanctuary.isOled }}
                  onPress={() => {
                    triggerHaptic("selection");
                    sanctuary.toggleOled();
                  }}
                  style={({ pressed }) => [
                    styles.sanctuaryChip,
                    {
                      backgroundColor: sanctuary.isOled
                        ? colors.accentFill
                        : colors.bgSurfaceSubtle,
                      borderColor: sanctuary.isOled
                        ? colors.accentFill
                        : colors.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  {sanctuary.isOled ? (
                    <Sun size={15} color={colors.onAccentFill} strokeWidth={2.2} />
                  ) : (
                    <Moon size={15} color={colors.textPrimary} strokeWidth={2.2} />
                  )}
                  <Text
                    style={[
                      type.caption,
                      {
                        color: sanctuary.isOled ? colors.onAccentFill : colors.textPrimary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    Sanctuary OLED
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    sanctuary.isDimmed ? "Restore screen brightness" : "Dim screen for silent prayer"
                  }
                  accessibilityState={{ selected: sanctuary.isDimmed }}
                  onPress={() => {
                    triggerHaptic("selection");
                    void sanctuary.toggleDimmer();
                  }}
                  style={({ pressed }) => [
                    styles.sanctuaryChip,
                    {
                      backgroundColor: sanctuary.isDimmed
                        ? colors.bgTintGold
                        : colors.bgSurfaceSubtle,
                      borderColor: sanctuary.isDimmed
                        ? colors.statusGold
                        : colors.borderSubtle,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <SunDim
                    size={16}
                    color={sanctuary.isDimmed ? colors.statusGold : colors.textSecondary}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={[
                      type.caption,
                      {
                        color: sanctuary.isDimmed ? colors.statusGold : colors.textSecondary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    {sanctuary.isDimmed ? "Dimmed" : "Dim Screen"}
                  </Text>
                </Pressable>
              </View>

              {/* Preset Duration Pills */}
              <View style={styles.presetRow}>
                {TIMER_PRESETS_MINUTES.map((mins) => {
                  const active = selectedMinutes === mins;
                  return (
                    <Pressable
                      key={mins}
                      accessibilityRole="button"
                      accessibilityLabel={`Set silent timer to ${mins} minutes`}
                      accessibilityState={{ selected: active }}
                      onPress={() => handleSelectTimerMinutes(mins)}
                      style={({ pressed }) => [
                        styles.presetChip,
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
                          type.subhead,
                          {
                            color: active ? colors.accentPrimary : colors.textPrimary,
                            fontWeight: active ? "700" : "600",
                          },
                        ]}
                      >
                        {mins} min
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Calm Clock Display */}
              <View
                style={[
                  styles.clockHalo,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: timerRunning
                      ? colors.accentPrimary
                      : timerCompletedOnce
                        ? colors.statusSuccess
                        : colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  accessibilityLiveRegion="polite"
                  style={[type.metric, styles.clockDigits, { color: colors.textPrimary }]}
                >
                  {formatTimerClock(remainingSeconds)}
                </Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>
                  {timerCompletedOnce
                    ? "Completed in peace"
                    : timerRunning
                      ? "Be still and know that I am God"
                      : "Silent Resting Timer"}
                </Text>
              </View>

              <View style={styles.timerActionRow}>
                <Button
                  title={timerRunning ? "Pause" : remainingSeconds === 0 ? "Restart" : "Start Silence"}
                  variant="primary"
                  size="md"
                  icon={
                    timerRunning ? (
                      <Pause size={18} color={colors.onAccentFill} strokeWidth={2.2} />
                    ) : (
                      <Play size={18} color={colors.onAccentFill} strokeWidth={2.2} />
                    )
                  }
                  onPress={handleStartPauseTimer}
                  style={styles.footerBtn}
                />
                <Button
                  title="Reset"
                  variant="secondary"
                  size="md"
                  icon={<RotateCcw size={16} color={colors.textPrimary} strokeWidth={2.2} />}
                  onPress={handleResetTimer}
                />
              </View>
            </View>
          </Card>

          {/* Optional Grant 30 Indulgence Bridge upon completing a 30-min reading */}
          {canShowScriptureIndulgence && selectedMinutes >= 30 && timerCompletedOnce ? (
            <Card variant="tintedGold" padding="md">
              <View style={styles.indulgenceCol}>
                <View style={styles.indulgenceTitleRow}>
                  <Award size={18} color={colors.statusGold} strokeWidth={2.2} />
                  <Badge label="Enchiridion Grant 30" tone="gold" />
                </View>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Sacred Scripture Reading (30 Minutes)
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Reading Sacred Scripture as spiritual reading with due veneration for at least
                  half an hour carries a plenary indulgence under usual conditions.
                </Text>
                <Button
                  title="Record Scripture Reading Indulgence (Grant 30)"
                  variant="gold"
                  size="md"
                  fullWidth
                  onPress={handleRecordScriptureIndulgence}
                />
              </View>
            </Card>
          ) : null}

          <Card variant="default" padding="md">
            <View style={styles.inputCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Optional note after silence
              </Text>
              <TextInput
                value={contemplatioNote}
                onChangeText={setContemplatioNote}
                placeholder="Any quiet grace or word of peace you wish to remember..."
                placeholderTextColor={colors.textTertiary}
                multiline
                textAlignVertical="top"
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Optional contemplation note"
                style={[
                  type.body,
                  styles.compactMultiline,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          </Card>
        </View>
      ) : null}

      {/* ─── STEP 5: ACTIO + 1-TAP SAVE TO SPIRITUAL JOURNAL ──────────────── */}
      {stepIndex === 4 ? (
        <View style={styles.sectionStack}>
          <Card variant="default" padding="md">
            <View style={styles.inputCol}>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                One Concrete Act of Love Today
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                How will you carry today's Gospel into your family, work, or neighborhood?
              </Text>
              <TextInput
                value={actioText}
                onChangeText={setActioText}
                placeholder="Today, with God's grace, I will..."
                placeholderTextColor={colors.textTertiary}
                multiline
                textAlignVertical="top"
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Actio concrete loving resolution"
                style={[
                  type.body,
                  styles.multilineInput,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          </Card>

          {savedEntryId ? (
            <Card variant="tintedSuccess" padding="md">
              <View style={styles.savedCol}>
                <View style={styles.savedTitleRow}>
                  <CheckCircle2 size={20} color={colors.statusSuccess} strokeWidth={2.2} />
                  <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                    Saved to Your Spiritual Journal
                  </Text>
                </View>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Your Lectio Divina on {lectionary.gospel.citation} is stored privately on this
                  device.
                </Text>
                <Button
                  title="View in Spiritual Journal"
                  variant="secondary"
                  size="md"
                  fullWidth
                  icon={<BookHeart size={18} color={colors.textPrimary} strokeWidth={2.2} />}
                  onPress={() => {
                    triggerHaptic("selection");
                    navigation.navigate("JournalTab", {
                      screen: "JournalDetail",
                      params: { entryId: savedEntryId },
                    });
                  }}
                />
              </View>
            </Card>
          ) : (
            <Card variant="tintedPrimary" padding="md">
              <View style={styles.savedCol}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Preserve Today's Prayer Privately
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Save your highlighted Gospel verses, reflection, prayer, silence, and resolution
                  with one tap.
                </Text>
                <Button
                  title="Save to Spiritual Journal"
                  variant="primary"
                  size="md"
                  fullWidth
                  loading={isSaving}
                  icon={<Save size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
                  onPress={() => {
                    void handleSaveToJournal();
                  }}
                />
              </View>
            </Card>
          )}

          {/* Gentle optional Grant 30 Indulgence Bridge (adult mode) */}
          {canShowScriptureIndulgence ? (
            <Card variant="tintedGold" padding="md">
              <View style={styles.indulgenceCol}>
                <View style={styles.indulgenceTitleRow}>
                  <Award size={18} color={colors.statusGold} strokeWidth={2.2} />
                  <Badge label="Enchiridion Grant 30" tone="gold" />
                </View>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  If you spent at least 30 minutes in devout reading and meditation on Sacred
                  Scripture today, you may optionally record a plenary indulgence (usual conditions
                  apply).
                </Text>
                <Button
                  title="Log 30-Min Scripture Indulgence (Grant 30)"
                  variant="gold"
                  size="md"
                  fullWidth
                  onPress={handleRecordScriptureIndulgence}
                />
              </View>
            </Card>
          ) : null}
        </View>
      ) : null}

      {/* Bookmark & Schedule Modal */}
      <DevotionScheduleModal
        visible={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        kind="lectio"
        targetId="lectio"
        title="Lectio Divina"
        subtitle="Daily Gospel Meditation"
      />
    </Screen>
  );
}

export function LectioDivinaScreen(props: Props) {
  const { settings } = useAppStore();
  const { hasSerifFont } = useTheme();
  const sanctuary = useSanctuaryMode({
    tag: "confessitron-lectio-divina",
    keepAwake: true,
    autoDim: false,
    initialOled: false,
  });

  return (
    <ThemeProvider
      themeMode={settings.themeMode}
      readingScale={settings.readingScale}
      hasSerifFont={hasSerifFont}
      forceOled={sanctuary.isOled}
    >
      <LectioDivinaContent {...props} sanctuary={sanctuary} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  stepStripWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stepScroll: {
    flex: 1,
  },
  stepStrip: {
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  stepChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBookmarkWrap: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderLeftWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    alignItems: "center",
  },
  bookmarkButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepHeaderCol: {
    gap: spacing.sm,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  sectionStack: {
    gap: spacing.md,
  },
  versesCol: {
    gap: spacing.sm,
  },
  gospelMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  gospelMetaLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flex: 1,
  },
  verseRow: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    justifyContent: "center",
  },
  scriptureFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  flexCol: {
    flex: 1,
  },
  usccbLink: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  inputCol: {
    gap: spacing.sm,
  },
  singleInput: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  multilineInput: {
    minHeight: 148,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  compactMultiline: {
    minHeight: 96,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  timerCardCol: {
    alignItems: "center",
    gap: spacing.lg,
  },
  sanctuaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.sm,
  },
  sanctuaryChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.sm,
  },
  presetChip: {
    minHeight: layout.minTouchTarget,
    minWidth: 72,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  clockHalo: {
    width: 210,
    height: 210,
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.xs,
  },
  clockDigits: {
    fontSize: 42,
    lineHeight: 48,
  },
  timerActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    width: "100%",
  },
  indulgenceCol: {
    gap: spacing.sm,
  },
  indulgenceTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  savedCol: {
    gap: spacing.sm,
  },
  savedTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  footerBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerBtn: {
    flex: 1,
  },
});
