import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { format } from "date-fns";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ExternalLink,
  Info,
  Languages,
  Moon,
  NotebookPen,
  Sparkles,
  Sun,
  SunDim,
  Trash2,
  UtensilsCrossed,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DevotionScheduleModal } from "@/components/DevotionScheduleModal";
import { useAppStore } from "@/context/AppStoreContext";
import { useSanctuaryMode, type UseSanctuaryModeResult } from "@/hooks/useSanctuaryMode";
import {
  getLectionaryForDay,
  getLiturgyOrderForDay,
  getScripturePassage,
  getUsccbReadingsUrl,
  parseDateKey,
  useLiturgicalDay,
  type LectionaryEntry,
  type LiturgicalColor,
  type LiturgicalDayInfo,
  type LiturgyElement,
  type LiturgyPosture,
  type LiturgySection,
  type LiturgySpeaker,
  type ReadingSlotKey,
} from "@/liturgy";
import type { PrayStackParamList } from "@/navigation/types";
import {
  layout,
  radii,
  spacing,
  ThemeProvider,
  useTheme,
  type ColorPalette,
} from "@/theme";

export type LiturgyFollowAlongScreenProps = NativeStackScreenProps<
  PrayStackParamList,
  "LiturgyFollowAlong"
>;

interface LiturgicalSwatch {
  dot: string;
  accent: string;
  tint: string;
  label: string;
}

function getLiturgicalSwatch(
  color: LiturgicalColor,
  colors: ColorPalette,
): LiturgicalSwatch {
  const isLight = colors.scheme === "light";
  switch (color) {
    case "white":
      return isLight
        ? { dot: "#B8860B", accent: "#825B0E", tint: "#FBF4E4", label: "White / Gold" }
        : { dot: "#F3D27A", accent: "#E5BE62", tint: "#2E2513", label: "White / Gold" };
    case "red":
      return isLight
        ? { dot: "#9E1F2B", accent: "#8C1B25", tint: "#FDECEC", label: "Red" }
        : { dot: "#E86673", accent: "#F48284", tint: "#341819", label: "Red" };
    case "violet":
      return isLight
        ? { dot: "#6B3FA0", accent: "#5A328A", tint: "#F3ECF9", label: "Violet" }
        : { dot: "#B993EC", accent: "#C6A4F2", tint: "#261B36", label: "Violet" };
    case "rose":
      return isLight
        ? { dot: "#B84A78", accent: "#99345F", tint: "#FBEBF2", label: "Rose" }
        : { dot: "#E88AB2", accent: "#F09BC0", tint: "#331A26", label: "Rose" };
    case "green":
      return isLight
        ? { dot: "#1F5E39", accent: "#1A5231", tint: "#EAF5EE", label: "Green" }
        : { dot: "#6DC58E", accent: "#72CC94", tint: "#152B1E", label: "Green" };
    case "black":
      return isLight
        ? { dot: "#2E2A27", accent: "#2E2A27", tint: "#ECEAE7", label: "Black" }
        : { dot: "#B6ADA3", accent: "#CFC7BE", tint: "#1D1A18", label: "Black" };
  }
}

function getParallelToggleShortCode(label?: string): string {
  if (!label) {
    return "EN";
  }
  const lower = label.toLowerCase();
  if (lower.includes("latin")) {
    return "LA/EN";
  }
  if (lower.includes("slavonic") || lower.includes("greek")) {
    return "SL/EN";
  }
  if (lower.includes("syriac") || lower.includes("aramaic") || lower.includes("malayalam")) {
    return "SYR/EN";
  }
  return `${label.slice(0, 3).toUpperCase()}/EN`;
}

function getPostureDisplay(posture?: LiturgyPosture, postureLabel?: string): string | null {
  if (postureLabel) {
    return `[${postureLabel}]`;
  }
  switch (posture) {
    case "stand":
      return "[Stand]";
    case "sit":
      return "[Sit]";
    case "kneel":
      return "[Kneel]";
    case "bow":
      return "[Bow]";
    case "genuflect":
      return "[Genuflect]";
    case "sign_of_cross":
      return "[Sign of the Cross]";
    default:
      return null;
  }
}

function getDefaultSpeakerLabel(speaker: LiturgySpeaker): string {
  switch (speaker) {
    case "people":
      return "People";
    case "celebrant":
      return "Celebrant";
    case "deacon":
      return "Deacon";
    case "lector":
      return "Lector";
    case "choir":
      return "Choir / Schola";
    case "silent_celebrant":
      return "Celebrant (Silently)";
    case "rubric":
      return "Rubric";
  }
}

function resolveReadingSlot(
  lectionary: LectionaryEntry,
  slot: ReadingSlotKey,
): { label: string; citation: string; refrain?: string; note?: string } | null {
  switch (slot) {
    case "first_reading":
      return lectionary.firstReading ?? null;
    case "psalm":
      return lectionary.responsorialPsalm ?? null;
    case "second_reading":
      return lectionary.secondReading ?? null;
    case "gospel":
      return lectionary.gospel;
  }
}

interface InlineReadingBlockProps {
  day: LiturgicalDayInfo;
  lectionary: LectionaryEntry;
  slotKey: ReadingSlotKey;
  kidModeEnabled: boolean;
  onOpenUsccb: () => void;
}

function InlineReadingBlock({
  day,
  lectionary,
  slotKey,
  kidModeEnabled,
  onOpenUsccb,
}: InlineReadingBlockProps) {
  const { colors, type } = useTheme();
  const slot = resolveReadingSlot(lectionary, slotKey);

  const passage = useMemo(() => {
    if (!slot) {
      return null;
    }
    return getScripturePassage(slot.citation);
  }, [slot]);

  if (!slot) {
    if (slotKey === "second_reading") {
      return (
        <View
          style={[
            styles.emptyReadingNote,
            { backgroundColor: colors.bgSurfaceSubtle, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
            No Second Reading is appointed on this liturgical day.
          </Text>
        </View>
      );
    }
    return null;
  }

  return (
    <View
      style={[
        styles.readingCard,
        {
          backgroundColor: colors.bgSurfaceSubtle,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.readingHeaderRow}>
        <View style={styles.readingTitleCol}>
          <Text style={[type.badge, { color: colors.accentPrimary }]}>
            {slot.label.toUpperCase()}
          </Text>
          <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
            {slot.citation}
          </Text>
        </View>
        <Badge label="WEB-CE · Offline" tone="neutral" />
      </View>

      {slot.refrain ? (
        <View
          style={[
            styles.refrainBox,
            {
              backgroundColor: colors.bgTintGold,
              borderLeftColor: colors.statusGold,
            },
          ]}
        >
          <Text style={[type.caption, { color: colors.statusGold }]}>
            RESPONSORIAL REFRAIN
          </Text>
          <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
            R. {slot.refrain}
          </Text>
        </View>
      ) : null}

      {passage && passage.verses.length > 0 ? (
        <View style={styles.versesStack}>
          {passage.verses.map((v) => (
            <Text
              key={`${v.chapter}:${v.verse}`}
              style={[type.prayerBody, { color: colors.textPrimary }]}
            >
              <Text
                style={[
                  type.caption,
                  { color: colors.textTertiary, fontWeight: "700" },
                ]}
              >
                {v.verse}{" "}
              </Text>
              {v.text}
            </Text>
          ))}
        </View>
      ) : (
        <Text style={[type.prayerQuote, { color: colors.textSecondary }]}>
          Please follow {slot.citation} in your parish Lectionary or missalette.
        </Text>
      )}

      <Text style={[type.caption, { color: colors.textTertiary }]}>
        Scripture text: World English Bible — Catholic Edition (Public Domain). In
        church, listen to the reading proclaimed from your rite's official Lectionary.
      </Text>

      {slotKey === "gospel" && !kidModeEnabled ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={
            Platform.OS === "ios"
              ? `View Official USCCB Page for ${day.dateKey} in Safari`
              : `View Official USCCB Page for ${day.dateKey}`
          }
          onPress={onOpenUsccb}
          style={({ pressed }) => [
            styles.usccbLinkButton,
            {
              backgroundColor: colors.bgSurface,
              borderColor: colors.borderInteractive,
              opacity: pressed ? 0.72 : 1,
            },
          ]}
        >
          <ExternalLink size={15} color={colors.accentPrimary} />
          <Text style={[type.subhead, styles.usccbLinkText, { color: colors.accentPrimary }]}>
            {Platform.OS === "ios"
              ? "View Official USCCB Page (Safari)"
              : "View Official USCCB Page"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

interface CustomMissalNoteBoxProps {
  riteId: LiturgicalDayInfo["riteId"];
  sectionId: string;
  sectionTitle: string;
  savedText: string;
  onSave: (text: string, previousSavedText?: string) => Promise<void>;
}

function CustomMissalNoteBox({
  sectionTitle,
  savedText,
  onSave,
}: CustomMissalNoteBoxProps) {
  const { colors, type } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(savedText);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(savedText);
  }, [savedText]);

  const hasSaved = savedText.trim().length > 0;
  const isDirty = draft.trim() !== savedText.trim();

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(draft, savedText);
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    setSaving(true);
    try {
      const previous = savedText;
      setDraft("");
      await onSave("", previous);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View
      style={[
        styles.missalNoteContainer,
        {
          backgroundColor: colors.bgSurface,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`Personal Missal Note for ${sectionTitle}`}
        onPress={() => setExpanded((prev) => !prev)}
        style={({ pressed }) => [
          styles.missalNoteToggle,
          { opacity: pressed ? 0.75 : 1 },
        ]}
      >
        <View style={styles.missalNoteToggleLeft}>
          <NotebookPen size={16} color={colors.accentPrimary} />
          <Text style={[type.subhead, { color: colors.textPrimary, fontWeight: "600" }]}>
            Personal Missal Note
          </Text>
          {isDirty ? (
            <Badge label="Unsaved" tone="warning" />
          ) : hasSaved ? (
            <Badge label="Saved" tone="success" />
          ) : null}
        </View>
        {expanded ? (
          <ChevronUp size={18} color={colors.textSecondary} />
        ) : (
          <ChevronDown size={18} color={colors.textSecondary} />
        )}
      </Pressable>

      {expanded ? (
        <View style={styles.missalNoteEditor}>
          <Text style={[type.caption, { color: colors.textTertiary }]}>
            Stored locally on this device only. Add parish page numbers, hymn cues, or
            personal prayers for this section.
          </Text>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            placeholder="Write a personal missal note or parish page reference..."
            placeholderTextColor={colors.textTertiary}
            autoCorrect={false}
            importantForAutofill="no"
            textAlignVertical="top"
            style={[
              styles.missalNoteInput,
              type.body,
              {
                color: colors.textPrimary,
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderInteractive,
              },
            ]}
          />
          <View style={styles.missalNoteActions}>
            {hasSaved ? (
              <Button
                title="Clear"
                variant="ghost"
                size="sm"
                disabled={saving}
                icon={<Trash2 size={15} color={colors.accentPrimary} />}
                onPress={() => void handleClear()}
              />
            ) : (
              <View />
            )}
            <Button
              title={isDirty ? "Save Note" : "Saved"}
              variant="primary"
              size="sm"
              disabled={!isDirty || saving}
              loading={saving}
              icon={<Check size={15} color={colors.onAccentFill} />}
              onPress={() => void handleSave()}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

interface LiturgyElementRowProps {
  element: LiturgyElement;
  day: LiturgicalDayInfo;
  lectionary: LectionaryEntry;
  showParallel: boolean;
  parallelLanguageLabel?: string;
  isWideLayout: boolean;
  kidModeEnabled: boolean;
  onOpenUsccb: () => void;
}

function LiturgyElementRow({
  element,
  day,
  lectionary,
  showParallel,
  parallelLanguageLabel,
  isWideLayout,
  kidModeEnabled,
  onOpenUsccb,
}: LiturgyElementRowProps) {
  const { colors, type } = useTheme();
  const [noteOpen, setNoteOpen] = useState(false);

  const isPeople = element.speaker === "people";
  const isRubric =
    element.speaker === "rubric" || element.speaker === "silent_celebrant";
  const speakerLabel =
    element.speakerLabel ?? getDefaultSpeakerLabel(element.speaker);
  const postureText = getPostureDisplay(element.posture, element.postureLabel);
  const hasParallel = Boolean(showParallel && element.parallelText);

  const primaryTextBlock = (
    <View style={styles.parallelCol}>
      {hasParallel ? (
        <Text style={[type.caption, { color: colors.textTertiary }]}>ENGLISH</Text>
      ) : null}
      <Text
        style={[
          isRubric
            ? type.prayerQuote
            : isPeople
              ? [type.prayerBody, styles.peopleTextBold]
              : type.prayerBody,
          {
            color: isRubric ? colors.textSecondary : colors.textPrimary,
          },
        ]}
      >
        {element.text}
      </Text>
    </View>
  );

  const parallelTextBlock = hasParallel && element.parallelText ? (
    <View
      style={[
        styles.parallelCol,
        isWideLayout
          ? [styles.parallelColRight, { borderLeftColor: colors.borderSubtle }]
          : [styles.parallelStacked, { borderTopColor: colors.borderSubtle }],
      ]}
    >
      <Text style={[type.caption, { color: colors.statusGold }]}>
        {(parallelLanguageLabel ?? "PARALLEL TEXT").toUpperCase()}
      </Text>
      <Text
        style={[
          isRubric ? type.prayerQuote : type.prayerBody,
          { color: colors.textSecondary },
        ]}
      >
        {element.parallelText}
      </Text>
    </View>
  ) : null;

  return (
    <View
      style={[
        styles.elementCard,
        isPeople
          ? {
              backgroundColor: colors.bgTintPrimary,
              borderColor: colors.borderSubtle,
              borderLeftWidth: 4,
              borderLeftColor: colors.accentPrimary,
            }
          : isRubric
            ? {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              }
            : {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
              },
      ]}
    >
      {/* Speaker + Posture top row */}
      <View style={styles.elementMetaRow}>
        <Badge
          label={speakerLabel}
          tone={isPeople ? "primary" : isRubric ? "neutral" : "gold"}
        />
        {postureText ? (
          <View
            style={[
              styles.posturePill,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {postureText}
            </Text>
          </View>
        ) : null}
      </View>

      {element.title ? (
        <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
          {element.title}
        </Text>
      ) : null}

      {/* Main Text (+ optional Parallel Text side-by-side on iPad or stacked on iPhone) */}
      <View style={hasParallel && isWideLayout ? styles.parallelRow : styles.parallelStack}>
        {primaryTextBlock}
        {parallelTextBlock}
      </View>

      {/* Inline Lectionary Reading (WEB-CE offline) */}
      {element.citationKey ? (
        <InlineReadingBlock
          day={day}
          lectionary={lectionary}
          slotKey={element.citationKey}
          kidModeEnabled={kidModeEnabled}
          onOpenUsccb={onOpenUsccb}
        />
      ) : null}

      {/* Collapsible Catechetical Note ("Why we do this") — hidden in Kid Mode */}
      {element.explanationNote && !kidModeEnabled ? (
        <View style={styles.explanationWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: noteOpen }}
            accessibilityLabel="Why we do this catechetical note"
            onPress={() => setNoteOpen((prev) => !prev)}
            style={({ pressed }) => [
              styles.explanationTrigger,
              {
                backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
              },
            ]}
          >
            <Info size={15} color={colors.statusGold} />
            <Text style={[type.caption, { color: colors.statusGold, fontWeight: "700" }]}>
              Why we do this
            </Text>
            {noteOpen ? (
              <ChevronUp size={15} color={colors.statusGold} />
            ) : (
              <ChevronDown size={15} color={colors.statusGold} />
            )}
          </Pressable>
          {noteOpen ? (
            <View
              style={[
                styles.explanationBody,
                {
                  backgroundColor: colors.bgTintGold,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text style={[type.subhead, { color: colors.textPrimary }]}>
                {element.explanationNote}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

interface InnerProps {
  day: LiturgicalDayInfo;
  sanctuary: UseSanctuaryModeResult;
  onGoBack: () => void;
}

function LiturgyFollowAlongInner({ day, sanctuary, onGoBack }: InnerProps) {
  const { colors, type } = useTheme();
  const { width } = useWindowDimensions();
  const {
    effectiveProfile,
    settings,
    customMissalNotes,
    saveCustomMissalNote,
    updateSettings,
    isDevotionBookmarked,
    getBookmarkedDevotion,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [showParallel, setShowParallel] = useState<boolean>(
    settings.calendarConfig.showParallelLiturgicalText,
  );
  const [showLeonine1962, setShowLeonine1962] = useState<boolean>(
    settings.showLeoninePrayers1962,
  );
  const [activeSectionId, setActiveSectionId] = useState<string>("");
  const [bookmarkModalOpen, setBookmarkModalOpen] = useState<boolean>(false);

  const isLiturgyBookmarked = isDevotionBookmarked("liturgy", "liturgy");
  const liturgyBookmark = getBookmarkedDevotion("liturgy", "liturgy");
  const hasLiturgySchedule = Boolean(
    liturgyBookmark?.schedule?.enabled &&
      liturgyBookmark.schedule.frequency !== "none",
  );

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const jumpStripRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sectionOffsetsRef = useRef<Record<string, number>>({});
  const jumpChipLayoutsRef = useRef<Record<string, { x: number; width: number }>>({});

  const order = useMemo(
    () =>
      getLiturgyOrderForDay(day, {
        showLeoninePrayers1962: showLeonine1962,
      }),
    [day, showLeonine1962],
  );

  const lectionary = useMemo(() => getLectionaryForDay(day), [day]);
  const swatch = useMemo(
    () => getLiturgicalSwatch(day.color, colors),
    [day.color, colors],
  );

  // Reset activeSectionId cleanly when sections change (e.g., rite switch)
  useEffect(() => {
    if (order.sections.length === 0) {
      return;
    }
    const stillValid = order.sections.some((s) => s.id === activeSectionId);
    if (!stillValid) {
      sectionOffsetsRef.current = {};
      setActiveSectionId(order.sections[0].id);
    }
  }, [order.sections, activeSectionId]);

  // Keep the active section jump chip scrolled into view
  useEffect(() => {
    const chipLayout = jumpChipLayoutsRef.current[activeSectionId];
    if (chipLayout) {
      jumpStripRef.current?.scrollTo({
        x: Math.max(0, chipLayout.x - spacing.lg),
        animated: !sanctuary.reduceMotionEnabled,
      });
    }
  }, [activeSectionId, sanctuary.reduceMotionEnabled]);

  const missalNoteBySection = useMemo(() => {
    const map: Record<string, string> = {};
    for (const note of customMissalNotes) {
      if (note.riteId === day.riteId) {
        map[note.sectionId] = note.text;
      }
    }
    return map;
  }, [customMissalNotes, day.riteId]);

  const isWideLayout = width >= 768;
  const maxWidth = isWideLayout ? 820 : layout.maxContentWidth;
  const parallelShortCode = getParallelToggleShortCode(order.parallelLanguageLabel);

  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      triggerHaptic("selection");
      setActiveSectionId(sectionId);
      const y = sectionOffsetsRef.current[sectionId];
      if (typeof y === "number") {
        scrollViewRef.current?.scrollTo({
          y: Math.max(0, y - spacing.sm),
          animated: !sanctuary.reduceMotionEnabled,
        });
      }
    },
    [sanctuary.reduceMotionEnabled, triggerHaptic],
  );

  const handleOpenUsccb = useCallback(() => {
    triggerHaptic("light");
    const url = getUsccbReadingsUrl(day.dateKey);
    void Linking.openURL(url).catch(() => {
      showToast("Unable to open browser for USCCB readings");
    });
  }, [day.dateKey, showToast, triggerHaptic]);

  const handleToggleLeonine = useCallback(
    (next: boolean) => {
      triggerHaptic("selection");
      setShowLeonine1962(next);
      void updateSettings({ showLeoninePrayers1962: next });
    },
    [triggerHaptic, updateSettings],
  );

  const handleBodyScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = event.nativeEvent.contentOffset.y + 88;
      let currentId = order.sections[0]?.id ?? "";
      for (const section of order.sections) {
        const offset = sectionOffsetsRef.current[section.id];
        if (typeof offset === "number" && offset <= y) {
          currentId = section.id;
        }
      }
      if (currentId && currentId !== activeSectionId) {
        setActiveSectionId(currentId);
      }
    },
    [order.sections, activeSectionId],
  );

  const handleSaveNote = useCallback(
    async (sectionId: string, text: string, previousSavedText?: string) => {
      await saveCustomMissalNote(day.riteId, sectionId, text);
      if (text.trim()) {
        triggerHaptic("success");
        showToast("Personal missal note saved");
      } else if (previousSavedText?.trim()) {
        triggerHaptic("light");
        showToast(
          "Missal note cleared",
          () => {
            void saveCustomMissalNote(day.riteId, sectionId, previousSavedText);
          },
          "Undo",
        );
      } else {
        showToast("Missal note cleared");
      }
    },
    [day.riteId, saveCustomMissalNote, showToast, triggerHaptic],
  );

  const formattedDate = useMemo(
    () => format(parseDateKey(day.dateKey), "EEEE, MMMM d, yyyy"),
    [day.dateKey],
  );

  const cycleLabel = day.octoechosTone
    ? `Octoechos Tone ${day.octoechosTone}`
    : day.sundayCycle && day.weekdayCycle
      ? `Year ${day.sundayCycle} · Year ${day.weekdayCycle}`
      : null;

  return (
    <SafeAreaView
      edges={["top", "left", "right", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.bgCanvas }]}
    >
      <StatusBar style={colors.scheme === "dark" ? "light" : "dark"} />

      {/* Top Sanctuary Toolbar — 2 Clean Rows so 375pt Never Crushes */}
      <View
        style={[
          styles.toolbarOuter,
          {
            backgroundColor: colors.bgCanvas,
            borderBottomColor: colors.borderSubtle,
          },
        ]}
      >
        {/* Row 1: Back (44pt) · Full-Width Centered Title + Color Dot · Bookmark (44pt) */}
        <View style={[styles.toolbarInner, { maxWidth }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => {
              triggerHaptic("light");
              onGoBack();
            }}
            style={({ pressed }) => [
              styles.toolButton,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <ChevronLeft size={22} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.toolbarCenter}>
            <View style={styles.toolbarTitleRow}>
              <View style={[styles.colorDot, { backgroundColor: swatch.dot }]} />
              <Text
                numberOfLines={1}
                style={[type.bodyStrong, { color: colors.textPrimary, flexShrink: 1 }]}
              >
                {day.title}
              </Text>
            </View>
            <Text
              numberOfLines={1}
              style={[type.caption, { color: colors.textTertiary }]}
            >
              {effectiveProfile.rite.shortName} · Pew Mode
            </Text>
          </View>

          {!settings.kidModeEnabled ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                hasLiturgySchedule
                  ? "Edit scheduled Mass and Liturgy reminder"
                  : isLiturgyBookmarked
                    ? "Edit saved Mass and Liturgy bookmark"
                    : "Bookmark Mass and Liturgy follow-along"
              }
              onPress={() => {
                triggerHaptic("selection");
                setBookmarkModalOpen(true);
              }}
              style={({ pressed }) => [
                styles.toolButton,
                {
                  backgroundColor: isLiturgyBookmarked
                    ? colors.bgTintGold
                    : colors.bgSurface,
                  borderColor: isLiturgyBookmarked
                    ? colors.statusGold
                    : colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Bookmark
                size={18}
                color={isLiturgyBookmarked ? colors.statusGold : colors.textSecondary}
                fill={isLiturgyBookmarked ? colors.statusGold : "none"}
              />
              {hasLiturgySchedule ? (
                <View
                  style={[
                    styles.bookmarkScheduleDot,
                    {
                      backgroundColor: colors.statusGold,
                      borderColor: colors.bgCanvas,
                    },
                  ]}
                />
              ) : null}
            </Pressable>
          ) : (
            <View style={styles.toolSpacer} />
          )}
        </View>

        {/* Row 2: Compact Horizontal Utility Bar (Parallel · OLED · Dim) */}
        <View style={[styles.utilityRowOuter, { maxWidth }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.utilityRowContent}
          >
            {order.parallelLanguageLabel ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: showParallel }}
                accessibilityLabel={`Toggle parallel ${order.parallelLanguageLabel} text`}
                onPress={() => {
                  triggerHaptic("selection");
                  setShowParallel((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.toolPillButton,
                  {
                    backgroundColor: showParallel
                      ? colors.bgTintGold
                      : colors.bgSurface,
                    borderColor: showParallel
                      ? colors.statusGold
                      : colors.borderSubtle,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <Languages
                  size={15}
                  color={showParallel ? colors.statusGold : colors.textSecondary}
                />
                <Text
                  style={[
                    type.caption,
                    {
                      color: showParallel ? colors.statusGold : colors.textSecondary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {parallelShortCode}
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: sanctuary.isOled }}
              accessibilityLabel={
                sanctuary.isOled
                  ? "Disable pure-black OLED mode"
                  : "Enable pure-black OLED pew mode"
              }
              onPress={() => {
                triggerHaptic("selection");
                sanctuary.toggleOled();
              }}
              style={({ pressed }) => [
                styles.toolPillButton,
                {
                  backgroundColor: sanctuary.isOled
                    ? colors.bgTintPrimary
                    : colors.bgSurface,
                  borderColor: sanctuary.isOled
                    ? colors.accentPrimary
                    : colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Moon
                size={15}
                color={sanctuary.isOled ? colors.accentPrimary : colors.textSecondary}
              />
              <Text
                style={[
                  type.caption,
                  {
                    color: sanctuary.isOled
                      ? colors.accentPrimary
                      : colors.textSecondary,
                    fontWeight: "700",
                  },
                ]}
              >
                {sanctuary.isOled ? "OLED On" : "OLED"}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: sanctuary.isDimmed }}
              accessibilityLabel={
                sanctuary.isDimmed ? "Restore screen brightness" : "Dim screen for church pew"
              }
              onPress={() => {
                triggerHaptic("selection");
                void sanctuary.toggleDimmer();
              }}
              style={({ pressed }) => [
                styles.toolPillButton,
                {
                  backgroundColor: sanctuary.isDimmed
                    ? colors.bgTintGold
                    : colors.bgSurface,
                  borderColor: sanctuary.isDimmed
                    ? colors.statusGold
                    : colors.borderSubtle,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              {sanctuary.isDimmed ? (
                <SunDim size={16} color={colors.statusGold} />
              ) : (
                <Sun size={16} color={colors.textSecondary} />
              )}
              <Text
                style={[
                  type.caption,
                  {
                    color: sanctuary.isDimmed
                      ? colors.statusGold
                      : colors.textSecondary,
                    fontWeight: "700",
                  },
                ]}
              >
                {sanctuary.isDimmed ? "Dimmed" : "Dim"}
              </Text>
            </Pressable>
          </ScrollView>
        </View>

        {/* Horizontal Section Jump Chips */}
        <View style={[styles.jumpStripOuter, { maxWidth }]}>
          <ScrollView
            ref={jumpStripRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.jumpStripContent}
          >
            {order.sections.map((section) => {
              const isActive = activeSectionId === section.id;
              return (
                <Pressable
                  key={section.id}
                  onLayout={(e) => {
                    jumpChipLayoutsRef.current[section.id] = {
                      x: e.nativeEvent.layout.x,
                      width: e.nativeEvent.layout.width,
                    };
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={`Jump to ${section.title}`}
                  onPress={() => handleJumpToSection(section.id)}
                  style={({ pressed }) => [
                    styles.jumpChip,
                    {
                      backgroundColor: isActive
                        ? colors.accentFill
                        : colors.bgSurfaceSubtle,
                      borderColor: isActive
                        ? colors.accentFill
                        : colors.borderSubtle,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      type.caption,
                      {
                        color: isActive ? colors.onAccentFill : colors.textSecondary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    {section.shortTitle}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Scrollable Liturgical Body */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.flex}
          contentContainerStyle={[styles.scrollContent, { maxWidth }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onScroll={handleBodyScroll}
          scrollEventThrottle={100}
        >
          {/* Day Header Banner */}
          <Card padding="lg" style={styles.dayBannerCard}>
            <View style={[styles.bannerAccentBar, { backgroundColor: swatch.dot }]} />
            <View style={styles.bannerBody}>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                {formattedDate}
              </Text>
              <Text accessibilityRole="header" style={[type.screenTitle, { color: colors.textPrimary }]}>
                {order.title}
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                {day.title}
                {day.subtitle ? ` — ${day.subtitle}` : ""}
              </Text>

              <View style={styles.badgeRow}>
                <View
                  style={[
                    styles.colorChip,
                    { backgroundColor: swatch.tint, borderColor: colors.borderSubtle },
                  ]}
                >
                  <View style={[styles.colorDot, { backgroundColor: swatch.dot }]} />
                  <Text style={[type.badge, { color: swatch.accent }]}>
                    {swatch.label} · {day.seasonName}
                  </Text>
                </View>
                <Badge label={day.rankLabel} tone="neutral" />
                {cycleLabel ? <Badge label={cycleLabel} tone="neutral" /> : null}
                {day.isHolyDayOfObligation ? (
                  <Badge
                    label="Holy Day of Obligation"
                    tone="gold"
                    icon={<Sparkles size={12} color={colors.statusGold} />}
                  />
                ) : null}
                {!settings.kidModeEnabled && day.fasting.level !== "none" ? (
                  <Badge
                    label={day.fasting.label}
                    tone={day.fasting.isBindingObligation ? "warning" : "gold"}
                    icon={<UtensilsCrossed size={12} color={colors.statusWarning} />}
                  />
                ) : null}
              </View>

              {/* 1962 Leonine Prayers quick toggle */}
              {day.riteId === "roman_1962" ? (
                <View
                  style={[
                    styles.leonineToggleRow,
                    {
                      backgroundColor: colors.bgSurfaceSubtle,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <View style={styles.leonineTextCol}>
                    <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                      Leonine Prayers after Low Mass
                    </Text>
                    <Text style={[type.caption, { color: colors.textSecondary }]}>
                      Include the 3 Hail Marys, Salve Regina & Prayer to St. Michael
                    </Text>
                  </View>
                  <Switch
                    value={showLeonine1962}
                    onValueChange={handleToggleLeonine}
                    trackColor={{
                      false: colors.borderSubtle,
                      true: colors.accentFill,
                    }}
                    thumbColor={colors.bgSurface}
                    accessibilityLabel="Include 1962 Leonine Prayers after Low Mass"
                  />
                </View>
              ) : null}
            </View>
          </Card>

          {/* Liturgical Sections */}
          {order.sections.map((section: LiturgySection) => (
            <View
              key={section.id}
              onLayout={(e) => {
                sectionOffsetsRef.current[section.id] = e.nativeEvent.layout.y;
              }}
              style={styles.sectionContainer}
            >
              <View style={styles.sectionHeaderBlock}>
                <View style={styles.sectionTitleRow}>
                  <BookOpen size={16} color={colors.accentPrimary} />
                  <Text
                    accessibilityRole="header"
                    style={[type.sectionHeader, { color: colors.accentPrimary }]}
                  >
                    {section.title}
                  </Text>
                </View>
                {section.subtitle ? (
                  <Text style={[type.subhead, { color: colors.textSecondary }]}>
                    {section.subtitle}
                  </Text>
                ) : null}
              </View>

              <View style={styles.elementsStack}>
                {section.elements.map((element) => (
                  <LiturgyElementRow
                    key={element.id}
                    element={element}
                    day={day}
                    lectionary={lectionary}
                    showParallel={showParallel}
                    parallelLanguageLabel={order.parallelLanguageLabel}
                    isWideLayout={isWideLayout}
                    kidModeEnabled={settings.kidModeEnabled}
                    onOpenUsccb={handleOpenUsccb}
                  />
                ))}
              </View>

              {!settings.kidModeEnabled ? (
                <CustomMissalNoteBox
                  riteId={day.riteId}
                  sectionId={section.id}
                  sectionTitle={section.title}
                  savedText={missalNoteBySection[section.id] ?? ""}
                  onSave={(text, prev) => handleSaveNote(section.id, text, prev)}
                />
              ) : null}
            </View>
          ))}

          {/* Bottom Copyright & Source Footer */}
          <Card variant="subtle" padding="md" style={styles.footerCard}>
            <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
              Liturgical Source & Copyright Notice
            </Text>
            <Text style={[type.subhead, { color: colors.textPrimary }]}>
              {order.sourceAttribution}
            </Text>
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              {order.copyrightNote}
            </Text>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>

      {!settings.kidModeEnabled ? (
        <DevotionScheduleModal
          visible={bookmarkModalOpen}
          onClose={() => setBookmarkModalOpen(false)}
          kind="liturgy"
          targetId="liturgy"
          title={order.title}
          subtitle={`${effectiveProfile.rite.shortName} · Follow Mass & Readings`}
        />
      ) : null}
    </SafeAreaView>
  );
}

export function LiturgyFollowAlongScreen({
  navigation,
  route,
}: LiturgyFollowAlongScreenProps) {
  const { hasSerifFont } = useTheme();
  const { settings } = useAppStore();

  const targetDate = useMemo(
    () => (route.params?.dateKey ? parseDateKey(route.params.dateKey) : undefined),
    [route.params?.dateKey],
  );
  const day = useLiturgicalDay(targetDate);

  const sanctuary = useSanctuaryMode({
    tag: "confessitron-pew-mode",
    keepAwake: true,
    autoDim: false,
    initialOled: settings.boothAlwaysOled,
  });

  return (
    <ThemeProvider
      themeMode={settings.themeMode}
      readingScale={settings.readingScale}
      hasSerifFont={hasSerifFont}
      forceOled={sanctuary.isOled}
    >
      <LiturgyFollowAlongInner
        day={day}
        sanctuary={sanctuary}
        onGoBack={() => navigation.goBack()}
      />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  toolbarOuter: {
    width: "100%",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.xs,
  },
  toolbarInner: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  toolbarCenter: {
    flex: 1,
    alignItems: "center",
    gap: 1,
  },
  toolbarTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  toolSpacer: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
  },
  utilityRowOuter: {
    width: "100%",
  },
  utilityRowContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
  toolButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bookmarkScheduleDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  toolPillButton: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  jumpStripOuter: {
    width: "100%",
  },
  jumpStripContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  jumpChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl * 2,
    gap: spacing.xl,
  },
  dayBannerCard: {
    flexDirection: "row",
    overflow: "hidden",
    padding: 0,
  },
  bannerAccentBar: {
    width: 6,
    alignSelf: "stretch",
  },
  bannerBody: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  colorChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  leonineToggleRow: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  leonineTextCol: {
    flex: 1,
    gap: 2,
  },
  sectionContainer: {
    gap: spacing.md,
  },
  sectionHeaderBlock: {
    gap: spacing.xs,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  elementsStack: {
    gap: spacing.md,
  },
  elementCard: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  elementMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.xs,
  },
  posturePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  peopleTextBold: {
    fontWeight: "700",
  },
  parallelRow: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  parallelStack: {
    gap: spacing.sm,
  },
  parallelCol: {
    flex: 1,
    gap: spacing.xs,
  },
  parallelColRight: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    paddingLeft: spacing.lg,
  },
  parallelStacked: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.sm,
  },
  readingCard: {
    marginTop: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.md,
  },
  versesStack: {
    gap: spacing.xs,
  },
  emptyReadingNote: {
    marginTop: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  readingHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  readingTitleCol: {
    flex: 1,
    gap: 2,
  },
  refrainBox: {
    padding: spacing.md,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderLeftWidth: 3,
    gap: 2,
  },
  usccbLinkButton: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    alignSelf: "flex-start",
  },
  usccbLinkText: {
    fontWeight: "600",
  },
  explanationWrap: {
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  explanationTrigger: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
  },
  explanationBody: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  missalNoteContainer: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  missalNoteToggle: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  missalNoteToggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  missalNoteEditor: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  missalNoteInput: {
    minHeight: 84,
    padding: spacing.md,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  missalNoteActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  footerCard: {
    gap: spacing.xs,
  },
});
