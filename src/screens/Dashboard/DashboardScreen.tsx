import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { ConditionsBanner } from "@/components/ConditionsBanner";
import { ConfessionTimerCard } from "@/components/ConfessionTimerCard";
import { MortalSinAlertCard } from "@/components/MortalSinAlertCard";
import { IndulgenceTimerCard } from "@/components/IndulgenceTimerCard";
import { QuickAddSinFAB } from "@/components/QuickAddSinFAB";
import { Screen } from "@/components/Screen";
import { SectionTitle } from "@/components/SectionTitle";
import { journalContentPreview, loadIndulgenceConditions, loadJournalEntries } from "@/services/domain";
import { useConfessionTimer } from "@/hooks/useConfessionTimer";
import { useIndulgenceTimer } from "@/hooks/useIndulgenceTimer";
import { colors, spacing } from "@/theme/colors";
import type { IndulgenceConditions, JournalEntry } from "@/types";

const dailyPrompt = "Where did you sense God's presence today?";

const indulgenceItems: Array<{ key: keyof IndulgenceConditions; label: string; icon: string }> = [
  { key: "eucharist_received", label: "Eucharist", icon: "🍞" },
  { key: "prayer_for_pope", label: "Holy Father", icon: "🙏" },
  { key: "detachment_from_sin", label: "Detachment", icon: "🕊" },
  { key: "indulgenced_act_completed", label: "Indulged Act", icon: "📖" },
];

type IndulgenceBannerProps = { conditions: IndulgenceConditions | null; onPress: () => void };

const IndulgenceBanner = ({ conditions, onPress }: IndulgenceBannerProps) => {
  const allComplete = conditions !== null && indulgenceItems.every(({ key }) => conditions[key]);
  return (
    <Pressable onPress={onPress}>
      <Card accentColor={allComplete ? colors.gold : colors.line}>
        <Text style={styles.indulgenceTitle}>Plenary Indulgence Requirements</Text>
        <View style={styles.row}>
          {indulgenceItems.map(({ key, label, icon }) => {
            const done = Boolean(conditions?.[key]);
            return (
              <View key={key} style={styles.item}>
                <Text style={[styles.icon, { color: done ? colors.gold : colors.muted }]}>{icon}</Text>
                <Text style={[styles.itemLabel, { color: done ? colors.text : colors.muted }]}>{label}</Text>
              </View>
            );
          })}
        </View>
        {allComplete ? (
          <Text style={styles.indulgenceSuccess}>✓ All indulgence conditions complete.</Text>
        ) : (
          <Text style={styles.indulgenceHint}>Tap to track indulgence conditions →</Text>
        )}
      </Card>
    </Pressable>
  );
};

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const timer = useConfessionTimer();
  const indulgenceTimer = useIndulgenceTimer();
  const [latestEntry, setLatestEntry] = useState<JournalEntry | null>(null);
  const [indulgenceConditions, setIndulgenceConditions] = useState<IndulgenceConditions | null>(null);

  useFocusEffect(
    useCallback(() => {
      void loadJournalEntries().then((entries) => setLatestEntry(entries[0] ?? null));
      void loadIndulgenceConditions().then(setIndulgenceConditions);
    }, []),
  );

  const allIndulgenceComplete =
    indulgenceConditions !== null && indulgenceItems.every(({ key }) => indulgenceConditions[key]);

  const previewText = latestEntry ? journalContentPreview(latestEntry.content, 120) : null;

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>Confession</Text>
          <Text style={styles.title}>A sacramental companion</Text>
        </View>
        <Pressable onPress={() => navigation.navigate("Settings" as never)} style={styles.gear}>
          <Text style={styles.gearText}>⚙</Text>
        </Pressable>
      </View>

      <ConfessionTimerCard timer={timer} />

      <IndulgenceTimerCard timer={indulgenceTimer} allConditionsComplete={allIndulgenceComplete} />

      <ConditionsBanner onPress={() => navigation.navigate("ConditionsChecklist")} />

      <IndulgenceBanner conditions={indulgenceConditions} onPress={() => navigation.navigate("IndulgenceChecklist")} />

      <MortalSinAlertCard />

      <Card accentColor={colors.gold}>
        <SectionTitle title="Today's Examination Prompt" subtitle={dailyPrompt} />
        <Pressable onPress={() => navigation.navigate("ExamineTab", { screen: "ExamenIntro" })} style={styles.promptButton}>
          <Text style={styles.promptButtonText}>Begin Full Examination</Text>
        </Pressable>
      </Card>

      <Card>
        <SectionTitle title="Recent Journal Entry" subtitle="Your latest spiritual note" />
        {latestEntry ? (
          <>
            <Text style={styles.preview}>{previewText || "No content recorded."}</Text>
            <View style={styles.journalActions}>
              <Pressable onPress={() => navigation.navigate("JournalTab", { screen: "EntryDetail", params: { entryId: latestEntry.id } })}>
                <Text style={styles.link}>Read</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate("JournalTab", { screen: "JournalHome" })}>
                <Text style={styles.link}>All Entries</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate("JournalTab", { screen: "NewEntry" })}>
                <Text style={styles.link}>New Entry</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.preview}>No journal entry yet. Begin with a prayerful reflection.</Text>
            <Pressable onPress={() => navigation.navigate("JournalTab", { screen: "NewEntry" })}>
              <Text style={styles.link}>Start a Journal Entry</Text>
            </Pressable>
          </>
        )}
      </Card>

      <QuickAddSinFAB />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kicker: {
    textTransform: "uppercase",
    letterSpacing: 1.6,
    color: colors.burgundy,
    fontWeight: "800",
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  gear: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
  },
  gearText: {
    fontSize: 20,
  },
  promptButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.burgundy,
    minHeight: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  promptButtonText: {
    color: colors.white,
    fontWeight: "800",
  },
  preview: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  link: {
    marginTop: spacing.sm,
    color: colors.burgundy,
    fontWeight: "800",
  },
  journalActions: {
    flexDirection: "row",
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  // IndulgenceBanner local styles
  indulgenceTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  item: {
    alignItems: "center",
    flex: 1,
    gap: spacing.xs,
  },
  icon: {
    fontSize: 18,
  },
  itemLabel: {
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  indulgenceSuccess: {
    marginTop: spacing.md,
    color: colors.gold,
    fontWeight: "700",
  },
  indulgenceHint: {
    marginTop: spacing.md,
    color: colors.muted,
    fontSize: 13,
  },
});