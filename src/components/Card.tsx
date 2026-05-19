import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { colors, radii, spacing } from "@/theme/colors";

type CardProps = {
  children: ReactNode;
  accentColor?: string;
};

export const Card = ({ children, accentColor = colors.line }: CardProps) => (
  <View style={[styles.card, { borderColor: accentColor }]}>{children}</View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
    shadowColor: colors.black,
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
});