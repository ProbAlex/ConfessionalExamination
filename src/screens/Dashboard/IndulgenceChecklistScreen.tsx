import { useCallback, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { ChecklistRow } from "@/components/ChecklistRow";
import { Card } from "@/components/Card";
import { IndulgenceTimerCard } from "@/components/IndulgenceTimerCard";
import { Screen } from "@/components/Screen";
import { defaultIndulgenceConditions, loadIndulgenceConditions, saveIndulgenceConditions } from "@/services/domain";
import { useIndulgenceTimer } from "@/hooks/useIndulgenceTimer";
import { colors, spacing } from "@/theme/colors";
import type { IndulgenceConditions } from "@/types";

const indulgenceItems: Array<{ key: keyof IndulgenceConditions; title: string; subtitle: string; icon: string }> = [
  { key: "eucharist_received", title: "Eucharistic Communion", subtitle: "Receive Holy Communion in a state of grace.", icon: "🍞" },
  { key: "prayer_for_pope", title: "Prayer for the Holy Father", subtitle: "Pray for the Pope's intentions.", icon: "🙏" },
  { key: "detachment_from_sin", title: "Detachment from Sin", subtitle: "Renounce attachment to all sin, even venial.", icon: "🕊" },
  { key: "indulgenced_act_completed", title: "Indulgenced Act", subtitle: "Complete the indulgenced act with devotion.", icon: "📖" },
];

export default function IndulgenceChecklistScreen() {
  const [conditions, setConditions] = useState<IndulgenceConditions>(defaultIndulgenceConditions);
  const indulgenceTimer = useIndulgenceTimer();

  useFocusEffect(
    useCallback(() => {
      void loadIndulgenceConditions().then(setConditions);
    }, []),
  );

  const allComplete = indulgenceItems.every(({ key }) => conditions[key]);

  const toggle = (key: keyof IndulgenceConditions) => {
    setConditions((current) => {
      const next = { ...current, [key]: !current[key] };
      void saveIndulgenceConditions(next);
      return next;
    });
  };

  return (
    <Screen>
      <Card accentColor={colors.gold}>
        <Text style={styles.header}>Plenary Indulgence Requirements</Text>
        <Text style={styles.subheader}>
          A plenary indulgence requires sacramental confession, Eucharistic communion, prayer for the Holy Father, and complete
          detachment from sin — together with the prescribed indulgenced act.
        </Text>
      </Card>

      <IndulgenceTimerCard timer={indulgenceTimer} allConditionsComplete={allComplete} />

      {indulgenceItems.map((item) => (
        <ChecklistRow
          key={item.key}
          title={item.title}
          subtitle={item.subtitle}
          checked={conditions[item.key]}
          icon={item.icon}
          onPress={() => toggle(item.key)}
        />
      ))}

      {allComplete ? (
        <Card accentColor={colors.gold}>
          <Text style={styles.successTitle}>Last Confession Indulged.</Text>
          <Text style={styles.successBody}>All conditions for the plenary indulgence are fulfilled.</Text>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subheader: {
    color: colors.muted,
    lineHeight: 22,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.gold,
    marginBottom: spacing.xs,
  },
  successBody: {
    color: colors.text,
    lineHeight: 20,
  },
});
