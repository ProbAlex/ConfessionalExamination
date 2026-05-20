import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { colors, spacing } from "@/theme/colors";

export default function ExamenCompleteScreen() {
  const navigation = useNavigation<any>();

  return (
    <Screen edges={["top", "left", "right"]}>
      <Card>
        <Text style={styles.title}>You are ready for Confession.</Text>
        <Text style={styles.body}>Go soon, bring your prepared list, and receive the sacrament with trust.</Text>
      </Card>
      <View style={styles.actions}>
        <PrimaryButton label="Log a Confession" onPress={() => navigation.navigate("HomeTab", { screen: "ConditionsChecklist" })} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  body: {
    color: colors.muted,
    lineHeight: 24,
  },
  actions: {
    marginTop: spacing.lg,
  },
});