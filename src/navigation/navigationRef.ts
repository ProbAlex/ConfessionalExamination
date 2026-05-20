import { createNavigationContainerRef } from "@react-navigation/native";

export type RootStackParamList = {
  Dashboard: undefined;
  ConditionsChecklist: undefined;
  IndulgenceChecklist: undefined;
  Settings: undefined;
  ExamenIntro: undefined;
  ExamenList: undefined;
  ExamenQuestion: { questionIndex: number };
  ExamenResults: undefined;
  ActOfContrition: undefined;
  ExamenComplete: undefined;
  ConfessionList: undefined;
  AddSin: undefined;
  JournalHome: undefined;
  NewEntry: { entryId?: string } | undefined;
  EntryDetail: { entryId: string };
};

export type RootTabName = "HomeTab" | "ExamineTab" | "ConfessionTab" | "JournalTab";

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export const navigate = <T extends keyof RootStackParamList>(screen: T, params?: RootStackParamList[T]) => {
  if (navigationRef.isReady()) {
    (navigationRef.navigate as any)(screen, params);
  }
};

export const navigateToTab = (tab: RootTabName, screen?: string, params?: Record<string, unknown>) => {
  if (!navigationRef.isReady()) {
    return;
  }

  if (screen) {
    (navigationRef.navigate as any)(tab, { screen, params });
    return;
  }

  (navigationRef.navigate as any)(tab);
};