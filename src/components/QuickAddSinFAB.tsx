import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { examenCategories } from "@/data/examenBank";
import { createMortalSinEvent, createSinEntry, loadMortalSinEvents, loadSinList, mergeSinEntry, saveMortalSinEvents, saveSinList } from "@/services/domain";
import { scheduleMortalSinReminders } from "@/services/notifications";
import { colors, radii, spacing } from "@/theme/colors";
import type { SinType } from "@/types";

export const QuickAddSinFAB = () => {
  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState(examenCategories[0]?.id ?? "");
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [customText, setCustomText] = useState("");
  const [type, setType] = useState<SinType>("venial");
  const [count, setCount] = useState(1);
  const translateY = useRef(new Animated.Value(0)).current;

  const closeSheet = () => {
    translateY.setValue(0);
    setOpen(false);
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) => gesture.dy > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderMove: (_event, gesture) => {
        if (gesture.dy > 0) {
          translateY.setValue(gesture.dy);
        }
      },
      onPanResponderRelease: (_event, gesture) => {
        if (gesture.dy > 120 || gesture.vy > 0.8) {
          Animated.timing(translateY, { toValue: 600, duration: 180, useNativeDriver: true }).start(() => {
            closeSheet();
          });
        } else {
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 4 }).start();
        }
      },
    }),
  ).current;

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

  const handleSave = async () => {
    if (!description) {
      return;
    }

    const sinEntry = createSinEntry({ category: category?.title ?? "", description, type, count });
    const currentList = await loadSinList();
    await saveSinList(mergeSinEntry(currentList, sinEntry));

    if (type === "mortal") {
      const event = createMortalSinEvent(description);
      const currentEvents = await loadMortalSinEvents();
      await saveMortalSinEvents([event, ...currentEvents]);
      await scheduleMortalSinReminders(event.id, event.sin_description);
    }

    setSelectedOptionId(null);
    setCustomText("");
    setCount(1);
    setType("venial");
    closeSheet();
  };

  return (
    <>
      <Pressable style={styles.fab} onPress={() => setOpen(true)}>
        <Text style={styles.plus}>+</Text>
      </Pressable>

      <Modal animationType="slide" transparent visible={open} onRequestClose={closeSheet}>
        <Pressable style={styles.backdrop} onPress={closeSheet}>
          <Animated.View
            style={[styles.sheet, { transform: [{ translateY }] }]}
            onStartShouldSetResponder={() => true}
            onResponderRelease={(event) => event.stopPropagation()}
          >
            <View style={styles.dragHandleArea} {...panResponder.panHandlers}>
              <View style={styles.dragHandle} />
            </View>
            <Text style={styles.sheetTitle}>Quick Log Sin</Text>

            <Text style={styles.label}>Category</Text>
            <View style={styles.pillRow}>
              {examenCategories.map((option) => (
                <Pressable key={option.id} onPress={() => setCategoryId(option.id)} style={[styles.pill, categoryId === option.id && styles.pillSelected]}>
                  <Text style={[styles.pillText, categoryId === option.id && styles.pillTextSelected]}>{option.title}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Sin</Text>
            <ScrollView style={styles.optionList} contentContainerStyle={styles.optionListContent}>
              {options.map((option) => (
                <Pressable
                  key={option.id}
                  onPress={() => handleSelectOption(option.id)}
                  style={[styles.option, selectedOptionId === option.id && styles.optionSelected]}
                >
                  <Text style={[styles.optionText, selectedOptionId === option.id && styles.optionTextSelected]}>{option.label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {selectedOption?.id === "custom" ? (
              <TextInput
                style={styles.input}
                value={customText}
                onChangeText={setCustomText}
                placeholder="Describe the sin"
                placeholderTextColor={colors.muted}
              />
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
              <Pressable onPress={() => setCount((value) => Math.max(1, value - 1))} style={styles.counterButton}><Text style={styles.counterLabel}>−</Text></Pressable>
              <Text style={styles.count}>{count}</Text>
              <Pressable onPress={() => setCount((value) => value + 1)} style={styles.counterButton}><Text style={styles.counterLabel}>+</Text></Pressable>
            </View>

            <View style={styles.actions}>
              <PrimaryButton label="Cancel" onPress={closeSheet} tone="secondary" />
              <PrimaryButton label="Save" onPress={() => void handleSave()} />
            </View>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 18,
    bottom: 22,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.burgundy,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.black,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  plus: {
    color: colors.white,
    fontSize: 32,
    marginTop: -4,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    backgroundColor: colors.ivory,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  dragHandleArea: {
    alignItems: "center",
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  dragHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.muted,
    marginTop: spacing.xs,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: spacing.md,
    color: colors.text,
  },
  optionList: {
    maxHeight: 180,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    backgroundColor: colors.white,
  },
  optionListContent: {
    padding: spacing.sm,
    gap: spacing.xs,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  optionSelected: {
    backgroundColor: colors.burgundy,
    borderColor: colors.burgundy,
  },
  optionText: {
    color: colors.text,
    fontSize: 13,
  },
  optionTextSelected: {
    color: colors.white,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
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
    fontSize: 12,
  },
  pillTextSelected: {
    color: colors.white,
  },
  toggleRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  toggle: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: "center",
  },
  toggleSelected: {
    backgroundColor: colors.burgundy,
    borderColor: colors.burgundy,
  },
  toggleText: {
    color: colors.text,
    fontWeight: "700",
  },
  toggleTextSelected: {
    color: colors.white,
  },
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  counterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  counterLabel: {
    fontSize: 28,
    color: colors.burgundy,
    marginTop: -3,
  },
  count: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});