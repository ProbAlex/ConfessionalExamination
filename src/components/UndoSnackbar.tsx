import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";

import { layout, radii, shadows, spacing, useTheme } from "@/theme";

export interface UndoSnackbarProps {
  visible: boolean;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
  onDismiss: () => void;
  bottomOffset?: number;
}

export function UndoSnackbar({
  visible,
  message,
  undoLabel = "Undo",
  onUndo,
  onDismiss,
  bottomOffset = spacing.lg,
}: UndoSnackbarProps) {
  const { colors, type } = useTheme();
  const insets = useSafeAreaInsets();
  const [shouldRender, setShouldRender] = useState(visible);
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(visible ? 0 : 18)).current;
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) {
          reduceMotionRef.current = enabled;
        }
      })
      .catch(() => undefined);

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (enabled) => {
        reduceMotionRef.current = enabled;
      }
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const duration = reduceMotionRef.current ? 0 : visible ? 200 : 160;

    if (visible) {
      setShouldRender(true);
      AccessibilityInfo.announceForAccessibility(message);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 18,
          duration,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setShouldRender(false);
        }
      });
    }
  }, [visible, message, opacity, translateY]);

  if (!shouldRender) {
    return null;
  }

  const isLight = colors.scheme === "light";
  const barBackground = isLight ? colors.textPrimary : colors.bgSurfaceElevated;
  const barBorder = isLight ? colors.textPrimary : colors.borderInteractive;
  const messageColor = isLight ? colors.bgCanvas : colors.textPrimary;
  const actionColor = isLight ? colors.bgTintGold : colors.statusGold;
  const dismissColor = isLight ? colors.bgSurfaceSubtle : colors.textSecondary;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.overlay,
        {
          bottom: insets.bottom + bottomOffset,
        },
      ]}
    >
      <Animated.View
        accessibilityLiveRegion="polite"
        style={[
          styles.pill,
          {
            backgroundColor: barBackground,
            borderColor: barBorder,
            boxShadow: shadows.overlay,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <Text style={[type.subhead, styles.message, { color: messageColor }]}>
          {message}
        </Text>

        <View style={styles.actions}>
          {onUndo ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={undoLabel}
              accessibilityState={{ disabled: false }}
              onPress={onUndo}
              style={({ pressed }) => [
                styles.undoButton,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={[type.bodyStrong, { color: actionColor }]}>{undoLabel}</Text>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            accessibilityState={{ disabled: false }}
            onPress={onDismiss}
            style={({ pressed }) => [
              styles.dismissButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <X size={18} color={dismissColor} strokeWidth={2.2} />
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    alignItems: "center",
    zIndex: 100,
  },
  pill: {
    width: "100%",
    maxWidth: layout.maxContentWidth - spacing.lg * 2,
    minHeight: 54,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  message: {
    flex: 1,
    paddingVertical: spacing.sm,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 0,
  },
  undoButton: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  dismissButton: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
});
