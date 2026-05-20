import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation, useRoute, RouteProp } from "@react-navigation/native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { loadJournalEntries, parseJournalContent, saveJournalEntries } from "@/services/domain";
import type { RootStackParamList } from "@/navigation/navigationRef";
import { colors, radii, spacing } from "@/theme/colors";
import { confirm } from "@/utils/confirm";
import type { JournalEntry } from "@/types";

type EntryRoute = RouteProp<RootStackParamList, "EntryDetail">;

const modeLabel = (mode: JournalEntry["mode"]) =>
  mode === "examen" ? "Daily Examen" : mode === "ignatian_discernment" ? "Discernment" : "Spiritual Direction";

const consolationColor = (state: JournalEntry["consolation_desolation"]) =>
  state === "consolation" ? colors.green : state === "desolation" ? colors.blueGray : colors.muted;

const consolationLabel = (state: JournalEntry["consolation_desolation"]) =>
  state === "consolation" ? "Consolation" : state === "desolation" ? "Desolation" : "Neutral";

export default function EntryDetailScreen() {
  const route = useRoute<EntryRoute>();
  const navigation = useNavigation<any>();
  const [entry, setEntry] = useState<JournalEntry | null>(null);

  useFocusEffect(
    useCallback(() => {
      void loadJournalEntries().then((entries) => {
        setEntry(entries.find((e) => e.id === route.params.entryId) ?? null);
      });
    }, [route.params.entryId]),
  );

  const deleteEntry = async () => {
    const ok = await confirm({
      title: "Delete entry?",
      message: "This removes the journal note from this device.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) {
      return;
    }
    const entries = await loadJournalEntries();
    await saveJournalEntries(entries.filter((e) => e.id !== route.params.entryId));
    navigation.goBack();
  };

  const editEntry = () => {
    navigation.navigate("NewEntry", { entryId: route.params.entryId });
  };

  if (!entry) {
    return (
      <Screen>
        <Text style={styles.loading}>Loading…</Text>
      </Screen>
    );
  }

  const sections = parseJournalContent(entry.content);

  return (
    <Screen scrollable={false}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badgeRow}>
            <View style={styles.modeBadge}>
              <Text style={styles.modeBadgeText}>{modeLabel(entry.mode)}</Text>
            </View>
            <View style={[styles.consolationBadge, { backgroundColor: consolationColor(entry.consolation_desolation) + "22" }]}>
              <Text style={[styles.consolationText, { color: consolationColor(entry.consolation_desolation) }]}>
                {consolationLabel(entry.consolation_desolation)}
              </Text>
            </View>
          </View>
          <Text style={styles.date}>
            {new Date(entry.date).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </Text>
        </View>

        {/* Content sections */}
        {sections.length > 0 ? (
          sections.map((section) => (
            <View key={section.label} style={styles.section}>
              <Text style={styles.sectionLabel}>{section.label}</Text>
              <Text style={styles.sectionBody}>{section.value}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.empty}>No content was recorded for this entry.</Text>
        )}

        {/* Director guidance (extra metadata) */}
        {entry.directorGuidance ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Director's Guidance</Text>
            <Text style={styles.sectionBody}>{entry.directorGuidance}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <PrimaryButton label="Edit Entry" onPress={editEntry} />
          <PrimaryButton label="Delete Entry" onPress={() => void deleteEntry()} tone="destructive" />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingBottom: 60,
  },
  loading: {
    color: colors.muted,
    textAlign: "center",
    marginTop: spacing.xl,
  },
  header: {
    gap: spacing.sm,
  },
  badgeRow: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  modeBadge: {
    backgroundColor: colors.burgundy,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignSelf: "flex-start",
  },
  modeBadgeText: {
    color: colors.white,
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  consolationBadge: {
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignSelf: "flex-start",
  },
  consolationText: {
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  date: {
    color: colors.muted,
    fontSize: 13,
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sectionLabel: {
    fontWeight: "800",
    color: colors.burgundy,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  sectionBody: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 26,
  },
  empty: {
    color: colors.muted,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: spacing.xl,
  },
  actions: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
});