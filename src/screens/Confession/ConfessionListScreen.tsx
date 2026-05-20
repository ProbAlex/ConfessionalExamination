import { SectionList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useCallback, useState } from "react";
import { Swipeable } from "react-native-gesture-handler";

import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { SinRow } from "@/components/SinRow";
import { loadMortalSinEvents, loadSinList, saveMortalSinEvents, saveSinList } from "@/services/domain";
import { scheduleMortalSinReminders } from "@/services/notifications";
import { colors, spacing } from "@/theme/colors";
import { confirm } from "@/utils/confirm";
import type { MortalSinEvent, SinEntry } from "@/types";

export default function ConfessionListScreen() {
  const navigation = useNavigation<any>();
  const [sins, setSins] = useState<SinEntry[]>([]);
  // Pad the bottom of the list by the actual tab-bar height (includes the
  // iOS home-indicator inset) so the footer buttons sit exactly above it.
  const tabBarHeight = useBottomTabBarHeight();

  const reload = useCallback(() => {
    void loadSinList().then(setSins);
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
    await scheduleMortalSinReminders(event.id, event.sin_description);
  };

  const mortalSins = sins.filter((sin) => sin.type === "mortal");
  const venialSins = sins.filter((sin) => sin.type === "venial");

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
            />
          </Swipeable>
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: tabBarHeight + spacing.lg }]}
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