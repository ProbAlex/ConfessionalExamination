import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { subDays } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Heart,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { BrandEmblem } from "@/components/BrandEmblem";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { useAppStore } from "@/context/AppStoreContext";
import type { RootStackParamList } from "@/navigation/types";
import { requestNotificationPermissionsOnOptIn } from "@/services/notifications";
import { authenticateUser, getBiometricCapability } from "@/services/security";
import { layout, radii, spacing, useTheme } from "@/theme";
import {
  RITE_LIST,
  SPIRITUALITY_LIST,
  SPIRITUALITY_OVERLAYS,
  getRiteProfile,
} from "@/traditions";
import type {
  ConfessionCadenceDays,
  LiturgicalRiteId,
  SpiritualityId,
  VocationPackId,
} from "@/types";

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

type StepNumber = 1 | 2 | 3;

interface VocationChoice {
  id: Exclude<VocationPackId, "general" | "children">;
  label: string;
}

const VOCATION_CHOICES: readonly VocationChoice[] = [
  { id: "single", label: "Single" },
  { id: "married", label: "Married" },
  { id: "parent", label: "Parent" },
  { id: "teen_student", label: "Teen / Student" },
  { id: "clergy_religious", label: "Clergy / Religious" },
];

type BaselineKey = "week" | "two_weeks" | "month" | "three_months" | "unset";

interface BaselineOption {
  key: BaselineKey;
  label: string;
  daysAgo: number | null;
}

const BASELINE_OPTIONS: readonly BaselineOption[] = [
  { key: "week", label: "This week", daysAgo: 3 },
  { key: "two_weeks", label: "About 2 weeks ago", daysAgo: 14 },
  { key: "month", label: "About 1 month ago", daysAgo: 30 },
  { key: "three_months", label: "Over 3 months ago", daysAgo: 100 },
  { key: "unset", label: "Not sure / First time", daysAgo: null },
];

function toConfessionCadence(days: number): ConfessionCadenceDays {
  if (days <= 14) {
    return 14;
  }
  if (days <= 30) {
    return 30;
  }
  if (days <= 45) {
    return 45;
  }
  if (days <= 60) {
    return 60;
  }
  return 365;
}

export function OnboardingScreen(_props: Props) {
  const { colors, type } = useTheme();
  const {
    settings,
    updateSettings,
    setLastConfessionDate,
    triggerHaptic,
  } = useAppStore();

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const [step, setStep] = useState<StepNumber>(1);
  const [appLockEnabled, setAppLockEnabled] = useState(settings.appLockEnabled);
  const [biometricLabel, setBiometricLabel] = useState(
    Platform.OS === "ios" ? "Face ID / Passcode" : "Biometrics / Passcode",
  );
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [appLockNotice, setAppLockNotice] = useState<string | null>(null);

  const [riteId, setRiteId] = useState<LiturgicalRiteId>(
    settings.riteId ?? "roman_ordinary",
  );
  const [spiritualityId, setSpiritualityId] = useState<SpiritualityId>(
    settings.spiritualityId ?? "ignatian",
  );
  const [hasPickedSpirituality, setHasPickedSpirituality] = useState(false);
  const [charismExpanded, setCharismExpanded] = useState(false);

  const [selectedVocations, setSelectedVocations] = useState<
    Array<Exclude<VocationPackId, "general" | "children">>
  >([]);
  const [kidModeEnabled, setKidModeEnabled] = useState(settings.kidModeEnabled);

  const [baseline, setBaseline] = useState<BaselineKey>("unset");
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);

  const selectedRite = useMemo(() => getRiteProfile(riteId), [riteId]);
  const selectedSpirituality = useMemo(
    () => SPIRITUALITY_OVERLAYS[spiritualityId] ?? SPIRITUALITY_OVERLAYS.ignatian,
    [spiritualityId],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  useEffect(() => {
    let active = true;
    void getBiometricCapability().then((cap) => {
      if (active) {
        setBiometricAvailable(cap.available);
        setBiometricLabel(cap.label);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleAppLock = async (nextValue: boolean) => {
    setAppLockNotice(null);
    if (!nextValue) {
      triggerHaptic("selection");
      setAppLockEnabled(false);
      return;
    }

    const cap = await getBiometricCapability();
    if (!cap.available) {
      setBiometricAvailable(false);
      setAppLockNotice(
        Platform.OS === "web"
          ? "Biometric App Lock is available on mobile devices."
          : "Enable biometrics or a device passcode in system settings first.",
      );
      setAppLockEnabled(false);
      return;
    }

    const auth = await authenticateUser("Verify to enable App Lock");
    if (auth.success) {
      triggerHaptic("success");
      setAppLockEnabled(true);
    } else {
      setAppLockNotice("Verification cancelled — App Lock remains off.");
      setAppLockEnabled(false);
    }
  };

  const handleSelectRite = (nextRiteId: LiturgicalRiteId) => {
    triggerHaptic("selection");
    setRiteId(nextRiteId);
    if (!hasPickedSpirituality) {
      const nextRite = getRiteProfile(nextRiteId);
      setSpiritualityId(nextRite.defaultSpiritualityId);
    }
  };

  const handleSelectSpirituality = (nextId: SpiritualityId) => {
    triggerHaptic("selection");
    setHasPickedSpirituality(true);
    setSpiritualityId(nextId);
  };

  const handleToggleVocation = (
    vocationId: Exclude<VocationPackId, "general" | "children">,
  ) => {
    triggerHaptic("selection");
    setSelectedVocations((prev) =>
      prev.includes(vocationId)
        ? prev.filter((item) => item !== vocationId)
        : [...prev, vocationId],
    );
  };

  const handleToggleReminders = async (nextValue: boolean) => {
    setReminderNotice(null);
    if (!nextValue) {
      triggerHaptic("selection");
      setRemindersEnabled(false);
      return;
    }

    const granted = await requestNotificationPermissionsOnOptIn();
    if (granted) {
      triggerHaptic("success");
      setRemindersEnabled(true);
    } else {
      setRemindersEnabled(false);
      setReminderNotice(
        Platform.OS === "web"
          ? "Local reminders are available on iOS and Android."
          : "Notification permission was not granted. You can enable reminders later in Settings.",
      );
    }
  };

  const handleComplete = async () => {
    if (isFinishing) {
      return;
    }
    setIsFinishing(true);

    try {
      const rite = getRiteProfile(riteId);
      const chosenBaseline = BASELINE_OPTIONS.find((item) => item.key === baseline);
      const computedDateIso =
        chosenBaseline && chosenBaseline.daysAgo !== null
          ? subDays(new Date(), chosenBaseline.daysAgo).toISOString()
          : null;

      if (computedDateIso) {
        await setLastConfessionDate(computedDateIso);
      }

      const enabledVocations: VocationPackId[] = kidModeEnabled
        ? ["children"]
        : ["general", ...selectedVocations];

      const actOfContritionId = kidModeEnabled
        ? "catholic_contrition_children"
        : rite.defaultActOfContritionId;

      await updateSettings({
        hasCompletedOnboarding: true,
        communion: "catholic",
        tradition: "catholic",
        riteId,
        spiritualityId,
        calendarConfig: { ...rite.defaultCalendarConfig },
        riteVariantId: rite.defaultRiteVariantId,
        actOfContritionId,
        enabledVocations,
        kidModeEnabled,
        showIndulgences: rite.features.defaultShowIndulgences,
        eucharisticFastDurationMinutes: rite.defaultEucharisticFastMinutes,
        useTraditional15MysteryRosary: riteId === "roman_1962",
        showLeoninePrayers1962: riteId === "roman_1962",
        appLockEnabled,
        confessionCadenceDays: toConfessionCadence(rite.recommendedCadenceDays),
        confessionReminderEnabled: kidModeEnabled ? false : remindersEnabled,
        dailyExamenReminder: remindersEnabled,
        discreetNotifications: true,
      });

      triggerHaptic("success");
    } finally {
      setIsFinishing(false);
    }
  };

  const handleNext = () => {
    triggerHaptic("selection");
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else {
      void handleComplete();
    }
  };

  const handleBack = () => {
    triggerHaptic("selection");
    if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      setStep(2);
    }
  };

  const headerBar = (
    <View style={styles.topChrome}>
      <View style={styles.stepRow}>
        <Text style={[type.caption, { color: colors.textSecondary }]}>
          Step {step} of 3
        </Text>
        {step < 3 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              step === 1
                ? "Skip setup and use Roman Rite defaults"
                : "Finish setup with current selections"
            }
            accessibilityState={{ disabled: isFinishing }}
            disabled={isFinishing}
            onPress={() => {
              void handleComplete();
            }}
            style={({ pressed }) => [
              styles.skipBtn,
              { opacity: isFinishing ? 0.45 : pressed ? 0.72 : 1 },
            ]}
          >
            <Text
              style={[
                type.subhead,
                { color: colors.accentPrimary, fontWeight: "600" },
              ]}
            >
              {step === 1 ? "Skip Setup" : "Finish Now"}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: 3, now: step }}
        style={[styles.progressTrack, { backgroundColor: colors.bgSurfaceSubtle }]}
      >
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: colors.accentFill,
              width: step === 1 ? "33.3%" : step === 2 ? "66.6%" : "100%",
            },
          ]}
        />
      </View>
    </View>
  );

  const footerBar = (
    <View
      style={[
        styles.footerBar,
        {
          borderTopColor: colors.borderSubtle,
          backgroundColor: colors.bgCanvas,
        },
      ]}
    >
      {step > 1 ? (
        <Button
          title="Back"
          variant="secondary"
          onPress={handleBack}
          disabled={isFinishing}
          icon={
            <ArrowLeft size={18} color={colors.textPrimary} strokeWidth={2.2} />
          }
          style={styles.backBtn}
        />
      ) : null}

      <Button
        title={step === 3 ? "Finish Setup" : "Continue"}
        variant="primary"
        loading={isFinishing}
        onPress={handleNext}
        icon={
          step === 3 ? (
            <Check size={18} color={colors.onAccentFill} strokeWidth={2.4} />
          ) : (
            <ArrowRight
              size={18}
              color={colors.onAccentFill}
              strokeWidth={2.2}
            />
          )
        }
        style={styles.nextBtn}
      />
    </View>
  );

  return (
    <Screen
      scrollRef={scrollRef}
      edges={["top", "bottom", "left", "right"]}
      header={headerBar}
      footer={footerBar}
      contentPaddingBottom={spacing.xl}
    >
      {step === 1 ? (
        <View style={styles.stepContent}>
          <View style={styles.welcomeHero}>
            <BrandEmblem size={92} />
            <Text
              accessibilityRole="header"
              style={[
                type.displayTitle,
                styles.centeredText,
                { color: colors.textPrimary },
              ]}
            >
              Confessitron
            </Text>
            <Text
              style={[
                type.body,
                styles.centeredText,
                { color: colors.textSecondary },
              ]}
            >
              A quiet Catholic companion for examining your conscience,
              preparing for the Sacrament of Reconciliation, praying with the
              Church, and walking in grace.
            </Text>
          </View>

          <Card variant="tintedPrimary" padding="md">
            <View style={styles.rowStart}>
              <ShieldCheck
                size={22}
                color={colors.accentPrimary}
                strokeWidth={2}
                style={styles.iconTop}
              />
              <View style={styles.flexCol}>
                <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                  Private by Design
                </Text>
                <Text style={[type.body, { color: colors.textSecondary }]}>
                  Everything stays strictly on this device. No account. No
                  cloud. No tracking.
                </Text>
              </View>
            </View>
          </Card>

          <Card variant="default" padding="md">
            <View style={styles.toggleRow}>
              <View style={styles.toggleTextCol}>
                <View style={styles.inlineTitleRow}>
                  <Lock
                    size={18}
                    color={colors.accentPrimary}
                    strokeWidth={2.2}
                  />
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    App Lock ({biometricLabel})
                  </Text>
                </View>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {biometricAvailable
                    ? "Require authentication when opening or returning to Confessitron."
                    : "Optional biometric or device passcode protection on mobile devices."}
                </Text>
              </View>

              <Switch
                value={appLockEnabled}
                onValueChange={(val) => {
                  void handleToggleAppLock(val);
                }}
                trackColor={{
                  false: colors.borderInteractive,
                  true: colors.accentFill,
                }}
                thumbColor={
                  Platform.OS === "ios" ? undefined : colors.onAccentFill
                }
                ios_backgroundColor={colors.bgSurfaceSubtle}
                accessibilityLabel={`Enable App Lock with ${biometricLabel}`}
              />
            </View>

            {appLockNotice ? (
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  type.caption,
                  styles.noticeText,
                  { color: colors.statusWarning },
                ]}
              >
                {appLockNotice}
              </Text>
            ) : null}
          </Card>

          <Text
            style={[
              type.caption,
              styles.disclaimerText,
              { color: colors.textTertiary },
            ]}
          >
            Catholic Pastoral Notice: Confessitron is a private reflection and
            preparation companion grounded in the Catechism of the Catholic
            Church. It does not replace sacramental absolution from a Catholic
            priest, spiritual direction, or professional care.
          </Text>
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.stepContent}>
          <View style={styles.stepHeader}>
            <Text
              accessibilityRole="header"
              style={[type.screenTitle, { color: colors.textPrimary }]}
            >
              Catholic Rite &amp; Spirituality
            </Text>
            <Text style={[type.body, { color: colors.textSecondary }]}>
              Choose your Catholic liturgical rite (Latin or Eastern Catholic
              sui iuris) and optional spiritual charism. You can change these
              anytime in Settings.
            </Text>
          </View>

          {/* Catholic Rite Picker (6 authentic Catholic rites) */}
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Catholic liturgical rite"
            style={styles.riteList}
          >
            {RITE_LIST.map((item) => {
              const isSelected = riteId === item.id;
              const codeLabel =
                item.canonicalCode === "cic_1983" ? "CIC 1983" : "CCEO 1990";
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="radio"
                  accessibilityLabel={`${item.name}. ${codeLabel}. ${item.subtitle}`}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => handleSelectRite(item.id)}
                  style={({ pressed }) => [
                    styles.riteCard,
                    !isSelected && styles.riteCardCompact,
                    {
                      backgroundColor: isSelected
                        ? colors.bgTintPrimary
                        : colors.bgSurface,
                      borderColor: isSelected
                        ? colors.accentPrimary
                        : colors.borderSubtle,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={styles.riteCardTop}>
                    <View style={styles.flexCol}>
                      <View style={styles.riteTitleRow}>
                        <Text
                          numberOfLines={isSelected ? undefined : 1}
                          style={[
                            isSelected ? type.cardTitle : type.bodyStrong,
                            styles.riteNameText,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {item.name}
                        </Text>
                        <Badge
                          label={codeLabel}
                          tone={
                            item.canonicalCode === "cic_1983"
                              ? "primary"
                              : "gold"
                          }
                        />
                      </View>
                      <Text
                        numberOfLines={isSelected ? undefined : 1}
                        style={[type.caption, { color: colors.accentPrimary }]}
                      >
                        {item.subtitle}
                      </Text>
                    </View>
                    {isSelected ? (
                      <CheckCircle2
                        size={22}
                        color={colors.accentPrimary}
                        strokeWidth={2.2}
                      />
                    ) : null}
                  </View>

                  {isSelected ? (
                    <Text
                      style={[type.subhead, { color: colors.textSecondary }]}
                    >
                      {item.description}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {/* Optional Spiritual Tradition / Charism (Collapsible horizontal chips) */}
          <Card variant="default" padding="md">
            <View style={styles.charismCardStack}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Spiritual Tradition or Charism. Currently ${selectedSpirituality.name}`}
                accessibilityState={{ expanded: charismExpanded }}
                onPress={() => {
                  triggerHaptic("selection");
                  setCharismExpanded((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.charismHeaderRow,
                  { opacity: pressed ? 0.75 : 1 },
                ]}
              >
                <View style={styles.flexCol}>
                  <Text
                    style={[type.sectionHeader, { color: colors.textSecondary }]}
                  >
                    Spiritual Tradition / Charism (Optional)
                  </Text>
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {selectedSpirituality.name}
                  </Text>
                </View>
                {charismExpanded ? (
                  <ChevronUp
                    size={20}
                    color={colors.textSecondary}
                    strokeWidth={2}
                  />
                ) : (
                  <ChevronDown
                    size={20}
                    color={colors.textSecondary}
                    strokeWidth={2}
                  />
                )}
              </Pressable>

              {charismExpanded ? (
                <View style={styles.charismBody}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalChipRow}
                  >
                    {SPIRITUALITY_LIST.map((charism) => {
                      const isSelected = spiritualityId === charism.id;
                      return (
                        <Pressable
                          key={charism.id}
                          accessibilityRole="radio"
                          accessibilityLabel={`${charism.name}. ${charism.subtitle}`}
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => handleSelectSpirituality(charism.id)}
                          style={({ pressed }) => [
                            styles.vocationChip,
                            {
                              backgroundColor: isSelected
                                ? colors.accentFill
                                : colors.bgSurfaceSubtle,
                              borderColor: isSelected
                                ? colors.accentFill
                                : colors.borderSubtle,
                              opacity: pressed ? 0.78 : 1,
                            },
                          ]}
                        >
                          {isSelected ? (
                            <Check
                              size={15}
                              color={colors.onAccentFill}
                              strokeWidth={2.5}
                            />
                          ) : null}
                          <Text
                            style={[
                              type.subhead,
                              {
                                color: isSelected
                                  ? colors.onAccentFill
                                  : colors.textPrimary,
                                fontWeight: isSelected ? "600" : "500",
                              },
                            ]}
                          >
                            {charism.shortName}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  <Text style={[type.caption, { color: colors.textSecondary }]}>
                    {selectedSpirituality.founderOrSource} ·{" "}
                    {selectedSpirituality.subtitle}
                  </Text>
                </View>
              ) : null}
            </View>
          </Card>

          <Card variant="tintedGold" padding="md">
            <View style={styles.toggleRow}>
              <View style={styles.toggleTextCol}>
                <View style={styles.inlineTitleRow}>
                  <Sparkles
                    size={18}
                    color={colors.statusGold}
                    strokeWidth={2.2}
                  />
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    Children / First Confession Mode
                  </Text>
                </View>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Gentle language for ages 7–12 on tablets and phones, hiding
                  adult examination topics.
                </Text>
              </View>

              <Switch
                value={kidModeEnabled}
                onValueChange={(val) => {
                  triggerHaptic("selection");
                  setKidModeEnabled(val);
                }}
                trackColor={{
                  false: colors.borderInteractive,
                  true: colors.statusGold,
                }}
                thumbColor={
                  Platform.OS === "ios" ? undefined : colors.onAccentFill
                }
                ios_backgroundColor={colors.bgSurfaceSubtle}
                accessibilityLabel="Enable Children and First Confession Mode"
              />
            </View>
          </Card>

          {!kidModeEnabled ? (
            <View style={styles.vocationBlock}>
              <View style={styles.vocationHeader}>
                <Text
                  accessibilityRole="header"
                  style={[type.sectionHeader, { color: colors.textSecondary }]}
                >
                  State of Life (Optional)
                </Text>
                <Text style={[type.caption, { color: colors.textTertiary }]}>
                  Adds tailored Catholic examination questions
                </Text>
              </View>

              <View style={styles.chipWrap}>
                {VOCATION_CHOICES.map((choice) => {
                  const isSelected = selectedVocations.includes(choice.id);
                  return (
                    <Pressable
                      key={choice.id}
                      accessibilityRole="checkbox"
                      accessibilityLabel={choice.label}
                      accessibilityState={{ checked: isSelected }}
                      onPress={() => handleToggleVocation(choice.id)}
                      style={({ pressed }) => [
                        styles.vocationChip,
                        {
                          backgroundColor: isSelected
                            ? colors.accentFill
                            : colors.bgSurface,
                          borderColor: isSelected
                            ? colors.accentFill
                            : colors.borderInteractive,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      {isSelected ? (
                        <Check
                          size={15}
                          color={colors.onAccentFill}
                          strokeWidth={2.5}
                        />
                      ) : null}
                      <Text
                        style={[
                          type.subhead,
                          {
                            color: isSelected
                              ? colors.onAccentFill
                              : colors.textPrimary,
                            fontWeight: isSelected ? "600" : "500",
                          },
                        ]}
                      >
                        {choice.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </View>
      ) : null}

      {step === 3 ? (
        <View style={styles.stepContent}>
          <View style={styles.stepHeader}>
            <Text
              accessibilityRole="header"
              style={[type.screenTitle, { color: colors.textPrimary }]}
            >
              {kidModeEnabled
                ? "First Confession & Goodnight Examen"
                : "Baseline & Gentle Reminders"}
            </Text>
            <Text style={[type.body, { color: colors.textSecondary }]}>
              {kidModeEnabled
                ? "Choose an approximate starting point if your child has already made their First Confession, or select Not sure / First time to prepare together."
                : "Set an approximate starting point so Booth Mode can help you open your confession effortlessly."}
            </Text>
          </View>

          <View style={styles.vocationBlock}>
            <Text
              accessibilityRole="header"
              style={[type.sectionHeader, { color: colors.textSecondary }]}
            >
              When was your last confession?
            </Text>

            <View style={styles.baselineList}>
              {BASELINE_OPTIONS.map((option) => {
                const isSelected = baseline === option.key;
                return (
                  <Pressable
                    key={option.key}
                    accessibilityRole="radio"
                    accessibilityLabel={option.label}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      triggerHaptic("selection");
                      setBaseline(option.key);
                    }}
                    style={({ pressed }) => [
                      styles.baselineRow,
                      {
                        backgroundColor: isSelected
                          ? colors.bgTintPrimary
                          : colors.bgSurface,
                        borderColor: isSelected
                          ? colors.accentPrimary
                          : colors.borderSubtle,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        isSelected ? type.bodyStrong : type.body,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {option.label}
                    </Text>

                    {isSelected ? (
                      <CheckCircle2
                        size={20}
                        color={colors.accentPrimary}
                        strokeWidth={2.2}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Card variant="default" padding="md">
            <View style={styles.toggleRow}>
              <View style={styles.toggleTextCol}>
                <View style={styles.inlineTitleRow}>
                  <Bell
                    size={18}
                    color={colors.accentPrimary}
                    strokeWidth={2.2}
                  />
                  <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                    {kidModeEnabled
                      ? "Enable Goodnight Examen Reminder"
                      : "Enable Discreet Reminders"}
                  </Text>
                </View>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {kidModeEnabled
                    ? "Sends a calm nightly prompt for a short Goodnight Examen together. Adult confession cadence alerts remain paused in Kid Mode."
                    : "Never shows sin details on your lock screen — only calm, neutral prompts for evening reflection and regular confession."}
                </Text>
              </View>

              <Switch
                value={remindersEnabled}
                onValueChange={(val) => {
                  void handleToggleReminders(val);
                }}
                trackColor={{
                  false: colors.borderInteractive,
                  true: colors.accentFill,
                }}
                thumbColor={
                  Platform.OS === "ios" ? undefined : colors.onAccentFill
                }
                ios_backgroundColor={colors.bgSurfaceSubtle}
                accessibilityLabel={
                  kidModeEnabled
                    ? "Enable Goodnight Examen Reminder"
                    : "Enable Discreet Reminders"
                }
              />
            </View>

            {reminderNotice ? (
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  type.caption,
                  styles.noticeText,
                  { color: colors.statusWarning },
                ]}
              >
                {reminderNotice}
              </Text>
            ) : null}
          </Card>

          <Card variant="subtle" padding="md">
            <View style={styles.rowStart}>
              <Heart
                size={18}
                color={colors.accentPrimary}
                strokeWidth={2}
                style={styles.iconTop}
              />
              <View style={styles.flexCol}>
                <View style={styles.summaryBadges}>
                  <Badge label={selectedRite.shortName} tone="primary" />
                  <Badge
                    label={selectedSpirituality.shortName}
                    tone="neutral"
                  />
                  {kidModeEnabled ? <Badge label="Kid Mode" tone="gold" /> : null}
                  {appLockEnabled ? (
                    <Badge label="App Lock On" tone="success" />
                  ) : null}
                </View>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  {kidModeEnabled
                    ? "Kid Mode is ready. After setup, you can add a 4-digit Parent PIN in Settings to protect family controls, or adjust your Catholic rite and themes anytime."
                    : "Everything is ready. You can adjust your Catholic rite, charism, liturgical calendar, prayers, themes, and privacy controls anytime in Settings."}
                </Text>
              </View>
            </View>
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topChrome: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  skipBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  skipPlaceholder: {
    minHeight: layout.minTouchTarget,
  },
  progressTrack: {
    height: 4,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radii.pill,
  },
  stepContent: {
    gap: spacing.lg,
  },
  welcomeHero: {
    alignItems: "center",
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  centeredText: {
    textAlign: "center",
  },
  stepHeader: {
    gap: spacing.xs,
  },
  rowStart: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  iconTop: {
    marginTop: 2,
    flexShrink: 0,
  },
  flexCol: {
    flex: 1,
    gap: spacing.xs,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  toggleTextCol: {
    flex: 1,
    gap: spacing.xs,
  },
  inlineTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  noticeText: {
    marginTop: spacing.sm,
  },
  disclaimerText: {
    textAlign: "center",
    paddingHorizontal: spacing.sm,
  },
  riteList: {
    gap: spacing.sm,
  },
  riteCard: {
    minHeight: layout.minTouchTarget,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1.5,
    gap: spacing.xs,
  },
  riteCardCompact: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: 2,
  },
  riteCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  riteTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  riteNameText: {
    flexShrink: 1,
  },
  charismCardStack: {
    gap: spacing.sm,
  },
  charismHeaderRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  charismBody: {
    gap: spacing.sm,
  },
  horizontalChipRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  vocationBlock: {
    gap: spacing.sm,
  },
  vocationHeader: {
    gap: 2,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  vocationChip: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  baselineList: {
    gap: spacing.sm,
  },
  baselineRow: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1.5,
  },
  summaryBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  footerBar: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
  },
  backBtn: {
    flex: 1,
  },
  nextBtn: {
    flex: 2,
  },
});
