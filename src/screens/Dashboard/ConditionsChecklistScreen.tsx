import { useCallback, useRef, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import { ChecklistRow } from "@/components/ChecklistRow";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import {
  defaultConfessionConditions,
  defaultIndulgenceConditions,
  loadConfessionConditions,
  saveConfessionConditions,
  saveIndulgenceConditions,
  saveMortalSinEvents,
  saveSinList,
} from "@/services/domain";
import { cancelConfessionReminders, cancelMortalSinReminders, scheduleConfessionReminders } from "@/services/notifications";
import { storage, storageKeys } from "@/services/storage";
import { colors, spacing } from "@/theme/colors";
import type { ConfessionConditions, MortalSinEvent } from "@/types";

const items: Array<{ key: keyof ConfessionConditions; title: string; subtitle: string; icon: string }> = [
  { key: "contrite", title: "Contrition", subtitle: "I am truly sorry for my sins and detest them.", icon: "🙏" },
  { key: "purpose_amendment", title: "Purpose of Amendment", subtitle: "I firmly resolve to sin no more and avoid occasions of sin.", icon: "✅" },
  { key: "penance_completed", title: "Penance Completed", subtitle: "I have completed the penance assigned by the priest.", icon: "📿" },
  { key: "absolution_received", title: "Absolution Received", subtitle: "The priest has pronounced absolution over me.", icon: "✝" },
];

export default function ConditionsChecklistScreen() {
  const navigation = useNavigation();
  const [conditions, setConditions] = useState<ConfessionConditions>(defaultConfessionConditions);
  const [justCompleted, setJustCompleted] = useState(false);
  const recordingRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      void loadConfessionConditions().then(setConditions);
      setJustCompleted(false);
      recordingRef.current = false;
    }, []),
  );

  const recordConfession = useCallback(async () => {
    if (recordingRef.current) {
      return;
    }
    recordingRef.current = true;
    const now = new Date();
    const mortalEvents = await storage.get<MortalSinEvent[]>(storageKeys.mortalSinEvents, []);

    await storage.set(storageKeys.lastConfessionDate, now.toISOString());
    await saveConfessionConditions(defaultConfessionConditions);
    await saveIndulgenceConditions(defaultIndulgenceConditions);
    await saveSinList([]);
    await saveMortalSinEvents([]);

    for (const event of mortalEvents) {
      await cancelMortalSinReminders(event.id);
    }

    await cancelConfessionReminders();
    await scheduleConfessionReminders(now);

    setConditions(defaultConfessionConditions);
    setJustCompleted(true);
  }, []);

  const toggle = (key: keyof ConfessionConditions) => {
    setConditions((current) => {
      const next = { ...current, [key]: !current[key] };
      void saveConfessionConditions(next);
      const willBeAllChecked = items.every(({ key: itemKey }) => next[itemKey]);
      if (willBeAllChecked && !recordingRef.current) {
        void recordConfession();
      }
      return next;
    });
  };

  return (
    <Screen>
      <Card accentColor={justCompleted ? colors.green : colors.gold}>
        <Text style={styles.header}>After Your Confession</Text>
        <Text style={styles.subheader}>
          Confirm the sacramental conditions below. As soon as all four are checked, your confession is recorded — the timer
          resets and your sin list is cleared.
        </Text>
      </Card>

      {items.map((item) => (
        <ChecklistRow
          key={item.key}
          title={item.title}
          subtitle={item.subtitle}
          checked={conditions[item.key]}
          icon={item.icon}
          onPress={() => toggle(item.key)}
        />
      ))}

      {justCompleted ? (
        <Card accentColor={colors.green}>
          <Text style={styles.successTitle}>✓ Confession recorded.</Text>
          <Text style={styles.successBody}>
            The Time Since Last Confession timer has been reset and your confession list has been cleared.
          </Text>
          <Text
            style={styles.link}
            onPress={() => navigation.navigate("Dashboard" as never)}
          >
            Return to Dashboard →
          </Text>
        </Card>
      ) : null}

      <Text style={styles.note}>This confirmation records the confession locally on this device only.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subheader: {
    color: colors.muted,
    lineHeight: 22,
  },
  note: {
    color: colors.muted,
    textAlign: "center",
    fontSize: 12,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.green,
    marginBottom: spacing.xs,
  },
  successBody: {
    color: colors.text,
    lineHeight: 20,
  },
  link: {
    marginTop: spacing.md,
    color: colors.burgundy,
    fontWeight: "800",
  },
});