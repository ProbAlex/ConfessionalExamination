import type { NavigatorScreenParams } from "@react-navigation/native";

import type {
  CanonicalHourId,
  ExamenPresetId,
  ExamenResponse,
  JournalMode,
  PrayerCompanionMode,
  RosaryMysterySetId,
} from "@/types";

export type TodayStackParamList = {
  TodayHome: undefined;
  Indulgences:
    | {
        prefillWorkId?: string;
        prefillAppliedTo?: "self" | "deceased_soul";
        prefillBeneficiaryName?: string;
      }
    | undefined;
  Patterns: undefined;
  ParishSchedule: undefined;
  PrayerIntentions: { initialTab?: "intentions" | "novenas" } | undefined;
};

export type PrayStackParamList = {
  PrayHub: { initialSegment?: "devotions" | "liturgy" | "saved" } | undefined;
  LiturgyFollowAlong: { dateKey?: string } | undefined;
  LiturgicalCalendar: { initialDateKey?: string } | undefined;
  FastingCompanion:
    | {
        initialDateKey?: string;
        prefillMassSlot?: {
          dayOfWeek: number;
          startHour: number;
          startMinute: number;
        };
      }
    | undefined;
  PrayerCompanion:
    | {
        initialMode?: PrayerCompanionMode;
        initialMysterySet?: RosaryMysterySetId;
        openDirectory?: boolean;
        openDirectoryToken?: number;
        intentionLabel?: string;
      }
    | undefined;
  DailyOffice:
    | {
        /** Accepts full CanonicalHourId or legacy "morning" | "midday" aliases safely. */
        initialHour?: CanonicalHourId | "morning" | "midday";
      }
    | undefined;
  LectioDivina: { dateKey?: string } | undefined;
  StationsOfTheCross: undefined;
  Prayers: { initialPrayerId?: string; initialCategory?: string } | undefined;
  PrayerIntentions: { initialTab?: "intentions" | "novenas" } | undefined;
  KidGoodnightExamen: undefined;
};

export type ExamineStackParamList = {
  ExamineHub: undefined;
  ExamineSession: {
    preset: ExamenPresetId;
    resumeDraft?: boolean;
    initialView?: "checklist" | "cards";
  };
  ExamineReview: {
    preset: ExamenPresetId;
    responses: Record<string, ExamenResponse>;
    cardIndex?: number;
    viewMode?: "checklist" | "cards";
  };
};

export type ConfessStackParamList = {
  ConfessHome: undefined;
};

export type JournalStackParamList = {
  JournalHome: undefined;
  JournalDetail: { entryId: string };
  JournalEditor:
    | {
        entryId?: string;
        initialMode?: JournalMode;
        prefillTitle?: string;
        prefillSections?: Record<string, string>;
      }
    | undefined;
};

export type MainTabParamList = {
  TodayTab: NavigatorScreenParams<TodayStackParamList> | undefined;
  PrayTab: NavigatorScreenParams<PrayStackParamList> | undefined;
  ExamineTab: NavigatorScreenParams<ExamineStackParamList> | undefined;
  ConfessTab: NavigatorScreenParams<ConfessStackParamList> | undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList> | undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  BoothMode: undefined;
  Settings: { initialSection?: string } | undefined;
  CalmAnchor: undefined;
};
