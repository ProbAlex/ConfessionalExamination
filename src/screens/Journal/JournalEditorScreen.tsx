import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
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
  Sun,
} from "lucide-react-native";

import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { useAppStore } from "@/context/AppStoreContext";
import type { JournalStackParamList } from "@/navigation/types";
import { layout, radii, spacing, useTheme } from "@/theme";
import { getTraditionProfile } from "@/traditions";
import type { ConsolationState, JournalEntry, JournalMode } from "@/types";

type ExamenKey = "gratitude" | "petition" | "review" | "sorrow" | "renewal";
type DiscernmentKey = "movements" | "freedom" | "response";
type DirectionKey = "questions" | "takeaways" | "commitments";

interface PromptFieldConfig<K extends string> {
  key: K;
  label: string;
  hint: string;
  placeholder: string;
}

const EXAMEN_FIELDS: readonly PromptFieldConfig<ExamenKey>[] = [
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
];

const DISCERNMENT_FIELDS: readonly PromptFieldConfig<DiscernmentKey>[] = [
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
    placeholder: "Where am I experiencing holy indifference, or clinging tightly to my own plan?",
  },
  {
    key: "response",
    label: "Response / Perseverance",
    hint: "Note your faithful next step in prayer and charity.",
    placeholder: "How is the Lord inviting me to respond in faithfulness and hope?",
  },
];

const DESOLATION_RESPONSE_PLACEHOLDER =
  "Perseverance & gentle counter-action (Rule 6) — avoid major life changes in desolation.";

const DIRECTION_FIELDS: readonly PromptFieldConfig<DirectionKey>[] = [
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
];

const MOOD_OPTIONS: ReadonlyArray<{
  key: ConsolationState;
  label: string;
}> = [
  { key: "consolation", label: "Consolation" },
  { key: "neutral", label: "Neutral" },
  { key: "desolation", label: "Desolation" },
];

function emptyExamenFields(): Record<ExamenKey, string> {
  return {
    gratitude: "",
    petition: "",
    review: "",
    sorrow: "",
    renewal: "",
  };
}

function emptyDiscernmentFields(): Record<DiscernmentKey, string> {
  return {
    movements: "",
    freedom: "",
    response: "",
  };
}

function emptyDirectionFields(): Record<DirectionKey, string> {
  return {
    questions: "",
    takeaways: "",
    commitments: "",
  };
}

function buildInitialState(
  existing: JournalEntry | undefined,
  initialModeParam: JournalMode | undefined,
  allowDiscernment: boolean,
) {
  const mode: JournalMode = existing
    ? existing.mode
    : initialModeParam === "ignatian_discernment" && !allowDiscernment
      ? "examen"
      : (initialModeParam ?? "examen");

  const sections = existing?.sections ?? {};
  const examen = emptyExamenFields();
  const discernment = emptyDiscernmentFields();
  const direction = emptyDirectionFields();

  if (existing) {
    if (existing.mode === "examen") {
      examen.gratitude = sections.gratitude ?? "";
      examen.petition = sections.petition ?? "";
      examen.review = sections.review ?? sections.note ?? "";
      examen.sorrow = sections.sorrow ?? "";
      examen.renewal = sections.renewal ?? "";
    } else if (existing.mode === "ignatian_discernment") {
      discernment.movements = sections.movements ?? sections.note ?? "";
      discernment.freedom = sections.freedom ?? "";
      discernment.response = sections.response ?? "";
    } else if (existing.mode === "spiritual_direction") {
      direction.questions = sections.questions ?? "";
      direction.takeaways = sections.takeaways ?? sections.note ?? "";
      direction.commitments =
        sections.commitments ?? sections.guidance ?? existing.directorGuidance ?? "";
    }
  }

  const title = existing?.title ?? (existing?.mode === "ignatian_discernment" ? (sections.topic ?? "") : "");
  const mood: ConsolationState = existing?.mood ?? "neutral";
  const followsDirectionSession = Boolean(existing?.followsDirectionSession);
  const directorGuidance =
    existing?.mode === "ignatian_discernment"
      ? (existing.directorGuidance ?? sections.guidance ?? "")
      : "";

  return {
    mode,
    title,
    examen,
    discernment,
    direction,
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

  const profile = useMemo(
    () => getTraditionProfile(settings.tradition),
    [settings.tradition],
  );

  const entryId = route.params?.entryId;
  const existingEntry = useMemo(
    () => (entryId ? journalEntries.find((item) => item.id === entryId) : undefined),
    [entryId, journalEntries],
  );

  const showDiscernmentMode =
    profile.features.showIgnatianDiscernment ||
    existingEntry?.mode === "ignatian_discernment";

  const initialSnapshot = useMemo(
    () =>
      buildInitialState(
        existingEntry,
        route.params?.initialMode,
        showDiscernmentMode,
      ),
    // Snapshot once for the loaded entryId / initialMode
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [existingEntry?.id, route.params?.initialMode],
  );

  const [mode, setMode] = useState<JournalMode>(initialSnapshot.mode);
  const [title, setTitle] = useState(initialSnapshot.title);
  const [examenFields, setExamenFields] = useState<Record<ExamenKey, string>>(
    initialSnapshot.examen,
  );
  const [discernmentFields, setDiscernmentFields] = useState<
    Record<DiscernmentKey, string>
  >(initialSnapshot.discernment);
  const [directionFields, setDirectionFields] = useState<
    Record<DirectionKey, string>
  >(initialSnapshot.direction);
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
    const items: Array<{ key: JournalMode; label: string; a11yLabel: string }> = [
      { key: "examen", label: "Daily Examen", a11yLabel: "Daily Examen mode" },
    ];
    if (showDiscernmentMode) {
      items.push({
        key: "ignatian_discernment",
        label: "Discernment",
        a11yLabel: "Ignatian Discernment mode",
      });
    }
    items.push({
      key: "spiritual_direction",
      label: "Spiritual Direction",
      a11yLabel: "Spiritual Direction mode",
    });
    return items;
  }, [showDiscernmentMode]);

  // Only fields belonging to the active mode are persisted (prevents cross-mode leaks)
  const activeSections = useMemo<Record<string, string>>(() => {
    const source: Record<string, string> =
      mode === "examen"
        ? examenFields
        : mode === "ignatian_discernment"
          ? discernmentFields
          : directionFields;

    const cleaned: Record<string, string> = {};
    for (const [key, raw] of Object.entries(source)) {
      const trimmed = raw.trim();
      if (trimmed.length > 0) {
        cleaned[key] = trimmed;
      }
    }
    return cleaned;
  }, [directionFields, discernmentFields, examenFields, mode]);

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

  const hasUnsavedChanges = useMemo(() => {
    if (title !== initialSnapshot.title) {
      return true;
    }
    if (mode !== initialSnapshot.mode) {
      return true;
    }
    if (mode === "examen") {
      return (Object.keys(examenFields) as ExamenKey[]).some(
        (key) => examenFields[key] !== initialSnapshot.examen[key],
      );
    }
    if (mode === "ignatian_discernment") {
      const textChanged = (Object.keys(discernmentFields) as DiscernmentKey[]).some(
        (key) => discernmentFields[key] !== initialSnapshot.discernment[key],
      );
      return (
        textChanged ||
        mood !== initialSnapshot.mood ||
        followsDirectionSession !== initialSnapshot.followsDirectionSession ||
        directorGuidance !== initialSnapshot.directorGuidance
      );
    }
    return (Object.keys(directionFields) as DirectionKey[]).some(
      (key) => directionFields[key] !== initialSnapshot.direction[key],
    );
  }, [
    directionFields,
    directorGuidance,
    discernmentFields,
    examenFields,
    followsDirectionSession,
    initialSnapshot,
    mode,
    mood,
    title,
  ]);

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
      ? profile.terminology.journalExamenTitle
      : mode === "ignatian_discernment"
        ? "Ignatian Discernment of Spirits"
        : "Spiritual Direction";

  const modeSubtitle =
    mode === "examen"
      ? "Five gentle movements of prayerful review (St. Ignatius, SpEx §43)."
      : mode === "ignatian_discernment"
        ? "Trace interior movements of faith, hope, and love in prayer (SpEx §§313–327)."
        : "Prepare questions for your director and preserve wise counsel.";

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
      edges={["top", "bottom", "left", "right"]}
      keyboardAvoiding={true}
      contentPaddingBottom={spacing.xxl * 2}
      header={headerBar}
    >
      {/* 3-Mode Segmented Selector */}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Journal entry mode"
        style={[
          styles.segmentedTrack,
          {
            backgroundColor: colors.bgSurfaceSubtle,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        {availableModes.map((option) => {
          const selected = mode === option.key;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="radio"
              accessibilityLabel={option.a11yLabel}
              accessibilityState={{ selected }}
              onPress={() => {
                triggerHaptic("selection");
                setMode(option.key);
              }}
              style={({ pressed }) => [
                styles.segmentButton,
                {
                  backgroundColor: selected ? colors.bgSurface : "transparent",
                  borderColor: selected ? colors.borderSubtle : "transparent",
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text
                numberOfLines={2}
                style={[
                  type.caption,
                  styles.segmentLabel,
                  {
                    color: selected ? colors.accentPrimary : colors.textSecondary,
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
          autoCorrect={true}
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

      {/* MODE 1: DAILY EXAMEN (St. Ignatius 5 steps, SpEx §43) */}
      {mode === "examen" ? (
        <View style={styles.sectionsStack}>
          {EXAMEN_FIELDS.map((field) => (
            <View key={field.key} style={styles.fieldGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                {field.label}
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                {field.hint}
              </Text>
              <TextInput
                value={examenFields[field.key]}
                onChangeText={(next) =>
                  setExamenFields((prev) => ({ ...prev, [field.key]: next }))
                }
                placeholder={field.placeholder}
                placeholderTextColor={colors.textTertiary}
                multiline
                autoCorrect={true}
                importantForAutofill="no"
                textAlignVertical="top"
                accessibilityLabel={field.label}
                style={[
                  type.body,
                  styles.multilineInput,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          ))}
        </View>
      ) : null}

      {/* MODE 2: IGNATIAN DISCERNMENT */}
      {mode === "ignatian_discernment" ? (
        <View style={styles.sectionsStack}>
          {/* Interior Movement Selector: Consolation | Neutral | Desolation */}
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
              <Text style={[type.subhead, { color: colors.accentPrimary, fontWeight: "600", flex: 1 }]}>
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

          {/* Discernment Prompt Fields */}
          {DISCERNMENT_FIELDS.map((field) => {
            const placeholder =
              field.key === "response" && mood === "desolation"
                ? DESOLATION_RESPONSE_PLACEHOLDER
                : field.placeholder;

            return (
              <View key={field.key} style={styles.fieldGroup}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  {field.label}
                </Text>
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  {field.hint}
                </Text>
                <TextInput
                  value={discernmentFields[field.key]}
                  onChangeText={(next) =>
                    setDiscernmentFields((prev) => ({ ...prev, [field.key]: next }))
                  }
                  placeholder={placeholder}
                  placeholderTextColor={colors.textTertiary}
                  multiline
                  autoCorrect={true}
                  importantForAutofill="no"
                  textAlignVertical="top"
                  accessibilityLabel={field.label}
                  style={[
                    type.body,
                    styles.multilineInput,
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

          {/* Optional Spiritual Direction Session Toggle + Director's Guidance */}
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
                  autoCorrect={true}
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
        </View>
      ) : null}

      {/* MODE 3: SPIRITUAL DIRECTION */}
      {mode === "spiritual_direction" ? (
        <View style={styles.sectionsStack}>
          {DIRECTION_FIELDS.map((field) => (
            <View key={field.key} style={styles.fieldGroup}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                {field.label}
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                {field.hint}
              </Text>
              <TextInput
                value={directionFields[field.key]}
                onChangeText={(next) =>
                  setDirectionFields((prev) => ({ ...prev, [field.key]: next }))
                }
                placeholder={field.placeholder}
                placeholderTextColor={colors.textTertiary}
                multiline
                autoCorrect={true}
                importantForAutofill="no"
                textAlignVertical="top"
                accessibilityLabel={field.label}
                style={[
                  type.body,
                  styles.multilineInput,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          ))}
        </View>
      ) : null}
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
  segmentedTrack: {
    flexDirection: "row",
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  segmentButton: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentLabel: {
    textAlign: "center",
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
