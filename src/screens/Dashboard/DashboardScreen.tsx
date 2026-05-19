import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { ConditionsBanner } from "@/components/ConditionsBanner";
import { ConfessionTimerCard } from "@/components/ConfessionTimerCard";
import { MortalSinAlertCard } from "@/components/MortalSinAlertCard";
import { IndulgenceTimerCard } from "@/components/IndulgenceTimerCard";
import { QuickAddSinFAB } from "@/components/QuickAddSinFAB";
import { Screen } from "@/components/Screen";
import { SectionTitle } from "@/components/SectionTitle";
import { loadJournalEntries } from "@/services/domain";
import { useConfessionTimer } from "@/hooks/useConfessionTimer";
import { useIndulgenceTimer } from "@/hooks/useIndulgenceTimer";
import { colors, spacing } from "@/theme/colors";
import type { JournalEntry } from "@/types";

const dailyPrompt = "Where did you sense God's presence today?";

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const timer = useConfessionTimer();
  const indulgenceTimer = useIndulgenceTimer();
  const [latestEntry, setLatestEntry] = useState<JournalEntry | null>(null);

  useEffect(() => {
    void loadJournalEntries().then((entries) => {
      setLatestEntry(entries[0] ?? null);
    });
  }, []);

  return (
    <Screen>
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

      <IndulgenceTimerCard timer={indulgenceTimer} />

      <ConditionsBanner onPress={() => navigation.navigate("ConditionsChecklist")} />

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
            <Text style={styles.preview}>{latestEntry.content.slice(0, 120)}</Text>
            <View style={styles.journalActions}>
              <Pressable onPress={() => navigation.navigate("JournalTab", { screen: "EntryDetail", params: { entryId: latestEntry.id } })}>
                <Text style={styles.link}>Continue</Text>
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
});