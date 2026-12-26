import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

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
import type {
  AppDataSnapshot,
  AssignedPenance,
  ConfessionRecord,
  ExamenDraft,
  GraveSinAlertEvent,
  IndulgenceRecord,
  JournalEntry,
  SettingsState,
  SinEntry,
  TemptationLog,
} from "@/types";

export type HapticKind = "selection" | "light" | "medium" | "success" | "warning";

export type GranularClearTarget =
  | "sins"
  | "temptations"
  | "draft"
  | "indulgences"
  | "journal";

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

export interface AppStoreContextValue {
  snapshot: AppDataSnapshot;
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
  deletePenanceWithUndo: (id: string) => Promise<void>;

  addIndulgenceRecord: (input: AddIndulgenceInput) => Promise<IndulgenceRecord>;
  deleteIndulgenceRecordWithUndo: (id: string) => Promise<void>;

  saveJournalEntry: (entry: SaveJournalEntryInput) => Promise<JournalEntry>;
  deleteJournalEntryWithUndo: (id: string) => Promise<void>;

  setHabitualSinsNote: (note: string) => Promise<void>;
  logTemptationWithUndo: (note?: string) => Promise<TemptationLog>;
  deleteTemptationWithUndo: (id: string) => Promise<void>;

  saveExamenDraft: (draft: ExamenDraft) => Promise<void>;
  clearExamenDraft: () => Promise<void>;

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
  settings: { ...defaultSettings },
});

const NOTIFICATION_SETTING_KEYS: Array<keyof SettingsState> = [
  "confessionReminderEnabled",
  "confessionCadenceDays",
  "graveSinReminderEnabled",
  "dailyExamenReminder",
  "dailyExamenTime",
  "penanceReminderEnabled",
  "discreetNotifications",
];

const warnDev = (context: string, error: unknown): void => {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn(`[Confessitron:store] ${context}`, error);
  }
};

function computeNotificationFlags(data: AppDataSnapshot) {
  const hasUnresolvedGraveSin =
    data.graveSinEvents.some((event) => !event.resolved) ||
    data.sinList.some((sin) => isGraveSeverity(sin.severity));
  const hasPendingPenance = data.penances.some((penance) => !penance.completed);

  return {
    settings: data.settings,
    lastConfessionDate: data.lastConfessionDate,
    hasUnresolvedGraveSin,
    hasPendingPenance,
  };
}

export const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<AppDataSnapshot>(createEmptySnapshot);
  const [isHydrated, setIsHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const stateRef = useRef<AppDataSnapshot>(snapshot);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const habitualWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const latestHabitualNoteRef = useRef<string>("");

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

  // Hydrate state once on mount (after idempotent v1 -> v2 migration).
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
          storage.get<Partial<SettingsState> | null>(storageKeys.settings, null),
          hasKidModePin(),
        ]);

        if (!mounted) {
          return;
        }

        const mergedSettings: SettingsState = {
          ...defaultSettings,
          ...(storedSettings ?? {}),
          dailyExamenTime: {
            ...defaultSettings.dailyExamenTime,
            ...(storedSettings?.dailyExamenTime ?? {}),
          },
          enabledVocations:
            Array.isArray(storedSettings?.enabledVocations) &&
            storedSettings.enabledVocations.length > 0
              ? storedSettings.enabledVocations
              : defaultSettings.enabledVocations,
          hasKidModePin: pinConfigured,
        };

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
          settings: mergedSettings,
        };

        latestHabitualNoteRef.current = hydrated.habitualSinsNote;
        stateRef.current = hydrated;
        setSnapshot(hydrated);
        setIsHydrated(true);

        void applyScreenshotProtection(mergedSettings.preventScreenshots);
        void applyAppSwitcherProtection(mergedSettings.hideInAppSwitcher);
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

        // Process in reverse so incoming order stays intact at the top of the list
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

          // Idempotent replace by questionId or normalized description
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
            // If an existing sin was downgraded away from grave severity, resolve its alert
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
      const removed = prevSinList.find((sin) => sin.id === id);
      if (!removed) {
        return;
      }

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
        tradition: prev.settings.tradition,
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

  const deletePenanceWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevPenances = stateRef.current.penances;
      if (!prevPenances.some((p) => p.id === id)) {
        return;
      }

      const next = commitState((prev) => ({
        ...prev,
        penances: prev.penances.filter((p) => p.id !== id),
      }));

      await storage.set(storageKeys.penances, next.penances);
      await syncAllNotifications(computeNotificationFlags(next));

      showToast("Penance removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          penances: prevPenances,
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

  const deleteIndulgenceRecordWithUndo = useCallback(
    async (id: string): Promise<void> => {
      const prevRecords = stateRef.current.indulgenceRecords;
      if (!prevRecords.some((r) => r.id === id)) {
        return;
      }

      const next = commitState((prev) => ({
        ...prev,
        indulgenceRecords: prev.indulgenceRecords.filter((r) => r.id !== id),
      }));

      await storage.set(storageKeys.indulgenceRecords, next.indulgenceRecords);

      showToast("Indulgence entry removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          indulgenceRecords: prevRecords,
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
      if (!prevEntries.some((entry) => entry.id === id)) {
        return;
      }

      const next = commitState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((entry) => entry.id !== id),
      }));

      await storage.set(storageKeys.journalEntries, next.journalEntries);

      showToast("Journal entry deleted", () => {
        const restored = commitState((curr) => ({
          ...curr,
          journalEntries: prevEntries,
        }));
        void storage.set(storageKeys.journalEntries, restored.journalEntries);
      });
    },
    [commitState, showToast],
  );

  // ─── Habitual Sins Note (Serialized Persistence, Zero Unmount Race) ────────

  const setHabitualSinsNote = useCallback(
    async (note: string): Promise<void> => {
      latestHabitualNoteRef.current = note;
      commitState((prev) => ({
        ...prev,
        habitualSinsNote: note,
      }));

      const nextWrite = habitualWriteQueueRef.current
        .catch(() => undefined)
        .then(() => storage.set(storageKeys.habitualSins, latestHabitualNoteRef.current));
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
      const prevLogs = stateRef.current.temptationLogs;

      const next = commitState((prev) => ({
        ...prev,
        temptationLogs: [log, ...prev.temptationLogs],
      }));

      await storage.set(storageKeys.temptationLogs, next.temptationLogs);

      showToast("Temptation logged", () => {
        const restored = commitState((curr) => ({
          ...curr,
          temptationLogs: prevLogs,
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
      if (!prevLogs.some((item) => item.id === id)) {
        return;
      }

      const next = commitState((prev) => ({
        ...prev,
        temptationLogs: prev.temptationLogs.filter((item) => item.id !== id),
      }));

      await storage.set(storageKeys.temptationLogs, next.temptationLogs);

      showToast("Temptation entry removed", () => {
        const restored = commitState((curr) => ({
          ...curr,
          temptationLogs: prevLogs,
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

  // ─── Settings & Last Confession Date ───────────────────────────────────────

  const updateSettings = useCallback(
    async (partial: Partial<SettingsState>): Promise<SettingsState> => {
      const prevSettings = stateRef.current.settings;
      const next = commitState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
          dailyExamenTime: partial.dailyExamenTime
            ? { ...partial.dailyExamenTime }
            : prev.settings.dailyExamenTime,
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
      }
    },
    [commitState],
  );

  const clearAllAppData = useCallback(async (): Promise<void> => {
    dismissToast();
    latestHabitualNoteRef.current = "";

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
      deletePenanceWithUndo,

      addIndulgenceRecord,
      deleteIndulgenceRecordWithUndo,

      saveJournalEntry,
      deleteJournalEntryWithUndo,

      setHabitualSinsNote,
      logTemptationWithUndo,
      deleteTemptationWithUndo,

      saveExamenDraft,
      clearExamenDraft,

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
      deletePenanceWithUndo,
      addIndulgenceRecord,
      deleteIndulgenceRecordWithUndo,
      saveJournalEntry,
      deleteJournalEntryWithUndo,
      setHabitualSinsNote,
      logTemptationWithUndo,
      deleteTemptationWithUndo,
      saveExamenDraft,
      clearExamenDraft,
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
