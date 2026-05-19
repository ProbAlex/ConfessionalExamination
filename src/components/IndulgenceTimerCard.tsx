import { StyleSheet, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { colors, spacing } from "@/theme/colors";
import type { IndulgenceTimerState } from "@/types";

type Props = {
  timer: IndulgenceTimerState;
};

export const IndulgenceTimerCard = ({ timer }: Props) => (
  <Card accentColor={timer.expired ? colors.red : colors.gold}>
    <View style={styles.row}>
      <Text style={styles.label}>Plenary Indulgence Window</Text>
      <Text style={[styles.status, { color: timer.expired ? colors.red : colors.gold }]}>
        {timer.expired ? "EXPIRED" : "ACTIVE"}
      </Text>
    </View>
    <Text style={styles.value}>
      {timer.expired ? "Window has expired" : `${timer.days}d ${timer.hours}h ${timer.minutes}m remaining`}
    </Text>
  </Card>
);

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
