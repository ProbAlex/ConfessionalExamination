import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "@/theme/colors";

type SectionTitleProps = {
  title: string;
  subtitle?: string;
};

export const SectionTitle = ({ title, subtitle }: SectionTitleProps) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 21,
  },
});