import { useState } from "react";
import { LayoutAnimation, Platform, Pressable, StyleSheet, Switch, Text, TextInput, UIManager, View } from "react-native";

import { ConsolationSelector } from "@/components/Journal/ConsolationSelector";
import { colors, radii, spacing } from "@/theme/colors";
import type { ConsolationState, JournalFormState } from "@/types";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Props = {
  value: JournalFormState;
  mood: ConsolationState;
  followsDirectionSession: boolean;
  onChange: (next: JournalFormState) => void;
  onMoodChange: (next: ConsolationState) => void;
  onDirectionSessionChange: (next: boolean) => void;
};

export const DiscernmentJournalForm = ({
  value,
  mood,
  followsDirectionSession,
  onChange,
  onMoodChange,
  onDirectionSessionChange,
}: Props) => {
  const [expanded, setExpanded] = useState(followsDirectionSession);

  const setDirectionSession = (next: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(next);
    onDirectionSessionChange(next);
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>This follows a direction session</Text>
        <Switch value={expanded} onValueChange={setDirectionSession} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Prompt / Topic</Text>
        <TextInput value={value.topic ?? ""} onChangeText={(text) => onChange({ ...value, topic: text })} style={styles.input} placeholder="What are you discerning or praying about?" placeholderTextColor={colors.muted} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Movements of the Spirit</Text>
        <TextInput value={value.movements ?? ""} onChangeText={(text) => onChange({ ...value, movements: text })} style={styles.input} multiline placeholder="Describe consolations, desolations, resistances, attractions." placeholderTextColor={colors.muted} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Interior Freedom Reflection</Text>
        <TextInput value={value.freedom ?? ""} onChangeText={(text) => onChange({ ...value, freedom: text })} style={styles.input} multiline placeholder="Are you acting from freedom or compulsion?" placeholderTextColor={colors.muted} />
      </View>

      {expanded ? (
        <View style={styles.group}>
          <Text style={styles.label}>Director's Guidance</Text>
          <TextInput value={value.guidance ?? ""} onChangeText={(text) => onChange({ ...value, guidance: text })} style={styles.input} multiline placeholder="What did your spiritual director invite you to consider?" placeholderTextColor={colors.muted} />
        </View>
      ) : null}

      <View style={styles.group}>
        <Text style={styles.label}>My Response / Resolution</Text>
        <TextInput value={value.response ?? ""} onChangeText={(text) => onChange({ ...value, response: text })} style={styles.input} multiline placeholder="How will you cooperate with grace in the next days?" placeholderTextColor={colors.muted} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Consolation / Desolation</Text>
        <ConsolationSelector value={mood} onChange={onMoodChange} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  group: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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