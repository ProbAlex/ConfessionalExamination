import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Card } from "@/components/Card";
import { colors, radii, spacing } from "@/theme/colors";
import type { ConfessionTimerState } from "@/types";

type Props = {
  timer: ConfessionTimerState;
  onPress?: () => void;
};

const colorMap = {
  green: colors.green,
  amber: colors.amber,
  red: colors.red,
};

const statusLabel = {
  green: "RECENT",
  amber: "APPROACHING",
  red: "OVERDUE",
};

export const ConfessionTimerCard = ({ timer }: Props) => {
  const progress = useSharedValue(timer.colorStatus === "green" ? 0 : timer.colorStatus === "amber" ? 0.5 : 1);

  useEffect(() => {
    const nextValue = timer.colorStatus === "green" ? 0 : timer.colorStatus === "amber" ? 0.5 : 1;
    progress.value = withTiming(nextValue, { duration: 700 });
  }, [progress, timer.colorStatus]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 0.5, 1], [colors.greenSoft, "#F6E6BC", "#F1DADB"]),
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Card accentColor={colorMap[timer.colorStatus]}>
        <View style={styles.row}>
          <Text style={styles.label}>Time Since Last Confession</Text>
          <Text style={[styles.status, { color: colorMap[timer.colorStatus] }]}>{statusLabel[timer.colorStatus]}</Text>
        </View>
        <Text style={styles.value}>
          {timer.days}d {timer.hours}h {timer.minutes}m
        </Text>
      </Card>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.lg,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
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
    fontSize: 36,
    fontWeight: "800",
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
});