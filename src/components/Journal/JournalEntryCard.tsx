import { Pressable, StyleSheet, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { colors, spacing } from "@/theme/colors";
import type { JournalEntry } from "@/types";

type Props = {
  entry: JournalEntry;
  onPress: () => void;
};

export const JournalEntryCard = ({ entry, onPress }: Props) => {
  const preview = entry.content.slice(0, 96).replace(/\s+/g, " ");

  return (
    <Pressable onPress={onPress}>
      <Card accentColor={entry.consolation_desolation === "consolation" ? colors.green : entry.consolation_desolation === "desolation" ? colors.blueGray : colors.line}>
        <View style={styles.row}>
          <Text style={styles.mode}>{entry.mode === "examen" ? "Examen" : entry.mode === "ignatian_discernment" ? "Discernment" : "Direction"}</Text>
          <Text style={styles.date}>{new Date(entry.date).toLocaleDateString()}</Text>
        </View>
        <Text style={styles.preview}>{preview || "No content yet."}</Text>
        <Text style={styles.mood}>{entry.consolation_desolation ?? "neutral"}</Text>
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