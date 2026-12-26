import React from "react";
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { layout, radii, shadows, spacing, useTheme, type ColorPalette } from "@/theme";

export type CardVariant =
  | "default"
  | "subtle"
  | "tintedPrimary"
  | "tintedDanger"
  | "tintedWarning"
  | "tintedSuccess"
  | "tintedGold";

export type CardPadding = "sm" | "md" | "lg";

export interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  onPress?: () => void;
  padding?: CardPadding;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  disabled?: boolean;
}

const PADDING_MAP: Record<CardPadding, number> = {
  sm: spacing.md,
  md: spacing.lg,
  lg: spacing.xl,
};

function getCardBackground(variant: CardVariant, colors: ColorPalette): string {
  switch (variant) {
    case "default":
      return colors.bgSurface;
    case "subtle":
      return colors.bgSurfaceSubtle;
    case "tintedPrimary":
      return colors.bgTintPrimary;
    case "tintedDanger":
      return colors.bgTintDanger;
    case "tintedWarning":
      return colors.bgTintWarning;
    case "tintedSuccess":
      return colors.bgTintSuccess;
    case "tintedGold":
      return colors.bgTintGold;
  }
}

export function Card({
  children,
  variant = "default",
  onPress,
  padding = "md",
  style,
  accessibilityLabel,
  accessibilityHint,
  disabled = false,
}: CardProps) {
  const { colors } = useTheme();

  const surfaceStyle: ViewStyle = {
    backgroundColor: getCardBackground(variant, colors),
    borderColor: colors.borderSubtle,
    padding: PADDING_MAP[padding],
    boxShadow:
      variant === "default" && colors.scheme === "light" ? shadows.card : undefined,
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: Boolean(disabled) }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          styles.pressable,
          surfaceStyle,
          {
            opacity: disabled ? 0.5 : pressed ? 0.78 : 1,
            transform: [{ scale: pressed && !disabled ? 0.99 : 1 }],
          },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.base, surfaceStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  pressable: {
    minHeight: layout.minTouchTarget,
  },
});
