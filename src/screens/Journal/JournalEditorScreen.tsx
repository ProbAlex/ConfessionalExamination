import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Info,
  Minus,
  Sparkles,
  Sun,
} from "lucide-react-native";

import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import type { JournalStackParamList } from "@/navigation/types";
import { JOURNAL_MODE_LABELS } from "@/services/domain";
import { layout, radii, spacing, useTheme } from "@/theme";
import type { ConsolationState, JournalEntry, JournalMode } from "@/types";

interface PromptFieldConfig {
  key: string;
  label: string;
  hint: string;
  placeholder: string;
  singleLine?: boolean;
}

const CORE_JOURNAL_MODES: readonly JournalMode[] = [
  "examen",
  "lectio_divina",
  "ignatian_discernment",
  "spiritual_direction",
];

const MODE_SHORT_LABELS: Record<JournalMode, string> = {
  examen: "Daily Examen",
  ignatian_discernment: "Discernment",
  spiritual_direction: "Spiritual Direction",
  lectio_divina: "Lectio Divina",
  mental_prayer: "Mental Prayer",
  particular_examen: "Particular Examen",
  salesian_bouquet: "Spiritual Bouquet",
  nepsis_watchfulness: "Watchfulness",
};

const MODE_SUBTITLES: Record<JournalMode, string> = {
  examen: "Five gentle movements of prayerful review (St. Ignatius, SpEx §43).",
  ignatian_discernment:
    "Trace interior movements of faith, hope, and love in prayer (SpEx §§313–327).",
  spiritual_direction:
    "Prepare questions for your director and preserve wise counsel.",
  lectio_divina:
    "Pray slowly with Sacred Scripture — reading, meditating, praying, resting, and living the Word.",
  mental_prayer:
    "Quiet friendship with Christ in Carmelite interior prayer (Sts. Teresa of Ávila & Thérèse).",
  particular_examen:
    "Focused morning intention and evening check-in on a single virtue or habit (SpEx §§24–31).",
  salesian_bouquet:
    "Gather a gentle spiritual nosegay to carry peace and little virtues through ordinary duties (St. Francis de Sales).",
  nepsis_watchfulness:
    "Eastern Catholic custody of the heart (nepsis), observing thoughts and turning swiftly to the Jesus Prayer.",
};

const DESOLATION_RESPONSE_PLACEHOLDER =
  "Perseverance & gentle counter-action (Rule 6) — avoid major life changes in desolation.";

const MODE_FIELDS: Record<JournalMode, readonly PromptFieldConfig[]> = {
  examen: [
    {
      key: "gratitude",
      label: "1. Gratitude",
      hint: "SpEx §43 · Give thanks to God for the gifts and graces received today.",
      placeholder: "Where did I notice God's quiet goodness and generosity today?",
    },
    {
      key: "petition",
      label: "2. Petition for Light",
      hint: "Ask the Holy Spirit for grace to see the day honestly and without anxiety.",
      placeholder: "What light, honesty, or peace am I asking the Lord for right now?",
    },
    {
      key: "review",
      label: "3. Review of the Day",
      hint: "Walk gently through the hours — thoughts, words, deeds, and movements of heart.",
      placeholder: "Where did I draw closer to love, and where did I pull away?",
    },
    {
      key: "sorrow",
      label: "4. Sorrow & Forgiveness",
      hint: "Bring any stumbles, harshness, or neglect directly into Christ's mercy.",
      placeholder: "What moments do I want to place before God's forgiving mercy?",
    },
    {
      key: "renewal",
      label: "5. Renewal & Tomorrow",
      hint: "Look ahead with hope and ask for one concrete grace for tomorrow.",
      placeholder: "How is the Lord inviting me to walk faithfully tomorrow?",
    },
  ],
  ignatian_discernment: [
    {
      key: "movements",
      label: "Movements of the Spirit",
      hint: "Notice thoughts, desires, peace, restlessness, or draws of the heart in prayer.",
      placeholder: "What interior movements, consolations, or resistances surfaced today?",
    },
    {
      key: "freedom",
      label: "Interior Freedom & Attachments",
      hint: "Reflect honestly on where you feel free for God's will or pulled by fear and attachment.",
      placeholder:
        "Where am I experiencing holy indifference, or clinging tightly to my own plan?",
    },
    {
      key: "response",
      label: "Response / Perseverance",
      hint: "Note your faithful next step in prayer and charity.",
      placeholder: "How is the Lord inviting me to respond in faithfulness and hope?",
    },
  ],
  spiritual_direction: [
    {
      key: "questions",
      label: "Topics to Bring",
      hint: "Prepare questions, patterns in prayer, or life decisions to share openly.",
      placeholder: "What would I like to bring to my next spiritual direction session?",
    },
    {
      key: "takeaways",
      label: "Key Graces & Movements",
      hint: "Capture recurring graces, scriptures, or consolations since your last meeting.",
      placeholder: "What graces, themes, or quiet invitations have stood out recently?",
    },
    {
      key: "commitments",
      label: "Director's Counsel & Next Steps",
      hint: "Record wise guidance, prayer practices, or discernment steps offered to you.",
      placeholder: "What counsel, readings, or concrete practices did my director suggest?",
    },
  ],
  lectio_divina: [
    {
      key: "passage",
      label: "Sacred Scripture Passage",
      hint: "Note the Gospel, Psalm, or reading you prayed with today.",
      placeholder: "e.g., Luke 15:11–32 or Psalm 23",
      singleLine: true,
    },
    {
      key: "lectio",
      label: "1. Lectio (Word That Stood Out)",
      hint: "Read slowly and note a word, image, or phrase that caught your heart.",
      placeholder: "Which word or phrase lingered gently as you read?",
    },
    {
      key: "meditatio",
      label: "2. Meditatio (Reflection)",
      hint: "Ponder what Christ is speaking into your concrete life right now.",
      placeholder: "How does this passage speak to your present joys, duties, or struggles?",
    },
    {
      key: "oratio",
      label: "3. Oratio (Prayer to the Lord)",
      hint: "Speak honestly to God in response — gratitude, trust, petition, or sorrow.",
      placeholder: "Write a brief prayer directly to the Lord in your own words…",
    },
    {
      key: "contemplatio",
      label: "4. Contemplatio (Resting in God)",
      hint: "Note any quiet stillness, peace, or simple presence before God.",
      placeholder: "What remained in the silence as you rested in Christ's gaze?",
    },
    {
      key: "actio",
      label: "5. Actio (Concrete Resolution)",
      hint: "Choose one humble, charitable way to live this Word today.",
      placeholder: "One concrete step of love or faithfulness inspired by this Word…",
    },
  ],
  mental_prayer: [
    {
      key: "presence",
      label: "Entering God's Presence",
      hint: "Recall that the One who loves you dwells within your soul (St. Teresa of Ávila).",
      placeholder: "How did I place myself calmly in the loving presence of Christ?",
    },
    {
      key: "listening",
      label: "Quiet Listening & Scripture",
      hint: "Receive a brief Gospel scene, mystery, or simple truth without forcing words.",
      placeholder: "What image of Christ, Scripture line, or quiet light held my attention?",
    },
    {
      key: "colloquy",
      label: "Loving Colloquy with Christ",
      hint: "Converse heart to heart with Jesus as with a trusted Friend.",
      placeholder: "What did I share with the Lord, and what trust or surrender did He invite?",
    },
    {
      key: "response",
      label: "Resolution",
      hint: "Offer one small hidden act of love in the spirit of St. Thérèse's Little Way.",
      placeholder: "What small act of love, patience, or trust will I offer Him today?",
    },
  ],
  particular_examen: [
    {
      key: "virtue",
      label: "Virtue Focus",
      hint: "Name the single virtue to cultivate or fault to guard against gently (SpEx §24).",
      placeholder: "e.g., Patience in speech, custody of attention, or humility",
      singleLine: true,
    },
    {
      key: "morning_intention",
      label: "Morning Intention",
      hint: "Offer your resolve calmly to God at the beginning of the day.",
      placeholder: "Where will I likely need grace today, and how do I intend to respond?",
    },
    {
      key: "evening_review",
      label: "Evening Review",
      hint: "Notice both moments of fidelity and moments of weakness without discouragement.",
      placeholder: "How did I walk in this virtue today? Where did I stumble or grow?",
    },
    {
      key: "grace_requested",
      label: "Grace Requested",
      hint: "Ask the Holy Spirit for renewed strength and peace for tomorrow.",
      placeholder: "What specific grace am I asking of Christ for tomorrow?",
    },
  ],
  salesian_bouquet: [
    {
      key: "intention",
      label: "Morning Direction of Intention",
      hint: "Offer today's ordinary work, relationships, and trials to God's glory.",
      placeholder: "Lord, I unite today's duties and interruptions to Your Sacred Heart…",
    },
    {
      key: "bouquet",
      label: "Spiritual Nosegay / Bouquet",
      hint: "Choose one brief verse or truth from prayer to recall softly throughout the day.",
      placeholder: "What single comforting thought or verse will I carry in my heart today?",
    },
    {
      key: "gentleness",
      label: "Patience & Little Virtues",
      hint: "Practice gentleness toward neighbor and calm patience with your own imperfections.",
      placeholder: "How did I practice cheerfulness, gentleness, and peace in small things today?",
    },
  ],
  nepsis_watchfulness: [
    {
      key: "watchfulness",
      label: "Custody of the Heart (Nepsis)",
      hint: "Review your sobriety of attention and stillness before Christ our Physician.",
      placeholder: "Where did I remain watchful and peaceful before God today?",
    },
    {
      key: "passions",
      label: "Thoughts & Passions Observed",
      hint: "Notice intrusive thoughts (logismoi) or passions gently without despair.",
      placeholder:
        "Which thoughts or passions (anger, pride, acedia, envy, anxiety) tested my heart?",
    },
    {
      key: "prayer_rule",
      label: "Jesus Prayer & Healing",
      hint: "Place every wound before Christ: 'Lord Jesus Christ, Son of God, have mercy on me, a sinner.'",
      placeholder: "How did turning to the Name of Jesus bring healing, mercy, or stillness?",
    },
  ],
};

const ALL_JOURNAL_MODES: readonly JournalMode[] = [
  "examen",
  "ignatian_discernment",
  "spiritual_direction",
  "lectio_divina",
  "mental_prayer",
  "particular_examen",
  "salesian_bouquet",
  "nepsis_watchfulness",
];

const MOOD_OPTIONS: ReadonlyArray<{
  key: ConsolationState;
  label: string;
}> = [
  { key: "consolation", label: "Consolation" },
  { key: "neutral", label: "Neutral" },
  { key: "desolation", label: "Desolation" },
];

type ModeSectionsState = Record<JournalMode, Record<string, string>>;

function createEmptyModeSections(): ModeSectionsState {
  const result = {} as ModeSectionsState;
  for (const mode of ALL_JOURNAL_MODES) {
    const map: Record<string, string> = {};
    for (const field of MODE_FIELDS[mode]) {
      map[field.key] = "";
    }
    result[mode] = map;
  }
  return result;
}

function populateModeFieldsFromRecord(
  mode: JournalMode,
  target: Record<string, string>,
  source: Record<string, string>,
  existing?: JournalEntry,
): void {
  const fieldKeys = new Set(MODE_FIELDS[mode].map((f) => f.key));

  for (const [key, value] of Object.entries(source)) {
    if (typeof value !== "string") {
      continue;
    }
    if (fieldKeys.has(key)) {
      target[key] = value;
    }
  }

  // Graceful fallbacks for legacy/prefilled generic keys
  if (mode === "examen") {
    if (!target.review && source.note) {
      target.review = source.note;
    }
    if (!target.petition) {
      target.petition = source.petition ?? source.petitions ?? "";
    }
  }
  if (mode === "ignatian_discernment" && !target.movements && source.note) {
    target.movements = source.note;
  }
  if (mode === "spiritual_direction") {
    if (!target.takeaways && source.note) {
      target.takeaways = source.note;
    }
    if (!target.commitments) {
      target.commitments = source.guidance ?? existing?.directorGuidance ?? "";
    }
  }
  if (mode === "lectio_divina" && !target.meditatio && source.note) {
    target.meditatio = source.note;
  }
  if (mode === "mental_prayer" && !target.colloquy && source.note) {
    target.colloquy = source.note;
  }
  if (mode === "particular_examen" && !target.evening_review && source.note) {
    target.evening_review = source.note;
  }
  if (mode === "salesian_bouquet" && !target.bouquet && source.note) {
    target.bouquet = source.note;
  }
  if (mode === "nepsis_watchfulness" && !target.watchfulness && source.note) {
    target.watchfulness = source.note;
  }
}

function buildInitialState(
  existing: JournalEntry | undefined,
  initialModeParam: JournalMode | undefined,
  prefillTitle: string | undefined,
  prefillSections: Record<string, string> | undefined,
) {
  const mode: JournalMode = existing
    ? existing.mode
    : (initialModeParam ?? "examen");

  const sectionsByMode = createEmptyModeSections();

  if (existing) {
    populateModeFieldsFromRecord(
      existing.mode,
      sectionsByMode[existing.mode],
      existing.sections ?? {},
      existing,
    );
  } else if (prefillSections) {
    populateModeFieldsFromRecord(mode, sectionsByMode[mode], prefillSections);
  }

  const title = existing
    ? (existing.title ??
      (existing.mode === "ignatian_discernment"
        ? (existing.sections?.topic ?? "")
        : ""))
    : (prefillTitle ?? "");

  const mood: ConsolationState = existing?.mood ?? "neutral";
  const followsDirectionSession = Boolean(existing?.followsDirectionSession);
  const directorGuidance =
    existing?.mode === "ignatian_discernment"
      ? (existing.directorGuidance ?? existing.sections?.guidance ?? "")
      : "";

  return {
    mode,
    title,
    sectionsByMode,
    mood,
    followsDirectionSession,
    directorGuidance,
  };
}

function confirmDiscard(onDiscard: () => void): void {
  const title = "Discard unsaved changes?";
  const message = "Your reflection has not been saved yet.";

  if (Platform.OS === "web") {
    const confirmed =
      typeof window !== "undefined" && typeof window.confirm === "function"
        ? window.confirm(`${title}\n\n${message}`)
        : true;
    if (confirmed) {
      onDiscard();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: "Keep Writing", style: "cancel" },
    { text: "Discard", style: "destructive", onPress: onDiscard },
  ]);
}

export function JournalEditorScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<JournalStackParamList, "JournalEditor">>();
  const route = useRoute<RouteProp<JournalStackParamList, "JournalEditor">>();
  const { colors, type } = useTheme();
  const { journalEntries, settings, saveJournalEntry, triggerHaptic, showToast } =
    useAppStore();
  const effectiveProfile = useEffectiveProfile();
  const isKidMode = settings.kidModeEnabled;

  const entryId = route.params?.entryId;
  const initialModeParam = route.params?.initialMode;
  const prefillTitle = route.params?.prefillTitle;
  const prefillSections = route.params?.prefillSections;

  const existingEntry = useMemo(
    () => (entryId ? journalEntries.find((item) => item.id === entryId) : undefined),
    [entryId, journalEntries],
  );

  const initialSnapshot = useMemo(
    () =>
      buildInitialState(
        existingEntry,
        initialModeParam,
        prefillTitle,
        prefillSections,
      ),
    // Snapshot once for the loaded entryId / handoff parameters
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [existingEntry?.id, initialModeParam, prefillTitle],
  );

  const [mode, setMode] = useState<JournalMode>(
    isKidMode ? "examen" : initialSnapshot.mode,
  );
  const [title, setTitle] = useState(initialSnapshot.title);
  const [sectionsByMode, setSectionsByMode] = useState<ModeSectionsState>(
    initialSnapshot.sectionsByMode,
  );
  const [mood, setMood] = useState<ConsolationState>(initialSnapshot.mood);
  const [followsDirectionSession, setFollowsDirectionSession] = useState(
    initialSnapshot.followsDirectionSession,
  );
  const [directorGuidance, setDirectorGuidance] = useState(
    initialSnapshot.directorGuidance,
  );
  const [showMoodDefinitions, setShowMoodDefinitions] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const bypassBeforeRemoveRef = useRef(false);

  const availableModes = useMemo<
    ReadonlyArray<{ key: JournalMode; label: string; a11yLabel: string }>
  >(() => {
    if (isKidMode) {
      return [
        {
          key: "examen",
          label: "Daily Reflection",
          a11yLabel: "Daily Reflection mode",
        },
      ];
    }

    const seen = new Set<JournalMode>();
    const ordered: JournalMode[] = [];

    const add = (m: JournalMode) => {
      if (!seen.has(m)) {
        seen.add(m);
        ordered.push(m);
      }
    };

    // Preserve existing entry's mode when editing, or requested initialMode when composing
    if (existingEntry) {
      add(existingEntry.mode);
    } else if (initialModeParam) {
      add(initialModeParam);
    }

    // Active charism's specialized modes
    for (const m of effectiveProfile.spirituality?.journalModesAdded ?? []) {
      add(m);
    }

    // Ensure all four core Catholic modes are prioritized next
    for (const m of CORE_JOURNAL_MODES) {
      add(m);
    }

    // Expose all remaining Catholic journal traditions without requiring a charism switch
    for (const m of ALL_JOURNAL_MODES) {
      add(m);
    }

    return ordered.map((m) => ({
      key: m,
      label: MODE_SHORT_LABELS[m],
      a11yLabel: `${JOURNAL_MODE_LABELS[m]} mode`,
    }));
  }, [
    effectiveProfile.spirituality?.journalModesAdded,
    existingEntry,
    initialModeParam,
    isKidMode,
  ]);

  useEffect(() => {
    if (isKidMode && mode !== "examen") {
      setMode("examen");
    }
  }, [isKidMode, mode]);

  const currentModeFields = MODE_FIELDS[mode];
  const currentValues = sectionsByMode[mode];

  // Only fields belonging to the active mode are persisted (prevents cross-mode leaks)
  const activeSections = useMemo<Record<string, string>>(() => {
    const cleaned: Record<string, string> = {};
    for (const field of currentModeFields) {
      const trimmed = (currentValues[field.key] ?? "").trim();
      if (trimmed.length > 0) {
        cleaned[field.key] = trimmed;
      }
    }
    return cleaned;
  }, [currentModeFields, currentValues]);

  const canSave = useMemo(() => {
    if (title.trim().length > 0) {
      return true;
    }
    if (Object.keys(activeSections).length > 0) {
      return true;
    }
    if (mode === "ignatian_discernment" && directorGuidance.trim().length > 0) {
      return true;
    }
    return false;
  }, [activeSections, directorGuidance, mode, title]);

  const isPrefilledNew =
    !existingEntry && Boolean(prefillTitle || prefillSections);

  const hasUnsavedChanges = useMemo(() => {
    if (isPrefilledNew && canSave) {
      return true;
    }
    if (title !== initialSnapshot.title) {
      return true;
    }
    if (mode !== initialSnapshot.mode) {
      return true;
    }
    if (
      mood !== initialSnapshot.mood ||
      followsDirectionSession !== initialSnapshot.followsDirectionSession ||
      directorGuidance !== initialSnapshot.directorGuidance
    ) {
      return true;
    }
    for (const m of ALL_JOURNAL_MODES) {
      const initialModeValues = initialSnapshot.sectionsByMode[m];
      const currentModeValues = sectionsByMode[m];
      for (const field of MODE_FIELDS[m]) {
        if (
          (currentModeValues[field.key] ?? "") !==
          (initialModeValues[field.key] ?? "")
        ) {
          return true;
        }
      }
    }
    return false;
  }, [
    canSave,
    directorGuidance,
    followsDirectionSession,
    initialSnapshot,
    isPrefilledNew,
    mode,
    mood,
    sectionsByMode,
    title,
  ]);

  const handleSelectMode = useCallback(
    (nextMode: JournalMode) => {
      if (nextMode === mode) {
        return;
      }
      const currentHasText =
        Object.keys(activeSections).length > 0 ||
        (mode === "ignatian_discernment" && directorGuidance.trim().length > 0);

      if (!currentHasText) {
        triggerHaptic("selection");
        setMode(nextMode);
        return;
      }

      const switchTitle = "Switch reflection mode?";
      const switchMessage = `Only sections from the active mode are saved. Your ${MODE_SHORT_LABELS[mode]} notes will remain here if you switch back before saving, or will not be included if you save as ${MODE_SHORT_LABELS[nextMode]}.`;

      if (Platform.OS === "web") {
        const confirmed =
          typeof window !== "undefined" && typeof window.confirm === "function"
            ? window.confirm(`${switchTitle}\n\n${switchMessage}`)
            : true;
        if (confirmed) {
          triggerHaptic("selection");
          setMode(nextMode);
        }
        return;
      }

      Alert.alert(switchTitle, switchMessage, [
        { text: "Keep Writing", style: "cancel" },
        {
          text: `Switch to ${MODE_SHORT_LABELS[nextMode]}`,
          onPress: () => {
            triggerHaptic("selection");
            setMode(nextMode);
          },
        },
      ]);
    },
    [activeSections, directorGuidance, mode, triggerHaptic],
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (event) => {
      if (bypassBeforeRemoveRef.current || !hasUnsavedChanges) {
        return;
      }
      event.preventDefault();
      confirmDiscard(() => {
        bypassBeforeRemoveRef.current = true;
        navigation.dispatch(event.data.action);
      });
    });

    return unsubscribe;
  }, [hasUnsavedChanges, navigation]);

  const handleFieldChange = useCallback(
    (fieldKey: string, nextValue: string) => {
      setSectionsByMode((prev) => ({
        ...prev,
        [mode]: {
          ...prev[mode],
          [fieldKey]: nextValue,
        },
      }));
    },
    [mode],
  );

  const handleCancel = useCallback(() => {
    if (hasUnsavedChanges) {
      confirmDiscard(() => {
        bypassBeforeRemoveRef.current = true;
        navigation.goBack();
      });
      return;
    }
    bypassBeforeRemoveRef.current = true;
    navigation.goBack();
  }, [hasUnsavedChanges, navigation]);

  const handleSave = useCallback(async () => {
    if (!canSave || isSaving) {
      return;
    }
    setIsSaving(true);
    try {
      await saveJournalEntry({
        id: existingEntry?.id,
        date: existingEntry?.date,
        mode,
        title: title.trim() || undefined,
        sections: activeSections,
        mood: mode === "ignatian_discernment" ? mood : undefined,
        followsDirectionSession:
          mode === "ignatian_discernment" ? followsDirectionSession : undefined,
        directorGuidance:
          mode === "ignatian_discernment"
            ? directorGuidance.trim() || undefined
            : undefined,
      });

      triggerHaptic("success");
      showToast(existingEntry ? "Journal entry updated" : "Journal entry saved");
      bypassBeforeRemoveRef.current = true;
      navigation.goBack();
    } finally {
      setIsSaving(false);
    }
  }, [
    activeSections,
    canSave,
    directorGuidance,
    existingEntry,
    followsDirectionSession,
    isSaving,
    mode,
    mood,
    navigation,
    saveJournalEntry,
    showToast,
    title,
    triggerHaptic,
  ]);

  const modeHeading =
    mode === "examen"
      ? effectiveProfile.terminology.journalExamenTitle
      : JOURNAL_MODE_LABELS[mode];

  const modeSubtitle = MODE_SUBTITLES[mode];
  const activeSpirituality = effectiveProfile.spirituality;

  const headerBar = (
    <View
      style={[
        styles.headerBar,
        {
          borderBottomColor: colors.borderSubtle,
          backgroundColor: colors.bgCanvas,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cancel editing journal entry"
        accessibilityState={{ disabled: isSaving }}
        disabled={isSaving}
        onPress={handleCancel}
        style={({ pressed }) => [
          styles.headerAction,
          { opacity: isSaving ? 0.4 : pressed ? 0.65 : 1 },
        ]}
      >
        <Text style={[type.bodyStrong, { color: colors.textSecondary }]}>Cancel</Text>
      </Pressable>

      <Text
        accessibilityRole="header"
        style={[type.cardTitle, styles.headerTitle, { color: colors.textPrimary }]}
        numberOfLines={1}
      >
        {existingEntry ? "Edit Reflection" : "New Reflection"}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Save journal entry"
        accessibilityState={{ disabled: !canSave || isSaving, busy: isSaving }}
        disabled={!canSave || isSaving}
        onPress={() => void handleSave()}
        style={({ pressed }) => [
          styles.headerSaveButton,
          {
            backgroundColor:
              !canSave || isSaving ? colors.bgSurfaceSubtle : colors.accentFill,
            opacity: !canSave || isSaving ? 0.5 : pressed ? 0.78 : 1,
          },
        ]}
      >
        <Text
          style={[
            type.bodyStrong,
            {
              color:
                !canSave || isSaving ? colors.textTertiary : colors.onAccentFill,
            },
          ]}
        >
          {isSaving ? "Saving…" : "Save"}
        </Text>
      </Pressable>
    </View>
  );

  return (
    <Screen
      scrollable={true}
      edges={
        Platform.OS === "ios"
          ? ["bottom", "left", "right"]
          : ["top", "bottom", "left", "right"]
      }
      keyboardAvoiding={true}
      contentPaddingBottom={spacing.xxl * 2}
      header={headerBar}
    >
      {/* Dynamic Catholic Journal Mode Selector */}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Journal entry mode"
        style={styles.modeSelectorWrap}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modeChipsContent}
          keyboardShouldPersistTaps="handled"
        >
          {availableModes.map((option) => {
            const selected = mode === option.key;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="radio"
                accessibilityLabel={option.a11yLabel}
                accessibilityState={{ selected }}
                onPress={() => handleSelectMode(option.key)}
                style={({ pressed }) => [
                  styles.modeChip,
                  {
                    backgroundColor: selected
                      ? colors.accentFill
                      : colors.bgSurface,
                    borderColor: selected
                      ? colors.accentFill
                      : colors.borderSubtle,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    type.subhead,
                    styles.modeChipLabel,
                    {
                      color: selected
                        ? colors.onAccentFill
                        : colors.textSecondary,
                      fontWeight: selected ? "700" : "500",
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Subtle Anti-Scrupulosity Maxim when a Catholic Spirituality Charism is active */}
      {activeSpirituality ? (
        <Card variant="subtle" padding="sm">
          <View style={styles.maximRow}>
            <Sparkles
              size={15}
              color={colors.statusGold}
              strokeWidth={2.1}
              style={styles.maximIcon}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            />
            <View style={styles.maximTextCol}>
              <Text
                numberOfLines={2}
                style={[type.caption, { color: colors.textSecondary }]}
              >
                “{activeSpirituality.antiScrupulosityMaxim}”
              </Text>
              <Text
                numberOfLines={1}
                style={[type.caption, { color: colors.textTertiary }]}
              >
                — {activeSpirituality.founderOrSource}
              </Text>
            </View>
          </View>
        </Card>
      ) : null}

      {/* Mode Editorial Title */}
      <View style={styles.modeHeader}>
        <Text
          accessibilityRole="header"
          style={[type.screenTitle, { color: colors.textPrimary }]}
        >
          {modeHeading}
        </Text>
        <Text style={[type.subhead, { color: colors.textSecondary }]}>
          {modeSubtitle}
        </Text>
      </View>

      {/* Optional Title Input */}
      <View style={styles.fieldGroup}>
        <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
          Title (Optional)
        </Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Give this reflection a short title…"
          placeholderTextColor={colors.textTertiary}
          autoCorrect={false}
          importantForAutofill="no"
          accessibilityLabel="Entry title, optional"
          style={[
            type.body,
            styles.singleLineInput,
            {
              backgroundColor: colors.bgSurface,
              borderColor: colors.borderSubtle,
              color: colors.textPrimary,
            },
          ]}
        />
      </View>

      {/* IGNATIAN DISCERNMENT INTERIOR MOVEMENT & RULE 5 GUARDRAIL */}
      {mode === "ignatian_discernment" ? (
        <View style={styles.sectionsStack}>
          <View style={styles.fieldGroup}>
            <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
              Interior Movement
            </Text>

            <View
              accessibilityRole="radiogroup"
              accessibilityLabel="Spiritual movement state"
              style={styles.moodRow}
            >
              {MOOD_OPTIONS.map((option) => {
                const selected = mood === option.key;
                const activeBg =
                  option.key === "consolation"
                    ? colors.bgTintSuccess
                    : option.key === "desolation"
                      ? colors.bgTintWarning
                      : colors.bgTintPrimary;
                const activeBorder =
                  option.key === "consolation"
                    ? colors.statusSuccess
                    : option.key === "desolation"
                      ? colors.statusWarning
                      : colors.accentPrimary;
                const activeText =
                  option.key === "consolation"
                    ? colors.statusSuccess
                    : option.key === "desolation"
                      ? colors.statusWarning
                      : colors.accentPrimary;

                const iconColor = selected ? activeText : colors.textSecondary;

                return (
                  <Pressable
                    key={option.key}
                    accessibilityRole="radio"
                    accessibilityLabel={option.label}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      triggerHaptic("selection");
                      setMood(option.key);
                    }}
                    style={({ pressed }) => [
                      styles.moodOption,
                      {
                        backgroundColor: selected ? activeBg : colors.bgSurface,
                        borderColor: selected ? activeBorder : colors.borderSubtle,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    {option.key === "consolation" ? (
                      <Sun size={18} color={iconColor} strokeWidth={2.1} />
                    ) : option.key === "desolation" ? (
                      <CloudRain size={18} color={iconColor} strokeWidth={2.1} />
                    ) : (
                      <Minus size={18} color={iconColor} strokeWidth={2.1} />
                    )}
                    <Text
                      style={[
                        type.caption,
                        styles.moodLabel,
                        {
                          color: selected ? activeText : colors.textSecondary,
                          fontWeight: selected ? "700" : "600",
                        },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Expandable "What do these mean?" Definitions (SpEx §§316-317) */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="What do consolation and desolation mean?"
              accessibilityState={{ expanded: showMoodDefinitions }}
              onPress={() => {
                triggerHaptic("selection");
                setShowMoodDefinitions((prev) => !prev);
              }}
              style={({ pressed }) => [
                styles.disclosureRow,
                { opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <Info size={16} color={colors.accentPrimary} strokeWidth={2.1} />
              <Text
                style={[
                  type.subhead,
                  { color: colors.accentPrimary, fontWeight: "600", flex: 1 },
                ]}
              >
                What do these mean?
              </Text>
              {showMoodDefinitions ? (
                <ChevronUp size={18} color={colors.accentPrimary} strokeWidth={2.1} />
              ) : (
                <ChevronDown size={18} color={colors.accentPrimary} strokeWidth={2.1} />
              )}
            </Pressable>

            {showMoodDefinitions ? (
              <Card variant="subtle" padding="md">
                <View style={styles.definitionsStack}>
                  <View style={styles.definitionItem}>
                    <Text style={[type.bodyStrong, { color: colors.statusSuccess }]}>
                      Spiritual Consolation (SpEx §316)
                    </Text>
                    <Text style={[type.subhead, { color: colors.textSecondary }]}>
                      An increase in faith, hope, and charity — drawing the heart toward
                      love of God and interior peace. Consolation is deeper than merely
                      feeling happy; peaceful courage or tender sorrow for sin can also
                      be true consolation.
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.definitionDivider,
                      { backgroundColor: colors.borderSubtle },
                    ]}
                  />

                  <View style={styles.definitionItem}>
                    <Text style={[type.bodyStrong, { color: colors.statusWarning }]}>
                      Spiritual Desolation (SpEx §317)
                    </Text>
                    <Text style={[type.subhead, { color: colors.textSecondary }]}>
                      Darkness of soul, turmoil, attraction toward lower things, or
                      feeling cut off from hope and trust in God. Spiritual desolation is
                      distinct from ordinary physical fatigue, grief, or clinical
                      depression — care gently for your health and seek medical or
                      pastoral help whenever needed.
                    </Text>
                  </View>
                </View>
              </Card>
            ) : null}
          </View>

          {/* CRITICAL IGNATIAN RULE 5 GUARDRAIL when mood === "desolation" */}
          {mood === "desolation" ? (
            <Card
              variant="tintedGold"
              padding="md"
              style={{ borderColor: colors.statusGold }}
            >
              <View style={styles.rule5Container}>
                <View style={styles.rule5Header}>
                  <AlertTriangle
                    size={20}
                    color={colors.statusGold}
                    strokeWidth={2.2}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  />
                  <Text
                    accessibilityRole="header"
                    style={[type.bodyStrong, { color: colors.statusGold, flex: 1 }]}
                  >
                    St. Ignatius's Rule 5 (SpEx §318)
                  </Text>
                </View>

                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  In time of desolation, never make a change to prior resolutions made in
                  consolation.
                </Text>

                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Rule 9 (SpEx §322): St. Ignatius notes three principal causes of
                  desolation — (1) tepidity or neglect in prayer, (2) a trial letting us
                  grow in faithfulness without relying on sweet feelings, or (3) true
                  knowledge that consolation is God's free gift. Spiritual dryness is not
                  mortal sin.
                </Text>
              </View>
            </Card>
          ) : null}
        </View>
      ) : null}

      {/* Structured Prompt Fields for the Active Catholic Journal Mode */}
      <View style={styles.sectionsStack}>
        {currentModeFields.map((field) => {
          const placeholder =
            mode === "ignatian_discernment" &&
            field.key === "response" &&
            mood === "desolation"
              ? DESOLATION_RESPONSE_PLACEHOLDER
              : field.placeholder;

          return (
            <View key={`${mode}-${field.key}`} style={styles.fieldGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                {field.label}
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                {field.hint}
              </Text>
              <TextInput
                value={currentValues[field.key] ?? ""}
                onChangeText={(next) => handleFieldChange(field.key, next)}
                placeholder={placeholder}
                placeholderTextColor={colors.textTertiary}
                multiline={!field.singleLine}
                autoCorrect={false}
                importantForAutofill="no"
                textAlignVertical={field.singleLine ? "center" : "top"}
                accessibilityLabel={field.label}
                style={[
                  type.body,
                  field.singleLine
                    ? styles.singleLineInput
                    : styles.multilineInput,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          );
        })}

        {/* Optional Spiritual Direction Session Toggle + Director's Guidance (Ignatian Discernment) */}
        {mode === "ignatian_discernment" ? (
          <Card variant="default" padding="md">
            <View style={styles.directionCardInner}>
              <View style={styles.switchRow}>
                <View style={styles.switchTextColumn}>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Follows Spiritual Direction session
                  </Text>
                  <Text style={[type.caption, { color: colors.textTertiary }]}>
                    Mark if this discernment entry follows conversation with a spiritual
                    director.
                  </Text>
                </View>
                <Switch
                  value={followsDirectionSession}
                  onValueChange={(next) => {
                    triggerHaptic("selection");
                    setFollowsDirectionSession(next);
                  }}
                  accessibilityLabel="Follows Spiritual Direction session"
                  trackColor={{
                    false: colors.borderInteractive,
                    true: colors.accentFill,
                  }}
                  thumbColor={
                    Platform.OS === "ios" ? undefined : colors.onAccentFill
                  }
                  ios_backgroundColor={colors.bgSurfaceSubtle}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Director's Guidance (Optional)
                </Text>
                <TextInput
                  value={directorGuidance}
                  onChangeText={setDirectorGuidance}
                  placeholder="Record any counsel, confirmations, or questions from your spiritual director…"
                  placeholderTextColor={colors.textTertiary}
                  multiline
                  autoCorrect={false}
                  importantForAutofill="no"
                  textAlignVertical="top"
                  accessibilityLabel="Director's Guidance, optional"
                  style={[
                    type.body,
                    styles.multilineInput,
                    {
                      backgroundColor: colors.bgCanvas,
                      borderColor: colors.borderSubtle,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>
            </View>
          </Card>
        ) : null}
      </View>
    </Screen>
  );
}

export default JournalEditorScreen;

const styles = StyleSheet.create({
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    minHeight: 56,
  },
  headerAction: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    alignItems: "flex-start",
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
  },
  headerSaveButton: {
    minHeight: layout.minTouchTarget,
    minWidth: 72,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  modeSelectorWrap: {
    marginHorizontal: -spacing.lg,
  },
  modeChipsContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignItems: "center",
  },
  modeChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  modeChipLabel: {
    includeFontPadding: false,
  },
  maximRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  maximIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  maximTextCol: {
    flex: 1,
    gap: 2,
  },
  modeHeader: {
    gap: spacing.xs,
  },
  sectionsStack: {
    gap: spacing.lg,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  singleLineInput: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radii.md,
    borderCurve: "continuous",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  multilineInput: {
    minHeight: 108,
    borderWidth: 1,
    borderRadius: radii.md,
    borderCurve: "continuous",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  moodRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  moodOption: {
    flex: 1,
    minHeight: 58,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  moodLabel: {
    textAlign: "center",
  },
  disclosureRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: layout.minTouchTarget,
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  definitionsStack: {
    gap: spacing.md,
  },
  definitionItem: {
    gap: spacing.xs,
  },
  definitionDivider: {
    height: 1,
    width: "100%",
  },
  rule5Container: {
    gap: spacing.sm,
  },
  rule5Header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  directionCardInner: {
    gap: spacing.md,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  switchTextColumn: {
    flex: 1,
    gap: spacing.xs,
  },
});
