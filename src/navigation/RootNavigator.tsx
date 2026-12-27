import React, { useEffect, useMemo, useRef } from "react";
import { Platform, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { FullWindowOverlay } from "react-native-screens";
import {
  BookHeart,
  BookOpen,
  ClipboardCheck,
  Compass,
  ScrollText,
} from "lucide-react-native";

import { CalmAnchorModal } from "@/components/CalmAnchorModal";
import { UndoSnackbar } from "@/components/UndoSnackbar";
import { useAppStore } from "@/context/AppStoreContext";
import { BoothModeScreen } from "@/screens/Booth/BoothModeScreen";
import { ConfessScreen } from "@/screens/Confess/ConfessScreen";
import { ExamineHubScreen } from "@/screens/Examine/ExamineHubScreen";
import { ExamineReviewScreen } from "@/screens/Examine/ExamineReviewScreen";
import { ExamineSessionScreen } from "@/screens/Examine/ExamineSessionScreen";
import { JournalDetailScreen } from "@/screens/Journal/JournalDetailScreen";
import { JournalEditorScreen } from "@/screens/Journal/JournalEditorScreen";
import { JournalScreen } from "@/screens/Journal/JournalScreen";
import { OnboardingScreen } from "@/screens/Onboarding/OnboardingScreen";
import { DailyOfficeScreen } from "@/screens/Pray/DailyOfficeScreen";
import { FastingCompanionScreen } from "@/screens/Pray/FastingCompanionScreen";
import { KidGoodnightExamenScreen } from "@/screens/Pray/KidGoodnightExamenScreen";
import { LectioDivinaScreen } from "@/screens/Pray/LectioDivinaScreen";
import { LiturgicalCalendarScreen } from "@/screens/Pray/LiturgicalCalendarScreen";
import { LiturgyFollowAlongScreen } from "@/screens/Pray/LiturgyFollowAlongScreen";
import { PrayerCompanionScreen } from "@/screens/Pray/PrayerCompanionScreen";
import { PrayHubScreen } from "@/screens/Pray/PrayHubScreen";
import { StationsOfTheCrossScreen } from "@/screens/Pray/StationsOfTheCrossScreen";
import { SettingsScreen } from "@/screens/Settings/SettingsScreen";
import { IndulgencesScreen } from "@/screens/Today/IndulgencesScreen";
import { ParishScheduleScreen } from "@/screens/Today/ParishScheduleScreen";
import { PatternsScreen } from "@/screens/Today/PatternsScreen";
import { PrayerIntentionsScreen } from "@/screens/Today/PrayerIntentionsScreen";
import { PrayersScreen } from "@/screens/Today/PrayersScreen";
import { TodayScreen } from "@/screens/Today/TodayScreen";
import { useTheme } from "@/theme";

import {
  flushPendingNotificationRoute,
  navigationRef,
  setNavigationKidMode,
} from "./navigationRef";
import type {
  ConfessStackParamList,
  ExamineStackParamList,
  JournalStackParamList,
  MainTabParamList,
  PrayStackParamList,
  RootStackParamList,
  TodayStackParamList,
} from "./types";

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const TodayStack = createNativeStackNavigator<TodayStackParamList>();
const PrayStack = createNativeStackNavigator<PrayStackParamList>();
const ExamineStack = createNativeStackNavigator<ExamineStackParamList>();
const ConfessStack = createNativeStackNavigator<ConfessStackParamList>();
const JournalStack = createNativeStackNavigator<JournalStackParamList>();

function TodayNavigator() {
  const { colors } = useTheme();
  return (
    <TodayStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgCanvas },
        headerTintColor: colors.accentPrimary,
        headerTitleStyle: { color: colors.textPrimary, fontWeight: "600" },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: colors.bgCanvas },
      }}
    >
      <TodayStack.Screen
        name="TodayHome"
        component={TodayScreen}
        options={{ headerShown: false }}
      />
      <TodayStack.Screen
        name="Indulgences"
        component={IndulgencesScreen}
        options={{ title: "Plenary Indulgences" }}
      />
      <TodayStack.Screen
        name="Patterns"
        component={PatternsScreen}
        options={{ title: "Virtue & Patterns" }}
      />
      <TodayStack.Screen
        name="ParishSchedule"
        component={ParishScheduleScreen}
        options={{ title: "Parish Confession & Mass" }}
      />
      <TodayStack.Screen
        name="PrayerIntentions"
        component={PrayerIntentionsScreen}
        options={{ title: "Intentions & Novenas" }}
      />
    </TodayStack.Navigator>
  );
}

function PrayNavigator() {
  const { colors } = useTheme();
  return (
    <PrayStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgCanvas },
        headerTintColor: colors.accentPrimary,
        headerTitleStyle: { color: colors.textPrimary, fontWeight: "600" },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: colors.bgCanvas },
      }}
    >
      <PrayStack.Screen
        name="PrayHub"
        component={PrayHubScreen}
        options={{ headerShown: false }}
      />
      <PrayStack.Screen
        name="LiturgyFollowAlong"
        component={LiturgyFollowAlongScreen}
        options={{ headerShown: false }}
      />
      <PrayStack.Screen
        name="LiturgicalCalendar"
        component={LiturgicalCalendarScreen}
        options={{ title: "Liturgical Calendar" }}
      />
      <PrayStack.Screen
        name="FastingCompanion"
        component={FastingCompanionScreen}
        options={{ title: "Fasting & Eucharistic Fast" }}
      />
      <PrayStack.Screen
        name="PrayerCompanion"
        component={PrayerCompanionScreen}
        options={{ headerShown: false }}
      />
      <PrayStack.Screen
        name="DailyOffice"
        component={DailyOfficeScreen}
        options={{ title: "Daily Office & Hours" }}
      />
      <PrayStack.Screen
        name="LectioDivina"
        component={LectioDivinaScreen}
        options={{ title: "Lectio Divina" }}
      />
      <PrayStack.Screen
        name="StationsOfTheCross"
        component={StationsOfTheCrossScreen}
        options={{ headerShown: false }}
      />
      <PrayStack.Screen
        name="Prayers"
        component={PrayersScreen}
        options={{ title: "Prayers & Rites" }}
      />
      <PrayStack.Screen
        name="PrayerIntentions"
        component={PrayerIntentionsScreen}
        options={{ title: "Intentions & Novenas" }}
      />
      <PrayStack.Screen
        name="KidGoodnightExamen"
        component={KidGoodnightExamenScreen}
        options={{ title: "Goodnight Examen" }}
      />
    </PrayStack.Navigator>
  );
}

function ExamineNavigator() {
  const { colors } = useTheme();
  return (
    <ExamineStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgCanvas },
        headerTintColor: colors.accentPrimary,
        headerTitleStyle: { color: colors.textPrimary, fontWeight: "600" },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: colors.bgCanvas },
      }}
    >
      <ExamineStack.Screen
        name="ExamineHub"
        component={ExamineHubScreen}
        options={{ headerShown: false }}
      />
      <ExamineStack.Screen
        name="ExamineSession"
        component={ExamineSessionScreen}
        options={{ headerShown: false }}
      />
      <ExamineStack.Screen
        name="ExamineReview"
        component={ExamineReviewScreen}
        options={{ title: "Review Examination" }}
      />
    </ExamineStack.Navigator>
  );
}

function ConfessNavigator() {
  const { colors } = useTheme();
  return (
    <ConfessStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgCanvas },
        headerTintColor: colors.accentPrimary,
        headerTitleStyle: { color: colors.textPrimary, fontWeight: "600" },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: colors.bgCanvas },
      }}
    >
      <ConfessStack.Screen
        name="ConfessHome"
        component={ConfessScreen}
        options={{ headerShown: false }}
      />
    </ConfessStack.Navigator>
  );
}

function JournalNavigator() {
  const { colors } = useTheme();
  return (
    <JournalStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgCanvas },
        headerTintColor: colors.accentPrimary,
        headerTitleStyle: { color: colors.textPrimary, fontWeight: "600" },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: colors.bgCanvas },
      }}
    >
      <JournalStack.Screen
        name="JournalHome"
        component={JournalScreen}
        options={{ headerShown: false }}
      />
      <JournalStack.Screen
        name="JournalDetail"
        component={JournalDetailScreen}
        options={{ title: "Journal Entry" }}
      />
      <JournalStack.Screen
        name="JournalEditor"
        component={JournalEditorScreen}
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
    </JournalStack.Navigator>
  );
}

function MainTabsNavigator() {
  const { colors } = useTheme();
  const { sinList, hasUnresolvedGraveSin, settings } = useAppStore();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        tabBarIcon: ({ color, size }) => {
          const strokeWidth = 2;
          if (route.name === "TodayTab") {
            return <Compass color={color} size={size} strokeWidth={strokeWidth} />;
          }
          if (route.name === "PrayTab") {
            return <BookHeart color={color} size={size} strokeWidth={strokeWidth} />;
          }
          if (route.name === "ExamineTab") {
            return <ClipboardCheck color={color} size={size} strokeWidth={strokeWidth} />;
          }
          if (route.name === "ConfessTab") {
            return <ScrollText color={color} size={size} strokeWidth={strokeWidth} />;
          }
          return <BookOpen color={color} size={size} strokeWidth={strokeWidth} />;
        },
      })}
    >
      <Tab.Screen
        name="TodayTab"
        component={TodayNavigator}
        options={{
          title: "Today",
          tabBarAccessibilityLabel: "Today tab",
        }}
      />
      <Tab.Screen
        name="PrayTab"
        component={PrayNavigator}
        options={{
          title: "Pray",
          tabBarAccessibilityLabel: "Pray and Liturgy tab",
        }}
      />
      <Tab.Screen
        name="ExamineTab"
        component={ExamineNavigator}
        options={{
          title: "Examine",
          tabBarAccessibilityLabel: "Examine conscience tab",
        }}
      />
      <Tab.Screen
        name="ConfessTab"
        component={ConfessNavigator}
        options={{
          title: "Confess",
          tabBarAccessibilityLabel:
            sinList.length > 0
              ? `Confess tab, ${sinList.length} items prepared`
              : "Confess tab",
          tabBarBadge: sinList.length > 0 ? sinList.length : undefined,
          tabBarBadgeStyle: {
            backgroundColor:
              hasUnresolvedGraveSin && !settings.kidModeEnabled
                ? colors.statusDanger
                : colors.accentFill,
            color: colors.onAccentFill,
            fontSize: 11,
            fontWeight: "700",
          },
        }}
      />
      <Tab.Screen
        name="JournalTab"
        component={JournalNavigator}
        options={{
          title: "Journal",
          tabBarAccessibilityLabel: "Spiritual journal tab",
        }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { colors } = useTheme();
  const { settings, toast, dismissToast } = useAppStore();
  const prevOnboardingRef = useRef(settings.hasCompletedOnboarding);

  useEffect(() => {
    setNavigationKidMode(settings.kidModeEnabled);
  }, [settings.kidModeEnabled]);

  useEffect(() => {
    const wasOnboarded = prevOnboardingRef.current;
    prevOnboardingRef.current = settings.hasCompletedOnboarding;

    if (
      wasOnboarded &&
      !settings.hasCompletedOnboarding &&
      navigationRef.isReady()
    ) {
      navigationRef.reset({
        index: 0,
        routes: [{ name: "Onboarding" }],
      });
    }

    flushPendingNotificationRoute(settings.hasCompletedOnboarding);
  }, [settings.hasCompletedOnboarding]);

  const navTheme = useMemo<NavigationTheme>(() => {
    const base = colors.scheme === "dark" ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: colors.scheme === "dark",
      colors: {
        ...base.colors,
        primary: colors.accentPrimary,
        background: colors.bgCanvas,
        card: colors.bgSurface,
        text: colors.textPrimary,
        border: colors.borderSubtle,
        notification: colors.statusDanger,
      },
    };
  }, [colors]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <NavigationContainer
        ref={navigationRef}
        theme={navTheme}
        onReady={() =>
          flushPendingNotificationRoute(settings.hasCompletedOnboarding)
        }
      >
        <RootStack.Navigator
          initialRouteName={settings.hasCompletedOnboarding ? "MainTabs" : "Onboarding"}
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bgCanvas },
          }}
        >
          {!settings.hasCompletedOnboarding ? (
            <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
          ) : null}
          <RootStack.Screen name="MainTabs" component={MainTabsNavigator} />
          <RootStack.Screen
            name="BoothMode"
            component={BoothModeScreen}
            options={{
              presentation: "fullScreenModal",
              animation: "fade",
              gestureEnabled: false,
            }}
          />
          <RootStack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              presentation: Platform.OS === "ios" ? "modal" : "card",
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="CalmAnchor"
            component={CalmAnchorModal}
            options={{
              presentation: "fullScreenModal",
              animation: "fade",
              headerShown: false,
            }}
          />
        </RootStack.Navigator>
      </NavigationContainer>

      {Platform.OS === "ios" && toast && typeof FullWindowOverlay === "function" ? (
        <FullWindowOverlay>
          <View pointerEvents="box-none" style={{ flex: 1 }}>
            <UndoSnackbar
              visible={Boolean(toast)}
              message={toast?.message ?? ""}
              undoLabel={toast?.undoLabel}
              onUndo={toast?.onUndo}
              onDismiss={dismissToast}
              bottomOffset={72}
            />
          </View>
        </FullWindowOverlay>
      ) : (
        <UndoSnackbar
          visible={Boolean(toast)}
          message={toast?.message ?? ""}
          undoLabel={toast?.undoLabel}
          onUndo={toast?.onUndo}
          onDismiss={dismissToast}
          bottomOffset={72}
        />
      )}
    </View>
  );
}
