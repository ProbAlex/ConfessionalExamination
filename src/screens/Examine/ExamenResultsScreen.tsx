import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { createMortalSinEvent, createSinEntry, loadMortalSinEvents, loadSinList, mergeSinEntry, saveMortalSinEvents, saveSinList } from "@/services/domain";
import { scheduleMortalSinReminders } from "@/services/notifications";
import { colors, spacing } from "@/theme/colors";
import type { SinEntry } from "@/types";
import { useExamenSessionContext } from "@/context/ExamenSessionContext";

export default function ExamenResultsScreen() {
  const navigation = useNavigation();
  const session = useExamenSessionContext();
  const [flagged, setFlagged] = useState<SinEntry[]>([]);

  useEffect(() => {
    setFlagged(
      Object.values(session.responses)
        .filter((response) => response.type)
        .map((response) =>
          createSinEntry({
            category: response.category,
            description: response.confessionPhrase,
            type: response.type!,
            count: response.count,
          }),
        ),
    );
  }, [session.responses]);

  const addToConfessionList = async () => {
    const current = await loadSinList();
    const merged = flagged.reduce((accumulator, nextEntry) => mergeSinEntry(accumulator, nextEntry), current);
    await saveSinList(merged);
    const mortalEntries = flagged.filter((entry) => entry.type === "mortal");
    if (mortalEntries.length) {
      const currentEvents = await loadMortalSinEvents();
      const newEvents = mortalEntries.map((entry) => createMortalSinEvent(entry.description));
      await saveMortalSinEvents([...newEvents, ...currentEvents]);
      for (const event of newEvents) {
        await scheduleMortalSinReminders(event.id, event.sin_description);
      }
    }
    await session.saveCompleted();
    navigation.navigate("ActOfContrition" as never);
  };

  return (
    <Screen>
      <Card>
        <Text style={styles.title}>Summary of Flagged Sins</Text>
        {flagged.length ? flagged.map((entry) => (
          <Text key={entry.id} style={styles.item}>I have {entry.description} {entry.count} {entry.count === 1 ? "time" : "times"}.</Text>
        )) : <Text style={styles.item}>No sins flagged in this session.</Text>}
      </Card>

      <View style={styles.actions}>
        <PrimaryButton label="Add to Confession List" onPress={() => void addToConfessionList()} />
        <PrimaryButton label="Save as Draft" onPress={async () => { await session.saveDraft(); navigation.navigate("ActOfContrition" as never); }} tone="secondary" />
      </View>
      <Pressable onPress={() => navigation.navigate("ExamenComplete" as never)}>
        <Text style={styles.link}>Skip to complete</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  item: {
    color: colors.text,
    lineHeight: 22,
    marginBottom: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
  },
  link: {
    textAlign: "center",
    color: colors.burgundy,
    fontWeight: "800",
  },
});