import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { SectionTitle } from "@/components/SectionTitle";
import { examenQuestions } from "@/data/examenBank";
import { useExamenSessionContext } from "@/context/ExamenSessionContext";
import type { RootStackParamList } from "@/navigation/navigationRef";
import { colors, radii, spacing } from "@/theme/colors";
import type { SinType } from "@/types";

type ExamenRoute = RouteProp<RootStackParamList, "ExamenQuestion">;

export default function ExamenQuestionScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<ExamenRoute>();
  const session = useExamenSessionContext();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selection, setSelection] = useState<SinType | null>(null);
  const [description, setDescription] = useState("");
  const [count, setCount] = useState(1);

  const currentQuestion = useMemo(() => examenQuestions[route.params.questionIndex] ?? examenQuestions[0], [route.params.questionIndex]);

  const saveSelection = () => {
    if (!selection) {
      return;
    }

    session.setResponseType(examenQuestions[route.params.questionIndex].id, selection);
    session.setResponseCount(examenQuestions[route.params.questionIndex].id, count);
    setDescription("");
    setCount(1);
    setSelection(null);
    setSheetOpen(false);

    if (route.params.questionIndex >= examenQuestions.length - 1) {
      navigation.navigate("ExamenResults" as never);
      return;
    }

    navigation.navigate("ExamenQuestion" as never, { questionIndex: route.params.questionIndex + 1 } as never);
  };

  return (
    <Screen>
      <Card accentColor={colors.gold}>
        <Text style={styles.progress}>Question {route.params.questionIndex + 1} / {examenQuestions.length}</Text>
        <SectionTitle title={currentQuestion.category} subtitle={currentQuestion.question_text} />
      </Card>

      <View style={styles.responseColumn}>
        <PrimaryButton label="I have not sinned in this way" onPress={() => {
          if (route.params.questionIndex >= examenQuestions.length - 1) {
            navigation.navigate("ExamenResults" as never);
            return;
          }

          navigation.navigate("ExamenQuestion" as never, { questionIndex: route.params.questionIndex + 1 } as never);
        }} tone="secondary" />
        <PrimaryButton label="I have sinned — venial" onPress={() => { setSelection("venial"); setSheetOpen(true); }} />
        <PrimaryButton label="I have sinned — mortal" onPress={() => { setSelection("mortal"); setSheetOpen(true); }} tone="destructive" />
      </View>

      <View style={styles.footer}>
        <Pressable onPress={() => navigation.goBack()}><Text style={styles.link}>Back</Text></Pressable>
      </View>

      <Modal visible={sheetOpen} transparent animationType="slide" onRequestClose={() => setSheetOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{selection === "mortal" ? "Record Mortal Sin" : "Record Venial Sin"}</Text>
            <Text style={styles.label}>Count</Text>
            <View style={styles.counterRow}>
              <PrimaryButton label="−" onPress={() => setCount((value) => Math.max(1, value - 1))} tone="secondary" />
              <Text style={styles.count}>{count}</Text>
              <PrimaryButton label="+" onPress={() => setCount((value) => value + 1)} tone="secondary" />
            </View>
            <Text style={styles.label}>Optional description</Text>
            <TextInput value={description} onChangeText={setDescription} style={styles.input} placeholder="Short description" placeholderTextColor={colors.muted} multiline />
            <View style={styles.actions}>
              <PrimaryButton label="Cancel" onPress={() => setSheetOpen(false)} tone="secondary" />
              <PrimaryButton label="Confirm" onPress={saveSelection} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: {
    color: colors.burgundy,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  responseColumn: {
    gap: spacing.sm,
  },
  footer: {
    alignItems: "center",
    marginTop: spacing.sm,
  },
  link: {
    color: colors.burgundy,
    fontWeight: "800",
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    backgroundColor: colors.ivory,
    padding: spacing.lg,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    gap: spacing.sm,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  label: {
    fontWeight: "700",
    color: colors.muted,
  },
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  count: {
    fontSize: 20,
    fontWeight: "800",
  },
  input: {
    minHeight: 72,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    textAlignVertical: "top",
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});