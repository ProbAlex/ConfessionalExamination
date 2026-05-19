import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radii, spacing } from "@/theme/colors";
import type { SinEntry } from "@/types";

type Props = {
  sin: SinEntry;
  onPress?: () => void;
  onLongPress?: () => void;
  onDelete?: () => void;
  subtitle?: string;
};

export const SinRow = ({ sin, onPress, onLongPress, subtitle }: Props) => (
  <Pressable onPress={onPress} onLongPress={onLongPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
    <View style={[styles.dot, { backgroundColor: sin.type === "mortal" ? colors.red : colors.amber }]} />
    <View style={styles.textBlock}>
      <Text style={styles.description}>I have {sin.description} {sin.count} {sin.count === 1 ? "time" : "times"}.</Text>
      <Text style={styles.meta}>{sin.category}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pressed: {
    opacity: 0.92,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  textBlock: {
    flex: 1,
    gap: 3,
  },
  description: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
});