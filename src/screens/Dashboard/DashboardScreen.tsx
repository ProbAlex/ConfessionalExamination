import { useCallback, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import { Card } from "@/components/Card";
import { ConditionsBanner } from "@/components/ConditionsBanner";
import { ConfessionTimerCard } from "@/components/ConfessionTimerCard";
import { MortalSinAlertCard } from "@/components/MortalSinAlertCard";
import { IndulgenceTimerCard } from "@/components/IndulgenceTimerCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { QuickAddSinFAB } from "@/components/QuickAddSinFAB";
import { Screen } from "@/components/Screen";
import { SectionTitle } from "@/components/SectionTitle";
import {
  journalContentPreview,
  loadIndulgenceConditions,
  loadJournalEntries,
  loadRecurringSins,
  loadTemptationLogs,
  logTemptation,
  saveRecurringSins,
} from "@/services/domain";
import { useConfessionTimer } from "@/hooks/useConfessionTimer";
import { useIndulgenceTimer } from "@/hooks/useIndulgenceTimer";
import { colors, radii, spacing } from "@/theme/colors";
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

// ─── Temptation ranking helpers ──────────────────────────────────────────────

const rankTemptationHours = (logs: string[]): Array<{ hour: number; count: number }> => {
  const freq: Record<number, number> = {};
  for (const iso of logs) {
    const hour = new Date(iso).getHours();
    freq[hour] = (freq[hour] ?? 0) + 1;
  }
  return Object.entries(freq)
    .map(([h, count]) => ({ hour: Number(h), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
};

const formatHour = (hour: number): string => {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${period}`;
};

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const timer = useConfessionTimer();
  const indulgenceTimer = useIndulgenceTimer();
  const tabBarHeight = useBottomTabBarHeight();

  const [latestEntry, setLatestEntry] = useState<JournalEntry | null>(null);
  const [indulgenceConditions, setIndulgenceConditions] = useState<IndulgenceConditions | null>(null);
  const [recurringSins, setRecurringSins] = useState("");
  const [temptationLogs, setTemptationLogs] = useState<string[]>([]);

  // Persist the note 600 ms after the user stops typing to avoid saving on
  // every keystroke, while keeping changes safe if the user leaves the screen.
  const saveNoteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useFocusEffect(
    useCallback(() => {
      void loadJournalEntries().then((entries) => setLatestEntry(entries[0] ?? null));
      void loadIndulgenceConditions().then(setIndulgenceConditions);
      void loadRecurringSins().then(setRecurringSins);
      void loadTemptationLogs().then(setTemptationLogs);
    }, []),
  );

  const handleNoteChange = (text: string) => {
    setRecurringSins(text);
    if (saveNoteTimer.current) {
      clearTimeout(saveNoteTimer.current);
    }
    saveNoteTimer.current = setTimeout(() => {
      void saveRecurringSins(text);
    }, 600);
  };

  const handleLogTemptation = async () => {
    const next = await logTemptation();
    setTemptationLogs(next);
  };

  const rankedHours = rankTemptationHours(temptationLogs);

  const allIndulgenceComplete =
    indulgenceConditions !== null && indulgenceItems.every(({ key }) => indulgenceConditions[key]);

  const previewText = latestEntry ? journalContentPreview(latestEntry.content, 120) : null;

  return (
    <View style={styles.root}>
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

      {/* ── Habitual Sins ── */}
      <Card>
        <SectionTitle title="Habitual Sins" subtitle="Note recurring struggles to bring to your next confession." />
        <TextInput
          style={styles.sinNoteInput}
          value={recurringSins}
          onChangeText={handleNoteChange}
          placeholder="e.g. Pride, impatience, uncharitable thoughts…"
          placeholderTextColor={colors.muted}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </Card>

      {/* ── Hours of Temptation ── */}
      <Card>
        <SectionTitle title="Hours of Temptation" subtitle="Track when you are most vulnerable to sin." />
        <View style={styles.temptationActions}>
          <PrimaryButton label="Log Temptation" onPress={() => void handleLogTemptation()} tone="secondary" />
        </View>
        <Text style={styles.peakLabel}>Peak Temptation Times</Text>
        {rankedHours.length === 0 ? (
          <Text style={styles.placeholder}>Log temptations to identify your most vulnerable hours.</Text>
        ) : (
          rankedHours.map((item, index) => (
            <View key={item.hour} style={styles.rankRow}>
              <Text style={styles.rankIndex}>{index + 1}.</Text>
              <Text style={styles.rankHour}>{formatHour(item.hour)}</Text>
              <Text style={styles.rankCount}>{item.count} {item.count === 1 ? "log" : "logs"}</Text>
            </View>
          ))
        )}
      </Card>

      {/* Extra space so the last item clears the tab bar on all devices */}
      <View style={{ height: tabBarHeight }} />
    </Screen>

    {/* Rendered outside the ScrollView so it stays fixed on screen */}
    <QuickAddSinFAB />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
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
  // ── Habitual Sins ──────────────────────────────────────────────────────────
  sinNoteInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: spacing.md,
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
    minHeight: 100,
  },
  // ── Hours of Temptation ───────────────────────────────────────────────────
  temptationActions: {
    marginTop: spacing.sm,
  },
  peakLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  rankIndex: {
    color: colors.muted,
    fontWeight: "800",
    fontSize: 13,
    width: 20,
  },
  rankHour: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 15,
    flex: 1,
  },
  rankCount: {
    color: colors.muted,
    fontSize: 13,
  },
  placeholder: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.sm,
    fontStyle: "italic",
  },
});