import { storage, storageKeys } from "@/services/storage";
import type {
  ConfessionConditions,
  ExamenResponse,
  ExamenSessionRecord,
  IndulgenceConditions,
  JournalEntry,
  MortalSinEvent,
  ReminderTime,
  SettingsState,
  SinEntry,
} from "@/types";

export const defaultConfessionConditions: ConfessionConditions = {
  contrite: false,
  purpose_amendment: false,
  penance_completed: false,
  absolution_received: false,
};

export const defaultIndulgenceConditions: IndulgenceConditions = {
  eucharist_received: false,
  prayer_for_pope: false,
  detachment_from_sin: false,
  indulgenced_act_completed: false,
};

export const defaultSettings: SettingsState = {
  confession30DayReminder: true,
  confession60DayReminder: true,
  mortalSinReminders: true,
  dailyExamenReminder: false,
  dailyExamenTime: { hour: 20, minute: 0 },
};

export const loadConfessionConditions = async () =>
  storage.get<ConfessionConditions>(storageKeys.confessionConditions, defaultConfessionConditions);

export const saveConfessionConditions = async (conditions: ConfessionConditions) =>
  storage.set(storageKeys.confessionConditions, conditions);

export const loadIndulgenceConditions = async () =>
  storage.get<IndulgenceConditions>(storageKeys.indulgenceConditions, defaultIndulgenceConditions);

export const saveIndulgenceConditions = async (conditions: IndulgenceConditions) =>
  storage.set(storageKeys.indulgenceConditions, conditions);

export const loadSinList = async () => storage.get<SinEntry[]>(storageKeys.sinList, []);
export const saveSinList = async (entries: SinEntry[]) => storage.set(storageKeys.sinList, entries);

export const loadMortalSinEvents = async () => storage.get<MortalSinEvent[]>(storageKeys.mortalSinEvents, []);
export const saveMortalSinEvents = async (events: MortalSinEvent[]) => storage.set(storageKeys.mortalSinEvents, events);

export const loadExamenHistory = async () => storage.get<ExamenSessionRecord[]>(storageKeys.examenHistory, []);
export const saveExamenHistory = async (history: ExamenSessionRecord[]) => storage.set(storageKeys.examenHistory, history);

/** Persists the in-progress examen responses so the session can be resumed. */
export const saveExamenDraft = async (responses: Record<string, ExamenResponse>) =>
  storage.set(storageKeys.examenDraft, responses);

/** Returns the saved draft responses, or null if no draft exists. */
export const loadExamenDraft = async (): Promise<Record<string, ExamenResponse> | null> =>
  storage.get<Record<string, ExamenResponse> | null>(storageKeys.examenDraft, null);

/** Removes the persisted draft after it has been resumed or completed. */
export const clearExamenDraft = async () => storage.remove(storageKeys.examenDraft);

export const loadJournalEntries = async (): Promise<JournalEntry[]> => {
  const entries = await storage.get<JournalEntry[]>(storageKeys.journalEntries, []);
  if (entries.length) {
    return entries;
  }
  const legacy = await storage.getSecure<JournalEntry[]>(storageKeys.journalEntries, []);
  if (legacy.length) {
    await storage.set(storageKeys.journalEntries, legacy);
    await storage.removeSecure(storageKeys.journalEntries);
  }
  return legacy;
};

export const saveJournalEntries = async (entries: JournalEntry[]) =>
  storage.set(storageKeys.journalEntries, entries);

export const loadSettings = async () => storage.get<SettingsState>(storageKeys.settings, defaultSettings);
export const saveSettings = async (settings: SettingsState) => storage.set(storageKeys.settings, settings);

// ─── Habitual Sins note ───────────────────────────────────────────────────────

/** Loads the freeform recurring-sins note. Returns an empty string if unset. */
export const loadRecurringSins = async () =>
  storage.get<string>(storageKeys.recurringSinsNote, "");

/** Persists the freeform recurring-sins note. */
export const saveRecurringSins = async (note: string) =>
  storage.set(storageKeys.recurringSinsNote, note);

// ─── Temptation log ───────────────────────────────────────────────────────────

/** Loads the array of ISO-timestamp strings representing logged temptations. */
export const loadTemptationLogs = async () =>
  storage.get<string[]>(storageKeys.temptationLogs, []);

/** Overwrites the persisted temptation log array. */
export const saveTemptationLogs = async (logs: string[]) =>
  storage.set(storageKeys.temptationLogs, logs);

/**
 * Prepends a new timestamp for the current moment, persists it, and returns
 * the updated array so callers can update state without a second `load` call.
 */
export const logTemptation = async (): Promise<string[]> => {
  const current = await loadTemptationLogs();
  const next = [new Date().toISOString(), ...current];
  await saveTemptationLogs(next);
  return next;
};

export const clearAllAppData = async () => {
  await storage.clearAll();
};

export const createSinEntry = (
  entry: Omit<SinEntry, "id" | "timestamp"> & { id?: string; timestamp?: string },
): SinEntry => ({
  id: entry.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  timestamp: entry.timestamp ?? new Date().toISOString(),
  category: entry.category,
  description: entry.description,
  type: entry.type,
  count: entry.count,
});

export const createMortalSinEvent = (description: string): MortalSinEvent => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  sin_description: description,
  committed_at: new Date().toISOString(),
  notified: false,
});

export const mergeSinEntry = (entries: SinEntry[], nextEntry: SinEntry) => {
  const existingIndex = entries.findIndex(
    (entry) => entry.description.toLowerCase() === nextEntry.description.toLowerCase() && entry.type === nextEntry.type,
  );

  if (existingIndex === -1) {
    return [nextEntry, ...entries];
  }

  const merged = [...entries];
  merged[existingIndex] = {
    ...merged[existingIndex],
    count: merged[existingIndex].count + nextEntry.count,
    timestamp: nextEntry.timestamp,
  };

  return merged;
};

export const formatConfessionPhrase = (entry: SinEntry) => {
  const countLabel = entry.count === 1 ? "time" : "times";
  return `I have ${entry.description} ${entry.count} ${countLabel}.`;
};

export const confessionTimerStatus = (days: number) => {
  if (days < 30) {
    return "green" as const;
  }

  if (days <= 60) {
    return "amber" as const;
  }

  return "red" as const;
};

export const formatReminderTime = (time: ReminderTime) => `${String(time.hour).padStart(2, "0")}:${String(time.minute).padStart(2, "0")}`;

// ─── Journal content helpers ──────────────────────────────────────────────────

const FIELD_LABELS: Record<string, string> = {
  gratitude: "Gratitude",
  petition: "Petition",
  review: "Review",
  sorrow: "Sorrow",
  renewal: "Renewal",
  topic: "Topic",
  movements: "Movements of the Spirit",
  freedom: "Interior Freedom",
  guidance: "Director's Guidance",
  response: "Response / Resolution",
};

const FIELD_ORDER = ["gratitude", "petition", "review", "sorrow", "renewal", "topic", "movements", "freedom", "guidance", "response"];

/** Parses structured JSON content into ordered label–value pairs for display. */
export const parseJournalContent = (content: string): { label: string; value: string }[] => {
  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    return FIELD_ORDER
      .filter((key) => typeof parsed[key] === "string" && (parsed[key] as string).trim() !== "")
      .map((key) => ({ label: FIELD_LABELS[key] ?? key, value: (parsed[key] as string).trim() }));
  } catch {
    return content.trim() ? [{ label: "Note", value: content.trim() }] : [];
  }
};

/** Returns a plain-text preview suitable for cards and dashboard snippets. */
export const journalContentPreview = (content: string, maxLength = 120): string => {
  const sections = parseJournalContent(content);
  if (!sections.length) {
    return "";
  }
  const combined = sections.map((s) => s.value).join(" · ");
  return combined.length > maxLength ? combined.slice(0, maxLength - 1) + "…" : combined;
};