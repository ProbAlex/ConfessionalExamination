import React, { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Moon,
  Shield,
  Sparkles,
  Star,
  Sun,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { useAppStore } from "@/context/AppStoreContext";
import type { PrayStackParamList } from "@/navigation/types";
import { radii, spacing, ThemeProvider, useTheme } from "@/theme";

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

interface KidGoodnightContentProps extends Props {
  isNightMode: boolean;
  onToggleNightMode: () => void;
}

function KidGoodnightExamenContent({
  navigation,
  isNightMode,
  onToggleNightMode,
}: KidGoodnightContentProps) {
  const { colors, type } = useTheme();
  const { addSin, updateSin, saveJournalEntry, triggerHaptic, showToast } =
    useAppStore();

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [step, setStep] = useState<GoodnightStep>(1);
  const [selectedThanks, setSelectedThanks] = useState<string[]>([]);
  const [customThanks, setCustomThanks] = useState<string>("");

  const [selectedSorry, setSelectedSorry] = useState<string>("");
  const [customSorry, setCustomSorry] = useState<string>("");
  const [savedSinId, setSavedSinId] = useState<string | null>(null);
  const [savedToPrepList, setSavedToPrepList] = useState<boolean>(false);
  const [savingPrep, setSavingPrep] = useState<boolean>(false);

  const [selectedBlessings, setSelectedBlessings] = useState<string[]>([]);
  const [customBlessing, setCustomBlessing] = useState<string>("");

  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [finishing, setFinishing] = useState<boolean>(false);

  // Sync native stack header with bedtime dark/OLED mode
  useEffect(() => {
    navigation.setOptions?.({
      headerStyle: { backgroundColor: colors.bgCanvas },
      headerTitleStyle: { color: colors.textPrimary, fontWeight: "600" },
      headerTintColor: colors.accentPrimary,
    });
  }, [navigation, colors.bgCanvas, colors.textPrimary, colors.accentPrimary]);

  // Auto-scroll back to top when switching steps or finishing
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [step, isFinished]);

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

  const handleSaveToConfessionList = async () => {
    if (!combinedSorryText || savingPrep) {
      return;
    }
    setSavingPrep(true);
    try {
      if (savedSinId) {
        await updateSin(savedSinId, {
          description: combinedSorryText,
        });
        setSavedToPrepList(true);
        triggerHaptic("success");
        showToast("Updated in My Confession List");
      } else {
        const created = await addSin({
          category: "Goodnight Examen",
          description: combinedSorryText,
          severity: "venial",
          count: 1,
          phraseStyle: "custom",
        });
        setSavedSinId(created.id);
        setSavedToPrepList(true);
        triggerHaptic("success");
        showToast("Saved gently to My Confession List");
      }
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

      await saveJournalEntry({
        mode: "examen",
        title: "Goodnight Prayer with Jesus",
        sections: {
          gratitude: gratitudeSummary || "Thank You, Jesus, for today.",
          ...(combinedSorryText ? { sorrow: combinedSorryText } : {}),
          petition: blessingSummary || "Please bless everyone I love tonight.",
        },
      });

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
    <Screen scrollable scrollRef={scrollRef} contentPaddingBottom={spacing.xxl}>
      <StatusBar style={colors.scheme === "dark" ? "light" : "dark"} />

      {/* Subtle Top Bedtime Night-Mode Corner Toggle */}
      <View style={styles.topUtilityRow}>
        <Text style={[type.caption, { color: colors.textTertiary }]}>
          {isNightMode ? "Bedtime Night Mode" : "Bedtime Prayer"}
        </Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={
            isNightMode
              ? "Turn off bedtime dark night mode"
              : "Turn on bedtime dark night mode"
          }
          accessibilityState={{ checked: isNightMode }}
          onPress={() => {
            triggerHaptic("selection");
            onToggleNightMode();
          }}
          style={({ pressed }) => [
            styles.nightToggleBtn,
            {
              backgroundColor: isNightMode
                ? colors.bgTintGold
                : colors.bgSurface,
              borderColor: isNightMode
                ? colors.statusGold
                : colors.borderSubtle,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          {isNightMode ? (
            <Sun size={18} color={colors.statusGold} strokeWidth={2.2} />
          ) : (
            <Moon size={18} color={colors.accentPrimary} strokeWidth={2.2} />
          )}
          <Text
            style={[
              type.subhead,
              {
                color: isNightMode ? colors.statusGold : colors.textPrimary,
                fontWeight: "700",
              },
            ]}
          >
            {isNightMode ? "Light" : "Night"}
          </Text>
        </Pressable>
      </View>

      {/* Calm 3-Step Indicator */}
      {!isFinished ? (
        <View style={styles.stepPillRow}>
          {([1, 2, 3] as const).map((s) => {
            const active = step === s;
            const done = step > s;
            const label =
              s === 1 ? "1. Thanks" : s === 2 ? "2. Sorry" : "3. Bless";
            const a11yLabel =
              s === 1
                ? "Step 1: Thank You, Jesus"
                : s === 2
                  ? "Step 2: I'm Sorry, Jesus"
                  : "Step 3: Please Bless";
            return (
              <Pressable
                key={s}
                accessibilityRole="tab"
                accessibilityLabel={a11yLabel}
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
                  numberOfLines={1}
                  style={[
                    type.subhead,
                    styles.stepPillText,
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
            iconPosition="right"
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
                      Saved to My Confession List!
                    </Text>
                  </View>
                ) : (
                  <Button
                    title={
                      savedSinId
                        ? "Update My Confession List"
                        : "Save to My Confession List"
                    }
                    variant="secondary"
                    size="lg"
                    fullWidth
                    loading={savingPrep}
                    style={styles.kidLargeButton}
                    onPress={() => {
                      void handleSaveToConfessionList();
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
              style={[styles.kidLargeButton, styles.backSmallBtn]}
              icon={<ChevronLeft size={20} color={colors.textPrimary} strokeWidth={2.2} />}
              onPress={() => {
                triggerHaptic("selection");
                setStep(1);
              }}
            />
            <Button
              title="Next: Bless"
              variant="primary"
              size="lg"
              style={[styles.kidLargeButton, styles.finishWideBtn]}
              icon={<ChevronRight size={20} color={colors.onAccentFill} strokeWidth={2.2} />}
              iconPosition="right"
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

export function KidGoodnightExamenScreen(props: Props) {
  const { settings } = useAppStore();
  const { hasSerifFont } = useTheme();
  const [isNightMode, setIsNightMode] = useState<boolean>(false);

  return (
    <ThemeProvider
      themeMode={settings.themeMode}
      readingScale={settings.readingScale}
      hasSerifFont={hasSerifFont}
      forceOled={isNightMode}
    >
      <KidGoodnightExamenContent
        {...props}
        isNightMode={isNightMode}
        onToggleNightMode={() => setIsNightMode((prev) => !prev)}
      />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  topUtilityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  nightToggleBtn: {
    minHeight: 56,
    minWidth: 56,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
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
  stepPillText: {
    textAlign: "center",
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
    minWidth: 100,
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
