import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { format } from "date-fns";
import {
  Check,
  Clock,
  Heart,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react-native";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppStore } from "@/context/AppStoreContext";
import type { TodayStackParamList } from "@/navigation/types";
import { parseLocalDateOrIso } from "@/services/domain";
import { layout, radii, spacing, useTheme } from "@/theme";

type Props = NativeStackScreenProps<TodayStackParamList, "Patterns">;

interface TimeBucket {
  id: "morning" | "afternoon" | "evening" | "late_night";
  label: string;
  rangeLabel: string;
  count: number;
}

function formatHourLabel(hour: number): string {
  const safeHour = ((Math.floor(hour) % 24) + 24) % 24;
  const suffix = safeHour >= 12 ? "PM" : "AM";
  const twelveHour = safeHour % 12 === 0 ? 12 : safeHour % 12;
  return `${twelveHour}:00 ${suffix}`;
}

export function PatternsScreen(_props: Props) {
  const { colors, type } = useTheme();
  const {
    habitualSinsNote,
    temptationLogs,
    setHabitualSinsNote,
    logTemptationWithUndo,
    deleteTemptationWithUndo,
    clearGranularData,
    triggerHaptic,
    showToast,
  } = useAppStore();

  const [noteDraft, setNoteDraft] = useState(habitualSinsNote);
  const [saveStatus, setSaveStatus] = useState<"saved" | "dirty" | "saving">("saved");
  const [temptationNote, setTemptationNote] = useState("");
  const [showAllLogs, setShowAllLogs] = useState(false);

  const noteDraftRef = useRef(noteDraft);
  const savedNoteRef = useRef(habitualSinsNote);

  useEffect(() => {
    noteDraftRef.current = noteDraft;
  }, [noteDraft]);

  useEffect(() => {
    if (habitualSinsNote !== savedNoteRef.current) {
      savedNoteRef.current = habitualSinsNote;
      setNoteDraft(habitualSinsNote);
      setSaveStatus("saved");
    }
  }, [habitualSinsNote]);

  // Persist any unsaved draft cleanly if the user navigates away before blur.
  useEffect(() => {
    return () => {
      if (noteDraftRef.current !== savedNoteRef.current) {
        void setHabitualSinsNote(noteDraftRef.current);
      }
    };
  }, [setHabitualSinsNote]);

  const handleSaveNote = async () => {
    if (noteDraft === savedNoteRef.current) {
      setSaveStatus("saved");
      return;
    }
    setSaveStatus("saving");
    try {
      await setHabitualSinsNote(noteDraft);
      savedNoteRef.current = noteDraft;
      setSaveStatus("saved");
      triggerHaptic("light");
    } catch {
      setSaveStatus("dirty");
    }
  };

  const handleLogTemptation = async () => {
    triggerHaptic("light");
    await logTemptationWithUndo(temptationNote.trim() || undefined);
    setTemptationNote("");
  };

  const handleClearHistory = () => {
    if (temptationLogs.length === 0) {
      return;
    }

    const performClear = async () => {
      triggerHaptic("warning");
      await clearGranularData("temptations");
      showToast("Temptation history cleared");
    };

    if (Platform.OS === "web") {
      void performClear();
      return;
    }

    Alert.alert(
      "Clear Temptation History",
      "Remove all logged temptation timestamps from this device?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear History",
          style: "destructive",
          onPress: () => {
            void performClear();
          },
        },
      ],
    );
  };

  const distribution = useMemo(() => {
    const counts: Record<TimeBucket["id"], number> = {
      morning: 0,
      afternoon: 0,
      evening: 0,
      late_night: 0,
    };
    const hourCounts = new Map<number, number>();

    for (const log of temptationLogs) {
      const h = ((Math.floor(log.hour) % 24) + 24) % 24;
      hourCounts.set(h, (hourCounts.get(h) ?? 0) + 1);

      if (h >= 5 && h <= 11) {
        counts.morning += 1;
      } else if (h >= 12 && h <= 16) {
        counts.afternoon += 1;
      } else if (h >= 17 && h <= 21) {
        counts.evening += 1;
      } else {
        counts.late_night += 1;
      }
    }

    const buckets: TimeBucket[] = [
      {
        id: "morning",
        label: "Morning",
        rangeLabel: "5 AM – 12 PM",
        count: counts.morning,
      },
      {
        id: "afternoon",
        label: "Afternoon",
        rangeLabel: "12 PM – 5 PM",
        count: counts.afternoon,
      },
      {
        id: "evening",
        label: "Evening",
        rangeLabel: "5 PM – 10 PM",
        count: counts.evening,
      },
      {
        id: "late_night",
        label: "Late Night",
        rangeLabel: "10 PM – 5 AM",
        count: counts.late_night,
      },
    ];

    let peakHour: number | null = null;
    let peakCount = 0;
    for (const [hour, count] of hourCounts.entries()) {
      if (count > peakCount) {
        peakHour = hour;
        peakCount = count;
      }
    }

    const maxBucketCount = Math.max(1, ...buckets.map((b) => b.count));

    return { buckets, peakHour, peakCount, maxBucketCount };
  }, [temptationLogs]);

  const displayedLogs = showAllLogs
    ? temptationLogs
    : temptationLogs.slice(0, 10);

  return (
    <Screen contentPaddingBottom={spacing.xxl}>
      {/* Compassionate CCC 2847 & 1735 Pastoral Note */}
      <Card variant="tintedPrimary" padding="md">
        <View style={styles.rowStart}>
          <Heart
            size={20}
            color={colors.accentPrimary}
            strokeWidth={2}
            style={styles.topIcon}
          />
          <View style={styles.flexCol}>
            <Text style={[type.cardTitle, { color: colors.textPrimary }]}>
              Temptation Is Not Sin
            </Text>
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              Temptation itself is not sin. Recognizing patterns helps you pray, guard
              your peace, and bring honest awareness to spiritual direction.
            </Text>
            <Text style={[type.caption, { color: colors.accentPrimary }]}>
              Catechism of the Catholic Church §§2847, 1735
            </Text>
          </View>
        </View>
      </Card>

      {/* Habitual Struggles Note Card */}
      <Card variant="default" padding="md">
        <View style={styles.cardBody}>
          <SectionHeader
            title="Habitual Struggles Note"
            subtitle="Private notes on near occasions, triggers, or counsel to bring to spiritual direction"
          />

          <TextInput
            value={noteDraft}
            onChangeText={(text) => {
              setNoteDraft(text);
              setSaveStatus(text === savedNoteRef.current ? "saved" : "dirty");
            }}
            onBlur={() => {
              void handleSaveNote();
            }}
            placeholder="Write quietly about recurring patterns, moments of vulnerability, or practical safeguards that help you stay peaceful..."
            placeholderTextColor={colors.textTertiary}
            multiline
            textAlignVertical="top"
            autoCorrect={false}
            importantForAutofill="no"
            accessibilityLabel="Habitual struggles note"
            style={[
              type.body,
              styles.noteInput,
              {
                backgroundColor: colors.bgSurfaceSubtle,
                borderColor: colors.borderInteractive,
                color: colors.textPrimary,
              },
            ]}
          />

          <View style={styles.noteFooter}>
            <View style={styles.saveIndicator}>
              {saveStatus === "saved" ? (
                <Check size={15} color={colors.statusSuccess} strokeWidth={2.4} />
              ) : (
                <ShieldCheck size={15} color={colors.textTertiary} strokeWidth={2} />
              )}
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  type.caption,
                  {
                    color:
                      saveStatus === "saved"
                        ? colors.statusSuccess
                        : colors.textSecondary,
                  },
                ]}
              >
                {saveStatus === "saving"
                  ? "Saving locally..."
                  : saveStatus === "dirty"
                    ? "Unsaved changes"
                    : "Saved locally on device"}
              </Text>
            </View>

            <Button
              title="Save Note"
              variant="secondary"
              size="sm"
              disabled={saveStatus === "saved" || saveStatus === "saving"}
              loading={saveStatus === "saving"}
              onPress={() => {
                void handleSaveNote();
              }}
            />
          </View>
        </View>
      </Card>

      {/* Hours of Temptation Card */}
      <Card variant="default" padding="md">
        <View style={styles.cardBody}>
          <SectionHeader
            title="Hours of Temptation"
            subtitle="Notice when restlessness or temptation tends to visit"
          />

          <View style={styles.logForm}>
            <TextInput
              value={temptationNote}
              onChangeText={setTemptationNote}
              placeholder="Optional context (e.g., fatigue, stress, scrolling)"
              placeholderTextColor={colors.textTertiary}
              autoCorrect={false}
              importantForAutofill="no"
              accessibilityLabel="Optional temptation context note"
              style={[
                type.body,
                styles.singleInput,
                {
                  backgroundColor: colors.bgSurfaceSubtle,
                  borderColor: colors.borderInteractive,
                  color: colors.textPrimary,
                },
              ]}
            />

            <Button
              title="Log Temptation Now"
              variant="primary"
              fullWidth
              onPress={() => {
                void handleLogTemptation();
              }}
              icon={<Plus size={18} color={colors.onAccentFill} strokeWidth={2.2} />}
            />
          </View>

          {temptationLogs.length > 0 ? (
            <>
              {/* 24-Hour Distribution Summary */}
              <View
                style={[
                  styles.summaryBox,
                  {
                    backgroundColor: colors.bgSurfaceSubtle,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.peakRow}>
                  <View style={styles.peakTitleRow}>
                    <Clock size={16} color={colors.accentPrimary} strokeWidth={2.2} />
                    <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                      24-Hour Distribution
                    </Text>
                  </View>
                  {distribution.peakHour !== null ? (
                    <Badge
                      label={`Peak: ${formatHourLabel(distribution.peakHour)}`}
                      tone="gold"
                    />
                  ) : null}
                </View>

                <View style={styles.bucketList}>
                  {distribution.buckets.map((bucket) => {
                    const widthPct = Math.round(
                      (bucket.count / distribution.maxBucketCount) * 100,
                    );
                    return (
                      <View
                        key={bucket.id}
                        accessible
                        accessibilityLabel={`${bucket.label}, ${bucket.rangeLabel}: ${bucket.count} ${
                          bucket.count === 1 ? "log" : "logs"
                        }`}
                        style={styles.bucketRow}
                      >
                        <View style={styles.bucketMeta}>
                          <Text style={[type.subhead, { color: colors.textPrimary }]}>
                            {bucket.label}
                          </Text>
                          <Text style={[type.caption, { color: colors.textTertiary }]}>
                            {bucket.rangeLabel}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.barTrack,
                            { backgroundColor: colors.bgSurface },
                          ]}
                        >
                          <View
                            style={[
                              styles.barFill,
                              {
                                backgroundColor:
                                  bucket.count > 0
                                    ? colors.accentFill
                                    : "transparent",
                                width: bucket.count > 0 ? `${Math.max(8, widthPct)}%` : "0%",
                              },
                            ]}
                          />
                        </View>

                        <Text
                          style={[
                            type.bodyStrong,
                            styles.bucketCount,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {bucket.count}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Recent Entries */}
              <View style={styles.logsSection}>
                <Text style={[type.sectionHeader, { color: colors.textSecondary }]}>
                  Recent Entries ({temptationLogs.length})
                </Text>

                <View
                  style={[
                    styles.logList,
                    {
                      borderColor: colors.borderSubtle,
                      backgroundColor: colors.bgSurface,
                    },
                  ]}
                >
                  {displayedLogs.map((log, index) => {
                    const parsed = parseLocalDateOrIso(log.timestamp);
                    const formattedTime = parsed
                      ? format(parsed, "MMM d, yyyy · h:mm a")
                      : log.timestamp;

                    return (
                      <View
                        key={log.id}
                        style={[
                          styles.logRow,
                          index > 0
                            ? {
                                borderTopWidth: StyleSheet.hairlineWidth,
                                borderTopColor: colors.borderSubtle,
                              }
                            : null,
                        ]}
                      >
                        <View style={styles.flexCol}>
                          <Text style={[type.bodyStrong, { color: colors.textPrimary }]}>
                            {formattedTime}
                          </Text>
                          {log.note ? (
                            <Text style={[type.subhead, { color: colors.textSecondary }]}>
                              {log.note}
                            </Text>
                          ) : null}
                        </View>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Delete temptation entry from ${formattedTime}`}
                          onPress={() => {
                            triggerHaptic("light");
                            void deleteTemptationWithUndo(log.id);
                          }}
                          style={({ pressed }) => [
                            styles.deleteBtn,
                            {
                              backgroundColor: pressed
                                ? colors.bgTintDanger
                                : "transparent",
                              opacity: pressed ? 0.76 : 1,
                            },
                          ]}
                        >
                          <Trash2
                            size={18}
                            color={colors.textSecondary}
                            strokeWidth={2}
                          />
                        </Pressable>
                      </View>
                    );
                  })}
                </View>

                {temptationLogs.length > 10 ? (
                  <Button
                    title={
                      showAllLogs
                        ? "Show Fewer"
                        : `Show All ${temptationLogs.length} Entries`
                    }
                    variant="ghost"
                    size="sm"
                    onPress={() => setShowAllLogs((prev) => !prev)}
                  />
                ) : null}
              </View>

              <Button
                title="Clear Temptation History"
                variant="danger"
                size="sm"
                fullWidth
                onPress={handleClearHistory}
                icon={
                  <Trash2
                    size={16}
                    color={
                      colors.scheme === "light"
                        ? colors.onAccentFill
                        : colors.statusDanger
                    }
                    strokeWidth={2.2}
                  />
                }
              />
            </>
          ) : (
            <Text style={[type.subhead, { color: colors.textSecondary }]}>
              No temptation timestamps recorded yet. Tap “Log Temptation Now” whenever
              you want to note a recurring time of vulnerability.
            </Text>
          )}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  cardBody: {
    gap: spacing.md,
  },
  noteInput: {
    minHeight: 128,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  noteFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  saveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flex: 1,
  },
  logForm: {
    gap: spacing.sm,
  },
  singleInput: {
    minHeight: layout.minTouchTarget,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  summaryBox: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    gap: spacing.md,
  },
  peakRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  peakTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  bucketList: {
    gap: spacing.sm,
  },
  bucketRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  bucketMeta: {
    width: 96,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: radii.pill,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: radii.pill,
  },
  bucketCount: {
    width: 28,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  logsSection: {
    gap: spacing.sm,
  },
  logList: {
    borderRadius: radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
  },
  logRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
  },
  deleteBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.pill,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
});
