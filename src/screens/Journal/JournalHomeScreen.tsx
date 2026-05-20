import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import { JournalEntryCard } from "@/components/Journal/JournalEntryCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { loadJournalEntries } from "@/services/domain";
import { colors, spacing } from "@/theme/colors";
import type { JournalEntry } from "@/types";

export default function JournalHomeScreen() {
  const navigation = useNavigation<any>();
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      void loadJournalEntries().then((loaded) => setEntries(loaded.sort((left, right) => right.date.localeCompare(left.date))));
    }, []),
  );

  return (
    <Screen scrollable={false} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Journal</Text>
          <Text style={styles.subtitle}>Private notes for examen and discernment.</Text>
        </View>
        <Pressable onPress={() => navigation.navigate("NewEntry" as never)} style={styles.addButton}>
          <Text style={styles.addText}>+</Text>
        </Pressable>
      </View>

      {entries.length ? (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <JournalEntryCard entry={item} onPress={() => navigation.navigate("EntryDetail" as never, { entryId: item.id } as never)} />}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No entries yet.</Text>
          <Text style={styles.emptyBody}>Begin with an Examen or discernment entry.</Text>
        </View>
      )}

      <View style={styles.footer}>
        <PrimaryButton label="New Entry" onPress={() => navigation.navigate("NewEntry" as never)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    color: colors.muted,
    marginTop: 2,
  },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.burgundy,
    alignItems: "center",
    justifyContent: "center",
  },
  addText: {
    color: colors.white,
    fontSize: 28,
    marginTop: -2,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  emptyBody: {
    color: colors.muted,
  },
  footer: {
    marginTop: spacing.md,
  },
});