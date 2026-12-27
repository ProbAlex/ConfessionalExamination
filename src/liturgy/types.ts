import type { LiturgicalRiteId } from "@/types";

export type LiturgicalColor =
  | "white"
  | "red"
  | "violet"
  | "rose"
  | "green"
  | "black";

export type LiturgicalRank =
  | "solemnity"
  | "sunday"
  | "feast"
  | "commemoration"
  | "memorial"
  | "optional_memorial"
  | "feria"
  | "class_1"
  | "class_2"
  | "class_3"
  | "class_4"
  | "great_feast"
  | "polyeleos"
  | "simple";

export type FastingLevel =
  | "none"
  | "voluntary_devotion"
  | "friday_penance"
  | "abstinence"
  | "fast_and_abstinence"
  | "strict_fast"
  | "wine_and_oil"
  | "dairy_or_fish_allowed";

export interface FastingRuleInfo {
  level: FastingLevel;
  label: string;
  summary: string;
  canonicalBasis: string;
  isBindingObligation: boolean;
  isVoluntaryTraditionalObservance: boolean;
  exemptionsNote: string;
  regionalNote?: string;
}

export type MarianAntiphonId =
  | "alma_redemptoris"
  | "ave_regina"
  | "regina_caeli"
  | "salve_regina";

export interface LiturgicalDayInfo {
  /** YYYY-MM-DD local calendar day */
  dateKey: string;
  riteId: LiturgicalRiteId;
  seasonId: string;
  seasonName: string;
  title: string;
  subtitle?: string;
  rank: LiturgicalRank;
  rankLabel: string;
  color: LiturgicalColor;
  secondaryCelebrations?: string[];
  isSunday: boolean;
  isHolyDayOfObligation: boolean;
  holyDayNote?: string;
  /** True for traditional Ember/Vigil devotions under 1962 calendar that are voluntary under CIC 1983. */
  isVoluntaryTraditionalObservance?: boolean;
  sundayCycle?: "A" | "B" | "C";
  weekdayCycle?: "I" | "II";
  octoechosTone?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  fasting: FastingRuleInfo;
  lectionaryKey: string;
  marianAntiphonId: MarianAntiphonId;
  isEastertide: boolean;
  isPassiontide?: boolean;
  /** Fixed Menaion date as "MM-DD" (on Julian calendar when calendarStyle === "julian"). */
  menaionMonthDay?: string;
  kidSummary?: string;
}

export type LiturgySpeaker =
  | "celebrant"
  | "deacon"
  | "people"
  | "choir"
  | "rubric"
  | "silent_celebrant"
  | "lector";

export type LiturgyPosture =
  | "stand"
  | "sit"
  | "kneel"
  | "bow"
  | "genuflect"
  | "sign_of_cross";

export type ReadingSlotKey =
  | "first_reading"
  | "psalm"
  | "second_reading"
  | "gospel";

export interface LiturgyElement {
  id: string;
  speaker: LiturgySpeaker;
  speakerLabel?: string;
  posture?: LiturgyPosture;
  postureLabel?: string;
  title?: string;
  text: string;
  parallelText?: string;
  explanationNote?: string;
  citationKey?: ReadingSlotKey;
}

export interface LiturgySection {
  id: string;
  shortTitle: string;
  title: string;
  subtitle?: string;
  elements: LiturgyElement[];
}

export interface LiturgyOrder {
  id: string;
  riteId: LiturgicalRiteId;
  title: string;
  subtitle: string;
  parallelLanguageLabel?: string;
  sourceAttribution: string;
  copyrightNote: string;
  isSpecialDayOrder?: boolean;
  sections: LiturgySection[];
}

export interface LectionaryReadingCitation {
  label: string;
  citation: string;
  note?: string;
}

export interface LectionaryEntry {
  key: string;
  title: string;
  firstReading?: LectionaryReadingCitation;
  responsorialPsalm?: LectionaryReadingCitation & { refrain?: string };
  secondReading?: LectionaryReadingCitation;
  gospel: LectionaryReadingCitation;
}

export interface ScriptureVerse {
  chapter: number;
  verse: number;
  text: string;
}

export interface ScripturePassage {
  citation: string;
  translation: "WEB-CE";
  translationLabel: string;
  verses: ScriptureVerse[];
  fullText: string;
  isComplete: boolean;
}
