import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { radii, spacing, useTheme } from "@/theme";
import { Button } from "./Button";

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
  style,
}: EmptyStateProps) {
  const { colors, type } = useTheme();
  const hasPrimary = Boolean(actionLabel && onAction);
  const hasSecondary = Boolean(secondaryLabel && onSecondaryAction);

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.iconMedallion,
          {
            backgroundColor: colors.bgTintPrimary,
            borderColor: colors.borderSubtle,
          },
        ]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {icon}
      </View>

      <View style={styles.textGroup}>
        <Text
          accessibilityRole="header"
          style={[type.cardTitle, styles.title, { color: colors.textPrimary }]}
        >
          {title}
        </Text>
        <Text style={[type.body, styles.description, { color: colors.textSecondary }]}>
          {description}
        </Text>
      </View>

      {hasPrimary || hasSecondary ? (
        <View style={styles.actions}>
          {hasPrimary && actionLabel && onAction ? (
            <Button title={actionLabel} onPress={onAction} variant="primary" fullWidth />
          ) : null}
          {hasSecondary && secondaryLabel && onSecondaryAction ? (
            <Button
              title={secondaryLabel}
              onPress={onSecondaryAction}
              variant="ghost"
              fullWidth
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  iconMedallion: {
    width: 64,
    height: 64,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  textGroup: {
    alignItems: "center",
    gap: spacing.sm,
    maxWidth: 360,
  },
  title: {
    textAlign: "center",
  },
  description: {
    textAlign: "center",
  },
  actions: {
    width: "100%",
    maxWidth: 280,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
