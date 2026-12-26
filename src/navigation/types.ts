import type { NavigatorScreenParams } from "@react-navigation/native";

import type { ExamenPresetId, ExamenResponse, JournalMode } from "@/types";

export type TodayStackParamList = {
  TodayHome: undefined;
  Indulgences: undefined;
  Patterns: undefined;
  Prayers: { initialPrayerId?: string } | undefined;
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
  };
};

export type ConfessStackParamList = {
  ConfessHome: undefined;
};

export type JournalStackParamList = {
  JournalHome: undefined;
  JournalDetail: { entryId: string };
  JournalEditor: { entryId?: string; initialMode?: JournalMode } | undefined;
};

export type MainTabParamList = {
  TodayTab: NavigatorScreenParams<TodayStackParamList> | undefined;
  ExamineTab: NavigatorScreenParams<ExamineStackParamList> | undefined;
  ConfessTab: NavigatorScreenParams<ConfessStackParamList> | undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList> | undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  BoothMode: undefined;
  Settings: undefined;
};
