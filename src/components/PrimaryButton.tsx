import { Pressable, StyleSheet, Text } from "react-native";

import { colors, radii, spacing } from "@/theme/colors";

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: "primary" | "secondary" | "destructive" | "ghost";
};

export const PrimaryButton = ({ label, onPress, disabled = false, tone = "primary" }: PrimaryButtonProps) => {
  const backgroundColor =
    tone === "primary"
      ? colors.burgundy
      : tone === "secondary"
        ? colors.ivorySoft
        : tone === "destructive"
          ? colors.red
          : "transparent";

  const textColor = tone === "secondary" ? colors.text : tone === "ghost" ? colors.burgundy : colors.white;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          opacity: disabled ? 0.45 : pressed ? 0.88 : 1,
          borderColor: tone === "secondary" || tone === "ghost" ? colors.line : backgroundColor,
        },
      ]}
    >
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});