export type TraditionId = "catholic" | "orthodox" | "anglican" | "lutheran";

export type CommandmentNumbering = "augustinian" | "septuagint_philonic";

export type VocationPackId =
  | "general"
  | "children"
  | "teen_student"
  | "single"
  | "married"
  | "parent"
  | "clergy_religious";

export type MatterGravity = "grave" | "light" | "context_dependent";

export type DecalogueTopic =
  | "worship_of_god"
  | "idolatry_occult"
  | "gods_name"
  | "lords_day"
  | "parents_authority"
  | "human_life"
  | "chastity_marriage"
  | "property_justice"
  | "truth_reputation"
  | "coveting_purity"
  | "coveting_goods";

export type SinSeverityKey =
  | "mortal"
  | "venial"
  | "unsure"
  | "weighty_burden"
  | "ongoing_passion"
  | "general_failing"
  | "omission";

export type PhraseStyle = "countable" | "state" | "custom";

export interface SinEntry {
  id: string;
  category: string;
  description: string;
  severity: SinSeverityKey;
  count: number | null;
  frequencyNote?: string;
  circumstances?: string;
  phraseStyle?: PhraseStyle;
  questionId?: string;
  timestamp: string;
  spokenInBooth?: boolean;
}

export interface GraveSinAlertEvent {
  id: string;
  sinId?: string;
  timestamp: string;
  resolved: boolean;
}

export interface AssignedPenance {
  id: string;
  confessionDate: string;
  description: string;
  counselNotes?: string;
  completed: boolean;
  completedAt?: string;
}

export interface ConfessionRecord {
  id: string;
  date: string;
  tradition: TraditionId;
  sinCount: number;
  hadGraveMatter: boolean;
  penanceId?: string;
  note?: string;
}

export interface IndulgenceRecord {
  id: string;
  /** YYYY-MM-DD local calendar day (Enchiridion Norm 18: max 1 plenary/day) */
  date: string;
  workTitle: string;
  appliedTo: "self" | "deceased_soul";
  beneficiaryName?: string;
  eucharistReceived: boolean;
  prayerForPopeSaid: boolean;
  /** Norm 20 §4: if false, gracefully recorded as partial indulgence */
  fullDetachment: boolean;
  /** Linked confession ISO date within ~20 days before or after (Norm 20 §3) */
  confessionDateLinked: string | null;
  status: "plenary" | "partial" | "pending_confession";
  createdAt: string;
}

export interface ExamenQuestion {
  id: string;
  categoryId: string;
  topic?: DecalogueTopic;
  questionText: string;
  confessionPhrase: string;
  matterGravity: MatterGravity;
  phraseStyle?: PhraseStyle;
  pastoralNote?: string;
  cccRef?: string;
  traditions?: TraditionId[];
  vocations?: VocationPackId[];
  isQuick?: boolean;
  isCrisisSensitive?: boolean;
}

export interface ExamenCategory {
  id: string;
  title: string;
  shortTitle?: string;
  description: string;
  questions: ExamenQuestion[];
}

export interface ExamenResponse {
  questionId: string;
  severity: SinSeverityKey | null;
  count: number;
  frequencyNote?: string;
  circumstances?: string;
  note?: string;
}

export interface ExamenDraft {
  updatedAt: string;
  presetId: ExamenPresetId;
  responses: Record<string, ExamenResponse>;
}

export type ExamenPresetId =
  | "quick"
  | "full"
  | "children"
  | "vocation"
  | "beatitudes"
  | "tradition_special";

export type JournalMode = "examen" | "ignatian_discernment" | "spiritual_direction";

export type ConsolationState = "consolation" | "desolation" | "neutral";

export interface JournalEntry {
  id: string;
  date: string;
  updatedAt?: string;
  mode: JournalMode;
  title?: string;
  mood?: ConsolationState;
  sections: Record<string, string>;
  directorGuidance?: string;
  followsDirectionSession?: boolean;
}

export interface TemptationLog {
  id: string;
  timestamp: string;
  hour: number;
  note?: string;
}

export interface ReminderTime {
  hour: number;
  minute: number;
}

export type ThemeMode = "system" | "light" | "dark" | "oled";
export type ReadingScale = "standard" | "large" | "extra_large";
export type ConfessionCadenceDays = 14 | 30 | 45 | 60 | 365;

export interface SettingsState {
  hasCompletedOnboarding: boolean;
  tradition: TraditionId;
  riteVariantId: string;
  actOfContritionId: string;
  enabledVocations: VocationPackId[];
  kidModeEnabled: boolean;
  hasKidModePin: boolean;
  showIndulgences: boolean;
  showGravityHints: boolean;
  defaultExamenView: "checklist" | "cards";
  autoSaveExamenDraft: boolean;
  autoClearSinListOnConfession: boolean;
  appLockEnabled: boolean;
  appLockGraceSeconds: 0 | 60 | 300;
  hideInAppSwitcher: boolean;
  preventScreenshots: boolean;
  discreetNotifications: boolean;
  confessionCadenceDays: ConfessionCadenceDays;
  confessionReminderEnabled: boolean;
  graveSinReminderEnabled: boolean;
  dailyExamenReminder: boolean;
  dailyExamenTime: ReminderTime;
  penanceReminderEnabled: boolean;
  themeMode: ThemeMode;
  boothAlwaysOled: boolean;
  boothAutoDim: boolean;
  boothKeepAwake: boolean;
  readingScale: ReadingScale;
  hapticsEnabled: boolean;
}

export type AppNotificationGroup =
  | "confession"
  | "grave_sin"
  | "daily_examen"
  | "penance";

export type ConfessionElapsedStatus = "unset" | "recent" | "approaching" | "consider";

export interface ConfessionElapsedState {
  days: number;
  hours: number;
  minutes: number;
  hasConfession: boolean;
  status: ConfessionElapsedStatus;
  formattedSummary: string;
  boothPhrase: string;
}

export interface IndulgenceWindowState {
  hasRecentConfession: boolean;
  daysRemaining: number;
  windowEndDate: string | null;
  plenaryEarnedToday: boolean;
  totalPlenaryInWindow: number;
  totalPartialInWindow: number;
  pendingConfessionCount: number;
}

export interface AppDataSnapshot {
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
}
