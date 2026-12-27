import type {
  CanonicalCode,
  CommandmentNumbering,
  CommunionId,
  DecalogueTopic,
  ExamenCategory,
  ExamenPresetId,
  ExamenQuestion,
  JournalMode,
  LiturgicalCalendarConfig,
  LiturgicalFamily,
  LiturgicalRiteId,
  MatterGravity,
  SinSeverityKey,
  SpiritualityId,
  TraditionId,
  VocationPackId,
} from "@/types";

export type {
  CanonicalCode,
  CommandmentNumbering,
  CommunionId,
  DecalogueTopic,
  ExamenCategory,
  ExamenPresetId,
  ExamenQuestion,
  JournalMode,
  LiturgicalCalendarConfig,
  LiturgicalFamily,
  LiturgicalRiteId,
  MatterGravity,
  SinSeverityKey,
  SpiritualityId,
  TraditionId,
  VocationPackId,
};

export type ClassificationTone = "danger" | "warning" | "neutral" | "info";

export interface SinClassificationOption {
  key: SinSeverityKey;
  label: string;
  shortLabel: string;
  description: string;
  /** Whether this severity represents grave / mortal matter requiring sacramental absolution before Communion (CCC 1385). */
  isGrave: boolean;
  tone: ClassificationTone;
  /** True when Catholic moral theology requires kind and approximate number (CCC 1456). */
  requiresCount?: boolean;
}

export interface TraditionFeatureFlags {
  /** Plenary & partial indulgence tracker (CCC 1471–1479; Enchiridion Indulgentiarum). */
  showIndulgences: boolean;
  /** Precepts of the Church examination pack (CCC 2041–2043; CIC / CCEO). */
  showPreceptsOfChurch: boolean;
  /** Three-condition mortal vs. venial discernment guide (CCC 1857). */
  showMortalVenialDiscernment: boolean;
  /** Eucharistic abstention notice when conscious of unconfessed mortal sin (CCC 1385; CIC Can. 916; CCEO Can. 711). */
  showEucharisticAbstentionNotice: boolean;
  /** Shows explicit sin count stepper (kind and approximate number per CCC 1456). */
  showSinCountPicker: boolean;
  /** Tracks post-confession assigned penance / satisfaction (CCC 1459–1460). */
  showAssignedPenanceTracker: boolean;
  /** Guide & prayer for Perfect Contrition with firm resolve for sacramental Confession (CCC 1452). */
  showPerfectContritionGuide: boolean;
  /** Ignatian Discernment of Spirits journal mode. */
  showIgnatianDiscernment: boolean;
  /** Always false in Catholic theology (CCC 1456 requires integral confession of mortal sins). */
  showEnumerationFreedomBanner: boolean;
}

export interface RiteFeatureFlags extends TraditionFeatureFlags {
  /** Whether Catholic indulgences are valid and available (true for all Catholic rites per CCC §§1471–1479; Enchiridion Indulgentiarum (1999)). */
  supportsIndulgences: boolean;
  /** Whether indulgence cards default visible (true for Latin rites; optional toggle for Eastern Catholic piety). */
  defaultShowIndulgences: boolean;
  /** Mass / Divine Liturgy / Qurbono / Qurbana Follow-Along Pew Mode. */
  supportsLiturgyFollowAlong: boolean;
  /** Parallel Latin / Slavonic / Greek / Syriac liturgical text available. */
  supportsParallelText: boolean;
  /** Uses Byzantine 8-Tone Octoechos weekly cycle. */
  usesOctoechos: boolean;
  /** Stations of the Cross devotion supported. */
  supportsStationsOfTheCross: boolean;
  /** Defaults Prayer Companion to Eastern Catholic Chotki (Prayer Rope) alongside Rosary. */
  supportsChotkiDefault: boolean;
}

export interface TraditionTerminology {
  sacramentName: string;
  shortSacramentName: string;
  confessorTitle: string;
  confessorAddress: string;
  boothLabel: string;
  penanceLabel: string;
  penanceEmptyHint: string;
  graveSinTerm: string;
  lightSinTerm: string;
  eucharisticNoticeTitle?: string;
  eucharisticNoticeBody?: string;
  eucharisticNoticeRef?: string;
  enumerationBannerText?: string;
  enumerationBannerRef?: string;
  specialExamenPackTitle: string;
  specialExamenPackDescription: string;
  journalExamenTitle: string;
}

export type PrayerCategory =
  | "contrition"
  | "before_examen"
  | "before_confession"
  | "after_confession"
  | "before_after_mass"
  | "litany"
  | "marian"
  | "saints_angels"
  | "holy_souls"
  | "daily_blessings"
  | "eastern_treasury"
  | "devotional"
  | "indulgence"
  | "perfect_contrition"
  | "charism";

export interface PrayerEntry {
  id: string;
  traditions: TraditionId[];
  rites?: LiturgicalRiteId[];
  spiritualities?: SpiritualityId[];
  category: PrayerCategory;
  title: string;
  subtitle?: string;
  source?: string;
  copyrightNotice?: string;
  text: string;
  parallelText?: string;
  parallelLabel?: string;
  rubricNote?: string;
  isKidFriendly?: boolean;
  isDefaultActOfContrition?: boolean;
}

export type RiteSpeaker = "penitent" | "confessor" | "rubric" | "both";

export interface RiteStep {
  id: string;
  title: string;
  speaker: RiteSpeaker;
  rubric?: string;
  /** May contain `{{ELAPSED_PHRASE}}` which Booth Mode replaces with elapsed time since last confession. */
  text: string;
  parallelText?: string;
  parallelLabel?: string;
  responseText?: string;
  /** Marks the step where Booth Mode embeds the user's prepared confession list. */
  showSinList?: boolean;
  /** Marks the step where Booth Mode displays the user's chosen Act of Contrition. */
  showActOfContrition?: boolean;
  note?: string;
}

export interface RiteVariant {
  id: string;
  tradition: TraditionId;
  rites?: LiturgicalRiteId[];
  title: string;
  shortTitle: string;
  subtitle: string;
  source: string;
  copyrightNotice?: string;
  parallelLanguageLabel?: string;
  isDefault?: boolean;
  isKidFriendly?: boolean;
  openingNote?: string;
  steps: RiteStep[];
}

export interface IndulgenceWorkOption {
  id: string;
  title: string;
  description: string;
  enchiridionRef: string;
  typicalDuration?: string;
  isCustom?: boolean;
}

export interface TraditionProfile {
  id: TraditionId;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  commandmentNumbering: CommandmentNumbering;
  defaultRiteVariantId: string;
  defaultActOfContritionId: string;
  features: TraditionFeatureFlags;
  terminology: TraditionTerminology;
  sinClassifications: SinClassificationOption[];
  defaultGraveSeverity: SinSeverityKey;
  defaultLightSeverity: SinSeverityKey;
  defaultUncertainSeverity: SinSeverityKey;
  graveSeverityKeys: SinSeverityKey[];
  authoritativeSources: string[];
  pastoralSummary: string;
  recommendedCadenceDays: number;
  mortalConditionsNote?: string;
}

export interface RiteProfile {
  id: LiturgicalRiteId;
  communion: CommunionId;
  canonicalCode: CanonicalCode;
  liturgicalFamily: LiturgicalFamily;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  eucharisticLiturgyName: string;
  commandmentNumbering: CommandmentNumbering;
  defaultCalendarConfig: LiturgicalCalendarConfig;
  defaultRiteVariantId: string;
  defaultActOfContritionId: string;
  defaultSpiritualityId: SpiritualityId;
  defaultEucharisticFastMinutes: 60 | 180 | 360;
  parallelLanguageLabel?: string;
  features: RiteFeatureFlags;
  terminology: TraditionTerminology;
  sinClassifications: SinClassificationOption[];
  defaultGraveSeverity: SinSeverityKey;
  defaultLightSeverity: SinSeverityKey;
  defaultUncertainSeverity: SinSeverityKey;
  graveSeverityKeys: SinSeverityKey[];
  authoritativeSources: string[];
  pastoralSummary: string;
  recommendedCadenceDays: number;
  mortalConditionsNote: string;
}

export interface SpiritualityOverlay {
  id: SpiritualityId;
  name: string;
  shortName: string;
  founderOrSource: string;
  subtitle: string;
  description: string;
  journalModesAdded: JournalMode[];
  examenPackTitle: string;
  examenPackDescription: string;
  dailyPrompts: string[];
  antiScrupulosityMaxim: string;
  antiScrupulositySource: string;
  signaturePrayerId: string;
}

export interface EffectiveTraditionProfile extends TraditionProfile {
  communion: CommunionId;
  riteId: LiturgicalRiteId;
  canonicalCode: CanonicalCode;
  rite: RiteProfile;
  spirituality: SpiritualityOverlay | null;
  calendarConfig: LiturgicalCalendarConfig;
  features: RiteFeatureFlags;
}
