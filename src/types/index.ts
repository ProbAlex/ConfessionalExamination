export type SinType = "mortal" | "venial";
export type JournalMode = "examen" | "ignatian_discernment" | "spiritual_direction";
export type ConsolationState = "consolation" | "desolation" | "neutral";
export type GravityHint = "venial_likely" | "mortal_likely" | "context_dependent";

export interface SinEntry {
  id: string;
  category: string;
  description: string;
  type: SinType;
  count: number;
  timestamp: string;
}

export interface MortalSinEvent {
  id: string;
  sin_description: string;
  committed_at: string;
  notified: boolean;
}

export interface ConfessionConditions {
  contrite: boolean;
  purpose_amendment: boolean;
  penance_completed: boolean;
  absolution_received: boolean;
}

export interface ExamenQuestion {
  id: string;
  category: string;
  question_text: string;
  default_type: SinType;
  confession_phrase: string;
}

export interface ExamenCategory {
  id: string;
  title: string;
  /** Full traditional text of the commandment or section heading shown above the questions. */
  description?: string;
  questions: ExamenQuestion[];
}

export interface ExamenResponse {
  questionId: string;
  questionText: string;
  category: string;
  confessionPhrase: string;
  defaultType: SinType;
  type: SinType | null;
  count: number;
}

export interface ExamenSessionRecord {
  id: string;
  startedAt: string;
  completedAt?: string;
  responses: ExamenResponse[];
  savedAsDraft: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;
  mode: JournalMode;
  prompt_id: string;
  content: string;
  consolation_desolation?: ConsolationState;
  movement?: string;
  sessionDate?: string;
  directorGuidance?: string;
  tags?: string[];
}

export interface IndulgenceConditions {
  eucharist_received: boolean;
  prayer_for_pope: boolean;
  detachment_from_sin: boolean;
  indulgenced_act_completed: boolean;
}

export interface IndulgenceTimerState {
  days: number;
  hours: number;
  minutes: number;
  expiresAt: string | null;
  expired: boolean;
}

export interface JournalFormState {
  gratitude?: string;
  petition?: string;
  review?: string;
  sorrow?: string;
  renewal?: string;
  topic?: string;
  movements?: string;
  freedom?: string;
  guidance?: string;
  response?: string;
}

export interface AppNotificationGroup {
  confessionReminders: string[];
  mortalSinReminders: Record<string, string[]>;
  dailyExamenReminder?: string;
}

export interface ReminderTime {
  hour: number;
  minute: number;
}

export interface ConfessionTimerState {
  days: number;
  hours: number;
  minutes: number;
  colorStatus: "green" | "amber" | "red";
  lastConfessionDate: string | null;
}

export interface SettingsState {
  confession30DayReminder: boolean;
  confession60DayReminder: boolean;
  mortalSinReminders: boolean;
  dailyExamenReminder: boolean;
  dailyExamenTime: ReminderTime;
}