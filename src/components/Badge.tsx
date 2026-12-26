import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { radii, spacing, useTheme, type ColorPalette } from "@/theme";

export type BadgeTone = "primary" | "danger" | "warning" | "success" | "gold" | "neutral";

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

function getToneColors(tone: BadgeTone, colors: ColorPalette) {
  switch (tone) {
    case "primary":
      return { backgroundColor: colors.bgTintPrimary, color: colors.accentPrimary };
    case "danger":
      return { backgroundColor: colors.bgTintDanger, color: colors.statusDanger };
    case "warning":
      return { backgroundColor: colors.bgTintWarning, color: colors.statusWarning };
    case "success":
      return { backgroundColor: colors.bgTintSuccess, color: colors.statusSuccess };
    case "gold":
      return { backgroundColor: colors.bgTintGold, color: colors.statusGold };
    case "neutral":
      return { backgroundColor: colors.bgSurfaceSubtle, color: colors.textSecondary };
  }
}

export function Badge({ label, tone = "neutral", icon, style }: BadgeProps) {
  const { colors, type } = useTheme();
  const toneColors = getToneColors(tone, colors);

  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[
        styles.pill,
        {
          backgroundColor: toneColors.backgroundColor,
          borderColor: colors.borderSubtle,
        },
        style,
      ]}
    >
      {icon ? (
        <View
          style={styles.iconWrap}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {icon}
        </View>
      ) : null}
      <Text style={[type.badge, styles.label, { color: toneColors.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    flexShrink: 1,
  },
});
