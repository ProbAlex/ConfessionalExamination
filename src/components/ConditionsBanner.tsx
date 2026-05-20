import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { loadConfessionConditions } from "@/services/domain";
import { colors, spacing } from "@/theme/colors";
import type { ConfessionConditions } from "@/types";

type Props = {
  onPress?: () => void;
};

const items: Array<{ key: keyof ConfessionConditions; label: string; icon: string }> = [
  { key: "contrite", label: "Contrition", icon: "🙏" },
  { key: "purpose_amendment", label: "Purpose", icon: "✅" },
  { key: "penance_completed", label: "Penance", icon: "📿" },
  { key: "absolution_received", label: "Absolution", icon: "✝" },
];

export const ConditionsBanner = ({ onPress }: Props) => {
  const [conditions, setConditions] = useState<ConfessionConditions | null>(null);

  useFocusEffect(
    useCallback(() => {
      void loadConfessionConditions().then(setConditions);
    }, []),
  );

  // anyComplete = at least one condition is true (user has started ticking)
  // allComplete = every condition is true (fully done)
  // Warning only shows for partial completion (some true, not all true).
  // After a confession is auto-recorded, conditions reset to all-false → no warning, no success.
  const anyComplete = conditions !== null && items.some(({ key }) => conditions[key]);
  const allComplete = anyComplete && items.every(({ key }) => conditions[key]);

  return (
    <Pressable onPress={onPress}>
      <Card accentColor={allComplete ? colors.green : anyComplete ? colors.red : colors.line}>
        <View style={styles.row}>
          {items.map(({ key, label, icon }) => {
            const complete = Boolean(conditions?.[key]);
            return (
              <View key={key} style={styles.item}>
                <Text style={[styles.icon, { color: complete ? colors.green : colors.muted }]}>{icon}</Text>
                <Text style={[styles.label, { color: complete ? colors.text : colors.muted }]}>{label}</Text>
              </View>
            );
          })}
        </View>
        {allComplete ? (
          <Text style={styles.success}>✓ All sacramental conditions complete.</Text>
        ) : anyComplete ? (
          <Text style={styles.warning}>Your last confession may be incomplete.</Text>
        ) : null}
      </Card>
    </Pressable>
  );
};

const styles = StyleSheet.create({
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
  label: {
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  warning: {
    marginTop: spacing.md,
    color: colors.red,
    fontWeight: "700",
  },
  success: {
    marginTop: spacing.md,
    color: colors.green,
    fontWeight: "700",
  },
});