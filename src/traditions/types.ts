import type {
  CommandmentNumbering,
  DecalogueTopic,
  ExamenCategory,
  ExamenPresetId,
  ExamenQuestion,
  MatterGravity,
  SinSeverityKey,
  TraditionId,
  VocationPackId,
} from "@/types";

export type {
  CommandmentNumbering,
  DecalogueTopic,
  ExamenCategory,
  ExamenPresetId,
  ExamenQuestion,
  MatterGravity,
  SinSeverityKey,
  TraditionId,
  VocationPackId,
};

export type ClassificationTone = "danger" | "warning" | "neutral" | "info";

export interface SinClassificationOption {
  key: SinSeverityKey;
  label: string;
  shortLabel: string;
  description: string;
  /** Whether this severity represents grave / weighty matter requiring urgent pastoral care. */
  isGrave: boolean;
  tone: ClassificationTone;
  /** True when the tradition expects kind and approximate number (e.g. Catholic mortal sins). */
  requiresCount?: boolean;
}

export interface TraditionFeatureFlags {
  /** Plenary & partial indulgence tracker (Enchiridion Indulgentiarum). Catholic only. */
  showIndulgences: boolean;
  /** Five Precepts of the Church examination pack. Catholic only. */
  showPreceptsOfChurch: boolean;
  /** Three-condition mortal vs. venial discernment guide (CCC 1857). Catholic only. */
  showMortalVenialDiscernment: boolean;
  /** Eucharistic abstention / preparation notice when grave or weighty sins are unconfessed. */
  showEucharisticAbstentionNotice: boolean;
  /** Shows explicit sin count stepper by default (Catholic kind & number). */
  showSinCountPicker: boolean;
  /** Tracks post-confession penance / spiritual rule / acts of amendment. */
  showAssignedPenanceTracker: boolean;
  /** Guide & prayer for Perfect Contrition (CCC 1452). Catholic only. */
  showPerfectContritionGuide: boolean;
  /** Ignatian Discernment of Spirits journal mode. Catholic and Anglican. */
  showIgnatianDiscernment: boolean;
  /** Pastoral banner clarifying freedom from exhaustive enumeration (Anglican & Lutheran). */
  showEnumerationFreedomBanner: boolean;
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
  | "devotional"
  | "indulgence"
  | "perfect_contrition";

export interface PrayerEntry {
  id: string;
  traditions: TraditionId[];
  category: PrayerCategory;
  title: string;
  subtitle?: string;
  source?: string;
  text: string;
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
  title: string;
  shortTitle: string;
  subtitle: string;
  source: string;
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
