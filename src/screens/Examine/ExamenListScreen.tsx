import { SectionList, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { useExamenSessionContext } from "@/context/ExamenSessionContext";
import { examenCategories } from "@/data/examenBank";
import { colors, radii, spacing } from "@/theme/colors";
import type { SinType } from "@/types";

const typeOptions: Array<{ label: string; value: SinType | null }> = [
  { label: "None", value: null },
  { label: "Venial", value: "venial" },
  { label: "Mortal", value: "mortal" },
];

export default function ExamenListScreen() {
  const navigation = useNavigation<any>();
  const session = useExamenSessionContext();

  return (
    <Screen scrollable={false}>
      <SectionList
        sections={examenCategories.map((category) => ({ title: category.title, data: category.questions }))}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        renderItem={({ item }) => {
          const response = session.responses[item.id];
          const selected = response?.type ?? null;
          const count = response?.count ?? 1;

          return (
            <Card>
              <Text style={styles.question} onPress={() => session.setResponseType(item.id, response.defaultType)}>
                {item.question_text}
              </Text>
              <Text style={styles.suggested}>Suggested: {response.defaultType === "mortal" ? "Mortal" : "Venial"}</Text>
              <View style={styles.toggleRow}>
                {typeOptions.map((option) => {
                  const active = selected === option.value;
                  return (
                    <Text
                      key={option.label}
                      style={[styles.toggle, active && styles.toggleActive]}
                      onPress={() => session.setResponseType(item.id, option.value)}
                    >
                      {option.label}
                    </Text>
                  );
                })}
              </View>
              {selected ? (
                <View style={styles.counterRow}>
                  <Text style={styles.counterLabel}>Count</Text>
                  <View style={styles.counterControls}>
                    <Text style={styles.counterButton} onPress={() => session.setResponseCount(item.id, count - 1)}>−</Text>
                    <Text style={styles.counterValue}>{count}</Text>
                    <Text style={styles.counterButton} onPress={() => session.setResponseCount(item.id, count + 1)}>+</Text>
                  </View>
                </View>
              ) : null}
            </Card>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        contentContainerStyle={{ paddingBottom: 100, gap: spacing.sm }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Examination of Conscience</Text>
            <Text style={styles.subtitle}>Scroll through each commandment and mark what applies. Tap a question to apply the suggested severity.</Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <PrimaryButton label="Review and Continue" onPress={() => navigation.navigate("ExamenResults" as never)} />
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.muted,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.burgundy,
    marginVertical: spacing.sm,
  },
  question: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  suggested: {
    fontSize: 12,
    color: colors.muted,
    marginBottom: spacing.sm,
  },
  toggleRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  toggle: {
    flex: 1,
    textAlign: "center",
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.text,
    fontWeight: "700",
  },
  toggleActive: {
    backgroundColor: colors.burgundy,
    borderColor: colors.burgundy,
    color: colors.white,
  },
  counterRow: {
    marginTop: spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counterLabel: {
    color: colors.muted,
    fontWeight: "700",
  },
  counterControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  counterButton: {
    width: 36,
    height: 36,
    textAlign: "center",
    textAlignVertical: "center",
    borderRadius: 18,
    backgroundColor: colors.ivorySoft,
    color: colors.burgundy,
    fontSize: 20,
    fontWeight: "800",
  },
  counterValue: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  footer: {
    marginTop: spacing.lg,
  },
});
