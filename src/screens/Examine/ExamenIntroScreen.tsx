import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { useExamenSessionContext } from "@/context/ExamenSessionContext";
import { colors, spacing } from "@/theme/colors";

export default function ExamenIntroScreen() {
  const navigation = useNavigation<any>();
  const { resetSession, hasDraft, resumeDraft } = useExamenSessionContext();

  return (
    <Screen edges={["top", "left", "right"]}>
      <Card>
        <Text style={styles.prayer}>Lord, grant me light to know my sins, sorrow to reject them, and grace to begin again.</Text>
      </Card>
      <View style={styles.actions}>
        <PrimaryButton label="Begin" onPress={() => { resetSession(); navigation.navigate("ExamenList" as never); }} />
        {hasDraft ? (
          <PrimaryButton
            label="Resume Draft"
            tone="secondary"
            onPress={async () => { await resumeDraft(); navigation.navigate("ExamenList" as never); }}
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  prayer: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 30,
    fontWeight: "700",
    textAlign: "center",
  },
  actions: {
    marginTop: spacing.lg,
  },
});