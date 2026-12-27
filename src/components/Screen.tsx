import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { layout, spacing, useTheme } from "@/theme";

export interface ScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  edges?: readonly Edge[];
  contentPaddingBottom?: number;
  keyboardAvoiding?: boolean;
  keyboardVerticalOffset?: number;
  scrollRef?: React.RefObject<React.ComponentRef<typeof ScrollView> | null>;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

const DEFAULT_EDGES: readonly Edge[] = ["left", "right"];

export function Screen({
  children,
  scrollable = true,
  edges = DEFAULT_EDGES,
  contentPaddingBottom,
  keyboardAvoiding = true,
  keyboardVerticalOffset = 0,
  scrollRef,
  maxWidth = layout.maxContentWidth,
  style,
  contentContainerStyle,
  header,
  footer,
}: ScreenProps) {
  const { colors } = useTheme();

  const body = scrollable ? (
    <ScrollView
      ref={scrollRef}
      style={styles.flex}
      contentContainerStyle={[
        styles.scrollContent,
        {
          maxWidth,
          paddingBottom: contentPaddingBottom ?? spacing.xxl,
        },
        contentContainerStyle,
      ]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.fixedContent,
        {
          maxWidth,
          paddingBottom: contentPaddingBottom ?? 0,
        },
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  const innerContent = (
    <>
      {header ? (
        <View style={styles.chromeOuter}>
          <View style={[styles.chromeInner, { maxWidth }]}>{header}</View>
        </View>
      ) : null}
      {body}
      {footer ? (
        <View style={styles.chromeOuter}>
          <View style={[styles.chromeInner, { maxWidth }]}>{footer}</View>
        </View>
      ) : null}
    </>
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.safeArea, { backgroundColor: colors.bgCanvas }, style]}
    >
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? keyboardVerticalOffset : 0}
        >
          {innerContent}
        </KeyboardAvoidingView>
      ) : (
        <View style={styles.flex}>{innerContent}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  chromeOuter: {
    width: "100%",
    alignItems: "center",
  },
  chromeInner: {
    width: "100%",
  },
  scrollContent: {
    width: "100%",
    alignSelf: "center",
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  fixedContent: {
    flex: 1,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
});
