import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";

import { DiscernmentJournalForm } from "@/components/Journal/DiscernmentJournalForm";
import { ExamenJournalForm } from "@/components/Journal/ExamenJournalForm";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { loadJournalEntries, saveJournalEntries } from "@/services/domain";
import type { RootStackParamList } from "@/navigation/navigationRef";
import { colors, spacing } from "@/theme/colors";
import type { ConsolationState, JournalEntry, JournalFormState, JournalMode } from "@/types";

type NewEntryRoute = RouteProp<RootStackParamList, "NewEntry">;

export default function NewEntryScreen() {
  const navigation = useNavigation();
  const route = useRoute<NewEntryRoute>();
  const editingId = route.params?.entryId;
  const [mode, setMode] = useState<JournalMode>("examen");
  const [mood, setMood] = useState<ConsolationState>("neutral");
  const [followsDirectionSession, setFollowsDirectionSession] = useState(false);
  const [form, setForm] = useState<JournalFormState>({});
  const [originalDate, setOriginalDate] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(!editingId);

  useEffect(() => {
    if (!editingId) {
      return;
    }
    void loadJournalEntries().then((entries) => {
      const existing = entries.find((entry) => entry.id === editingId);
      if (!existing) {
        setLoaded(true);
        return;
      }
      setMode(existing.mode);
      setMood(existing.consolation_desolation ?? "neutral");
      setFollowsDirectionSession(Boolean(existing.sessionDate));
      try {
        setForm(JSON.parse(existing.content) as JournalFormState);
      } catch {
        setForm({});
      }
      setOriginalDate(existing.date);
      setLoaded(true);
    });
  }, [editingId]);

  const save = async () => {
    const entries = await loadJournalEntries();
    const nowIso = new Date().toISOString();
    const entry: JournalEntry = {
      id: editingId ?? `${Date.now()}`,
      date: originalDate ?? nowIso,
      mode,
      prompt_id: mode,
      content: JSON.stringify(form),
      consolation_desolation: mood,
      movement: form.movements,
      sessionDate: followsDirectionSession ? originalDate ?? nowIso : undefined,
      directorGuidance: form.guidance,
    };

    const nextEntries = editingId
      ? entries.map((current) => (current.id === editingId ? entry : current))
      : [entry, ...entries];
    await saveJournalEntries(nextEntries);
    navigation.goBack();
  };

  if (!loaded) {
    return (
      <Screen>
        <Text style={styles.loading}>Loading…</Text>
      </Screen>
    );
  }

  return (
    <Screen scrollable={false}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.modeRow}>
            {(["examen", "ignatian_discernment"] as JournalMode[]).map((option) => (
              <Pressable key={option} onPress={() => setMode(option)} style={[styles.modeButton, mode === option && styles.modeButtonSelected]}>
                <Text style={[styles.modeText, mode === option && styles.modeTextSelected]}>{option === "examen" ? "Daily Examen" : "Discernment"}</Text>
              </Pressable>
            ))}
          </View>

          {mode === "examen" ? (
            <ExamenJournalForm value={form} mood={mood} onChange={setForm} onMoodChange={setMood} />
          ) : (
            <DiscernmentJournalForm
              value={form}
              mood={mood}
              followsDirectionSession={followsDirectionSession}
              onChange={setForm}
              onMoodChange={setMood}
              onDirectionSessionChange={setFollowsDirectionSession}
            />
          )}

          <View style={styles.saveRow}>
            <PrimaryButton label={editingId ? "Update Entry" : "Save"} onPress={() => void save()} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    gap: spacing.lg,
    paddingBottom: 80,
  },
  modeRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  modeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: colors.white,
  },
  modeButtonSelected: {
    backgroundColor: colors.burgundy,
    borderColor: colors.burgundy,
  },
  modeText: {
    color: colors.text,
    fontWeight: "800",
  },
  modeTextSelected: {
    color: colors.white,
  },
  saveRow: {
    marginTop: spacing.md,
  },
  loading: {
    color: colors.muted,
    textAlign: "center",
    marginTop: spacing.xl,
  },
});