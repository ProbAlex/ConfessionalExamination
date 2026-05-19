import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radii, spacing } from "@/theme/colors";
import type { ConsolationState } from "@/types";

type Props = {
  value: ConsolationState;
  onChange: (value: ConsolationState) => void;
};

const options: Array<{ value: ConsolationState; label: string; background: string; border: string }> = [
  { value: "consolation", label: "Consolation", background: "#DCEEDF", border: colors.green },
  { value: "desolation", label: "Desolation", background: "#E2E8F0", border: colors.blueGray },
  { value: "neutral", label: "Neutral", background: colors.ivorySoft, border: colors.line },
];

export const ConsolationSelector = ({ value, onChange }: Props) => (
  <View style={styles.row}>
    {options.map((option) => {
      const selected = option.value === value;

      return (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          style={[
            styles.button,
            {
              backgroundColor: selected ? option.background : colors.white,
              borderColor: selected ? option.border : colors.line,
            },
          ]}
        >
          <Text style={[styles.text, { color: selected ? colors.text : colors.muted }]}>{option.label}</Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  button: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  text: {
    fontWeight: "700",
  },
});