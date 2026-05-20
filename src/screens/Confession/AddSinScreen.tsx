import { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, View, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { examenCategories } from "@/data/examenBank";
import { createMortalSinEvent, createSinEntry, loadMortalSinEvents, loadSinList, mergeSinEntry, saveMortalSinEvents, saveSinList } from "@/services/domain";
import { scheduleMortalSinReminders } from "@/services/notifications";
import { colors, radii, spacing } from "@/theme/colors";
import type { SinType } from "@/types";

export default function AddSinScreen() {
  const navigation = useNavigation();
  const [categoryId, setCategoryId] = useState(examenCategories[0]?.id ?? "");
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [customText, setCustomText] = useState("");
  const [type, setType] = useState<SinType>("venial");
  const [count, setCount] = useState(1);

  const category = useMemo(() => examenCategories.find((item) => item.id === categoryId) ?? examenCategories[0], [categoryId]);
  const options = useMemo(() => {
    const baseOptions = category?.questions.map((question) => ({
      id: question.id,
      label: question.confession_phrase,
      defaultType: question.default_type,
    })) ?? [];

    return [...baseOptions, { id: "custom", label: "Custom", defaultType: "venial" as SinType }];
  }, [category]);

  const selectedOption = options.find((option) => option.id === selectedOptionId);
  const description = selectedOption?.id === "custom" ? customText.trim() : selectedOption?.label ?? "";

  useEffect(() => {
    setSelectedOptionId(null);
    setCustomText("");
  }, [categoryId]);

  const handleSelectOption = (optionId: string) => {
    const option = options.find((item) => item.id === optionId);
    setSelectedOptionId(optionId);
    setType(option?.defaultType ?? "venial");
  };

  const save = async () => {
    if (!description) {
      Alert.alert("Selection required", "Please select a sin or choose Custom.");
      return;
    }

    const sin = createSinEntry({ category: category?.title ?? "", description, type, count });
    const sins = await loadSinList();
    await saveSinList(mergeSinEntry(sins, sin));

    if (type === "mortal") {
      const event = createMortalSinEvent(description);
      const events = await loadMortalSinEvents();
      await saveMortalSinEvents([event, ...events]);
      await scheduleMortalSinReminders(event.id, event.sin_description);
    }

    navigation.goBack();
  };

  return (
    <Screen scrollable={false}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.pillGrid}>
          {examenCategories.map((option) => (
            <Pressable key={option.id} onPress={() => setCategoryId(option.id)} style={[styles.pill, categoryId === option.id && styles.pillSelected]}>
              <Text style={[styles.pillText, categoryId === option.id && styles.pillTextSelected]}>{option.title}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Sin</Text>
        <View style={styles.optionList}>
          {options.map((option) => (
            <Pressable key={option.id} onPress={() => handleSelectOption(option.id)} style={[styles.option, selectedOptionId === option.id && styles.optionSelected]}>
              <Text style={[styles.optionText, selectedOptionId === option.id && styles.optionTextSelected]}>{option.label}</Text>
            </Pressable>
          ))}
        </View>

        {selectedOption?.id === "custom" ? (
          <TextInput style={styles.input} value={customText} onChangeText={setCustomText} placeholder="Describe the sin" placeholderTextColor={colors.muted} multiline />
        ) : null}

        <Text style={styles.label}>Type</Text>
        <View style={styles.toggleRow}>
          {(["venial", "mortal"] as SinType[]).map((option) => (
            <Pressable key={option} onPress={() => setType(option)} style={[styles.toggle, type === option && styles.toggleSelected]}>
              <Text style={[styles.toggleText, type === option && styles.toggleTextSelected]}>{option}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Count</Text>
        <View style={styles.counterRow}>
          <PrimaryButton label="−" onPress={() => setCount((value) => Math.max(1, value - 1))} tone="secondary" />
          <Text style={styles.count}>{count}</Text>
          <PrimaryButton label="+" onPress={() => setCount((value) => value + 1)} tone="secondary" />
        </View>

        <PrimaryButton label="Save" onPress={() => void save()} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  label: {
    color: colors.muted,
    fontWeight: "700",
  },
  pillGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pillSelected: {
    backgroundColor: colors.burgundy,
    borderColor: colors.burgundy,
  },
  pillText: {
    color: colors.text,
  },
  pillTextSelected: {
    color: colors.white,
  },
  input: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    minHeight: 90,
    textAlignVertical: "top",
    padding: spacing.md,
    color: colors.text,
  },
  optionList: {
    gap: spacing.xs,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  optionSelected: {
    backgroundColor: colors.burgundy,
    borderColor: colors.burgundy,
  },
  optionText: {
    color: colors.text,
  },
  optionTextSelected: {
    color: colors.white,
  },
  toggleRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  toggle: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    alignItems: "center",
  },
  toggleSelected: {
    backgroundColor: colors.burgundy,
    borderColor: colors.burgundy,
  },
  toggleText: {
    fontWeight: "800",
  },
  toggleTextSelected: {
    color: colors.white,
  },
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  count: {
    fontSize: 18,
    fontWeight: "800",
  },
});