import { StyleSheet, Text, TextInput, View } from "react-native";

import { ConsolationSelector } from "@/components/Journal/ConsolationSelector";
import { colors, radii, spacing } from "@/theme/colors";
import type { ConsolationState, JournalFormState } from "@/types";

type Props = {
  value: JournalFormState;
  mood: ConsolationState;
  onChange: (next: JournalFormState) => void;
  onMoodChange: (next: ConsolationState) => void;
};

const fields = [
  { key: "gratitude", label: "Gratitude", placeholder: "What are you grateful for today?" },
  { key: "petition", label: "Petition", placeholder: "Ask the Holy Spirit for light to review your day honestly." },
  { key: "review", label: "Review", placeholder: "Where did you sense God's presence? Where did you resist?" },
  { key: "sorrow", label: "Sorrow", placeholder: "What failures, sins, or missed graces do you recognize?" },
  { key: "renewal", label: "Renewal", placeholder: "How will you respond tomorrow?" },
] as const;

export const ExamenJournalForm = ({ value, mood, onChange, onMoodChange }: Props) => (
  <View style={styles.container}>
    {fields.map((field) => (
      <View key={field.key} style={styles.group}>
        <Text style={styles.label}>{field.label}</Text>
        <TextInput
          multiline
          value={value[field.key] ?? ""}
          onChangeText={(text) => onChange({ ...value, [field.key]: text })}
          style={styles.input}
          placeholder={field.placeholder}
          placeholderTextColor={colors.muted}
        />
      </View>
    ))}

    <View style={styles.group}>
      <Text style={styles.label}>Consolation / Desolation</Text>
      <ConsolationSelector value={mood} onChange={onMoodChange} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  group: {
    gap: spacing.sm,
  },
  label: {
    fontWeight: "800",
    color: colors.text,
    fontSize: 15,
  },
  input: {
    minHeight: 80,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    color: colors.text,
    padding: spacing.md,
    textAlignVertical: "top",
  },
});