import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { layout, radii, spacing, useTheme } from "@/theme";

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  style,
}: SectionHeaderProps) {
  const { colors, type } = useTheme();
  const hasAction = Boolean(actionLabel && onActionPress);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.textColumn}>
        <Text
          accessibilityRole="header"
          style={[type.sectionHeader, { color: colors.textSecondary }]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={[type.subhead, { color: colors.textTertiary }]}>{subtitle}</Text>
        ) : null}
      </View>

      {hasAction && actionLabel && onActionPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityState={{ disabled: false }}
          onPress={onActionPress}
          style={({ pressed }) => [
            styles.actionButton,
            {
              backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
              opacity: pressed ? 0.72 : 1,
            },
          ]}
        >
          <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  textColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  actionButton: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    alignItems: "flex-end",
    justifyContent: "center",
    flexShrink: 0,
  },
});
