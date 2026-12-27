export type CommunionId = "catholic";

/**
 * Alias preserved for backward compatibility with v2 imports.
 * Confessitron is a Catholic project faithful to the Catechism of the Catholic Church.
 */
export type TraditionId = CommunionId;

export type LiturgicalRiteId =
  // Latin Church (CIC 1983)
  | "roman_ordinary"
  | "roman_1962"
  | "ordinariate_dw"
  // Eastern Catholic Churches sui iuris (CCEO 1990)
  | "byzantine_catholic"
  | "maronite"
  | "syro_malabar";

export type CanonicalCode = "cic_1983" | "cceo_1990";

export type LiturgicalFamily =
  | "roman"
  | "byzantine"
  | "west_syriac"
  | "east_syriac";

export type HolyDaysRegion = "US" | "CA" | "UK" | "AU" | "IE" | "UNIVERSAL";

export type CalendarStyle = "gregorian" | "revised_julian" | "julian";

export type PaschalionStyle = "gregorian" | "julian";

export type EasternParticularLaw =
  | "ruthenian_us"
  | "ukrainian"
  | "melkite"
  | "maronite_us"
  | "syro_malabar_us"
  | "universal_cceo";

export interface LiturgicalCalendarConfig {
  holyDaysRegion: HolyDaysRegion;
  calendarStyle: CalendarStyle;
  paschalion: PaschalionStyle;
  showVoluntaryTraditionalFasts: boolean;
  showParallelLiturgicalText: boolean;
  easternParticularLaw?: EasternParticularLaw;
}

export type SpiritualityId =
  | "none"
  | "ignatian"
  | "benedictine"
  | "carmelite"
  | "dominican"
  | "franciscan"
  | "salesian"
  | "hesychast";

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
  riteId?: LiturgicalRiteId;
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
  rites?: LiturgicalRiteId[];
  excludeRites?: LiturgicalRiteId[];
  spiritualities?: SpiritualityId[];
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
  /** Saved position in Guided Cards mode so resuming returns to the same card. */
  cardIndex?: number;
  /** Saved view mode so resuming returns to Checklist vs Guided Cards cleanly. */
  viewMode?: "checklist" | "cards";
}

export type ExamenPresetId =
  | "quick"
  | "full"
  | "children"
  | "vocation"
  | "beatitudes"
  | "tradition_special"
  | "charism_special";

export type JournalMode =
  | "examen"
  | "ignatian_discernment"
  | "spiritual_direction"
  | "lectio_divina"
  | "mental_prayer"
  | "particular_examen"
  | "salesian_bouquet"
  | "nepsis_watchfulness";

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

export type PrayerCompanionMode =
  | "rosary"
  | "divine_mercy"
  | "st_michael"
  | "seven_sorrows"
  | "precious_blood"
  | "five_wounds"
  | "sacred_heart"
  | "holy_face"
  | "holy_spirit"
  | "holy_name"
  | "st_joseph"
  | "infant_of_prague"
  | "st_jude"
  | "st_anthony"
  | "st_therese"
  | "holy_souls"
  | "franciscan_crown"
  | "chotki"
  | "kid_decade";

export type RosaryMysterySetId =
  | "joyful"
  | "luminous"
  | "sorrowful"
  | "glorious";

export type CanonicalHourId =
  | "lauds"
  | "terce"
  | "sext"
  | "none"
  | "vespers"
  | "compline"
  | "angelus";

export interface PersistedPrayerSession {
  mode: PrayerCompanionMode;
  mysterySet?: RosaryMysterySetId;
  chotkiTarget?: 33 | 50 | 100 | 0;
  beadIndex: number;
  updatedAt: string;
  useTraditional15Cycle?: boolean;
}

export type EucharisticFastMode = "plan_for_mass" | "start_now";

export interface EucharisticFastState {
  /** "plan_for_mass" counts backward from targetCommunionAt to fastStartAt; "start_now" counts forward from now. */
  mode?: EucharisticFastMode;
  /** Optional planned Mass start time (ISO) when planning backward from Mass. */
  plannedMassAt?: string;
  /** ISO timestamp when fasting begins (targetCommunionAt - durationMinutes). */
  fastStartAt: string;
  /** Legacy alias kept in sync with fastStartAt for v3.0 migration safety. */
  startedAt: string;
  durationMinutes: number;
  /** ISO timestamp when Holy Communion is expected / fast completes. */
  targetCommunionAt: string;
  /** Optional 15-minute heads-up before fast begins. */
  notifyBeforeFastStarts?: boolean;
  /** Alert when it is time to stop eating/drinking and begin the fast. */
  notifyOnFastStart?: boolean;
  /** Alert when the fast completes (ready for Holy Communion). */
  notifyOnComplete: boolean;
}

export type VirtueReflectionOutcome =
  | "practiced_with_grace"
  | "kept_trying"
  | "entrusted_to_mercy";

export interface VirtueCheckIn {
  id: string;
  date: string;
  virtueId: string;
  outcome: VirtueReflectionOutcome;
  note?: string;
}

export interface VirtueFocusState {
  activeVirtueId: string;
  renewedDate?: string;
  intentionNote?: string;
  checkIns: VirtueCheckIn[];
}

export type ParishSlotKind = "confession" | "mass";

export interface ParishConfessionSlot {
  id: string;
  /** Defaults to "confession" for backward compatibility with v3.0 saved slots. */
  kind?: ParishSlotKind;
  parishName: string;
  /** 0 = Sunday .. 6 = Saturday */
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  /** Minutes before slot start to fire discreet reminder (default 30). */
  reminderLeadMinutes?: 15 | 30 | 60 | 120;
  note?: string;
  reminderEnabled: boolean;
}

export interface PrayerIntention {
  id: string;
  name: string;
  category: "living" | "deceased";
  note?: string;
  createdAt: string;
}

export interface NovenaRecord {
  id: string;
  presetId: string;
  title: string;
  intention?: string;
  /** Current day 1..9 */
  currentDay: number;
  completedDays: number[];
  startedAt: string;
  lastPrayedDate?: string;
  completedAt?: string;
  reminderEnabled: boolean;
  reminderTime?: ReminderTime;
}

export interface CustomMissalNote {
  id: string;
  riteId: LiturgicalRiteId;
  sectionId: string;
  text: string;
  updatedAt: string;
}

export type DevotionBookmarkKind =
  | "chaplet"
  | "prayer"
  | "hour"
  | "stations"
  | "lectio"
  | "liturgy";

export type DevotionScheduleFrequency = "none" | "daily" | "weekly" | "monthly";

export interface DevotionSchedule {
  enabled: boolean;
  frequency: DevotionScheduleFrequency;
  /** 0 = Sunday .. 6 = Saturday (for weekly frequency) */
  weekdays?: Array<0 | 1 | 2 | 3 | 4 | 5 | 6>;
  /** 1..28 (for monthly frequency) */
  dayOfMonth?: number;
  time: ReminderTime;
}

export interface BookmarkedDevotion {
  id: string;
  kind: DevotionBookmarkKind;
  /** Unique target key: PrayerCompanionMode, PrayerEntry.id, CanonicalHourId, "stations", "lectio", "liturgy" */
  targetId: string;
  title: string;
  subtitle?: string;
  createdAt: string;
  schedule?: DevotionSchedule;
}

export interface AngelusBellSlot {
  enabled: boolean;
  time: ReminderTime;
}

export interface AngelusBellsConfig {
  enabled: boolean;
  morning: AngelusBellSlot;
  noon: AngelusBellSlot;
  evening: AngelusBellSlot;
}

export interface LectioDraft {
  dateKey: string;
  highlightedVerseKeys: string[];
  customPhrase?: string;
  meditatio: string;
  oratio: string;
  contemplatioNote?: string;
  actio: string;
  savedEntryId?: string;
  updatedAt: string;
}

export interface SettingsState {
  hasCompletedOnboarding: boolean;
  communion: CommunionId;
  tradition: TraditionId;
  riteId: LiturgicalRiteId;
  calendarConfig: LiturgicalCalendarConfig;
  spiritualityId: SpiritualityId;
  commandmentNumberingOverride: CommandmentNumbering | null;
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
  useTraditional15MysteryRosary: boolean;
  showLeoninePrayers1962: boolean;
  eucharisticFastDurationMinutes: 60 | 180 | 360;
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
  dailyOfficeReminderEnabled: boolean;
  dailyOfficeMorningTime: ReminderTime;
  dailyOfficeComplineTime: ReminderTime;
  /** Customizable 3-bell Angelus / Regina Caeli schedule (default 6 AM, 12 PM, 6 PM). */
  angelusBells: AngelusBellsConfig;
  /** Calendar-driven fasting & abstinence reminder adapted to user's Catholic rite & region. */
  fastingReminderEnabled: boolean;
  fastingReminderEveEnabled: boolean;
  fastingReminderTime: ReminderTime;
  includeVoluntaryFastingReminders: boolean;
  /** Calendar-driven Holy Days of Obligation eve & morning reminders by rite & region. */
  holyDayReminderEnabled: boolean;
  holyDayReminderEveEnabled: boolean;
  holyDayReminderTime: ReminderTime;
  /** Optional First Friday (Sacred Heart) & First Saturday (Immaculate Heart) monthly reminders. */
  firstFridayReminderEnabled: boolean;
  firstSaturdayReminderEnabled: boolean;
  /** Optional Sunday Mass Vigil / Morning preparation reminders. */
  sundayVigilReminderEnabled: boolean;
  sundayMorningReminderEnabled: boolean;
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
  | "penance"
  | "daily_office"
  | "angelus_bells"
  | "fasting_calendar"
  | "holy_days"
  | "first_devotions"
  | "sunday_prep"
  | "bookmarked_devotions"
  | "eucharistic_fast"
  | "parish_confession"
  | "novena"
  | "contemplatio_timer";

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
}
