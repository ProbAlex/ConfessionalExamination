import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { colors, spacing } from "@/theme/colors";

const actOfContrition = `O my God, I am heartily sorry for having offended Thee, and I detest all my sins because I dread the loss of heaven and the pains of hell, but most of all because they offend Thee, my God, who art all good and deserving of all my love. I firmly resolve, with the help of Thy grace, to confess my sins, to do penance, and to amend my life. Amen.`;

export default function ActOfContritionScreen() {
  const navigation = useNavigation<any>();

  return (
    <Screen>
      <Card>
        <Text style={styles.text}>{actOfContrition}</Text>
      </Card>
      <View style={styles.actions}>
        <PrimaryButton label="I have prayed this" onPress={() => navigation.navigate("ExamenComplete" as never)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 25,
  },
  actions: {
    marginTop: spacing.lg,
  },
});