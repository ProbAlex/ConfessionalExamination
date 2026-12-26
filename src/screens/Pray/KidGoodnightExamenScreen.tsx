import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Moon,
  Shield,
  Sparkles,
  Star,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { useAppStore } from "@/context/AppStoreContext";
import type { PrayStackParamList } from "@/navigation/types";
import { radii, spacing, useTheme } from "@/theme";

type Props = NativeStackScreenProps<PrayStackParamList, "KidGoodnightExamen">;

type GoodnightStep = 1 | 2 | 3;

const THANK_YOU_CHIPS: readonly string[] = [
  "My family",
  "A fun time",
  "Someone was kind",
  "God made the world",
  "A good meal",
  "Learning something new",
];

const SORRY_CHIPS: readonly string[] = [
  "I was impatient",
  "I did not listen right away",
  "I used unkind words",
  "I forgot to share",
];

const BLESS_CHIPS: readonly string[] = [
  "Mom & Dad",
  "My brothers & sisters",
  "Grandparents",
  "My friends",
  "Someone who is sick",
];

const GUARDIAN_ANGEL_PRAYER =
  "Angel of God, my guardian dear,\n" +
  "to whom God's love commits me here,\n" +
  "ever this night be at my side,\n" +
  "to light and guard, to rule and guide. Amen.";

export function KidGoodnightExamenScreen({ navigation }: Props) {
  const { colors, type } = useTheme();
  const { addSin, saveJournalEntry, triggerHaptic, showToast } = useAppStore();

  const [step, setStep] = useState<GoodnightStep>(1);
  const [selectedThanks, setSelectedThanks] = useState<string[]>([]);
  const [customThanks, setCustomThanks] = useState<string>("");

  const [selectedSorry, setSelectedSorry] = useState<string>("");
  const [customSorry, setCustomSorry] = useState<string>("");
  const [savedToPrepList, setSavedToPrepList] = useState<boolean>(false);
  const [savingPrep, setSavingPrep] = useState<boolean>(false);

  const [selectedBlessings, setSelectedBlessings] = useState<string[]>([]);
  const [customBlessing, setCustomBlessing] = useState<string>("");

  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [finishing, setFinishing] = useState<boolean>(false);

  const toggleThankChip = (label: string) => {
    triggerHaptic("selection");
    setSelectedThanks((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  const toggleBlessChip = (label: string) => {
    triggerHaptic("selection");
    setSelectedBlessings((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  const combinedSorryText = [selectedSorry.trim(), customSorry.trim()]
    .filter(Boolean)
    .join(" — ");

  const handleSaveToPrepList = async () => {
    if (!combinedSorryText || savingPrep) {
      return;
    }
    setSavingPrep(true);
    try {
      await addSin({
        category: "Goodnight Examen",
        description: combinedSorryText,
        severity: "venial",
        count: 1,
        phraseStyle: "custom",
      });
      setSavedToPrepList(true);
      triggerHaptic("success");
      showToast("Saved gently to your Confession list");
    } finally {
      setSavingPrep(false);
    }
  };

  const handleGoodnightFinish = async () => {
    if (finishing) {
      return;
    }
    setFinishing(true);
    try {
      const gratitudeSummary = [...selectedThanks, customThanks.trim()]
        .filter(Boolean)
        .join(", ");
      const blessingSummary = [...selectedBlessings, customBlessing.trim()]
        .filter(Boolean)
        .join(", ");

      if (gratitudeSummary || blessingSummary) {
        await saveJournalEntry({
          mode: "examen",
          title: "Goodnight Prayer with Jesus",
          sections: {
            gratitude: gratitudeSummary || "Thank You, Jesus, for today.",
            petition: blessingSummary || "Please bless everyone I love tonight.",
          },
        });
      }

      triggerHaptic("success");
      setIsFinished(true);
    } finally {
      setFinishing(false);
    }
  };

  const handleReturnToPray = () => {
    triggerHaptic("selection");
    navigation.goBack();
  };

  return (
    <Screen scrollable contentPaddingBottom={spacing.xxl}>
      {/* Calm 3-Step Indicator */}
      {!isFinished ? (
        <View style={styles.stepPillRow}>
          {([1, 2, 3] as const).map((s) => {
            const active = step === s;
            const done = step > s;
            const label =
              s === 1 ? "1. Thank You" : s === 2 ? "2. I'm Sorry" : "3. Please Bless";
            return (
              <Pressable
                key={s}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: active }}
                onPress={() => {
                  triggerHaptic("selection");
                  setStep(s);
                }}
                style={({ pressed }) => [
                  styles.stepPill,
                  {
                    backgroundColor: active
                      ? colors.accentFill
                      : done
                        ? colors.bgTintSuccess
                        : colors.bgSurface,
                    borderColor: active
                      ? colors.accentFill
                      : done
                        ? colors.statusSuccess
                        : colors.borderSubtle,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    type.subhead,
                    {
                      color: active
                        ? colors.onAccentFill
                        : done
                          ? colors.statusSuccess
                          : colors.textPrimary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* ─── PEACEFUL FINISH VIEW ─────────────────────────────────────────── */}
      {isFinished ? (
        <Card variant="tintedGold" padding="lg">
          <View style={styles.finishCol}>
            <View
              style={[
                styles.moonHalo,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.statusGold,
                },
              ]}
            >
              <Moon size={36} color={colors.statusGold} strokeWidth={2} />
            </View>

            <Text style={[type.displayTitle, { color: colors.textPrimary, textAlign: "center" }]}>
              Goodnight, Jesus!
            </Text>

            <Text style={[type.prayerBody, { color: colors.textSecondary, textAlign: "center" }]}>
              Jesus loves you so much, and your Guardian Angel is right beside you all night
              long. Sleep peacefully!
            </Text>

            <Button
              title="Done — Back to Pray"
              variant="primary"
              size="lg"
              fullWidth
              style={styles.kidLargeButton}
              icon={<CheckCircle2 size={20} color={colors.onAccentFill} strokeWidth={2.2} />}
              onPress={handleReturnToPray}
            />
          </View>
        </Card>
      ) : null}

      {/* ─── STEP 1: THANK YOU, JESUS! ────────────────────────────────────── */}
      {!isFinished && step === 1 ? (
        <View style={styles.stepStack}>
          <Card variant="tintedGold" padding="lg">
            <View style={styles.cardHeaderCol}>
              <View style={styles.iconTitleRow}>
                <Sparkles size={24} color={colors.statusGold} strokeWidth={2.2} />
                <Text style={[type.screenTitle, { color: colors.textPrimary }]}>
                  Thank You, Jesus!
                </Text>
              </View>
              <Text style={[type.prayerBody, { color: colors.textSecondary }]}>
                What is one good thing from today you want to thank Jesus for?
              </Text>
            </View>
          </Card>

          <View style={styles.chipGrid}>
            {THANK_YOU_CHIPS.map((chip) => {
              const selected = selectedThanks.includes(chip);
              return (
                <Pressable
                  key={chip}
                  accessibilityRole="checkbox"
                  accessibilityLabel={chip}
                  accessibilityState={{ checked: selected }}
                  onPress={() => toggleThankChip(chip)}
                  style={({ pressed }) => [
                    styles.kidChip,
                    {
                      backgroundColor: selected
                        ? colors.accentFill
                        : colors.bgSurface,
                      borderColor: selected
                        ? colors.accentFill
                        : colors.borderInteractive,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Star
                    size={18}
                    color={selected ? colors.onAccentFill : colors.statusGold}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={[
                      type.bodyStrong,
                      {
                        color: selected ? colors.onAccentFill : colors.textPrimary,
                      },
                    ]}
                  >
                    {chip}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Card variant="default" padding="md">
            <View style={styles.inputCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Or type your own thank-you (optional)
              </Text>
              <TextInput
                value={customThanks}
                onChangeText={setCustomThanks}
                placeholder="Thank You, Jesus, for..."
                placeholderTextColor={colors.textTertiary}
                multiline
                textAlignVertical="top"
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Type what you want to thank Jesus for"
                style={[
                  type.body,
                  styles.kidTextInput,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          </Card>

          <Button
            title="Next: Talk with Jesus"
            variant="primary"
            size="lg"
            fullWidth
            style={styles.kidLargeButton}
            icon={<ChevronRight size={20} color={colors.onAccentFill} strokeWidth={2.2} />}
            onPress={() => {
              triggerHaptic("selection");
              setStep(2);
            }}
          />
        </View>
      ) : null}

      {/* ─── STEP 2: I'M SORRY, JESUS ─────────────────────────────────────── */}
      {!isFinished && step === 2 ? (
        <View style={styles.stepStack}>
          <Card variant="tintedPrimary" padding="lg">
            <View style={styles.cardHeaderCol}>
              <View style={styles.iconTitleRow}>
                <Heart size={24} color={colors.accentPrimary} strokeWidth={2.2} />
                <Text style={[type.screenTitle, { color: colors.textPrimary }]}>
                  I'm Sorry, Jesus
                </Text>
              </View>
              <Text style={[type.prayerBody, { color: colors.textSecondary }]}>
                Is there anything from today you want to say "I'm sorry" to Jesus for? Jesus
                always loves you and helps you try again tomorrow.
              </Text>
            </View>
          </Card>

          <View style={styles.chipGrid}>
            {SORRY_CHIPS.map((chip) => {
              const selected = selectedSorry === chip;
              return (
                <Pressable
                  key={chip}
                  accessibilityRole="radio"
                  accessibilityLabel={chip}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    triggerHaptic("selection");
                    setSelectedSorry((prev) => (prev === chip ? "" : chip));
                    setSavedToPrepList(false);
                  }}
                  style={({ pressed }) => [
                    styles.kidChip,
                    {
                      backgroundColor: selected
                        ? colors.accentFill
                        : colors.bgSurface,
                      borderColor: selected
                        ? colors.accentFill
                        : colors.borderInteractive,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      type.bodyStrong,
                      {
                        color: selected ? colors.onAccentFill : colors.textPrimary,
                      },
                    ]}
                  >
                    {chip}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Card variant="default" padding="md">
            <View style={styles.inputCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Tell Jesus in your own words (optional)
              </Text>
              <TextInput
                value={customSorry}
                onChangeText={(text) => {
                  setCustomSorry(text);
                  setSavedToPrepList(false);
                }}
                placeholder="Jesus, I am sorry for..."
                placeholderTextColor={colors.textTertiary}
                multiline
                textAlignVertical="top"
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Optional note to tell Jesus I am sorry"
                style={[
                  type.body,
                  styles.kidTextInput,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />

              {combinedSorryText.length > 0 ? (
                savedToPrepList ? (
                  <View style={styles.savedRow}>
                    <CheckCircle2 size={20} color={colors.statusSuccess} strokeWidth={2.2} />
                    <Text
                      style={[
                        type.bodyStrong,
                        { color: colors.statusSuccess },
                      ]}
                    >
                      Saved to your Preparation List!
                    </Text>
                  </View>
                ) : (
                  <Button
                    title="Save to My Preparation List"
                    variant="secondary"
                    size="lg"
                    fullWidth
                    loading={savingPrep}
                    style={styles.kidLargeButton}
                    onPress={() => {
                      void handleSaveToPrepList();
                    }}
                  />
                )
              ) : null}
            </View>
          </Card>

          <View style={styles.navRow}>
            <Button
              title="Back"
              variant="secondary"
              size="lg"
              style={[styles.kidLargeButton, styles.navBtn]}
              icon={<ChevronLeft size={20} color={colors.textPrimary} strokeWidth={2.2} />}
              onPress={() => {
                triggerHaptic("selection");
                setStep(1);
              }}
            />
            <Button
              title="Next: Please Bless"
              variant="primary"
              size="lg"
              style={[styles.kidLargeButton, styles.navBtn]}
              icon={<ChevronRight size={20} color={colors.onAccentFill} strokeWidth={2.2} />}
              onPress={() => {
                triggerHaptic("selection");
                setStep(3);
              }}
            />
          </View>
        </View>
      ) : null}

      {/* ─── STEP 3: PLEASE BLESS & GUARDIAN ANGEL PRAYER ─────────────────── */}
      {!isFinished && step === 3 ? (
        <View style={styles.stepStack}>
          <Card variant="tintedSuccess" padding="lg">
            <View style={styles.cardHeaderCol}>
              <View style={styles.iconTitleRow}>
                <Shield size={24} color={colors.statusSuccess} strokeWidth={2.2} />
                <Text style={[type.screenTitle, { color: colors.textPrimary }]}>
                  Please Bless…
                </Text>
              </View>
              <Text style={[type.prayerBody, { color: colors.textSecondary }]}>
                Who would you like to ask Jesus to watch over and bless tonight?
              </Text>
            </View>
          </Card>

          <View style={styles.chipGrid}>
            {BLESS_CHIPS.map((chip) => {
              const selected = selectedBlessings.includes(chip);
              return (
                <Pressable
                  key={chip}
                  accessibilityRole="checkbox"
                  accessibilityLabel={chip}
                  accessibilityState={{ checked: selected }}
                  onPress={() => toggleBlessChip(chip)}
                  style={({ pressed }) => [
                    styles.kidChip,
                    {
                      backgroundColor: selected
                        ? colors.accentFill
                        : colors.bgSurface,
                      borderColor: selected
                        ? colors.accentFill
                        : colors.borderInteractive,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Heart
                    size={16}
                    color={selected ? colors.onAccentFill : colors.accentPrimary}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={[
                      type.bodyStrong,
                      {
                        color: selected ? colors.onAccentFill : colors.textPrimary,
                      },
                    ]}
                  >
                    {chip}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Card variant="default" padding="md">
            <View style={styles.inputCol}>
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                Someone special to pray for (optional)
              </Text>
              <TextInput
                value={customBlessing}
                onChangeText={setCustomBlessing}
                placeholder="Jesus, please bless..."
                placeholderTextColor={colors.textTertiary}
                autoCorrect={false}
                importantForAutofill="no"
                accessibilityLabel="Name someone for Jesus to bless"
                style={[
                  type.body,
                  styles.kidSingleInput,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderInteractive,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          </Card>

          {/* Classic Public Domain Guardian Angel Prayer */}
          <Card variant="tintedGold" padding="lg">
            <View style={styles.cardHeaderCol}>
              <Badge label="Bedtime Prayer" tone="gold" />
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                Guardian Angel Prayer
              </Text>
              <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                {GUARDIAN_ANGEL_PRAYER}
              </Text>
            </View>
          </Card>

          <View style={styles.navRow}>
            <Button
              title="Back"
              variant="secondary"
              size="lg"
              style={[styles.kidLargeButton, styles.backSmallBtn]}
              icon={<ChevronLeft size={20} color={colors.textPrimary} strokeWidth={2.2} />}
              onPress={() => {
                triggerHaptic("selection");
                setStep(2);
              }}
            />
            <Button
              title="Goodnight, Jesus!"
              variant="primary"
              size="lg"
              loading={finishing}
              style={[styles.kidLargeButton, styles.finishWideBtn]}
              icon={<Moon size={20} color={colors.onAccentFill} strokeWidth={2.2} />}
              onPress={() => {
                void handleGoodnightFinish();
              }}
            />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stepPillRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  stepPill: {
    flex: 1,
    minHeight: 56,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  stepStack: {
    gap: spacing.lg,
  },
  cardHeaderCol: {
    gap: spacing.sm,
  },
  iconTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  kidChip: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  inputCol: {
    gap: spacing.md,
  },
  kidSingleInput: {
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  kidTextInput: {
    minHeight: 110,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  kidLargeButton: {
    minHeight: 58,
  },
  savedRow: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  navBtn: {
    flex: 1,
  },
  backSmallBtn: {
    minWidth: 112,
  },
  finishWideBtn: {
    flex: 1,
  },
  finishCol: {
    alignItems: "center",
    gap: spacing.lg,
    paddingVertical: spacing.md,
  },
  moonHalo: {
    width: 78,
    height: 78,
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
