import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, Platform } from "react-native";
import * as Haptics from "expo-haptics";

import { buildBackwardEucharisticFast } from "@/liturgy/fasting";
import {
  createId,
  defaultSettings,
  getLocalDateKey,
  isGraveSeverity,
  isWithinIndulgenceWindow,
  mergeSinEntry,
  resolveIndulgenceStatus,
  upgradePendingIndulgencesOnConfession,
} from "@/services/domain";
import {
  cancelAllScheduledNotifications,
  syncAllNotifications,
} from "@/services/notifications";
import {
  applyAppSwitcherProtection,
  applyScreenshotProtection,
  hasKidModePin,
} from "@/services/security";
import {
  clearAllStorage,
  migrateLegacyConfessioData,
  storage,
  storageKeys,
} from "@/services/storage";
import {
  normalizeSettingsV3,
  resolveEffectiveProfile,
  type EffectiveTraditionProfile,
} from "@/traditions";
import type {
  AppDataSnapshot,
  AssignedPenance,
  BookmarkedDevotion,
  ConfessionRecord,
  CustomMissalNote,
  DevotionBookmarkKind,
  DevotionSchedule,
  EucharisticFastState,
  ExamenDraft,
  GraveSinAlertEvent,
  IndulgenceRecord,
  JournalEntry,
  LectioDraft,
  LiturgicalRiteId,
  NovenaRecord,
  ParishConfessionSlot,
  PersistedPrayerSession,
  PrayerCompanionMode,
  PrayerIntention,
  ReminderTime,
  SettingsState,
  SinEntry,
  TemptationLog,
  VirtueFocusState,
  VirtueReflectionOutcome,
} from "@/types";

export type HapticKind = "selection" | "light" | "medium" | "success" | "warning";

export type GranularClearTarget =
  | "sins"
  | "temptations"
  | "draft"
  | "indulgences"
  | "journal"
  | "devotions";

export interface ToastState {
  id: string;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export type NewSinInput = Omit<SinEntry, "id" | "timestamp"> & {
  id?: string;
  timestamp?: string;
};

export interface RecordConfessionOptions {
  date?: string;
  penanceDescription?: string;
  counselNotes?: string;
  note?: string;
  clearList?: boolean;
}

export interface RecordConfessionResult {
  record: ConfessionRecord;
  undo: () => Promise<void>;
}

export interface AddIndulgenceInput {
  date?: string;
  workTitle: string;
  appliedTo: "self" | "deceased_soul";
  beneficiaryName?: string;
  eucharistReceived: boolean;
  prayerForPopeSaid: boolean;
  fullDetachment: boolean;
  confessionDateLinked?: string | null;
}

export type SaveJournalEntryInput = Omit<JournalEntry, "id" | "date"> & {
  id?: string;
  date?: string;
};

export type NewParishSlotInput = Omit<ParishConfessionSlot, "id"> & {
  id?: string;
};

export interface PlanBackwardEucharisticFastInput {
  targetCommunionAt: Date;
  durationMinutes: number;
  plannedMassAt?: Date;
  notifyBeforeFastStarts?: boolean;
  notifyOnFastStart?: boolean;
  notifyOnComplete?: boolean;
}

export interface UpsertBookmarkedDevotionInput {
  kind: DevotionBookmarkKind;
  targetId: string;
  title: string;
  subtitle?: string;
  schedule?: DevotionSchedule;
}

export interface AppStoreContextValue {
  snapshot: AppDataSnapshot;
  effectiveProfile: EffectiveTraditionProfile;
  lastConfessionDate: string | null;
  sinList: SinEntry[];
  graveSinEvents: GraveSinAlertEvent[];
  penances: AssignedPenance[];
  confessionHistory: ConfessionRecord[];
  indulgenceRecords: IndulgenceRecord[];
  journalEntries: JournalEntry[];
  examenDraft: ExamenDraft | null;
  habitualSinsNote: string;
  temptationLogs: TemptationLog[];
  prayerSession: PersistedPrayerSession | null;
  prayerSessionsByMode: Partial<Record<PrayerCompanionMode, PersistedPrayerSession>>;
  bookmarkedDevotions: BookmarkedDevotion[];
  stationsIndex: number;
  lectioDraft: LectioDraft | null;
  eucharisticFast: EucharisticFastState | null;
  virtueFocus: VirtueFocusState | null;
  parishSchedules: ParishConfessionSlot[];
  prayerIntentions: PrayerIntention[];
  novenas: NovenaRecord[];
  customMissalNotes: CustomMissalNote[];
  settings: SettingsState;
  isHydrated: boolean;
  toast: ToastState | null;
  hasUnresolvedGraveSin: boolean;
  hasPendingPenance: boolean;

  addSin: (input: NewSinInput) => Promise<SinEntry>;
  addSinsBatch: (inputs: NewSinInput[]) => Promise<SinEntry[]>;
  updateSin: (id: string, patch: Partial<Omit<SinEntry, "id">>) => Promise<void>;
  toggleSinSpokenInBooth: (id: string) => Promise<void>;
  removeSinWithUndo: (id: string) => Promise<void>;
  clearSinListWithUndo: () => Promise<void>;

  recordConfession: (options?: RecordConfessionOptions) => Promise<RecordConfessionResult>;

  togglePenanceComplete: (id: string) => Promise<void>;
  addPenance: (description: string, counselNotes?: string) => Promise<AssignedPenance>;
  updatePenance: (
    id: string,
    patch: { description?: string; counselNotes?: string },
  ) => Promise<void>;
  deletePenanceWithUndo: (id: string) => Promise<void>;

  updateConfessionRecord: (id: string, patch: { note?: string }) => Promise<void>;
  deleteConfessionRecordWithUndo: (id: string) => Promise<void>;

  addIndulgenceRecord: (input: AddIndulgenceInput) => Promise<IndulgenceRecord>;
  updateIndulgenceRecord: (
    id: string,
    patch: Partial<AddIndulgenceInput>,
  ) => Promise<void>;
  deleteIndulgenceRecordWithUndo: (id: string) => Promise<void>;

  saveJournalEntry: (entry: SaveJournalEntryInput) => Promise<JournalEntry>;
  deleteJournalEntryWithUndo: (id: string) => Promise<void>;

  setHabitualSinsNote: (note: string) => Promise<void>;
  logTemptationWithUndo: (note?: string) => Promise<TemptationLog>;
  deleteTemptationWithUndo: (id: string) => Promise<void>;

  saveExamenDraft: (draft: ExamenDraft) => Promise<void>;
  clearExamenDraft: () => Promise<void>;

  savePrayerSession: (session: PersistedPrayerSession) => Promise<void>;
  clearPrayerSession: (mode?: PrayerCompanionMode) => Promise<void>;

  toggleBookmarkDevotion: (
    input: UpsertBookmarkedDevotionInput,
  ) => Promise<{ bookmarked: boolean; item?: BookmarkedDevotion }>;
  saveBookmarkedDevotion: (
    input: UpsertBookmarkedDevotionInput,
  ) => Promise<BookmarkedDevotion>;
  updateBookmarkSchedule: (
    id: string,
    schedule: DevotionSchedule | undefined,
  ) => Promise<void>;
  removeBookmarkWithUndo: (id: string) => Promise<void>;
  isDevotionBookmarked: (kind: DevotionBookmarkKind, targetId: string) => boolean;
  getBookmarkedDevotion: (
    kind: DevotionBookmarkKind,
    targetId: string,
  ) => BookmarkedDevotion | undefined;

  setStationsIndex: (index: number) => Promise<void>;
  saveLectioDraft: (draft: LectioDraft) => Promise<void>;
  clearLectioDraft: () => Promise<void>;

  startEucharisticFast: (
    durationMinutes: number,
    notifyOnComplete?: boolean,
  ) => Promise<EucharisticFastState>;
  planBackwardEucharisticFast: (
    input: PlanBackwardEucharisticFastInput,
  ) => Promise<EucharisticFastState>;
  updateEucharisticFastAlerts: (patch: {
    notifyBeforeFastStarts?: boolean;
    notifyOnFastStart?: boolean;
    notifyOnComplete?: boolean;
  }) => Promise<void>;
  clearEucharisticFast: () => Promise<void>;

  setActiveVirtue: (virtueId: string, intentionNote?: string) => Promise<void>;
  renewVirtueIntention: (note?: string, markRenewed?: boolean) => Promise<void>;
  logVirtueCheckIn: (outcome: VirtueReflectionOutcome, note?: string) => Promise<void>;
  deleteVirtueCheckIn: (id: string) => Promise<void>;
  clearVirtueFocus: () => Promise<void>;

  saveParishSlot: (input: NewParishSlotInput) => Promise<ParishConfessionSlot>;
  deleteParishSlotWithUndo: (id: string) => Promise<void>;

  addPrayerIntention: (
    name: string,
    category: "living" | "deceased",
    note?: string,
  ) => Promise<PrayerIntention>;
  updatePrayerIntention: (
    id: string,
    patch: { name?: string; category?: "living" | "deceased"; note?: string },
  ) => Promise<void>;
  deletePrayerIntentionWithUndo: (id: string) => Promise<void>;

  startNovena: (
    presetId: string,
    title: string,
    intention?: string,
    reminderEnabled?: boolean,
    reminderTime?: ReminderTime,
  ) => Promise<NovenaRecord>;
  updateNovena: (
    id: string,
    patch: { title?: string; intention?: string },
  ) => Promise<void>;
  markNovenaDayComplete: (id: string, dayNumber?: number) => Promise<void>;
  toggleNovenaDay: (id: string, dayNumber: number) => Promise<void>;
  toggleNovenaReminder: (id: string, enabled: boolean) => Promise<void>;
  updateNovenaReminderTime: (id: string, time: ReminderTime) => Promise<void>;
  deleteNovenaWithUndo: (id: string) => Promise<void>;

  saveCustomMissalNote: (riteId: LiturgicalRiteId, sectionId: string, text: string) => Promise<void>;
  deleteCustomMissalNote: (id: string) => Promise<void>;

  updateSettings: (partial: Partial<SettingsState>) => Promise<SettingsState>;
  setLastConfessionDate: (isoDate: string | null) => Promise<void>;

  clearGranularData: (target: GranularClearTarget) => Promise<void>;
  clearAllAppData: () => Promise<void>;

  triggerHaptic: (kind: HapticKind) => void;
  showToast: (message: string, onUndo?: () => void, undoLabel?: string) => void;
  dismissToast: () => void;
}

const createEmptySnapshot = (): AppDataSnapshot => ({
  lastConfessionDate: null,
  sinList: [],
  graveSinEvents: [],
  penances: [],
  confessionHistory: [],
  indulgenceRecords: [],
  journalEntries: [],
  examenDraft: null,
  habitualSinsNote: "",
  temptationLogs: [],
  prayerSession: null,
  prayerSessionsByMode: {},
  bookmarkedDevotions: [],
  stationsIndex: 0,
  lectioDraft: null,
  eucharisticFast: null,
  virtueFocus: null,
  parishSchedules: [],
  prayerIntentions: [],
  novenas: [],
  customMissalNotes: [],
  settings: {
    ...defaultSettings,
    calendarConfig: { ...defaultSettings.calendarConfig },
    dailyExamenTime: { ...defaultSettings.dailyExamenTime },
    dailyOfficeMorningTime: { ...defaultSettings.dailyOfficeMorningTime },
    dailyOfficeComplineTime: { ...defaultSettings.dailyOfficeComplineTime },
    angelusBells: {
      enabled: defaultSettings.angelusBells.enabled,
      morning: {
        enabled: defaultSettings.angelusBells.morning.enabled,
        time: { ...defaultSettings.angelusBells.morning.time },
      },
      noon: {
        enabled: defaultSettings.angelusBells.noon.enabled,
        time: { ...defaultSettings.angelusBells.noon.time },
      },
      evening: {
        enabled: defaultSettings.angelusBells.evening.enabled,
        time: { ...defaultSettings.angelusBells.evening.time },
      },
    },
    fastingReminderTime: { ...defaultSettings.fastingReminderTime },
    holyDayReminderTime: { ...defaultSettings.holyDayReminderTime },
  },
});

const NOTIFICATION_SETTING_KEYS: Array<keyof SettingsState> = [
  "riteId",
  "calendarConfig",
  "kidModeEnabled",
  "confessionReminderEnabled",
  "confessionCadenceDays",
  "graveSinReminderEnabled",
  "dailyExamenReminder",
  "dailyExamenTime",
  "penanceReminderEnabled",
  "dailyOfficeReminderEnabled",
  "dailyOfficeMorningTime",
  "dailyOfficeComplineTime",
  "angelusBells",
  "fastingReminderEnabled",
  "fastingReminderEveEnabled",
  "fastingReminderTime",
  "includeVoluntaryFastingReminders",
  "holyDayReminderEnabled",
  "holyDayReminderEveEnabled",
  "holyDayReminderTime",
  "firstFridayReminderEnabled",
  "firstSaturdayReminderEnabled",
  "sundayVigilReminderEnabled",
  "sundayMorningReminderEnabled",
  "discreetNotifications",
];

const warnDev = (context: string, error: unknown): void => {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn(`[Confessitron:store] ${context}`, error);
  }
};

function reinsertById<T extends { id: string }>(
  current: T[],
  item: T,
  originalIndex: number,
): T[] {
  if (current.some((existing) => existing.id === item.id)) {
    return current;
  }
  const next = [...current];
  const insertAt = Math.max(0, Math.min(originalIndex, next.length));
  next.splice(insertAt, 0, item);
  return next;
}

function computeNotificationFlags(data: AppDataSnapshot) {
  const unresolvedGraveEvents = data.graveSinEvents.filter((event) => !event.resolved);
  const graveSins = data.sinList.filter((sin) => isGraveSeverity(sin.severity));
  const hasUnresolvedGraveSin = unresolvedGraveEvents.length > 0 || graveSins.length > 0;

  const graveTimestamps = [
    ...unresolvedGraveEvents.map((e) => e.timestamp),
    ...graveSins.map((s) => s.timestamp),
  ].filter(Boolean);
  const earliestUnresolvedGraveAt =
    graveTimestamps.length > 0
      ? graveTimestamps.reduce((a, b) => (a < b ? a : b))
      : null;

  const pendingPenances = data.penances.filter((penance) => !penance.completed);
  const hasPendingPenance = pendingPenances.length > 0;
  const earliestPendingPenanceAt =
    pendingPenances.length > 0
      ? pendingPenances
          .map((p) => p.confessionDate)
          .filter(Boolean)
          .reduce((a, b) => (a < b ? a : b), pendingPenances[0].confessionDate)
      : null;

  const activeNovenasWithReminder = data.novenas.filter(
    (novena) => novena.reminderEnabled && !novena.completedAt,
  );
  const hasActiveNovenaReminder = activeNovenasWithReminder.length > 0;
  const seenNovenaTimes = new Set<string>();
  const novenaReminderTimes: ReminderTime[] = [];
  for (const novena of activeNovenasWithReminder) {
    const t = novena.reminderTime ?? { hour: 9, minute: 0 };
    const key = `${t.hour}:${t.minute}`;
    if (!seenNovenaTimes.has(key)) {
      seenNovenaTimes.add(key);
      novenaReminderTimes.push(t);
    }
  }

  return {
    settings: data.settings,
    lastConfessionDate: data.lastConfessionDate,
    hasUnresolvedGraveSin,
    hasPendingPenance,
    earliestUnresolvedGraveAt,
    earliestPendingPenanceAt,
    eucharisticFast: data.eucharisticFast,
    parishSchedules: data.parishSchedules,
    hasActiveNovenaReminder,
    novenaReminderTime: novenaReminderTimes[0],
    novenaReminderTimes,
    bookmarkedDevotions: data.bookmarkedDevotions,
  };
}

export const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<AppDataSnapshot>(createEmptySnapshot);
  const [isHydrated, setIsHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const stateRef = useRef<AppDataSnapshot>(snapshot);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wipeGenerationRef = useRef(0);
  const habitualWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const latestHabitualNoteRef = useRef<string>("");
  const prayerSessionWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const latestPrayerSessionRef = useRef<PersistedPrayerSession | null>(null);
  const latestPrayerSessionsByModeRef = useRef<
    Partial<Record<PrayerCompanionMode, PersistedPrayerSession>>
  >({});
  const lastSyncedDateKeyRef = useRef<string>(getLocalDateKey());

  const commitState = useCallback(
    (updater: (prev: AppDataSnapshot) => AppDataSnapshot): AppDataSnapshot => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setSnapshot(next);
      return next;
    },
    [],
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, onUndo?: () => void, undoLabel?: string) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }

      const wrappedUndo = onUndo
        ? () => {
            dismissToast();
            onUndo();
          }
        : undefined;

      setToast({
        id: createId("toast"),
        message,
        undoLabel: wrappedUndo ? (undoLabel ?? "Undo") : undefined,
        onUndo: wrappedUndo,
      });

      const durationMs = wrappedUndo ? 5000 : 3200;
      toastTimerRef.current = setTimeout(() => {
        toastTimerRef.current = null;
        setToast(null);
      }, durationMs);
    },
    [dismissToast],
  );

  const triggerHaptic = useCallback((kind: HapticKind) => {
    if (Platform.OS === "web" || !stateRef.current.settings.hapticsEnabled) {
      return;
    }
    try {
      switch (kind) {
        case "selection":
          void Haptics.selectionAsync();
          break;
        case "light":
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case "medium":
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case "success":
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case "warning":
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
      }
    } catch (error) {
      warnDev(`Haptic "${kind}" failed`, error);
    }
  }, []);

  // Hydrate state once on mount (after idempotent v1 -> v2 migration + v2 -> v3 settings normalization).
  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      try {
        await migrateLegacyConfessioData();

        const [
          lastConfessionDate,
          sinList,
          graveSinEvents,
          penances,
          confessionHistory,
          indulgenceRecords,
          journalEntries,
          examenDraft,
          habitualSinsNote,
          temptationLogs,
          prayerSession,
          prayerSessionsByMode,
          bookmarkedDevotions,
          stationsIndex,
          lectioDraft,
          eucharisticFast,
          virtueFocus,
          parishSchedules,
          prayerIntentions,
          novenas,
          customMissalNotes,
          storedSettings,
          pinConfigured,
        ] = await Promise.all([
          storage.get<string | null>(storageKeys.lastConfessionDate, null),
          storage.get<SinEntry[]>(storageKeys.sinList, []),
          storage.get<GraveSinAlertEvent[]>(storageKeys.graveSinEvents, []),
          storage.get<AssignedPenance[]>(storageKeys.penances, []),
          storage.get<ConfessionRecord[]>(storageKeys.confessionHistory, []),
          storage.get<IndulgenceRecord[]>(storageKeys.indulgenceRecords, []),
          storage.get<JournalEntry[]>(storageKeys.journalEntries, []),
          storage.get<ExamenDraft | null>(storageKeys.examenDraft, null),
          storage.get<string>(storageKeys.habitualSins, ""),
          storage.get<TemptationLog[]>(storageKeys.temptationLogs, []),
          storage.get<PersistedPrayerSession | null>(storageKeys.prayerSession, null),
          storage.get<Partial<Record<PrayerCompanionMode, PersistedPrayerSession>>>(
            storageKeys.prayerSessionsByMode,
            {},
          ),
          storage.get<BookmarkedDevotion[]>(storageKeys.bookmarkedDevotions, []),
          storage.get<number>(storageKeys.stationsIndex, 0),
          storage.get<LectioDraft | null>(storageKeys.lectioDraft, null),
          storage.get<EucharisticFastState | null>(storageKeys.eucharisticFast, null),
          storage.get<VirtueFocusState | null>(storageKeys.virtueFocus, null),
          storage.get<ParishConfessionSlot[]>(storageKeys.parishSchedules, []),
          storage.get<PrayerIntention[]>(storageKeys.prayerIntentions, []),
          storage.get<NovenaRecord[]>(storageKeys.novenas, []),
          storage.get<CustomMissalNote[]>(storageKeys.customMissalNotes, []),
          storage.get<unknown>(storageKeys.settings, null),
          hasKidModePin(),
        ]);

        if (!mounted) {
          return;
        }

        const normalizedSettings: SettingsState = {
          ...normalizeSettingsV3(storedSettings, defaultSettings),
          hasKidModePin: pinConfigured,
        };

        const safePrayerSession =
          prayerSession && typeof prayerSession === "object" ? prayerSession : null;
        const safeByMode: Partial<Record<PrayerCompanionMode, PersistedPrayerSession>> =
          prayerSessionsByMode && typeof prayerSessionsByMode === "object"
            ? { ...prayerSessionsByMode }
            : {};
        if (safePrayerSession && !safeByMode[safePrayerSession.mode]) {
          safeByMode[safePrayerSession.mode] = safePrayerSession;
        }

        const safeEucharisticFast: EucharisticFastState | null =
          eucharisticFast && typeof eucharisticFast === "object"
            ? {
                ...eucharisticFast,
                fastStartAt: eucharisticFast.fastStartAt || eucharisticFast.startedAt,
                startedAt: eucharisticFast.startedAt || eucharisticFast.fastStartAt,
              }
            : null;

        const hydrated: AppDataSnapshot = {
          lastConfessionDate,
          sinList: Array.isArray(sinList) ? sinList : [],
          graveSinEvents: Array.isArray(graveSinEvents) ? graveSinEvents : [],
          penances: Array.isArray(penances) ? penances : [],
          confessionHistory: Array.isArray(confessionHistory) ? confessionHistory : [],
          indulgenceRecords: Array.isArray(indulgenceRecords) ? indulgenceRecords : [],
          journalEntries: Array.isArray(journalEntries)
            ? [...journalEntries].sort((a, b) => b.date.localeCompare(a.date))
            : [],
          examenDraft,
          habitualSinsNote: typeof habitualSinsNote === "string" ? habitualSinsNote : "",
          temptationLogs: Array.isArray(temptationLogs) ? temptationLogs : [],
          prayerSession: safePrayerSession,
          prayerSessionsByMode: safeByMode,
          bookmarkedDevotions: Array.isArray(bookmarkedDevotions)
            ? bookmarkedDevotions
            : [],
          stationsIndex:
            typeof stationsIndex === "number" && Number.isFinite(stationsIndex)
              ? Math.max(0, Math.min(13, Math.floor(stationsIndex)))
              : 0,
          lectioDraft:
            lectioDraft && typeof lectioDraft === "object" ? lectioDraft : null,
          eucharisticFast: safeEucharisticFast,
          virtueFocus: virtueFocus && typeof virtueFocus === "object" ? virtueFocus : null,
          parishSchedules: Array.isArray(parishSchedules) ? parishSchedules : [],
          prayerIntentions: Array.isArray(prayerIntentions) ? prayerIntentions : [],
          novenas: Array.isArray(novenas) ? novenas : [],
          customMissalNotes: Array.isArray(customMissalNotes) ? customMissalNotes : [],
          settings: normalizedSettings,
        };

        latestHabitualNoteRef.current = hydrated.habitualSinsNote;
        latestPrayerSessionRef.current = hydrated.prayerSession;
        latestPrayerSessionsByModeRef.current = hydrated.prayerSessionsByMode;
        lastSyncedDateKeyRef.current = getLocalDateKey();
        stateRef.current = hydrated;
        setSnapshot(hydrated);
        setIsHydrated(true);

        void applyScreenshotProtection(normalizedSettings.preventScreenshots);
        void applyAppSwitcherProtection(normalizedSettings.hideInAppSwitcher);
        void syncAllNotifications(computeNotificationFlags(hydrated));
      } catch (error) {
        warnDev("Hydration failed", error);
        if (mounted) {
          setIsHydrated(true);
        }
      }
    };

    void hydrate();

    return () => {
      mounted = false;
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Re-sync rolling calendar-driven notifications (Fasting, Holy Days, Angelus Easter transition, Monthly bookmarks)
  // whenever the app returns to foreground on a new local calendar day.
  useEffect(() => {
    if (!isHydrated || Platform.OS === "web") {
      return;
    }
    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        const todayKey = getLocalDateKey();
        if (todayKey !== lastSyncedDateKeyRef.current) {
          lastSyncedDateKeyRef.current = todayKey;
          void syncAllNotifications(computeNotificationFlags(stateRef.current));
        }
      }
    });
    return () => sub.remove();
  }, [isHydrated]);

  // ─── Confession List (Sins) ────────────────────────────────────────────────

  const addSin = useCallback(
    async (input: NewSinInput): Promise<SinEntry> => {
      const nowIso = input.timestamp ?? new Date().toISOString();
      const entry: SinEntry = {
        id: input.id ?? createId("sin"),
        category: input.category,
        description: input.description.trim(),
        severity: input.severity,
        count: input.count,
        frequencyNote: input.frequencyNote?.trim() || undefined,
        circumstances: input.circumstances?.trim() || undefined,
        phraseStyle: input.phraseStyle,
        questionId: input.questionId,
        timestamp: nowIso,
        spokenInBooth: false,
      };

      const prevGrave = stateRef.current.graveSinEvents;
      const next = commitState((prev) => {
        const nextSinList = mergeSinEntry(prev.sinList, entry, "increment");
        const matched = nextSinList.find(
          (item) =>
            item.id === entry.id ||
            (entry.questionId && item.questionId === entry.questionId) ||
            (item.description.toLowerCase() === entry.description.toLowerCase() &&
              item.severity === entry.severity),
        );
        const linkedSinId = matched?.id ?? entry.id;

        let nextGraveEvents = prev.graveSinEvents;
        if (isGraveSeverity(entry.severity)) {
          const alreadyTracked = prev.graveSinEvents.some(
            (ev) => !ev.resolved && ev.sinId === linkedSinId,
          );
          if (!alreadyTracked) {
            nextGraveEvents = [
              {
                id: createId("grave"),
                sinId: linkedSinId,
                timestamp: nowIso,
                resolved: false,
              },
              ...prev.graveSinEvents,
            ];
          }
        }

        return {
          ...prev,
          sinList: nextSinList,
          graveSinEvents: nextGraveEvents,
        };
      });

      const writes: Promise<void>[] = [storage.set(storageKeys.sinList, next.sinList)];
      const graveChanged = next.graveSinEvents !== prevGrave;
      if (graveChanged) {
        writes.push(storage.set(storageKeys.graveSinEvents, next.graveSinEvents));
      }
      await Promise.all(writes);

      if (graveChanged) {
        await syncAllNotifications(computeNotificationFlags(next));
      }

      return (
        next.sinList.find(
          (item) =>
            item.id === entry.id ||
            (entry.questionId && item.questionId === entry.questionId) ||
            (item.description.toLowerCase() === entry.description.toLowerCase() &&
              item.severity === entry.severity),
        ) ?? entry
      );
    },
    [commitState],
  );

  const addSinsBatch = useCallback(
    async (inputs: NewSinInput[]): Promise<SinEntry[]> => {
      if (inputs.length === 0) {
        return stateRef.current.sinList;
      }

      const nowIso = new Date().toISOString();
      const prevGrave = stateRef.current.graveSinEvents;

      const next = commitState((prev) => {
        let nextSinList = prev.sinList;
        let nextGraveEvents = prev.graveSinEvents;

        for (const input of [...inputs].reverse()) {
          const description = input.description.trim();
          if (!description) {
            continue;
          }
          const entry: SinEntry = {
            id: input.id ?? createId("sin"),
            category: input.category,
            description,
            severity: input.severity,
            count: input.count,
            frequencyNote: input.frequencyNote?.trim() || undefined,
            circumstances: input.circumstances?.trim() || undefined,
            phraseStyle: input.phraseStyle,
            questionId: input.questionId,
            timestamp: input.timestamp ?? nowIso,
            spokenInBooth: false,
          };

          nextSinList = mergeSinEntry(nextSinList, entry, "replace");

          const saved = nextSinList.find((item) =>
            entry.questionId && item.questionId
              ? item.questionId === entry.questionId
              : item.description.trim().toLowerCase() === description.toLowerCase(),
          );
          const linkedSinId = saved?.id ?? entry.id;

          if (isGraveSeverity(entry.severity)) {
            const alreadyTracked = nextGraveEvents.some(
              (ev) => !ev.resolved && ev.sinId === linkedSinId,
            );
            if (!alreadyTracked) {
              nextGraveEvents = [
                {
                  id: createId("grave"),
                  sinId: linkedSinId,
                  timestamp: nowIso,
                  resolved: false,
                },
                ...nextGraveEvents,
              ];
            }
          } else {
            nextGraveEvents = nextGraveEvents.map((ev) =>
              !ev.resolved && ev.sinId === linkedSinId ? { ...ev, resolved: true } : ev,
            );
          }
        }

        return {
          ...prev,
          sinList: nextSinList,
          graveSinEvents: nextGraveEvents,
        };
      });

      const writes: Promise<void>[] = [storage.set(storageKeys.sinList, next.sinList)];
      const graveChanged = next.graveSinEvents !== prevGrave;
      if (graveChanged) {
        writes.push(storage.set(storageKeys.graveSinEvents, next.graveSinEvents));
      }
      await Promise.all(writes);

      if (graveChanged) {
        await syncAllNotifications(computeNotificationFlags(next));
      }

      return next.sinList;
    },
    [commitState],
  );

  const updateSin = useCallback(
    async (id: string, patch: Partial<Omit<SinEntry, "id">>): Promise<void> => {
      const prevGrave = stateRef.current.graveSinEvents;
      const next = commitState((prev) => {
        let updatedSeverity: SinEntry["severity"] | null = null;
        const nextSinList = prev.sinList.map((sin) => {
          if (sin.id !== id) {
            return sin;
          }
          const merged: SinEntry = {
            ...sin,
            ...patch,
            description:
              patch.description !== undefined ? patch.description.trim() : sin.description,
          };
          updatedSeverity = merged.severity;
          return merged;
        });

        let nextGraveEvents = prev.graveSinEvents;
        if (updatedSeverity !== null) {
          if (isGraveSeverity(updatedSeverity)) {
            const exists = prev.graveSinEvents.some((ev) => !ev.resolved && ev.sinId === id);
            if (!exists) {
              nextGraveEvents = [
                {
                  id: createId("grave"),
                  sinId: id,
                  timestamp: new Date().toISOString(),
                  resolved: false,
                },
                ...prev.graveSinEvents,
              ];
            }
          } else {
            nextGraveEvents = prev.graveSinEvents.map((ev) =>
              !ev.resolved && ev.sinId === id ? { ...ev, resolved: true } : ev,
            );
          }
        }

        return {
          ...prev,
          sinList: nextSinList,
          graveSinEvents: nextGraveEvents,
        };
      });

      const writes: Promise<void>[] = [storage.set(storageKeys.sinList, next.sinList)];
      const graveChanged = next.graveSinEvents !== prevGrave;
      if (graveChanged) {
        writes.push(storage.set(storageKeys.graveSinEvents, next.graveSinEvents));
      }
      await Promise.all(writes);

      if (graveChanged) {
        await syncAllNotifications(computeNotificationFlags(next));
      }
    },
    [commitState],
  );

  const toggleSinSpokenInBooth = useCallback(
    async (id: string): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        sinList: prev.sinList.map((sin) =>
          sin.id === id ? { ...sin, spokenInBooth: !sin.spokenInBooth } : sin,
        ),
      }));
      await storage.set(storageKeys.sinList, next.sinList);
    },
    [commitState],
  );

  const removeSinWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevSinList = stateRef.current.sinList;
      const prevGraveEvents = stateRef.current.graveSinEvents;
      const removedIndex = prevSinList.findIndex((sin) => sin.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevSinList[removedIndex];
      const removedGraveEvents = prevGraveEvents
        .map((ev, index) => ({ ev, index }))
        .filter(({ ev }) => ev.sinId === id);

      const next = commitState((prev) => ({
        ...prev,
        sinList: prev.sinList.filter((sin) => sin.id !== id),
        graveSinEvents: prev.graveSinEvents.filter((ev) => ev.sinId !== id),
      }));

      await Promise.all([
        storage.set(storageKeys.sinList, next.sinList),
        storage.set(storageKeys.graveSinEvents, next.graveSinEvents),
      ]);

      if (isGraveSeverity(removed.severity)) {
        await syncAllNotifications(computeNotificationFlags(next));
      }

      showToast("Removed from confession list", () => {
        const restored = commitState((curr) => {
          const nextSinList = reinsertById(curr.sinList, removed, removedIndex);
          let nextGraveEvents = curr.graveSinEvents;
          for (const { ev, index } of removedGraveEvents) {
            nextGraveEvents = reinsertById(nextGraveEvents, ev, index);
          }
          return {
            ...curr,
            sinList: nextSinList,
            graveSinEvents: nextGraveEvents,
          };
        });
        void Promise.all([
          storage.set(storageKeys.sinList, restored.sinList),
          storage.set(storageKeys.graveSinEvents, restored.graveSinEvents),
        ]).then(() => syncAllNotifications(computeNotificationFlags(restored)));
      });
    },
    [commitState, showToast],
  );

  const clearSinListWithUndo = useCallback(async (): Promise<void> => {
    const prevSinList = stateRef.current.sinList;
    const prevGraveEvents = stateRef.current.graveSinEvents;
    if (prevSinList.length === 0) {
      return;
    }

    const next = commitState((prev) => ({
      ...prev,
      sinList: [],
      graveSinEvents: prev.graveSinEvents.map((ev) =>
        ev.resolved ? ev : { ...ev, resolved: true },
      ),
    }));

    await Promise.all([
      storage.set(storageKeys.sinList, next.sinList),
      storage.set(storageKeys.graveSinEvents, next.graveSinEvents),
    ]);
    await syncAllNotifications(computeNotificationFlags(next));

    showToast("Confession list cleared", () => {
      const restored = commitState((curr) => ({
        ...curr,
        sinList: prevSinList,
        graveSinEvents: prevGraveEvents,
      }));
      void Promise.all([
        storage.set(storageKeys.sinList, restored.sinList),
        storage.set(storageKeys.graveSinEvents, restored.graveSinEvents),
      ]).then(() => syncAllNotifications(computeNotificationFlags(restored)));
    });
  }, [commitState, showToast]);

  // ─── Record Confession (Atomic + Full Undo) ────────────────────────────────

  const recordConfession = useCallback(
    async (options: RecordConfessionOptions = {}): Promise<RecordConfessionResult> => {
      const prev = stateRef.current;
      const confessionDateIso = options.date ?? new Date().toISOString();

      const shouldClearList =
        options.clearList !== undefined
          ? options.clearList
          : prev.settings.autoClearSinListOnConfession;

      const penanceText = options.penanceDescription?.trim();
      const newPenance: AssignedPenance | undefined = penanceText
        ? {
            id: createId("penance"),
            confessionDate: confessionDateIso,
            description: penanceText,
            counselNotes: options.counselNotes?.trim() || undefined,
            completed: false,
          }
        : undefined;

      const hadGraveMatter =
        prev.sinList.some((sin) => isGraveSeverity(sin.severity)) ||
        prev.graveSinEvents.some((ev) => !ev.resolved);

      const record: ConfessionRecord = {
        id: createId("confession"),
        date: confessionDateIso,
        tradition: "catholic",
        riteId: prev.settings.riteId,
        sinCount: prev.sinList.length,
        hadGraveMatter,
        penanceId: newPenance?.id,
        note: options.note?.trim() || undefined,
      };

      const nextGraveEvents = prev.graveSinEvents.map((ev) =>
        ev.resolved ? ev : { ...ev, resolved: true },
      );
      const nextPenances = newPenance ? [newPenance, ...prev.penances] : prev.penances;
      const nextHistory = [record, ...prev.confessionHistory];
      const nextIndulgences = upgradePendingIndulgencesOnConfession(
        prev.indulgenceRecords,
        confessionDateIso,
      );
      const nextSinList = shouldClearList ? [] : prev.sinList;

      const next = commitState((curr) => ({
        ...curr,
        lastConfessionDate: confessionDateIso,
        sinList: nextSinList,
        graveSinEvents: nextGraveEvents,
        penances: nextPenances,
        confessionHistory: nextHistory,
        indulgenceRecords: nextIndulgences,
        examenDraft: null,
      }));

      await Promise.all([
        storage.set(storageKeys.lastConfessionDate, next.lastConfessionDate),
        storage.set(storageKeys.sinList, next.sinList),
        storage.set(storageKeys.graveSinEvents, next.graveSinEvents),
        storage.set(storageKeys.penances, next.penances),
        storage.set(storageKeys.confessionHistory, next.confessionHistory),
        storage.set(storageKeys.indulgenceRecords, next.indulgenceRecords),
        storage.remove(storageKeys.examenDraft),
      ]);

      await syncAllNotifications(computeNotificationFlags(next));

      let undone = false;
      const undo = async (): Promise<void> => {
        if (undone) {
          return;
        }
        undone = true;
        dismissToast();

        const restored = commitState((curr) => ({
          ...curr,
          lastConfessionDate: prev.lastConfessionDate,
          sinList: prev.sinList,
          graveSinEvents: prev.graveSinEvents,
          penances: prev.penances,
          confessionHistory: prev.confessionHistory,
          indulgenceRecords: prev.indulgenceRecords,
          examenDraft: prev.examenDraft,
        }));

        await Promise.all([
          restored.lastConfessionDate
            ? storage.set(storageKeys.lastConfessionDate, restored.lastConfessionDate)
            : storage.remove(storageKeys.lastConfessionDate),
          storage.set(storageKeys.sinList, restored.sinList),
          storage.set(storageKeys.graveSinEvents, restored.graveSinEvents),
          storage.set(storageKeys.penances, restored.penances),
          storage.set(storageKeys.confessionHistory, restored.confessionHistory),
          storage.set(storageKeys.indulgenceRecords, restored.indulgenceRecords),
          restored.examenDraft
            ? storage.set(storageKeys.examenDraft, restored.examenDraft)
            : storage.remove(storageKeys.examenDraft),
        ]);

        await syncAllNotifications(computeNotificationFlags(restored));
      };

      showToast("Confession recorded", () => {
        void undo();
      });

      return { record, undo };
    },
    [commitState, dismissToast, showToast],
  );

  // ─── Assigned Penances ─────────────────────────────────────────────────────

  const togglePenanceComplete = useCallback(
    async (id: string): Promise<void> => {
      const nowIso = new Date().toISOString();
      const next = commitState((prev) => ({
        ...prev,
        penances: prev.penances.map((penance) => {
          if (penance.id !== id) {
            return penance;
          }
          const completed = !penance.completed;
          return {
            ...penance,
            completed,
            completedAt: completed ? nowIso : undefined,
          };
        }),
      }));

      await storage.set(storageKeys.penances, next.penances);
      await syncAllNotifications(computeNotificationFlags(next));
    },
    [commitState],
  );

  const addPenance = useCallback(
    async (description: string, counselNotes?: string): Promise<AssignedPenance> => {
      const penance: AssignedPenance = {
        id: createId("penance"),
        confessionDate: stateRef.current.lastConfessionDate ?? new Date().toISOString(),
        description: description.trim(),
        counselNotes: counselNotes?.trim() || undefined,
        completed: false,
      };

      const next = commitState((prev) => ({
        ...prev,
        penances: [penance, ...prev.penances],
      }));

      await storage.set(storageKeys.penances, next.penances);
      await syncAllNotifications(computeNotificationFlags(next));
      return penance;
    },
    [commitState],
  );

  const updatePenance = useCallback(
    async (
      id: string,
      patch: { description?: string; counselNotes?: string },
    ): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        penances: prev.penances.map((penance) => {
          if (penance.id !== id) {
            return penance;
          }
          return {
            ...penance,
            description:
              patch.description !== undefined
                ? patch.description.trim() || penance.description
                : penance.description,
            counselNotes:
              patch.counselNotes !== undefined
                ? patch.counselNotes.trim() || undefined
                : penance.counselNotes,
          };
        }),
      }));
      await storage.set(storageKeys.penances, next.penances);
    },
    [commitState],
  );

  const updateConfessionRecord = useCallback(
    async (id: string, patch: { note?: string }): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        confessionHistory: prev.confessionHistory.map((rec) =>
          rec.id === id
            ? { ...rec, note: patch.note?.trim() || undefined }
            : rec,
        ),
      }));
      await storage.set(storageKeys.confessionHistory, next.confessionHistory);
    },
    [commitState],
  );

  const deleteConfessionRecordWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevHistory = stateRef.current.confessionHistory;
      const removedIndex = prevHistory.findIndex((rec) => rec.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevHistory[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        confessionHistory: prev.confessionHistory.filter((rec) => rec.id !== id),
      }));
      await storage.set(storageKeys.confessionHistory, next.confessionHistory);

      showToast("Confession history entry removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          confessionHistory: reinsertById(curr.confessionHistory, removed, removedIndex),
        }));
        void storage.set(storageKeys.confessionHistory, restored.confessionHistory);
      });
    },
    [commitState, showToast],
  );

  const deletePenanceWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevPenances = stateRef.current.penances;
      const removedIndex = prevPenances.findIndex((p) => p.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevPenances[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        penances: prev.penances.filter((p) => p.id !== id),
      }));

      await storage.set(storageKeys.penances, next.penances);
      await syncAllNotifications(computeNotificationFlags(next));

      showToast("Penance removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          penances: reinsertById(curr.penances, removed, removedIndex),
        }));
        void storage
          .set(storageKeys.penances, restored.penances)
          .then(() => syncAllNotifications(computeNotificationFlags(restored)));
      });
    },
    [commitState, showToast],
  );

  // ─── Indulgence Records (Enchiridion Norms 18 & 20) ────────────────────────

  const addIndulgenceRecord = useCallback(
    async (input: AddIndulgenceInput): Promise<IndulgenceRecord> => {
      const now = new Date();
      const dateKey = input.date ?? getLocalDateKey(now);
      const current = stateRef.current;

      const candidateConfession =
        input.confessionDateLinked !== undefined
          ? input.confessionDateLinked
          : current.lastConfessionDate;

      const linkedConfession =
        candidateConfession && isWithinIndulgenceWindow(dateKey, candidateConfession)
          ? candidateConfession
          : null;

      const status = resolveIndulgenceStatus({
        date: dateKey,
        eucharistReceived: input.eucharistReceived,
        prayerForPopeSaid: input.prayerForPopeSaid,
        fullDetachment: input.fullDetachment,
        hasLinkedConfession: linkedConfession !== null,
        existingRecords: current.indulgenceRecords,
      });

      const record: IndulgenceRecord = {
        id: createId("indulg"),
        date: dateKey,
        workTitle: input.workTitle.trim(),
        appliedTo: input.appliedTo,
        beneficiaryName:
          input.appliedTo === "deceased_soul" && input.beneficiaryName?.trim()
            ? input.beneficiaryName.trim()
            : undefined,
        eucharistReceived: input.eucharistReceived,
        prayerForPopeSaid: input.prayerForPopeSaid,
        fullDetachment: input.fullDetachment,
        confessionDateLinked: linkedConfession,
        status,
        createdAt: now.toISOString(),
      };

      const next = commitState((prev) => ({
        ...prev,
        indulgenceRecords: [record, ...prev.indulgenceRecords],
      }));

      await storage.set(storageKeys.indulgenceRecords, next.indulgenceRecords);
      return record;
    },
    [commitState],
  );

  const updateIndulgenceRecord = useCallback(
    async (id: string, patch: Partial<AddIndulgenceInput>): Promise<void> => {
      const current = stateRef.current;
      const existing = current.indulgenceRecords.find((r) => r.id === id);
      if (!existing) {
        return;
      }

      const nextDate = patch.date ?? existing.date;
      const nextAppliedTo = patch.appliedTo ?? existing.appliedTo;
      const nextEucharist = patch.eucharistReceived ?? existing.eucharistReceived;
      const nextPope = patch.prayerForPopeSaid ?? existing.prayerForPopeSaid;
      const nextDetachment = patch.fullDetachment ?? existing.fullDetachment;
      const candidateConfession =
        patch.confessionDateLinked !== undefined
          ? patch.confessionDateLinked
          : (existing.confessionDateLinked ?? current.lastConfessionDate);
      const linkedConfession =
        candidateConfession && isWithinIndulgenceWindow(nextDate, candidateConfession)
          ? candidateConfession
          : null;

      const status = resolveIndulgenceStatus({
        date: nextDate,
        eucharistReceived: nextEucharist,
        prayerForPopeSaid: nextPope,
        fullDetachment: nextDetachment,
        hasLinkedConfession: linkedConfession !== null,
        existingRecords: current.indulgenceRecords,
        ignoreRecordId: id,
      });

      const updated: IndulgenceRecord = {
        ...existing,
        date: nextDate,
        workTitle:
          patch.workTitle !== undefined
            ? patch.workTitle.trim() || existing.workTitle
            : existing.workTitle,
        appliedTo: nextAppliedTo,
        beneficiaryName:
          nextAppliedTo === "deceased_soul"
            ? (patch.beneficiaryName !== undefined
                ? patch.beneficiaryName.trim() || undefined
                : existing.beneficiaryName)
            : undefined,
        eucharistReceived: nextEucharist,
        prayerForPopeSaid: nextPope,
        fullDetachment: nextDetachment,
        confessionDateLinked: linkedConfession,
        status,
      };

      const next = commitState((prev) => ({
        ...prev,
        indulgenceRecords: prev.indulgenceRecords.map((r) =>
          r.id === id ? updated : r,
        ),
      }));

      await storage.set(storageKeys.indulgenceRecords, next.indulgenceRecords);
    },
    [commitState],
  );

  const deleteIndulgenceRecordWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevRecords = stateRef.current.indulgenceRecords;
      const removedIndex = prevRecords.findIndex((r) => r.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevRecords[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        indulgenceRecords: prev.indulgenceRecords.filter((r) => r.id !== id),
      }));

      await storage.set(storageKeys.indulgenceRecords, next.indulgenceRecords);

      showToast("Indulgence entry removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          indulgenceRecords: reinsertById(
            curr.indulgenceRecords,
            removed,
            removedIndex,
          ),
        }));
        void storage.set(storageKeys.indulgenceRecords, restored.indulgenceRecords);
      });
    },
    [commitState, showToast],
  );

  // ─── Spiritual Journal ─────────────────────────────────────────────────────

  const saveJournalEntry = useCallback(
    async (input: SaveJournalEntryInput): Promise<JournalEntry> => {
      const nowIso = new Date().toISOString();
      const existing = input.id
        ? stateRef.current.journalEntries.find((e) => e.id === input.id)
        : undefined;

      const saved: JournalEntry = {
        id: existing?.id ?? input.id ?? createId("journal"),
        date: input.date ?? existing?.date ?? nowIso,
        updatedAt: nowIso,
        mode: input.mode,
        title: input.title?.trim() || undefined,
        mood: input.mood,
        sections: { ...input.sections },
        directorGuidance: input.directorGuidance?.trim() || undefined,
        followsDirectionSession: input.followsDirectionSession,
      };

      const next = commitState((prev) => {
        const nextEntries = existing
          ? prev.journalEntries.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev.journalEntries];
        return {
          ...prev,
          journalEntries: [...nextEntries].sort((a, b) => b.date.localeCompare(a.date)),
        };
      });

      await storage.set(storageKeys.journalEntries, next.journalEntries);
      return saved;
    },
    [commitState],
  );

  const deleteJournalEntryWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevEntries = stateRef.current.journalEntries;
      const removedIndex = prevEntries.findIndex((entry) => entry.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevEntries[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((entry) => entry.id !== id),
      }));

      await storage.set(storageKeys.journalEntries, next.journalEntries);

      showToast("Journal entry deleted", () => {
        const restored = commitState((curr) => ({
          ...curr,
          journalEntries: [
            ...reinsertById(curr.journalEntries, removed, removedIndex),
          ].sort((a, b) => b.date.localeCompare(a.date)),
        }));
        void storage.set(storageKeys.journalEntries, restored.journalEntries);
      });
    },
    [commitState, showToast],
  );

  // ─── Habitual Sins Note ────────────────────────────────────────────────────

  const setHabitualSinsNote = useCallback(
    async (note: string): Promise<void> => {
      const generation = wipeGenerationRef.current;
      latestHabitualNoteRef.current = note;
      commitState((prev) => ({
        ...prev,
        habitualSinsNote: note,
      }));

      const nextWrite = habitualWriteQueueRef.current
        .catch(() => undefined)
        .then(() => {
          if (wipeGenerationRef.current !== generation) {
            return;
          }
          return storage.set(
            storageKeys.habitualSins,
            latestHabitualNoteRef.current,
          );
        });
      habitualWriteQueueRef.current = nextWrite;
      await nextWrite;
    },
    [commitState],
  );

  // ─── Temptation Logs ───────────────────────────────────────────────────────

  const logTemptationWithUndo = useCallback(
    async (note?: string): Promise<TemptationLog> => {
      const now = new Date();
      const log: TemptationLog = {
        id: createId("tempt"),
        timestamp: now.toISOString(),
        hour: now.getHours(),
        note: note?.trim() || undefined,
      };

      const next = commitState((prev) => ({
        ...prev,
        temptationLogs: [log, ...prev.temptationLogs],
      }));

      await storage.set(storageKeys.temptationLogs, next.temptationLogs);

      showToast("Temptation logged", () => {
        const restored = commitState((curr) => ({
          ...curr,
          temptationLogs: curr.temptationLogs.filter((item) => item.id !== log.id),
        }));
        void storage.set(storageKeys.temptationLogs, restored.temptationLogs);
      });

      return log;
    },
    [commitState, showToast],
  );

  const deleteTemptationWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevLogs = stateRef.current.temptationLogs;
      const removedIndex = prevLogs.findIndex((item) => item.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevLogs[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        temptationLogs: prev.temptationLogs.filter((item) => item.id !== id),
      }));

      await storage.set(storageKeys.temptationLogs, next.temptationLogs);

      showToast("Temptation entry removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          temptationLogs: reinsertById(
            curr.temptationLogs,
            removed,
            removedIndex,
          ),
        }));
        void storage.set(storageKeys.temptationLogs, restored.temptationLogs);
      });
    },
    [commitState, showToast],
  );

  // ─── Examen Draft ──────────────────────────────────────────────────────────

  const saveExamenDraft = useCallback(
    async (draft: ExamenDraft): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        examenDraft: draft,
      }));
      await storage.set(storageKeys.examenDraft, next.examenDraft);
    },
    [commitState],
  );

  const clearExamenDraft = useCallback(async (): Promise<void> => {
    commitState((prev) => ({
      ...prev,
      examenDraft: null,
    }));
    await storage.remove(storageKeys.examenDraft);
  }, [commitState]);

  // ─── Prayer Companion Session Persistence (Per-Chaplet + Active) ───────────

  const savePrayerSession = useCallback(
    async (session: PersistedPrayerSession): Promise<void> => {
      const generation = wipeGenerationRef.current;
      latestPrayerSessionRef.current = session;
      const nextByMode: Partial<Record<PrayerCompanionMode, PersistedPrayerSession>> = {
        ...latestPrayerSessionsByModeRef.current,
        [session.mode]: session,
      };
      latestPrayerSessionsByModeRef.current = nextByMode;

      commitState((prev) => ({
        ...prev,
        prayerSession: session,
        prayerSessionsByMode: nextByMode,
      }));

      const nextWrite = prayerSessionWriteQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          if (wipeGenerationRef.current !== generation) {
            return;
          }
          const latest = latestPrayerSessionRef.current;
          const latestMap = latestPrayerSessionsByModeRef.current;
          await Promise.all([
            latest
              ? storage.set(storageKeys.prayerSession, latest)
              : storage.remove(storageKeys.prayerSession),
            storage.set(storageKeys.prayerSessionsByMode, latestMap),
          ]);
        });
      prayerSessionWriteQueueRef.current = nextWrite;
      await nextWrite;
    },
    [commitState],
  );

  const clearPrayerSession = useCallback(
    async (mode?: PrayerCompanionMode): Promise<void> => {
      const generation = wipeGenerationRef.current;
      const targetMode = mode ?? latestPrayerSessionRef.current?.mode;
      const nextByMode = { ...latestPrayerSessionsByModeRef.current };
      if (targetMode) {
        delete nextByMode[targetMode];
      } else {
        for (const key of Object.keys(nextByMode) as PrayerCompanionMode[]) {
          delete nextByMode[key];
        }
      }
      latestPrayerSessionsByModeRef.current = nextByMode;

      if (!mode || latestPrayerSessionRef.current?.mode === mode) {
        latestPrayerSessionRef.current = null;
      }

      commitState((prev) => ({
        ...prev,
        prayerSession:
          !mode || prev.prayerSession?.mode === mode ? null : prev.prayerSession,
        prayerSessionsByMode: nextByMode,
      }));

      const nextWrite = prayerSessionWriteQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          if (wipeGenerationRef.current !== generation) {
            return;
          }
          await Promise.all([
            latestPrayerSessionRef.current
              ? storage.set(storageKeys.prayerSession, latestPrayerSessionRef.current)
              : storage.remove(storageKeys.prayerSession),
            storage.set(storageKeys.prayerSessionsByMode, latestPrayerSessionsByModeRef.current),
          ]);
        });
      prayerSessionWriteQueueRef.current = nextWrite;
      await nextWrite;
    },
    [commitState],
  );

  // ─── Bookmarked Devotions & Flexible Reminder Schedules ────────────────────

  const isDevotionBookmarked = useCallback(
    (kind: DevotionBookmarkKind, targetId: string): boolean =>
      stateRef.current.bookmarkedDevotions.some(
        (b) => b.kind === kind && b.targetId === targetId,
      ),
    [],
  );

  const getBookmarkedDevotion = useCallback(
    (kind: DevotionBookmarkKind, targetId: string): BookmarkedDevotion | undefined =>
      stateRef.current.bookmarkedDevotions.find(
        (b) => b.kind === kind && b.targetId === targetId,
      ),
    [],
  );

  const saveBookmarkedDevotion = useCallback(
    async (input: UpsertBookmarkedDevotionInput): Promise<BookmarkedDevotion> => {
      const existing = stateRef.current.bookmarkedDevotions.find(
        (b) => b.kind === input.kind && b.targetId === input.targetId,
      );
      const hasExplicitSchedule = "schedule" in input;
      const item: BookmarkedDevotion = existing
        ? {
            ...existing,
            title: input.title.trim(),
            subtitle: input.subtitle?.trim() || existing.subtitle,
            schedule: hasExplicitSchedule ? input.schedule : existing.schedule,
          }
        : {
            id: createId("bmk"),
            kind: input.kind,
            targetId: input.targetId,
            title: input.title.trim(),
            subtitle: input.subtitle?.trim() || undefined,
            createdAt: new Date().toISOString(),
            schedule: input.schedule,
          };

      const next = commitState((prev) => ({
        ...prev,
        bookmarkedDevotions: existing
          ? prev.bookmarkedDevotions.map((b) => (b.id === existing.id ? item : b))
          : [item, ...prev.bookmarkedDevotions],
      }));

      await storage.set(storageKeys.bookmarkedDevotions, next.bookmarkedDevotions);
      await syncAllNotifications(computeNotificationFlags(next));
      return item;
    },
    [commitState],
  );

  const toggleBookmarkDevotion = useCallback(
    async (
      input: UpsertBookmarkedDevotionInput,
    ): Promise<{ bookmarked: boolean; item?: BookmarkedDevotion }> => {
      const existing = stateRef.current.bookmarkedDevotions.find(
        (b) => b.kind === input.kind && b.targetId === input.targetId,
      );
      if (existing) {
        const next = commitState((prev) => ({
          ...prev,
          bookmarkedDevotions: prev.bookmarkedDevotions.filter(
            (b) => b.id !== existing.id,
          ),
        }));
        await storage.set(storageKeys.bookmarkedDevotions, next.bookmarkedDevotions);
        await syncAllNotifications(computeNotificationFlags(next));
        return { bookmarked: false };
      }
      const created = await saveBookmarkedDevotion(input);
      return { bookmarked: true, item: created };
    },
    [commitState, saveBookmarkedDevotion],
  );

  const updateBookmarkSchedule = useCallback(
    async (id: string, schedule: DevotionSchedule | undefined): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        bookmarkedDevotions: prev.bookmarkedDevotions.map((b) =>
          b.id === id ? { ...b, schedule } : b,
        ),
      }));
      await storage.set(storageKeys.bookmarkedDevotions, next.bookmarkedDevotions);
      await syncAllNotifications(computeNotificationFlags(next));
    },
    [commitState],
  );

  const removeBookmarkWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevBookmarks = stateRef.current.bookmarkedDevotions;
      const removedIndex = prevBookmarks.findIndex((b) => b.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevBookmarks[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        bookmarkedDevotions: prev.bookmarkedDevotions.filter((b) => b.id !== id),
      }));
      await storage.set(storageKeys.bookmarkedDevotions, next.bookmarkedDevotions);
      await syncAllNotifications(computeNotificationFlags(next));

      showToast("Removed from saved devotions", () => {
        const restored = commitState((curr) => ({
          ...curr,
          bookmarkedDevotions: reinsertById(
            curr.bookmarkedDevotions,
            removed,
            removedIndex,
          ),
        }));
        void storage
          .set(storageKeys.bookmarkedDevotions, restored.bookmarkedDevotions)
          .then(() => syncAllNotifications(computeNotificationFlags(restored)));
      });
    },
    [commitState, showToast],
  );

  // ─── Stations & Lectio Divina Draft Persistence ────────────────────────────

  const setStationsIndex = useCallback(
    async (index: number): Promise<void> => {
      const clamped = Math.max(0, Math.min(13, Math.floor(index)));
      commitState((prev) => ({
        ...prev,
        stationsIndex: clamped,
      }));
      await storage.set(storageKeys.stationsIndex, clamped);
    },
    [commitState],
  );

  const saveLectioDraft = useCallback(
    async (draft: LectioDraft): Promise<void> => {
      commitState((prev) => ({
        ...prev,
        lectioDraft: draft,
      }));
      await storage.set(storageKeys.lectioDraft, draft);
    },
    [commitState],
  );

  const clearLectioDraft = useCallback(async (): Promise<void> => {
    commitState((prev) => ({
      ...prev,
      lectioDraft: null,
    }));
    await storage.remove(storageKeys.lectioDraft);
  }, [commitState]);

  // ─── Eucharistic Fast Planner (Backwards from Mass + Start Now) ────────────

  const startEucharisticFast = useCallback(
    async (
      durationMinutes: number,
      notifyOnComplete = false,
    ): Promise<EucharisticFastState> => {
      const safeDuration = Math.max(15, Math.min(720, Math.round(durationMinutes)));
      const now = new Date();
      const nowIso = now.toISOString();
      const target = new Date(now.getTime() + safeDuration * 60 * 1000);
      const fast: EucharisticFastState = {
        mode: "start_now",
        fastStartAt: nowIso,
        startedAt: nowIso,
        durationMinutes: safeDuration,
        targetCommunionAt: target.toISOString(),
        notifyBeforeFastStarts: false,
        notifyOnFastStart: false,
        notifyOnComplete,
      };

      const next = commitState((prev) => ({
        ...prev,
        eucharisticFast: fast,
      }));
      await storage.set(storageKeys.eucharisticFast, fast);
      await syncAllNotifications(computeNotificationFlags(next));
      return fast;
    },
    [commitState],
  );

  const planBackwardEucharisticFast = useCallback(
    async (
      input: PlanBackwardEucharisticFastInput,
    ): Promise<EucharisticFastState> => {
      const safeDuration = Math.max(15, Math.min(720, Math.round(input.durationMinutes)));
      const fast = buildBackwardEucharisticFast({
        targetCommunionAt: input.targetCommunionAt,
        durationMinutes: safeDuration,
        plannedMassAt: input.plannedMassAt,
        notifyBeforeFastStarts: input.notifyBeforeFastStarts ?? true,
        notifyOnFastStart: input.notifyOnFastStart ?? true,
        notifyOnComplete: input.notifyOnComplete ?? true,
      });

      const next = commitState((prev) => ({
        ...prev,
        eucharisticFast: fast,
      }));
      await storage.set(storageKeys.eucharisticFast, fast);
      await syncAllNotifications(computeNotificationFlags(next));
      return fast;
    },
    [commitState],
  );

  const updateEucharisticFastAlerts = useCallback(
    async (patch: {
      notifyBeforeFastStarts?: boolean;
      notifyOnFastStart?: boolean;
      notifyOnComplete?: boolean;
    }): Promise<void> => {
      const current = stateRef.current.eucharisticFast;
      if (!current) {
        return;
      }
      const updated: EucharisticFastState = {
        ...current,
        ...(patch.notifyBeforeFastStarts !== undefined
          ? { notifyBeforeFastStarts: patch.notifyBeforeFastStarts }
          : {}),
        ...(patch.notifyOnFastStart !== undefined
          ? { notifyOnFastStart: patch.notifyOnFastStart }
          : {}),
        ...(patch.notifyOnComplete !== undefined
          ? { notifyOnComplete: patch.notifyOnComplete }
          : {}),
      };
      const next = commitState((prev) => ({
        ...prev,
        eucharisticFast: updated,
      }));
      await storage.set(storageKeys.eucharisticFast, updated);
      await syncAllNotifications(computeNotificationFlags(next));
    },
    [commitState],
  );

  const clearEucharisticFast = useCallback(async (): Promise<void> => {
    const next = commitState((prev) => ({
      ...prev,
      eucharisticFast: null,
    }));
    await storage.remove(storageKeys.eucharisticFast);
    await syncAllNotifications(computeNotificationFlags(next));
  }, [commitState]);

  // ─── Particular Examen & Virtue Focus (Zero Streaks / Non-Punitive) ────────

  const setActiveVirtue = useCallback(
    async (virtueId: string, intentionNote?: string): Promise<void> => {
      const todayKey = getLocalDateKey();
      const next = commitState((prev) => {
        const isSameVirtue = prev.virtueFocus?.activeVirtueId === virtueId;
        const resolvedNote =
          intentionNote !== undefined
            ? intentionNote.trim() || undefined
            : isSameVirtue
              ? prev.virtueFocus?.intentionNote
              : undefined;
        return {
          ...prev,
          virtueFocus: {
            activeVirtueId: virtueId,
            renewedDate: todayKey,
            intentionNote: resolvedNote,
            checkIns: prev.virtueFocus?.checkIns ?? [],
          },
        };
      });
      await storage.set(storageKeys.virtueFocus, next.virtueFocus);
    },
    [commitState],
  );

  const renewVirtueIntention = useCallback(
    async (note?: string, markRenewed = true): Promise<void> => {
      const todayKey = getLocalDateKey();
      const next = commitState((prev) => {
        if (!prev.virtueFocus) {
          return prev;
        }
        return {
          ...prev,
          virtueFocus: {
            ...prev.virtueFocus,
            renewedDate: markRenewed ? todayKey : prev.virtueFocus.renewedDate,
            intentionNote:
              note !== undefined ? note.trim() || undefined : prev.virtueFocus.intentionNote,
          },
        };
      });
      if (next.virtueFocus) {
        await storage.set(storageKeys.virtueFocus, next.virtueFocus);
      }
    },
    [commitState],
  );

  const logVirtueCheckIn = useCallback(
    async (outcome: VirtueReflectionOutcome, note?: string): Promise<void> => {
      const currentFocus = stateRef.current.virtueFocus;
      if (!currentFocus) {
        return;
      }
      const checkIn = {
        id: createId("virtue"),
        date: getLocalDateKey(),
        virtueId: currentFocus.activeVirtueId,
        outcome,
        note: note?.trim() || undefined,
      };
      const next = commitState((prev) => {
        if (!prev.virtueFocus) {
          return prev;
        }
        return {
          ...prev,
          virtueFocus: {
            ...prev.virtueFocus,
            checkIns: [checkIn, ...prev.virtueFocus.checkIns].slice(0, 60),
          },
        };
      });
      if (next.virtueFocus) {
        await storage.set(storageKeys.virtueFocus, next.virtueFocus);
      }
    },
    [commitState],
  );

  const deleteVirtueCheckIn = useCallback(
    async (id: string): Promise<void> => {
      const next = commitState((prev) => {
        if (!prev.virtueFocus) {
          return prev;
        }
        return {
          ...prev,
          virtueFocus: {
            ...prev.virtueFocus,
            checkIns: prev.virtueFocus.checkIns.filter((c) => c.id !== id),
          },
        };
      });
      if (next.virtueFocus) {
        await storage.set(storageKeys.virtueFocus, next.virtueFocus);
      }
    },
    [commitState],
  );

  const clearVirtueFocus = useCallback(async (): Promise<void> => {
    commitState((prev) => ({
      ...prev,
      virtueFocus: null,
    }));
    await storage.remove(storageKeys.virtueFocus);
  }, [commitState]);

  // ─── Local Parish Confession & Mass Schedule ───────────────────────────────

  const saveParishSlot = useCallback(
    async (input: NewParishSlotInput): Promise<ParishConfessionSlot> => {
      const slot: ParishConfessionSlot = {
        id: input.id ?? createId("parish"),
        kind: input.kind ?? "confession",
        parishName: input.parishName.trim() || "My Parish",
        dayOfWeek: input.dayOfWeek,
        startHour: input.startHour,
        startMinute: input.startMinute,
        endHour: input.endHour,
        endMinute: input.endMinute,
        reminderLeadMinutes: input.reminderLeadMinutes ?? 30,
        note: input.note?.trim() || undefined,
        reminderEnabled: Boolean(input.reminderEnabled),
      };

      const next = commitState((prev) => {
        const exists = prev.parishSchedules.some((item) => item.id === slot.id);
        const updated = exists
          ? prev.parishSchedules.map((item) => (item.id === slot.id ? slot : item))
          : [...prev.parishSchedules, slot];
        return {
          ...prev,
          parishSchedules: updated.slice(0, 12),
        };
      });

      await storage.set(storageKeys.parishSchedules, next.parishSchedules);
      await syncAllNotifications(computeNotificationFlags(next));
      return slot;
    },
    [commitState],
  );

  const deleteParishSlotWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevSlots = stateRef.current.parishSchedules;
      const removedIndex = prevSlots.findIndex((item) => item.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevSlots[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        parishSchedules: prev.parishSchedules.filter((item) => item.id !== id),
      }));

      await storage.set(storageKeys.parishSchedules, next.parishSchedules);
      await syncAllNotifications(computeNotificationFlags(next));

      showToast("Parish schedule removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          parishSchedules: reinsertById(
            curr.parishSchedules,
            removed,
            removedIndex,
          ),
        }));
        void storage
          .set(storageKeys.parishSchedules, restored.parishSchedules)
          .then(() => syncAllNotifications(computeNotificationFlags(restored)));
      });
    },
    [commitState, showToast],
  );

  // ─── Prayer Intentions (Living & Holy Souls in Purgatory) ──────────────────

  const addPrayerIntention = useCallback(
    async (
      name: string,
      category: "living" | "deceased",
      note?: string,
    ): Promise<PrayerIntention> => {
      const intention: PrayerIntention = {
        id: createId("intent"),
        name: name.trim(),
        category,
        note: note?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      const next = commitState((prev) => ({
        ...prev,
        prayerIntentions: [intention, ...prev.prayerIntentions],
      }));

      await storage.set(storageKeys.prayerIntentions, next.prayerIntentions);
      return intention;
    },
    [commitState],
  );

  const updatePrayerIntention = useCallback(
    async (
      id: string,
      patch: { name?: string; category?: "living" | "deceased"; note?: string },
    ): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        prayerIntentions: prev.prayerIntentions.map((item) => {
          if (item.id !== id) {
            return item;
          }
          return {
            ...item,
            name:
              patch.name !== undefined
                ? patch.name.trim() || item.name
                : item.name,
            category: patch.category ?? item.category,
            note:
              patch.note !== undefined
                ? patch.note.trim() || undefined
                : item.note,
          };
        }),
      }));
      await storage.set(storageKeys.prayerIntentions, next.prayerIntentions);
    },
    [commitState],
  );

  const deletePrayerIntentionWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevIntentions = stateRef.current.prayerIntentions;
      const removedIndex = prevIntentions.findIndex((item) => item.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevIntentions[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        prayerIntentions: prev.prayerIntentions.filter((item) => item.id !== id),
      }));

      await storage.set(storageKeys.prayerIntentions, next.prayerIntentions);

      showToast("Prayer intention removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          prayerIntentions: reinsertById(
            curr.prayerIntentions,
            removed,
            removedIndex,
          ),
        }));
        void storage.set(storageKeys.prayerIntentions, restored.prayerIntentions);
      });
    },
    [commitState, showToast],
  );

  // ─── Non-Punitive 9-Day Novenas ────────────────────────────────────────────

  const startNovena = useCallback(
    async (
      presetId: string,
      title: string,
      intention?: string,
      reminderEnabled = false,
      reminderTime?: ReminderTime,
    ): Promise<NovenaRecord> => {
      const novena: NovenaRecord = {
        id: createId("novena"),
        presetId,
        title: title.trim(),
        intention: intention?.trim() || undefined,
        currentDay: 1,
        completedDays: [],
        startedAt: new Date().toISOString(),
        reminderEnabled,
        reminderTime: reminderTime ?? { hour: 9, minute: 0 },
      };

      const next = commitState((prev) => ({
        ...prev,
        novenas: [novena, ...prev.novenas],
      }));

      await storage.set(storageKeys.novenas, next.novenas);
      await syncAllNotifications(computeNotificationFlags(next));
      return novena;
    },
    [commitState],
  );

  const markNovenaDayComplete = useCallback(
    async (id: string, dayNumber?: number): Promise<void> => {
      const todayKey = getLocalDateKey();
      const nowIso = new Date().toISOString();

      const next = commitState((prev) => ({
        ...prev,
        novenas: prev.novenas.map((novena) => {
          if (novena.id !== id) {
            return novena;
          }
          const targetDay = Math.max(1, Math.min(9, dayNumber ?? novena.currentDay));
          const completedSet = new Set<number>(novena.completedDays);
          completedSet.add(targetDay);
          const completedDays = Array.from(completedSet).sort((a, b) => a - b);
          const isFinished = completedDays.length >= 9;
          const nextDay = isFinished
            ? 9
            : ([1, 2, 3, 4, 5, 6, 7, 8, 9].find((d) => !completedSet.has(d)) ?? 9);

          return {
            ...novena,
            completedDays,
            currentDay: nextDay,
            lastPrayedDate: todayKey,
            completedAt: isFinished ? (novena.completedAt ?? nowIso) : undefined,
          };
        }),
      }));

      await storage.set(storageKeys.novenas, next.novenas);
      await syncAllNotifications(computeNotificationFlags(next));
    },
    [commitState],
  );

  const updateNovena = useCallback(
    async (
      id: string,
      patch: { title?: string; intention?: string },
    ): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        novenas: prev.novenas.map((novena) => {
          if (novena.id !== id) {
            return novena;
          }
          return {
            ...novena,
            title:
              patch.title !== undefined
                ? patch.title.trim() || novena.title
                : novena.title,
            intention:
              patch.intention !== undefined
                ? patch.intention.trim() || undefined
                : novena.intention,
          };
        }),
      }));
      await storage.set(storageKeys.novenas, next.novenas);
    },
    [commitState],
  );

  const toggleNovenaDay = useCallback(
    async (id: string, dayNumber: number): Promise<void> => {
      const todayKey = getLocalDateKey();
      const nowIso = new Date().toISOString();
      const targetDay = Math.max(1, Math.min(9, Math.floor(dayNumber)));

      const next = commitState((prev) => ({
        ...prev,
        novenas: prev.novenas.map((novena) => {
          if (novena.id !== id) {
            return novena;
          }
          const completedSet = new Set<number>(novena.completedDays);
          const wasDone = completedSet.has(targetDay);
          if (wasDone) {
            completedSet.delete(targetDay);
          } else {
            completedSet.add(targetDay);
          }
          const completedDays = Array.from(completedSet).sort((a, b) => a - b);
          const isFinished = completedDays.length >= 9;
          const nextDay = isFinished
            ? 9
            : ([1, 2, 3, 4, 5, 6, 7, 8, 9].find((d) => !completedSet.has(d)) ?? 9);

          return {
            ...novena,
            completedDays,
            currentDay: nextDay,
            lastPrayedDate: wasDone
              ? completedDays.length === 0
                ? undefined
                : novena.lastPrayedDate
              : todayKey,
            completedAt: isFinished ? (novena.completedAt ?? nowIso) : undefined,
          };
        }),
      }));

      await storage.set(storageKeys.novenas, next.novenas);
      await syncAllNotifications(computeNotificationFlags(next));
    },
    [commitState],
  );

  const toggleNovenaReminder = useCallback(
    async (id: string, enabled: boolean): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        novenas: prev.novenas.map((novena) =>
          novena.id === id ? { ...novena, reminderEnabled: enabled } : novena,
        ),
      }));
      await storage.set(storageKeys.novenas, next.novenas);
      await syncAllNotifications(computeNotificationFlags(next));
    },
    [commitState],
  );

  const updateNovenaReminderTime = useCallback(
    async (id: string, time: ReminderTime): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        novenas: prev.novenas.map((novena) =>
          novena.id === id ? { ...novena, reminderTime: { ...time } } : novena,
        ),
      }));
      await storage.set(storageKeys.novenas, next.novenas);
      await syncAllNotifications(computeNotificationFlags(next));
    },
    [commitState],
  );

  const deleteNovenaWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevNovenas = stateRef.current.novenas;
      const removedIndex = prevNovenas.findIndex((item) => item.id === id);
      if (removedIndex === -1) {
        return;
      }
      const removed = prevNovenas[removedIndex];

      const next = commitState((prev) => ({
        ...prev,
        novenas: prev.novenas.filter((item) => item.id !== id),
      }));

      await storage.set(storageKeys.novenas, next.novenas);
      await syncAllNotifications(computeNotificationFlags(next));

      showToast("Novena removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          novenas: reinsertById(curr.novenas, removed, removedIndex),
        }));
        void storage
          .set(storageKeys.novenas, restored.novenas)
          .then(() => syncAllNotifications(computeNotificationFlags(restored)));
      });
    },
    [commitState, showToast],
  );

  // ─── Local Custom Missal Notes (Pew Mode) ──────────────────────────────────

  const saveCustomMissalNote = useCallback(
    async (
      riteId: LiturgicalRiteId,
      sectionId: string,
      text: string,
    ): Promise<void> => {
      const trimmed = text.trim();
      const nowIso = new Date().toISOString();

      const next = commitState((prev) => {
        const existing = prev.customMissalNotes.find(
          (note) => note.riteId === riteId && note.sectionId === sectionId,
        );
        if (!trimmed) {
          return {
            ...prev,
            customMissalNotes: prev.customMissalNotes.filter(
              (note) => !(note.riteId === riteId && note.sectionId === sectionId),
            ),
          };
        }
        if (existing) {
          return {
            ...prev,
            customMissalNotes: prev.customMissalNotes.map((note) =>
              note.id === existing.id
                ? { ...note, text: trimmed, updatedAt: nowIso }
                : note,
            ),
          };
        }
        return {
          ...prev,
          customMissalNotes: [
            {
              id: createId("missal"),
              riteId,
              sectionId,
              text: trimmed,
              updatedAt: nowIso,
            },
            ...prev.customMissalNotes,
          ],
        };
      });

      await storage.set(storageKeys.customMissalNotes, next.customMissalNotes);
    },
    [commitState],
  );

  const deleteCustomMissalNote = useCallback(
    async (id: string): Promise<void> => {
      const next = commitState((prev) => ({
        ...prev,
        customMissalNotes: prev.customMissalNotes.filter((note) => note.id !== id),
      }));
      await storage.set(storageKeys.customMissalNotes, next.customMissalNotes);
    },
    [commitState],
  );

  // ─── Settings & Last Confession Date ───────────────────────────────────────

  const updateSettings = useCallback(
    async (partial: Partial<SettingsState>): Promise<SettingsState> => {
      const prevSettings = stateRef.current.settings;
      const next = commitState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
          communion: "catholic",
          tradition: "catholic",
          calendarConfig: partial.calendarConfig
            ? { ...prev.settings.calendarConfig, ...partial.calendarConfig }
            : prev.settings.calendarConfig,
          dailyExamenTime: partial.dailyExamenTime
            ? { ...partial.dailyExamenTime }
            : prev.settings.dailyExamenTime,
          dailyOfficeMorningTime: partial.dailyOfficeMorningTime
            ? { ...partial.dailyOfficeMorningTime }
            : prev.settings.dailyOfficeMorningTime,
          dailyOfficeComplineTime: partial.dailyOfficeComplineTime
            ? { ...partial.dailyOfficeComplineTime }
            : prev.settings.dailyOfficeComplineTime,
          angelusBells: partial.angelusBells
            ? {
                enabled: partial.angelusBells.enabled,
                morning: {
                  enabled: partial.angelusBells.morning.enabled,
                  time: { ...partial.angelusBells.morning.time },
                },
                noon: {
                  enabled: partial.angelusBells.noon.enabled,
                  time: { ...partial.angelusBells.noon.time },
                },
                evening: {
                  enabled: partial.angelusBells.evening.enabled,
                  time: { ...partial.angelusBells.evening.time },
                },
              }
            : prev.settings.angelusBells,
          fastingReminderTime: partial.fastingReminderTime
            ? { ...partial.fastingReminderTime }
            : prev.settings.fastingReminderTime,
          holyDayReminderTime: partial.holyDayReminderTime
            ? { ...partial.holyDayReminderTime }
            : prev.settings.holyDayReminderTime,
        },
      }));

      await storage.set(storageKeys.settings, next.settings);

      const notificationsChanged = NOTIFICATION_SETTING_KEYS.some(
        (key) => key in partial,
      );
      const sideEffects: Promise<void>[] = [];

      if (notificationsChanged) {
        sideEffects.push(syncAllNotifications(computeNotificationFlags(next)));
      }
      if (
        "preventScreenshots" in partial &&
        next.settings.preventScreenshots !== prevSettings.preventScreenshots
      ) {
        sideEffects.push(applyScreenshotProtection(next.settings.preventScreenshots));
      }
      if (
        "hideInAppSwitcher" in partial &&
        next.settings.hideInAppSwitcher !== prevSettings.hideInAppSwitcher
      ) {
        sideEffects.push(applyAppSwitcherProtection(next.settings.hideInAppSwitcher));
      }

      if (sideEffects.length > 0) {
        await Promise.all(sideEffects);
      }

      return next.settings;
    },
    [commitState],
  );

  const setLastConfessionDate = useCallback(
    async (isoDate: string | null): Promise<void> => {
      const prevIndulgences = stateRef.current.indulgenceRecords;
      const upgradedIndulgences = isoDate
        ? upgradePendingIndulgencesOnConfession(prevIndulgences, isoDate)
        : prevIndulgences;

      const next = commitState((prev) => ({
        ...prev,
        lastConfessionDate: isoDate,
        indulgenceRecords: upgradedIndulgences,
      }));

      const writes: Promise<void>[] = [
        isoDate
          ? storage.set(storageKeys.lastConfessionDate, isoDate)
          : storage.remove(storageKeys.lastConfessionDate),
      ];
      if (upgradedIndulgences !== prevIndulgences) {
        writes.push(storage.set(storageKeys.indulgenceRecords, upgradedIndulgences));
      }
      await Promise.all(writes);
      await syncAllNotifications(computeNotificationFlags(next));
    },
    [commitState],
  );

  // ─── Granular & Full Data Wipe ─────────────────────────────────────────────

  const clearGranularData = useCallback(
    async (target: GranularClearTarget): Promise<void> => {
      switch (target) {
        case "sins": {
          const next = commitState((prev) => ({
            ...prev,
            sinList: [],
            graveSinEvents: [],
          }));
          await Promise.all([
            storage.set(storageKeys.sinList, []),
            storage.set(storageKeys.graveSinEvents, []),
          ]);
          await syncAllNotifications(computeNotificationFlags(next));
          break;
        }
        case "temptations": {
          commitState((prev) => ({ ...prev, temptationLogs: [] }));
          await storage.set(storageKeys.temptationLogs, []);
          break;
        }
        case "draft": {
          commitState((prev) => ({ ...prev, examenDraft: null }));
          await storage.remove(storageKeys.examenDraft);
          break;
        }
        case "indulgences": {
          commitState((prev) => ({ ...prev, indulgenceRecords: [] }));
          await storage.set(storageKeys.indulgenceRecords, []);
          break;
        }
        case "journal": {
          commitState((prev) => ({ ...prev, journalEntries: [] }));
          await storage.set(storageKeys.journalEntries, []);
          break;
        }
        case "devotions": {
          latestPrayerSessionRef.current = null;
          latestPrayerSessionsByModeRef.current = {};
          const next = commitState((prev) => ({
            ...prev,
            prayerSession: null,
            prayerSessionsByMode: {},
            bookmarkedDevotions: [],
            stationsIndex: 0,
            lectioDraft: null,
            eucharisticFast: null,
            virtueFocus: null,
            parishSchedules: [],
            prayerIntentions: [],
            novenas: [],
            customMissalNotes: [],
          }));
          await Promise.all([
            storage.remove(storageKeys.prayerSession),
            storage.set(storageKeys.prayerSessionsByMode, {}),
            storage.set(storageKeys.bookmarkedDevotions, []),
            storage.set(storageKeys.stationsIndex, 0),
            storage.remove(storageKeys.lectioDraft),
            storage.remove(storageKeys.eucharisticFast),
            storage.remove(storageKeys.virtueFocus),
            storage.set(storageKeys.parishSchedules, []),
            storage.set(storageKeys.prayerIntentions, []),
            storage.set(storageKeys.novenas, []),
            storage.set(storageKeys.customMissalNotes, []),
          ]);
          await syncAllNotifications(computeNotificationFlags(next));
          break;
        }
      }
    },
    [commitState],
  );

  const clearAllAppData = useCallback(async (): Promise<void> => {
    dismissToast();
    wipeGenerationRef.current += 1;
    latestHabitualNoteRef.current = "";
    latestPrayerSessionRef.current = null;
    latestPrayerSessionsByModeRef.current = {};

    await Promise.all([
      habitualWriteQueueRef.current.catch(() => undefined),
      prayerSessionWriteQueueRef.current.catch(() => undefined),
    ]);
    await cancelAllScheduledNotifications();
    await clearAllStorage();
    await Promise.all([
      applyScreenshotProtection(false),
      applyAppSwitcherProtection(defaultSettings.hideInAppSwitcher),
    ]);

    const fresh = createEmptySnapshot();
    stateRef.current = fresh;
    setSnapshot(fresh);
  }, [dismissToast]);

  const effectiveProfile = useMemo(
    () => resolveEffectiveProfile(snapshot.settings),
    [snapshot.settings],
  );

  const hasUnresolvedGraveSin = useMemo(
    () =>
      snapshot.graveSinEvents.some((ev) => !ev.resolved) ||
      snapshot.sinList.some((sin) => isGraveSeverity(sin.severity)),
    [snapshot.graveSinEvents, snapshot.sinList],
  );

  const hasPendingPenance = useMemo(
    () => snapshot.penances.some((penance) => !penance.completed),
    [snapshot.penances],
  );

  const value = useMemo<AppStoreContextValue>(
    () => ({
      snapshot,
      effectiveProfile,
      lastConfessionDate: snapshot.lastConfessionDate,
      sinList: snapshot.sinList,
      graveSinEvents: snapshot.graveSinEvents,
      penances: snapshot.penances,
      confessionHistory: snapshot.confessionHistory,
      indulgenceRecords: snapshot.indulgenceRecords,
      journalEntries: snapshot.journalEntries,
      examenDraft: snapshot.examenDraft,
      habitualSinsNote: snapshot.habitualSinsNote,
      temptationLogs: snapshot.temptationLogs,
      prayerSession: snapshot.prayerSession,
      prayerSessionsByMode: snapshot.prayerSessionsByMode,
      bookmarkedDevotions: snapshot.bookmarkedDevotions,
      stationsIndex: snapshot.stationsIndex,
      lectioDraft: snapshot.lectioDraft,
      eucharisticFast: snapshot.eucharisticFast,
      virtueFocus: snapshot.virtueFocus,
      parishSchedules: snapshot.parishSchedules,
      prayerIntentions: snapshot.prayerIntentions,
      novenas: snapshot.novenas,
      customMissalNotes: snapshot.customMissalNotes,
      settings: snapshot.settings,
      isHydrated,
      toast,
      hasUnresolvedGraveSin,
      hasPendingPenance,

      addSin,
      addSinsBatch,
      updateSin,
      toggleSinSpokenInBooth,
      removeSinWithUndo,
      clearSinListWithUndo,

      recordConfession,

      togglePenanceComplete,
      addPenance,
      updatePenance,
      deletePenanceWithUndo,

      updateConfessionRecord,
      deleteConfessionRecordWithUndo,

      addIndulgenceRecord,
      updateIndulgenceRecord,
      deleteIndulgenceRecordWithUndo,

      saveJournalEntry,
      deleteJournalEntryWithUndo,

      setHabitualSinsNote,
      logTemptationWithUndo,
      deleteTemptationWithUndo,

      saveExamenDraft,
      clearExamenDraft,

      savePrayerSession,
      clearPrayerSession,

      toggleBookmarkDevotion,
      saveBookmarkedDevotion,
      updateBookmarkSchedule,
      removeBookmarkWithUndo,
      isDevotionBookmarked,
      getBookmarkedDevotion,

      setStationsIndex,
      saveLectioDraft,
      clearLectioDraft,

      startEucharisticFast,
      planBackwardEucharisticFast,
      updateEucharisticFastAlerts,
      clearEucharisticFast,

      setActiveVirtue,
      renewVirtueIntention,
      logVirtueCheckIn,
      deleteVirtueCheckIn,
      clearVirtueFocus,

      saveParishSlot,
      deleteParishSlotWithUndo,

      addPrayerIntention,
      updatePrayerIntention,
      deletePrayerIntentionWithUndo,

      startNovena,
      updateNovena,
      markNovenaDayComplete,
      toggleNovenaDay,
      toggleNovenaReminder,
      updateNovenaReminderTime,
      deleteNovenaWithUndo,

      saveCustomMissalNote,
      deleteCustomMissalNote,

      updateSettings,
      setLastConfessionDate,

      clearGranularData,
      clearAllAppData,

      triggerHaptic,
      showToast,
      dismissToast,
    }),
    [
      snapshot,
      effectiveProfile,
      isHydrated,
      toast,
      hasUnresolvedGraveSin,
      hasPendingPenance,
      addSin,
      addSinsBatch,
      updateSin,
      toggleSinSpokenInBooth,
      removeSinWithUndo,
      clearSinListWithUndo,
      recordConfession,
      togglePenanceComplete,
      addPenance,
      updatePenance,
      deletePenanceWithUndo,
      updateConfessionRecord,
      deleteConfessionRecordWithUndo,
      addIndulgenceRecord,
      updateIndulgenceRecord,
      deleteIndulgenceRecordWithUndo,
      saveJournalEntry,
      deleteJournalEntryWithUndo,
      setHabitualSinsNote,
      logTemptationWithUndo,
      deleteTemptationWithUndo,
      saveExamenDraft,
      clearExamenDraft,
      savePrayerSession,
      clearPrayerSession,
      toggleBookmarkDevotion,
      saveBookmarkedDevotion,
      updateBookmarkSchedule,
      removeBookmarkWithUndo,
      isDevotionBookmarked,
      getBookmarkedDevotion,
      setStationsIndex,
      saveLectioDraft,
      clearLectioDraft,
      startEucharisticFast,
      planBackwardEucharisticFast,
      updateEucharisticFastAlerts,
      clearEucharisticFast,
      setActiveVirtue,
      renewVirtueIntention,
      logVirtueCheckIn,
      deleteVirtueCheckIn,
      clearVirtueFocus,
      saveParishSlot,
      deleteParishSlotWithUndo,
      addPrayerIntention,
      updatePrayerIntention,
      deletePrayerIntentionWithUndo,
      startNovena,
      updateNovena,
      markNovenaDayComplete,
      toggleNovenaDay,
      toggleNovenaReminder,
      updateNovenaReminderTime,
      deleteNovenaWithUndo,
      saveCustomMissalNote,
      deleteCustomMissalNote,
      updateSettings,
      setLastConfessionDate,
      clearGranularData,
      clearAllAppData,
      triggerHaptic,
      showToast,
      dismissToast,
    ],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used within an AppStoreProvider");
  }
  return ctx;
}

export function useEffectiveProfile(): EffectiveTraditionProfile {
  return useAppStore().effectiveProfile;
}
