import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { layout, radii, spacing, useTheme, type ColorPalette } from "@/theme";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "gold";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

interface VariantTokens {
  backgroundColor: string;
  borderColor: string;
  foregroundColor: string;
  pressedBackgroundColor?: string;
}

function getVariantTokens(variant: ButtonVariant, colors: ColorPalette): VariantTokens {
  const isLight = colors.scheme === "light";

  switch (variant) {
    case "primary":
      return {
        backgroundColor: colors.accentFill,
        borderColor: colors.accentFill,
        foregroundColor: colors.onAccentFill,
      };
    case "secondary":
      return {
        backgroundColor: colors.bgSurfaceSubtle,
        borderColor: colors.borderInteractive,
        foregroundColor: colors.textPrimary,
      };
    case "ghost":
      return {
        backgroundColor: "transparent",
        borderColor: "transparent",
        foregroundColor: colors.accentPrimary,
        pressedBackgroundColor: colors.bgSurfaceSubtle,
      };
    case "danger":
      // In dark/OLED palettes statusDanger is a light foreground tint; pair with bgTintDanger to preserve WCAG 2.2 AA contrast.
      return isLight
        ? {
            backgroundColor: colors.statusDanger,
            borderColor: colors.statusDanger,
            foregroundColor: colors.onAccentFill,
          }
        : {
            backgroundColor: colors.bgTintDanger,
            borderColor: colors.statusDanger,
            foregroundColor: colors.statusDanger,
          };
    case "gold":
      // In dark/OLED palettes statusGold is luminous gold foreground; pair with bgTintGold to avoid booth glare while keeping >= 8:1 contrast.
      return isLight
        ? {
            backgroundColor: colors.statusGold,
            borderColor: colors.statusGold,
            foregroundColor: colors.onAccentFill,
          }
        : {
            backgroundColor: colors.bgTintGold,
            borderColor: colors.statusGold,
            foregroundColor: colors.statusGold,
          };
  }
}

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  icon,
  iconPosition = "left",
  fullWidth = false,
  style,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const { colors, type } = useTheme();
  const tokens = getVariantTokens(variant, colors);
  const isDisabled = Boolean(disabled || loading);

  const sizeContainerStyle: ViewStyle =
    size === "sm"
      ? styles.sizeSm
      : size === "lg"
        ? styles.sizeLg
        : styles.sizeMd;

  const labelTypeStyle: TextStyle =
    size === "sm"
      ? { ...type.subhead, fontWeight: "600" }
      : size === "lg"
        ? type.cardTitle
        : type.bodyStrong;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        sizeContainerStyle,
        {
          backgroundColor:
            pressed && !isDisabled && tokens.pressedBackgroundColor
              ? tokens.pressedBackgroundColor
              : tokens.backgroundColor,
          borderColor: tokens.borderColor,
          opacity: isDisabled ? 0.45 : pressed ? 0.72 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
        },
        fullWidth ? styles.fullWidth : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={tokens.foregroundColor}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === "left" ? (
            <View
              style={styles.iconWrap}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {icon}
            </View>
          ) : null}
          <Text style={[labelTypeStyle, styles.label, { color: tokens.foregroundColor }]}>
            {title}
          </Text>
          {icon && iconPosition === "right" ? (
            <View
              style={styles.iconWrap}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {icon}
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
  },
  sizeSm: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sizeMd: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sizeLg: {
    minHeight: 54,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  fullWidth: {
    width: "100%",
    alignSelf: "stretch",
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    flexShrink: 1,
  },
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    textAlign: "center",
    flexShrink: 1,
  },
});
