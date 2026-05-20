import { ReactNode } from "react";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { ScrollView, StyleSheet, View } from "react-native";

import { colors, spacing } from "@/theme/colors";

type ScreenProps = {
  children: ReactNode;
  scrollable?: boolean;
  edges?: readonly Edge[];
};

// Screens inside a native-stack navigator that shows a header must NOT include
// the "top" edge — the header already consumes the status-bar / notch inset.
// Screens with headerShown:false must pass edges={["top","left","right"]} explicitly.
const defaultEdges: readonly Edge[] = ["left", "right"];

export const Screen = ({ children, scrollable = true, edges = defaultEdges }: ScreenProps) => {
  if (scrollable) {
    return (
      <SafeAreaView style={styles.safeArea} edges={edges}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <View style={styles.fixedContent}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
    backgroundColor: colors.ivory,
  },
  // No paddingBottom: the bottom edge is owned by the consumer (list
  // contentContainerStyle + tab-bar height) so we don't leave an ivory strip
  // between the content and the tab bar.
  fixedContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    backgroundColor: colors.ivory,
  },
});