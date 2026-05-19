import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radii, spacing } from "@/theme/colors";

type Props = {
  title: string;
  subtitle: string;
  checked: boolean;
  icon: string;
  onPress: () => void;
};

export const ChecklistRow = ({ title, subtitle, checked, icon, onPress }: Props) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed, checked && styles.checked]}>
    <View style={styles.left}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.textBlock}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
    <View style={[styles.circle, checked && styles.circleChecked]}>
      <Text style={styles.circleText}>{checked ? "✓" : ""}</Text>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.92,
  },
  checked: {
    borderColor: colors.green,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    flex: 1,
  },
  icon: {
    fontSize: 20,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  circleChecked: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  circleText: {
    color: colors.white,
    fontWeight: "800",
  },
});