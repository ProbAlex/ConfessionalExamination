import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { ChecklistRow } from "@/components/ChecklistRow";
import { Card } from "@/components/Card";
import { IndulgenceTimerCard } from "@/components/IndulgenceTimerCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { defaultConfessionConditions, defaultIndulgenceConditions, loadConfessionConditions, loadIndulgenceConditions, saveConfessionConditions, saveIndulgenceConditions } from "@/services/domain";
import { cancelConfessionReminders, cancelMortalSinReminders, scheduleConfessionReminders } from "@/services/notifications";
import { storage, storageKeys } from "@/services/storage";
import { useIndulgenceTimer } from "@/hooks/useIndulgenceTimer";
import { colors, spacing } from "@/theme/colors";
import type { ConfessionConditions, IndulgenceConditions, MortalSinEvent } from "@/types";

const items: Array<{ key: keyof ConfessionConditions; title: string; subtitle: string; icon: string }> = [
  { key: "contrite", title: "Contrition", subtitle: "I am truly sorry for my sins and detest them.", icon: "🙏" },
  { key: "purpose_amendment", title: "Purpose of Amendment", subtitle: "I firmly resolve to sin no more and avoid occasions of sin.", icon: "✅" },
  { key: "penance_completed", title: "Penance Completed", subtitle: "I have completed the penance assigned by the priest.", icon: "📿" },
  { key: "absolution_received", title: "Absolution Received", subtitle: "The priest has pronounced absolution over me.", icon: "✝" },
];

const indulgenceItems: Array<{ key: keyof IndulgenceConditions; title: string; subtitle: string; icon: string }> = [
  { key: "eucharist_received", title: "Eucharistic Communion", subtitle: "Receive Holy Communion in a state of grace.", icon: "🍞" },
  { key: "prayer_for_pope", title: "Prayer for the Holy Father", subtitle: "Pray for the Pope's intentions.", icon: "🙏" },
  { key: "detachment_from_sin", title: "Detachment from Sin", subtitle: "Renounce attachment to all sin, even venial.", icon: "🕊" },
  { key: "indulgenced_act_completed", title: "Indulgenced Act", subtitle: "Complete the indulgenced act with devotion.", icon: "📖" },
];

export default function ConditionsChecklistScreen() {
  const navigation = useNavigation();
  const [conditions, setConditions] = useState<ConfessionConditions>(defaultConfessionConditions);
  const [indulgenceConditions, setIndulgenceConditions] = useState<IndulgenceConditions>(defaultIndulgenceConditions);
  const indulgenceTimer = useIndulgenceTimer();

  useEffect(() => {
    void loadConfessionConditions().then(setConditions);
    void loadIndulgenceConditions().then(setIndulgenceConditions);
  }, []);

  const allChecked = items.every(({ key }) => conditions[key]);

  const toggle = (key: keyof ConfessionConditions) => {
    setConditions((current) => {
      const next = { ...current, [key]: !current[key] };
      void saveConfessionConditions(next);
      return next;
    });
  };

  const toggleIndulgence = (key: keyof IndulgenceConditions) => {
    setIndulgenceConditions((current) => {
      const next = { ...current, [key]: !current[key] };
      void saveIndulgenceConditions(next);
      return next;
    });
  };

  const recordConfession = async () => {
    const now = new Date();
    const mortalEvents = await storage.get<MortalSinEvent[]>(storageKeys.mortalSinEvents, []);

    await storage.set(storageKeys.lastConfessionDate, now.toISOString());
    await saveConfessionConditions(defaultConfessionConditions);
    await saveIndulgenceConditions(defaultIndulgenceConditions);
    await storage.set(storageKeys.mortalSinEvents, []);

    for (const event of mortalEvents) {
      await cancelMortalSinReminders(event.id);
    }

    await cancelConfessionReminders();
    await scheduleConfessionReminders(now);
    navigation.navigate("Dashboard" as never);
  };

  return (
    <Screen>
      <Card accentColor={colors.green}>
        <Text style={styles.header}>After Your Confession</Text>
        <Text style={styles.subheader}>Confirm the sacramental conditions below. The timer resets only after all are complete.</Text>
      </Card>

      {items.map((item) => (
        <ChecklistRow key={item.key} title={item.title} subtitle={item.subtitle} checked={conditions[item.key]} icon={item.icon} onPress={() => toggle(item.key)} />
      ))}

      <Card accentColor={colors.gold}>
        <Text style={styles.sectionTitle}>Plenary Indulgence Requirements</Text>
        <Text style={styles.sectionSubtitle}>Track the remaining conditions for a plenary indulgence.</Text>
      </Card>

      <IndulgenceTimerCard timer={indulgenceTimer} />

      {indulgenceItems.map((item) => (
        <ChecklistRow key={item.key} title={item.title} subtitle={item.subtitle} checked={indulgenceConditions[item.key]} icon={item.icon} onPress={() => toggleIndulgence(item.key)} />
      ))}

      <PrimaryButton label="Record This Confession" onPress={() => void recordConfession()} disabled={!allChecked} />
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    color: colors.muted,
    lineHeight: 20,
  },
});