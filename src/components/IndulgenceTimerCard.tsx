import { StyleSheet, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { colors, spacing } from "@/theme/colors";
import type { IndulgenceTimerState } from "@/types";

type Props = {
  timer: IndulgenceTimerState;
  allConditionsComplete?: boolean;
};

export const IndulgenceTimerCard = ({ timer, allConditionsComplete }: Props) => {
  const indulged = allConditionsComplete === true;
  const accentColor = indulged ? colors.green : timer.expired ? colors.red : colors.gold;
  const statusLabel = indulged ? "INDULGED" : timer.expired ? "EXPIRED" : "ACTIVE";
  const statusColor = indulged ? colors.green : timer.expired ? colors.red : colors.gold;

  return (
    <Card accentColor={accentColor}>
      <View style={styles.row}>
        <Text style={styles.label}>Plenary Indulgence Window</Text>
        <Text style={[styles.status, { color: statusColor }]}>{statusLabel}</Text>
      </View>
      <Text style={styles.value}>
        {indulged
          ? "Last Confession Indulged."
          : timer.expired
            ? "Window has expired"
            : `${timer.days}d ${timer.hours}h ${timer.minutes}m remaining`}
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  status: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },
  value: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
});
