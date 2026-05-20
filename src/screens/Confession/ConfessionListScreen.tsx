import { SectionList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { Swipeable } from "react-native-gesture-handler";

import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { SinRow } from "@/components/SinRow";
import { loadMortalSinEvents, loadSinList, saveMortalSinEvents, saveSinList } from "@/services/domain";
import { scheduleMortalSinReminders } from "@/services/notifications";
import { indulgenceWindowDays } from "@/data/examenBank";
import { formatRemainingTime, getRemainingTime } from "@/utils/time";
import { colors, spacing } from "@/theme/colors";
import { confirm } from "@/utils/confirm";
import type { MortalSinEvent, SinEntry } from "@/types";

export default function ConfessionListScreen() {
  const navigation = useNavigation<any>();
  const [sins, setSins] = useState<SinEntry[]>([]);
  const [mortalEvents, setMortalEvents] = useState<MortalSinEvent[]>([]);

  const reload = useCallback(() => {
    void loadSinList().then(setSins);
    void loadMortalSinEvents().then(setMortalEvents);
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const clearAll = async () => {
    const ok = await confirm({
      title: "Clear all sins?",
      message: "This removes the confession list from this device.",
      confirmLabel: "Clear All",
      destructive: true,
    });
    if (!ok) {
      return;
    }
    await saveSinList([]);
    setSins([]);
  };

  const recordRecurringMortal = async (sin: SinEntry) => {
    const event = {
      id: `${Date.now()}-${sin.id}`,
      sin_description: sin.description,
      committed_at: new Date().toISOString(),
      notified: false,
    } satisfies MortalSinEvent;

    const current = await loadMortalSinEvents();
    const nextEvents = [event, ...current];
    await saveMortalSinEvents(nextEvents);
    setMortalEvents(nextEvents);
    await scheduleMortalSinReminders(event.id, event.sin_description);
  };

  const mortalSins = sins.filter((sin) => sin.type === "mortal");
  const venialSins = sins.filter((sin) => sin.type === "venial");

  const mortalEventMap = mortalEvents.reduce<Record<string, MortalSinEvent>>((accumulator, event) => {
    const key = event.sin_description.toLowerCase();
    const existing = accumulator[key];
    if (!existing || event.committed_at < existing.committed_at) {
      accumulator[key] = event;
    }
    return accumulator;
  }, {});

  const sections = [
    { title: "Mortal Sins", data: mortalSins },
    { title: "Venial Sins", data: venialSins },
  ];

  const listHeader = (
    <View style={styles.headerBlock}>
      <View style={styles.header}>
        <Text style={styles.title}>My Confession List</Text>
        <Text style={styles.clear} onPress={() => void clearAll()}>Clear All</Text>
      </View>
      {!sins.length ? (
        <Card>
          <Text style={styles.emptyTitle}>Your list is clear.</Text>
          <Text style={styles.emptyBody}>Begin an Examination to prepare your conscience.</Text>
        </Card>
      ) : null}
    </View>
  );

  const listFooter = (
    <View style={styles.bottomActions}>
      <PrimaryButton label="Begin Examination" onPress={() => navigation.navigate("ExamineTab", { screen: "ExamenIntro" })} tone="secondary" />
      <PrimaryButton label="I've Been to Confession" onPress={() => navigation.navigate("HomeTab", { screen: "ConditionsChecklist" })} />
    </View>
  );

  return (
    <Screen scrollable={false} edges={["top", "left", "right"]}>
      <SectionList
        style={styles.list}
        sections={sins.length ? sections : []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, section.title === "Mortal Sins" && styles.sectionTitleMortal]}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <Swipeable
            renderRightActions={() => (
              <View style={styles.deleteAction}><Text style={styles.deleteText}>Delete</Text></View>
            )}
            onSwipeableOpen={() => {
              void saveSinList(sins.filter((current) => current.id !== item.id));
              setSins((current) => current.filter((existing) => existing.id !== item.id));
            }}
          >
            <SinRow
              sin={item}
              onLongPress={item.type === "mortal" ? () => void recordRecurringMortal(item) : undefined}
              subtitle={
                item.type === "mortal"
                  ? (() => {
                      const event = mortalEventMap[item.description.toLowerCase()];
                      if (!event) {
                        return "Log this mortal sin to track the indulgence window.";
                      }
                      const deadline = new Date(event.committed_at);
                      deadline.setDate(deadline.getDate() + indulgenceWindowDays);
                      const remaining = getRemainingTime(deadline);
                      return remaining.expired
                        ? "Plenary indulgence window expired for this sin."
                        : `Plenary indulgence window: ${formatRemainingTime(remaining)} remaining.`;
                    })()
                  : undefined
              }
            />
          </Swipeable>
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        contentContainerStyle={styles.listContent}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    gap: spacing.sm,
    paddingBottom: 140,
  },
  headerBlock: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
  },
  clear: {
    color: colors.red,
    fontWeight: "800",
  },
  sectionHeader: {
    backgroundColor: colors.ivory,
    paddingVertical: spacing.xs,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.amber,
  },
  sectionTitleMortal: {
    color: colors.red,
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
  bottomActions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  deleteAction: {
    justifyContent: "center",
    alignItems: "center",
    width: 90,
    backgroundColor: colors.red,
    borderRadius: 16,
    marginVertical: 2,
  },
  deleteText: {
    color: colors.white,
    fontWeight: "800",
  },
});