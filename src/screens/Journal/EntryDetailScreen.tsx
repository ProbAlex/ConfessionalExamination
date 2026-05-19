import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { loadJournalEntries, saveJournalEntries } from "@/services/domain";
import type { RootStackParamList } from "@/navigation/navigationRef";
import { colors, spacing } from "@/theme/colors";

type EntryRoute = RouteProp<RootStackParamList, "EntryDetail">;

export default function EntryDetailScreen() {
  const route = useRoute<EntryRoute>();
  const navigation = useNavigation();

  const deleteEntry = async () => {
    Alert.alert("Delete entry?", "This removes the journal note from this device.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const entries = await loadJournalEntries();
          await saveJournalEntries(entries.filter((entry) => entry.id !== route.params.entryId));
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <Screen scrollable={false}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Journal Entry</Text>
        <Text style={styles.body}>This view is intentionally read-only for now.</Text>
        <View style={styles.actions}>
          <PrimaryButton label="Delete" onPress={() => void deleteEntry()} tone="destructive" />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
  },
  body: {
    color: colors.muted,
    lineHeight: 22,
  },
  actions: {
    marginTop: spacing.md,
  },
});