import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { DiscernmentJournalForm } from "@/components/Journal/DiscernmentJournalForm";
import { ExamenJournalForm } from "@/components/Journal/ExamenJournalForm";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { loadJournalEntries, saveJournalEntries } from "@/services/domain";
import { colors, spacing } from "@/theme/colors";
import type { ConsolationState, JournalEntry, JournalFormState, JournalMode } from "@/types";

export default function NewEntryScreen() {
  const navigation = useNavigation();
  const [mode, setMode] = useState<JournalMode>("examen");
  const [mood, setMood] = useState<ConsolationState>("neutral");
  const [followsDirectionSession, setFollowsDirectionSession] = useState(false);
  const [form, setForm] = useState<JournalFormState>({});

  const save = async () => {
    const entry: JournalEntry = {
      id: `${Date.now()}`,
      date: new Date().toISOString(),
      mode,
      prompt_id: mode,
      content: JSON.stringify(form),
      consolation_desolation: mood,
      movement: form.movements,
      sessionDate: followsDirectionSession ? new Date().toISOString() : undefined,
      directorGuidance: form.guidance,
    };

    const entries = await loadJournalEntries();
    await saveJournalEntries([entry, ...entries]);
    navigation.goBack();
  };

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
            <PrimaryButton label="Save" onPress={() => void save()} />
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
});