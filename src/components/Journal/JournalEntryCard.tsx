import { Pressable, StyleSheet, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { journalContentPreview } from "@/services/domain";
import { colors, spacing } from "@/theme/colors";
import type { JournalEntry } from "@/types";

type Props = {
  entry: JournalEntry;
  onPress: () => void;
};

const modeLabel = (mode: JournalEntry["mode"]) =>
  mode === "examen" ? "Examen" : mode === "ignatian_discernment" ? "Discernment" : "Direction";

const consolationLabel = (state: JournalEntry["consolation_desolation"]) =>
  state === "consolation" ? "Consolation" : state === "desolation" ? "Desolation" : "Neutral";

export const JournalEntryCard = ({ entry, onPress }: Props) => {
  const preview = journalContentPreview(entry.content, 100) || "No content yet.";

  const accentColor =
    entry.consolation_desolation === "consolation"
      ? colors.green
      : entry.consolation_desolation === "desolation"
        ? colors.blueGray
        : colors.line;

  return (
    <Pressable onPress={onPress}>
      <Card accentColor={accentColor}>
        <View style={styles.row}>
          <Text style={styles.mode}>{modeLabel(entry.mode)}</Text>
          <Text style={styles.date}>{new Date(entry.date).toLocaleDateString()}</Text>
        </View>
        <Text style={styles.preview}>{preview}</Text>
        <Text style={styles.mood}>{consolationLabel(entry.consolation_desolation)}</Text>
      </Card>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  mode: {
    fontWeight: "800",
    color: colors.burgundy,
  },
  date: {
    color: colors.muted,
  },
  preview: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  mood: {
    marginTop: spacing.sm,
    textTransform: "capitalize",
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
  },
});