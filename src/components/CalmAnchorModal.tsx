import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  Pause,
  Play,
  Shield,
  Sparkles,
  Wind,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { useAppStore, useEffectiveProfile } from "@/context/AppStoreContext";
import { useSanctuaryMode } from "@/hooks/useSanctuaryMode";
import { getCalmAnchorContent } from "@/liturgy/devotions";
import type { RootStackParamList } from "@/navigation/types";
import { layout, radii, spacing, useTheme } from "@/theme";

type Props = NativeStackScreenProps<RootStackParamList, "CalmAnchor">;

interface BreathPhase {
  id: "inhale" | "hold" | "exhale";
  label: string;
  kidLabel: string;
  durationSec: number;
  targetScale: number;
}

const ADULT_PHASES: readonly BreathPhase[] = [
  { id: "inhale", label: "Inhale slowly", kidLabel: "Breathe in", durationSec: 4, targetScale: 1 },
  { id: "hold", label: "Hold gently", kidLabel: "Rest quietly", durationSec: 4, targetScale: 1 },
  { id: "exhale", label: "Exhale slowly", kidLabel: "Breathe out", durationSec: 6, targetScale: 0.72 },
];

const KID_PHASES: readonly BreathPhase[] = [
  { id: "inhale", label: "Inhale slowly", kidLabel: "Smell the flower...", durationSec: 4, targetScale: 1 },
  { id: "exhale", label: "Exhale slowly", kidLabel: "Blow out the candle...", durationSec: 4, targetScale: 0.74 },
];

export function CalmAnchorModal({ navigation }: Props) {
  const { colors, type } = useTheme();
  const effectiveProfile = useEffectiveProfile();
  const {
    settings,
    temptationLogs,
    logTemptationWithUndo,
    deleteTemptationWithUndo,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const { reduceMotionEnabled } = useSanctuaryMode({
    tag: "calm-anchor",
    keepAwake: true,
    autoDim: false,
    initialOled: false,
  });

  const isKidMode = settings.kidModeEnabled;

  const content = useMemo(
    () => getCalmAnchorContent(settings.riteId, isKidMode),
    [settings.riteId, isKidMode],
  );

  const phases = isKidMode ? KID_PHASES : ADULT_PHASES;

  const [isBreathingActive, setIsBreathingActive] = useState(true);
  const [breathState, setBreathState] = useState(() => ({
    phaseIndex: 0,
    secondsLeft: phases[0].durationSec,
    completedCycles: 0,
  }));
  const [kidBreathsDone, setKidBreathsDone] = useState(0);
  const [expandedPrayerId, setExpandedPrayerId] = useState<string | null>(
    content.prayers[0]?.id ?? null,
  );
  const [loggedTemptationId, setLoggedTemptationId] = useState<string | null>(
    null,
  );

  const breathScale = useSharedValue(0.74);

  const currentPhase = phases[breathState.phaseIndex % phases.length] ?? phases[0];
  const secondsLeft = breathState.secondsLeft;
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  const isMomentLogged = Boolean(
    loggedTemptationId &&
      temptationLogs.some((item) => item.id === loggedTemptationId),
  );

  // If the user undoes the temptation log via toast, clear local tracking cleanly.
  useEffect(() => {
    if (
      loggedTemptationId &&
      !temptationLogs.some((item) => item.id === loggedTemptationId)
    ) {
      setLoggedTemptationId(null);
    }
  }, [loggedTemptationId, temptationLogs]);

  // Reset breathing state cleanly if Kid Mode toggles while mounted
  useEffect(() => {
    setBreathState({
      phaseIndex: 0,
      secondsLeft: phases[0].durationSec,
      completedCycles: 0,
    });
  }, [phases]);

  // Reset expanded prayer when content changes
  useEffect(() => {
    setExpandedPrayerId(content.prayers[0]?.id ?? null);
  }, [content.prayers]);

  // Smooth breathing scale animation (disabled immediately when Reduce Motion is enabled).
  // Uses remaining secondsLeft on resume so mid-phase resume completes cleanly in sync.
  useEffect(() => {
    if (reduceMotionEnabled || !isBreathingActive) {
      cancelAnimation(breathScale);
      if (reduceMotionEnabled) {
        breathScale.value = 0.88;
      }
      return;
    }

    const remainingMs = Math.max(300, secondsLeftRef.current * 1000);
    breathScale.value = withTiming(currentPhase.targetScale, {
      duration: remainingMs,
      easing: Easing.inOut(Easing.sin),
    });

    return () => {
      cancelAnimation(breathScale);
    };
  }, [breathScale, currentPhase, isBreathingActive, reduceMotionEnabled]);

  // Stable 1-second phase timer (single pure state transition)
  useEffect(() => {
    if (reduceMotionEnabled || !isBreathingActive) {
      return;
    }

    const timer = setInterval(() => {
      setBreathState((prev) => {
        if (prev.secondsLeft > 1) {
          return {
            ...prev,
            secondsLeft: prev.secondsLeft - 1,
          };
        }
        const nextIdx = (prev.phaseIndex + 1) % phases.length;
        return {
          phaseIndex: nextIdx,
          secondsLeft: phases[nextIdx].durationSec,
          completedCycles:
            nextIdx === 0 ? prev.completedCycles + 1 : prev.completedCycles,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isBreathingActive, phases, reduceMotionEnabled]);

  const orbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathScale.value }],
  }));

  const handleLogTemptation = async () => {
    if (isMomentLogged) {
      return;
    }
    triggerHaptic("light");
    const created = await logTemptationWithUndo("Paused in Calm Anchor");
    setLoggedTemptationId(created.id);
  };

  const handleUndoLoggedTemptation = async () => {
    if (!loggedTemptationId) {
      return;
    }
    const idToRemove = loggedTemptationId;
    triggerHaptic("selection");
    setLoggedTemptationId(null);
    await deleteTemptationWithUndo(idToRemove);
  };

  const handlePrayCompanion = () => {
    triggerHaptic("light");
    const targetMode = isKidMode
      ? "kid_decade"
      : effectiveProfile.features.supportsChotkiDefault
        ? "chotki"
        : "rosary";

    navigation.navigate(
      "MainTabs",
      {
        screen: "PrayTab",
        params: {
          screen: "PrayerCompanion",
          params: { initialMode: targetMode },
          initial: false,
        },
      },
      { pop: true },
    );
  };

  const handleReturnInPeace = () => {
    triggerHaptic("selection");
    navigation.goBack();
  };

  const handleKidBreathTap = () => {
    triggerHaptic("light");
    setKidBreathsDone((prev) => {
      const next = prev >= 3 ? 0 : prev + 1;
      if (next === 3) {
        showToast("Great job taking 3 calm breaths with Jesus!");
      }
      return next;
    });
  };

  return (
    <Screen
      edges={["top", "left", "right", "bottom"]}
      contentPaddingBottom={spacing.xxl}
    >
      {/* Modal Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          <Badge
            label={isKidMode ? "Peaceful Pause" : "Calm Anchor"}
            tone={isKidMode ? "gold" : "primary"}
            icon={
              isKidMode ? (
                <Sparkles size={13} color={colors.statusGold} strokeWidth={2.2} />
              ) : (
                <Shield size={13} color={colors.accentPrimary} strokeWidth={2.2} />
              )
            }
          />
          <Text
            accessibilityRole="header"
            style={[type.screenTitle, { color: colors.textPrimary }]}
          >
            {isKidMode ? "Calm Down & Talk to Jesus" : "Rest in God's Peace"}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close Calm Anchor"
          onPress={handleReturnInPeace}
          style={({ pressed }) => [
            styles.closeButton,
            {
              backgroundColor: pressed ? colors.bgSurfaceSubtle : colors.bgSurface,
              borderColor: colors.borderSubtle,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <X size={20} color={colors.textPrimary} strokeWidth={2.2} />
        </Pressable>
      </View>

      {/* Grounding Banner */}
      <Card variant={isKidMode ? "tintedGold" : "tintedPrimary"} padding="lg">
        <View style={styles.bannerBody}>
          <View style={styles.rowStart}>
            <Heart
              size={22}
              color={isKidMode ? colors.statusGold : colors.accentPrimary}
              strokeWidth={2.1}
              style={styles.topIcon}
            />
            <View style={styles.flexCol}>
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                {content.bannerTitle}
              </Text>
              <Text style={[type.body, { color: colors.textSecondary }]}>
                {content.bannerBody}
              </Text>
              <Text
                style={[
                  type.caption,
                  {
                    color: isKidMode ? colors.statusGold : colors.accentPrimary,
                    marginTop: spacing.xs,
                  },
                ]}
              >
                {content.citation}
              </Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Breathing Guide */}
      <Card variant="default" padding="lg">
        <View style={styles.breathCardBody}>
          <View style={styles.breathHeaderRow}>
            <View style={styles.breathTitleRow}>
              <Wind size={18} color={colors.accentPrimary} strokeWidth={2.1} />
              <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                {isKidMode ? "3 Slow Breaths with Jesus" : "Slow Breathing Guide"}
              </Text>
            </View>

            {!reduceMotionEnabled ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isBreathingActive ? "Pause breathing guide" : "Resume breathing guide"
                }
                onPress={() => {
                  triggerHaptic("selection");
                  setIsBreathingActive((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.pauseBtn,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                {isBreathingActive ? (
                  <Pause size={16} color={colors.textPrimary} strokeWidth={2.2} />
                ) : (
                  <Play size={16} color={colors.textPrimary} strokeWidth={2.2} />
                )}
              </Pressable>
            ) : null}
          </View>

          {reduceMotionEnabled ? (
            <View
              style={[
                styles.staticBreathBox,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                {isKidMode
                  ? "Breathe in slowly (4s) · Breathe out gently (4s) — 3 times"
                  : "4s Inhale · 4s Hold · 6s Exhale"}
              </Text>
              <Text style={[type.subhead, { color: colors.textSecondary }]}>
                {isKidMode
                  ? "Take 3 slow, gentle breaths while holding your hands together."
                  : "Inhale calmly for 4 seconds, pause gently for 4 seconds, and exhale slowly for 6 seconds."}
              </Text>
            </View>
          ) : (
            <View style={styles.orbSection}>
              <View
                accessible
                accessibilityLiveRegion="polite"
                accessibilityLabel={
                  !isBreathingActive
                    ? "Breathing guide paused"
                    : isKidMode
                      ? currentPhase.kidLabel
                      : currentPhase.label
                }
                style={styles.orbFrame}
              >
                <Animated.View
                  style={[
                    styles.breathOrbOuter,
                    {
                      backgroundColor: !isBreathingActive
                        ? colors.bgSurfaceSubtle
                        : isKidMode
                          ? colors.bgTintGold
                          : colors.bgTintPrimary,
                      borderColor: !isBreathingActive
                        ? colors.borderInteractive
                        : isKidMode
                          ? colors.statusGold
                          : colors.accentPrimary,
                    },
                    orbAnimatedStyle,
                  ]}
                >
                  <View
                    style={[
                      styles.breathOrbInner,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    {isBreathingActive ? (
                      <>
                        <Text
                          style={[
                            type.metric,
                            {
                              color: isKidMode
                                ? colors.statusGold
                                : colors.accentPrimary,
                            },
                          ]}
                        >
                          {secondsLeft}
                        </Text>
                        <Text
                          style={[
                            type.caption,
                            styles.orbPhaseLabel,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {isKidMode ? currentPhase.kidLabel : currentPhase.label}
                        </Text>
                      </>
                    ) : (
                      <>
                        <Pause
                          size={20}
                          color={colors.textSecondary}
                          strokeWidth={2.2}
                        />
                        <Text
                          style={[
                            type.bodyStrong,
                            styles.orbPhaseLabel,
                            { color: colors.textSecondary },
                          ]}
                        >
                          Paused
                        </Text>
                      </>
                    )}
                  </View>
                </Animated.View>
              </View>

              <Text
                style={[
                  type.caption,
                  styles.centeredText,
                  { color: colors.textSecondary },
                ]}
              >
                {isKidMode
                  ? "4s Breathe In · 4s Breathe Out"
                  : "4s Inhale · 4s Hold · 6s Exhale"}
              </Text>
            </View>
          )}

          {isKidMode ? (
            <View style={styles.kidBreathSection}>
              <View style={styles.kidStepsList}>
                {(content.kidModeSteps ?? []).map((step) => (
                  <Text
                    key={step}
                    style={[type.body, { color: colors.textPrimary }]}
                  >
                    {step}
                  </Text>
                ))}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Count calm breath. ${kidBreathsDone} of 3 complete`}
                onPress={handleKidBreathTap}
                style={({ pressed }) => [
                  styles.kidBreathButton,
                  {
                    backgroundColor:
                      kidBreathsDone >= 3
                        ? colors.bgTintSuccess
                        : colors.bgTintGold,
                    borderColor:
                      kidBreathsDone >= 3
                        ? colors.statusSuccess
                        : colors.statusGold,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View style={styles.kidDotsRow}>
                  {[1, 2, 3].map((num) => {
                    const filled = kidBreathsDone >= num;
                    return (
                      <View
                        key={num}
                        style={[
                          styles.kidBreathDot,
                          {
                            backgroundColor: filled
                              ? colors.statusSuccess
                              : colors.bgSurface,
                            borderColor: filled
                              ? colors.statusSuccess
                              : colors.statusGold,
                          },
                        ]}
                      >
                        {filled ? (
                          <Check
                            size={16}
                            color={colors.onAccentFill}
                            strokeWidth={2.6}
                          />
                        ) : (
                          <Text
                            style={[
                              type.bodyStrong,
                              { color: colors.statusGold },
                            ]}
                          >
                            {num}
                          </Text>
                        )}
                      </View>
                    );
                  })}
                </View>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  {kidBreathsDone >= 3
                    ? "3 Calm Breaths Done! Tap to count again"
                    : `Tap after each slow breath (${kidBreathsDone} of 3)`}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </Card>

      {/* Kid Simple Prayer Card OR Adult Catholic Aspiration Prayers */}
      {isKidMode ? (
        <Card variant="subtle" padding="lg">
          <View style={styles.kidPrayerBody}>
            <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
              Talk to Jesus
            </Text>

            {content.prayers.map((prayer) => {
              const isOpen = expandedPrayerId === prayer.id;
              return (
                <View
                  key={prayer.id}
                  style={[
                    styles.prayerAccordionItem,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={prayer.title}
                    accessibilityState={{ expanded: isOpen }}
                    onPress={() => {
                      triggerHaptic("selection");
                      setExpandedPrayerId(isOpen ? null : prayer.id);
                    }}
                    style={({ pressed }) => [
                      styles.kidPrayerHeader,
                      { opacity: pressed ? 0.78 : 1 },
                    ]}
                  >
                    <Text
                      style={[
                        type.bodyStrong,
                        styles.flexCol,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {prayer.title}
                    </Text>
                    {isOpen ? (
                      <ChevronUp
                        size={18}
                        color={colors.textSecondary}
                        strokeWidth={2.2}
                      />
                    ) : (
                      <ChevronDown
                        size={18}
                        color={colors.textSecondary}
                        strokeWidth={2.2}
                      />
                    )}
                  </Pressable>
                  {isOpen ? (
                    <View
                      style={[
                        styles.prayerAccordionBody,
                        { borderTopColor: colors.borderSubtle },
                      ]}
                    >
                      <Text style={[type.prayerBody, { color: colors.textPrimary }]}>
                        {prayer.text}
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        </Card>
      ) : (
        <Card variant="default" padding="md">
          <View style={styles.prayersSection}>
            <View style={styles.prayersHeader}>
              <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                Catholic Aspiration Prayers
              </Text>
              <Text style={[type.caption, { color: colors.textTertiary }]}>
                Tailored for {effectiveProfile.rite.shortName}
              </Text>
            </View>

            <View style={styles.prayerAccordionList}>
              {content.prayers.map((prayer) => {
                const isOpen = expandedPrayerId === prayer.id;
                return (
                  <View
                    key={prayer.id}
                    style={[
                      styles.prayerAccordionItem,
                      {
                        backgroundColor: isOpen
                          ? colors.bgSurface
                          : colors.bgSurfaceSubtle,
                        borderColor: isOpen
                          ? colors.accentPrimary
                          : colors.borderSubtle,
                      },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${prayer.title}. ${
                        isOpen ? "Collapse" : "Expand"
                      }`}
                      accessibilityState={{ expanded: isOpen }}
                      onPress={() => {
                        triggerHaptic("selection");
                        setExpandedPrayerId(isOpen ? null : prayer.id);
                      }}
                      style={({ pressed }) => [
                        styles.prayerAccordionHeader,
                        { opacity: pressed ? 0.78 : 1 },
                      ]}
                    >
                      <View style={styles.flexCol}>
                        <Text
                          style={[type.bodyStrong, { color: colors.textPrimary }]}
                        >
                          {prayer.title}
                        </Text>
                        {prayer.subtitle ? (
                          <Text
                            style={[type.caption, { color: colors.textSecondary }]}
                          >
                            {prayer.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      {isOpen ? (
                        <ChevronUp
                          size={18}
                          color={colors.accentPrimary}
                          strokeWidth={2.2}
                        />
                      ) : (
                        <ChevronDown
                          size={18}
                          color={colors.textSecondary}
                          strokeWidth={2.2}
                        />
                      )}
                    </Pressable>

                    {isOpen ? (
                      <View
                        style={[
                          styles.prayerAccordionBody,
                          { borderTopColor: colors.borderSubtle },
                        ]}
                      >
                        <Text
                          style={[type.prayerBody, { color: colors.textPrimary }]}
                        >
                          {prayer.text}
                        </Text>
                        {prayer.parallelText ? (
                          <View
                            style={[
                              styles.parallelBox,
                              {
                                backgroundColor: colors.bgSurfaceSubtle,
                                borderColor: colors.borderSubtle,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                type.caption,
                                { color: colors.textSecondary, fontWeight: "700" },
                              ]}
                            >
                              {prayer.parallelLabel ?? "Traditional Text"}
                            </Text>
                            <Text
                              style={[
                                type.prayerQuote,
                                { color: colors.textSecondary },
                              ]}
                            >
                              {prayer.parallelText}
                            </Text>
                          </View>
                        ) : null}
                        <Text style={[type.caption, { color: colors.textTertiary }]}>
                          {prayer.source}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        </Card>
      )}

      {/* Peaceful Exits */}
      <View style={styles.exitsGroup}>
        {isKidMode ? (
          <>
            <Button
              title="Pray 1 Decade with Mary"
              variant="primary"
              size="lg"
              fullWidth
              onPress={handlePrayCompanion}
              icon={
                <Sparkles size={19} color={colors.onAccentFill} strokeWidth={2.2} />
              }
            />
            <Button
              title="I Feel Peaceful Now"
              variant="secondary"
              size="lg"
              fullWidth
              onPress={handleReturnInPeace}
            />
          </>
        ) : (
          <>
            <Button
              title={
                effectiveProfile.features.supportsChotkiDefault
                  ? "Open Byzantine Chotki"
                  : "Pray the Holy Rosary"
              }
              variant="primary"
              size="lg"
              fullWidth
              onPress={handlePrayCompanion}
              icon={
                <Sparkles size={18} color={colors.onAccentFill} strokeWidth={2.2} />
              }
            />

            {isMomentLogged ? (
              <View
                style={[
                  styles.loggedConfirmationRow,
                  {
                    backgroundColor: colors.bgTintSuccess,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.loggedLabelGroup}>
                  <Check
                    size={18}
                    color={colors.statusSuccess}
                    strokeWidth={2.4}
                  />
                  <Text
                    style={[
                      type.bodyStrong,
                      styles.flexCol,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Temptation time logged calmly
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Undo temptation log"
                  onPress={() => {
                    void handleUndoLoggedTemptation();
                  }}
                  style={({ pressed }) => [
                    styles.inlineUndoPill,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderInteractive,
                      opacity: pressed ? 0.76 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      type.caption,
                      { color: colors.accentPrimary, fontWeight: "700" },
                    ]}
                  >
                    Undo
                  </Text>
                </Pressable>
              </View>
            ) : (
              <Button
                title="Log Temptation Time"
                variant="secondary"
                size="md"
                fullWidth
                onPress={() => {
                  void handleLogTemptation();
                }}
                icon={
                  <Clock size={18} color={colors.textPrimary} strokeWidth={2.1} />
                }
              />
            )}

            <Button
              title="Return in Peace"
              variant="ghost"
              size="md"
              fullWidth
              onPress={handleReturnInPeace}
            />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  headerTitleGroup: {
    flex: 1,
    gap: spacing.xs,
  },
  closeButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerBody: {
    gap: spacing.sm,
  },
  rowStart: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  topIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  flexCol: {
    flex: 1,
    gap: spacing.xs,
  },
  breathCardBody: {
    gap: spacing.md,
  },
  breathHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  breathTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  pauseBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  staticBreathBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  orbSection: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  orbFrame: {
    width: 176,
    height: 176,
    alignItems: "center",
    justifyContent: "center",
  },
  breathOrbOuter: {
    width: 164,
    height: 164,
    borderRadius: 82,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  breathOrbInner: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
    gap: 2,
  },
  orbPhaseLabel: {
    textAlign: "center",
  },
  centeredText: {
    textAlign: "center",
  },
  kidBreathSection: {
    gap: spacing.md,
  },
  kidStepsList: {
    gap: spacing.xs,
  },
  kidBreathButton: {
    minHeight: 68,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  kidDotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  kidBreathDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  kidPrayerBody: {
    gap: spacing.md,
  },
  kidPrayerHeader: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  prayersSection: {
    gap: spacing.md,
  },
  prayersHeader: {
    gap: 2,
  },
  prayerAccordionList: {
    gap: spacing.sm,
  },
  prayerAccordionItem: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  prayerAccordionHeader: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  prayerAccordionBody: {
    padding: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  parallelBox: {
    padding: spacing.md,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.xs,
  },
  exitsGroup: {
    gap: spacing.sm,
  },
  loggedConfirmationRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  loggedLabelGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  inlineUndoPill: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
