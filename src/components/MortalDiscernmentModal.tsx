import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BookOpen,
  Check,
  ExternalLink,
  Heart,
  Info,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAppStore } from "@/context/AppStoreContext";
import { layout, radii, spacing, useTheme } from "@/theme";
import type { ExamenQuestion, SinSeverityKey } from "@/types";

export interface MortalDiscernmentModalProps {
  visible: boolean;
  question?: ExamenQuestion | null;
  onSelectSeverity: (severity: SinSeverityKey) => void;
  onClose: () => void;
}

interface ConditionItem {
  id: "grave" | "knowledge" | "consent";
  number: string;
  title: string;
  description: string;
  citation: string;
}

const CONDITIONS: readonly ConditionItem[] = [
  {
    id: "grave",
    number: "1",
    title: "Objective Grave Matter",
    description:
      "The action itself is seriously contrary to God's law, specified by the Ten Commandments.",
    citation: "CCC 1858",
  },
  {
    id: "knowledge",
    number: "2",
    title: "Full Knowledge",
    description:
      "I clearly knew beforehand that this action was seriously sinful — not an accident, surprise, or honest confusion.",
    citation: "CCC 1859",
  },
  {
    id: "consent",
    number: "3",
    title: "Deliberate, Free Consent",
    description:
      "I freely and sufficiently consented with my will, without overwhelming compulsion or panic.",
    citation: "CCC 1859",
  },
];

export function MortalDiscernmentModal({
  visible,
  question,
  onSelectSeverity,
  onClose,
}: MortalDiscernmentModalProps) {
  const { colors, type } = useTheme();
  const { settings, triggerHaptic } = useAppStore();
  const insets = useSafeAreaInsets();
  const isKidMode = settings.kidModeEnabled;
  const isCrisis = Boolean(question?.isCrisisSensitive);

  const [checked, setChecked] = useState<Record<ConditionItem["id"], boolean>>({
    grave: false,
    knowledge: false,
    consent: false,
  });

  useEffect(() => {
    if (visible) {
      setChecked({ grave: false, knowledge: false, consent: false });
    }
  }, [visible, question?.id]);

  const toggleCondition = (id: ConditionItem["id"]) => {
    triggerHaptic("selection");
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allThreeChecked = checked.grave && checked.knowledge && checked.consent;

  const handleSelect = (severity: SinSeverityKey) => {
    triggerHaptic("light");
    onSelectSeverity(severity);
    onClose();
  };

  const openExternalLink = async (url: string, fallbackUrl?: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        return;
      }
      if (fallbackUrl) {
        await Linking.openURL(fallbackUrl);
        return;
      }
      Alert.alert(
        "Support Resources",
        "Call or text 988 (US & Canada) or visit 988lifeline.org / findahelpline.com for confidential 24/7 support.",
      );
    } catch {
      Alert.alert(
        "Support Resources",
        "Call or text 988 (US & Canada) or visit 988lifeline.org / findahelpline.com for confidential 24/7 support.",
      );
    }
  };

  const gravityHint =
    question?.matterGravity === "grave"
      ? "Traditionally considered grave matter"
      : question?.matterGravity === "context_dependent"
        ? "Gravity depends on circumstances and harm"
        : question?.matterGravity === "light"
          ? "Usually light matter unless grave harm was intended"
          : null;

  const isIos = Platform.OS === "ios";

  const sheetBody = (
    <View
      accessibilityViewIsModal
      style={[
        styles.sheet,
        {
          backgroundColor: colors.bgCanvas,
          paddingTop: isIos ? spacing.lg : insets.top + spacing.md,
          paddingBottom: Math.max(insets.bottom, spacing.md),
        },
      ]}
    >
      <View style={styles.headerOuter}>
        <View style={[styles.headerInner, { borderBottomColor: colors.borderSubtle }]}>
          <View style={styles.headerTextCol}>
            <Text
              accessibilityRole="header"
              style={[type.screenTitle, { color: colors.textPrimary }]}
            >
              Mortal Sin Discernment
            </Text>
            <Text style={[type.caption, { color: colors.textSecondary }]}>
              Catechism of the Catholic Church §§1857–1860
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close discernment guide"
            accessibilityState={{ disabled: false }}
            onPress={onClose}
            style={({ pressed }) => [
              styles.closeButton,
              {
                backgroundColor: pressed ? colors.bgSurfaceSubtle : "transparent",
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <X size={22} color={colors.textSecondary} strokeWidth={2.2} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.centeredColumn}>
          <Card variant="subtle" padding="md">
            <View style={styles.rowStart}>
              <BookOpen
                size={20}
                color={colors.accentPrimary}
                strokeWidth={2}
                style={styles.topIcon}
              />
              <View style={styles.flexCol}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  All three conditions must be present together
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Under CCC 1857, a sin is mortal only when grave matter, full knowledge,
                  and deliberate consent are all present simultaneously. If you are
                  uncertain, choose peace and bring it simply to your priest.
                </Text>
              </View>
            </View>
          </Card>

          {question ? (
            <Card variant="default" padding="md">
              <View style={styles.questionCardBody}>
                <View style={styles.badgeRow}>
                  {question.cccRef ? (
                    <Badge label={question.cccRef} tone="primary" />
                  ) : null}
                  {gravityHint ? (
                    <Badge
                      label={gravityHint}
                      tone={question.matterGravity === "grave" ? "warning" : "neutral"}
                    />
                  ) : null}
                </View>

                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  {question.questionText}
                </Text>

                {question.pastoralNote ? (
                  <Text style={[type.subhead, { color: colors.textSecondary }]}>
                    {question.pastoralNote}
                  </Text>
                ) : null}
              </View>
            </Card>
          ) : null}

          {question?.isCrisisSensitive ? (
            <Card variant="tintedPrimary" padding="md">
              <View style={styles.crisisBody}>
                <View style={styles.rowStart}>
                  <Heart
                    size={22}
                    color={colors.accentPrimary}
                    strokeWidth={2}
                    style={styles.topIcon}
                  />
                  <View style={styles.flexCol}>
                    <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
                      God Loves You — Support Is Available
                    </Text>
                    <Text style={[type.subhead, { color: colors.textSecondary }]}>
                      The Church teaches with deep compassion that severe psychological
                      distress, anguish, or fear can greatly diminish personal
                      culpability (CCC 1735, 2282). You do not have to carry this alone.
                    </Text>
                  </View>
                </View>

                <View style={styles.crisisLinks}>
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel="Call or text 988 Suicide and Crisis Lifeline"
                    accessibilityHint="Opens phone dialer to 988"
                    onPress={() => {
                      void openExternalLink("tel:988", "https://988lifeline.org");
                    }}
                    style={({ pressed }) => [
                      styles.crisisLinkRow,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderSubtle,
                        opacity: pressed ? 0.76 : 1,
                      },
                    ]}
                  >
                    <Phone size={18} color={colors.accentPrimary} strokeWidth={2.2} />
                    <View style={styles.flexCol}>
                      <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                        988 Suicide &amp; Crisis Lifeline (US &amp; Canada)
                      </Text>
                      <Text style={[type.caption, { color: colors.textSecondary }]}>
                        Call or text 988 · Free, confidential, 24/7
                      </Text>
                    </View>
                  </Pressable>

                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel="Find a local crisis helpline worldwide"
                    accessibilityHint="Opens findahelpline.com in your browser"
                    onPress={() => openExternalLink("https://findahelpline.com")}
                    style={({ pressed }) => [
                      styles.crisisLinkRow,
                      {
                        backgroundColor: colors.bgSurface,
                        borderColor: colors.borderSubtle,
                        opacity: pressed ? 0.76 : 1,
                      },
                    ]}
                  >
                    <ExternalLink
                      size={18}
                      color={colors.accentPrimary}
                      strokeWidth={2.2}
                    />
                    <View style={styles.flexCol}>
                      <Text style={[type.bodyStrong, { color: colors.accentPrimary }]}>
                        Find a Helpline Worldwide
                      </Text>
                      <Text style={[type.caption, { color: colors.textSecondary }]}>
                        findahelpline.com · Local support in your country
                      </Text>
                    </View>
                  </Pressable>
                </View>
              </View>
            </Card>
          ) : null}

          <View style={styles.conditionsGroup}>
            <Text
              accessibilityRole="header"
              style={[type.sectionHeader, { color: colors.textSecondary }]}
            >
              Examine the Three Conditions
            </Text>

            {CONDITIONS.map((item) => {
              const isChecked = checked[item.id];
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="checkbox"
                  accessibilityLabel={`${item.number}. ${item.title}. ${item.description}`}
                  accessibilityState={{ checked: isChecked }}
                  onPress={() => toggleCondition(item.id)}
                  style={({ pressed }) => [
                    styles.conditionRow,
                    {
                      backgroundColor: isChecked
                        ? colors.bgTintPrimary
                        : colors.bgSurface,
                      borderColor: isChecked
                        ? colors.accentPrimary
                        : colors.borderSubtle,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: isChecked
                          ? colors.accentFill
                          : colors.bgSurfaceSubtle,
                        borderColor: isChecked
                          ? colors.accentFill
                          : colors.borderInteractive,
                      },
                    ]}
                  >
                    {isChecked ? (
                      <Check
                        size={16}
                        color={colors.onAccentFill}
                        strokeWidth={2.6}
                      />
                    ) : null}
                  </View>

                  <View style={styles.flexCol}>
                    <View style={styles.conditionHeader}>
                      <Text
                        style={[
                          type.bodyStrong,
                          { color: colors.textPrimary, flex: 1, flexShrink: 1 },
                        ]}
                      >
                        {item.number}. {item.title}
                      </Text>
                      <Text style={[type.caption, { color: colors.textTertiary }]}>
                        {item.citation}
                      </Text>
                    </View>
                    <Text style={[type.subhead, { color: colors.textSecondary }]}>
                      {item.description}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Card variant="tintedGold" padding="md">
            <View style={styles.rowStart}>
              <ShieldCheck
                size={20}
                color={colors.statusGold}
                strokeWidth={2}
                style={styles.topIcon}
              />
              <View style={styles.flexCol}>
                <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                  Mitigating Factors (CCC 1735)
                </Text>
                <Text style={[type.subhead, { color: colors.textSecondary }]}>
                  Personal responsibility can be reduced — or even lessened to a minimum
                  — by force of acquired habit, anxiety, fear, coercion, emotional
                  immaturity, or psychological distress. Never judge yourself more
                  harshly than Christ does.
                </Text>
              </View>
            </View>
          </Card>

          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.summaryBanner,
              {
                backgroundColor: allThreeChecked
                  ? colors.bgTintDanger
                  : colors.bgSurfaceSubtle,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Info
              size={18}
              color={allThreeChecked ? colors.statusDanger : colors.textSecondary}
              strokeWidth={2.2}
              style={styles.topIcon}
            />
            <Text
              style={[
                type.subhead,
                styles.flexCol,
                {
                  color: allThreeChecked ? colors.statusDanger : colors.textSecondary,
                },
              ]}
            >
              {allThreeChecked
                ? "All three conditions are checked, which indicates mortal sin. Bring it with confidence to Confession — Christ waits with mercy."
                : "Fewer than three conditions are checked. When any condition is missing or uncertain, Venial or Unsure — Ask Priest is the peaceful choice."}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footerOuter,
          {
            backgroundColor: colors.bgCanvas,
            borderTopColor: colors.borderSubtle,
          },
        ]}
      >
        <View style={styles.footerInner}>
          {isKidMode ? (
            <Button
              title="Close"
              variant="primary"
              fullWidth
              onPress={onClose}
            />
          ) : isCrisis ? (
            <>
              <Button
                title="Unsure — Speak with a Priest"
                variant="primary"
                fullWidth
                onPress={() => handleSelect("unsure")}
              />
              <View style={styles.secondaryActionRow}>
                <Button
                  title="Venial"
                  variant="secondary"
                  size="sm"
                  onPress={() => handleSelect("venial")}
                  style={styles.equalButton}
                />
                <Button
                  title="Mark Mortal"
                  variant="ghost"
                  size="sm"
                  onPress={() => handleSelect("mortal")}
                  style={styles.equalButton}
                />
              </View>
            </>
          ) : (
            <>
              <Button
                title="Mark as Mortal Sin"
                variant={allThreeChecked ? "danger" : "secondary"}
                fullWidth
                onPress={() => handleSelect("mortal")}
              />

              <View style={styles.secondaryActionRow}>
                <Button
                  title="Venial"
                  accessibilityLabel="Mark as Venial"
                  variant="secondary"
                  size="sm"
                  onPress={() => handleSelect("venial")}
                  style={styles.equalButton}
                />
                <Button
                  title="Unsure · Ask Priest"
                  accessibilityLabel="Unsure — Ask Priest"
                  variant={allThreeChecked ? "ghost" : "primary"}
                  size="sm"
                  onPress={() => handleSelect("unsure")}
                  style={styles.equalButton}
                />
              </View>
            </>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      presentationStyle={isIos ? "pageSheet" : "overFullScreen"}
      transparent={!isIos}
      animationType="slide"
      statusBarTranslucent={!isIos}
      supportedOrientations={[
        "portrait",
        "portrait-upside-down",
        "landscape",
        "landscape-left",
        "landscape-right",
      ]}
      onRequestClose={onClose}
    >
      {isIos ? (
        sheetBody
      ) : (
        <View style={[styles.androidScrim, { backgroundColor: colors.overlayScrim }]}>
          <View style={styles.androidSheetWrap}>{sheetBody}</View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  androidScrim: {
    flex: 1,
    justifyContent: "flex-end",
  },
  androidSheetWrap: {
    flex: 1,
    marginTop: spacing.xl,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    overflow: "hidden",
  },
  sheet: {
    flex: 1,
  },
  headerOuter: {
    width: "100%",
    alignItems: "center",
  },
  headerInner: {
    width: "100%",
    maxWidth: layout.maxContentWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  closeButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    alignItems: "center",
  },
  centeredColumn: {
    width: "100%",
    maxWidth: layout.maxContentWidth,
    gap: spacing.md,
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
  questionCardBody: {
    gap: spacing.sm,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  crisisBody: {
    gap: spacing.md,
  },
  crisisLinks: {
    gap: spacing.sm,
  },
  crisisLinkRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  conditionsGroup: {
    gap: spacing.sm,
  },
  conditionRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radii.sm,
    borderCurve: "continuous",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    flexShrink: 0,
  },
  conditionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  summaryBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
  },
  footerOuter: {
    width: "100%",
    alignItems: "center",
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  footerInner: {
    width: "100%",
    maxWidth: layout.maxContentWidth,
    gap: spacing.sm,
  },
  secondaryActionRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  equalButton: {
    flex: 1,
  },
});
