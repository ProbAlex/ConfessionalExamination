import React, { useMemo } from "react";
import { Platform, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { BookOpen, ClipboardCheck, Compass, ScrollText } from "lucide-react-native";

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
import { SettingsScreen } from "@/screens/Settings/SettingsScreen";
import { IndulgencesScreen } from "@/screens/Today/IndulgencesScreen";
import { PatternsScreen } from "@/screens/Today/PatternsScreen";
import { PrayersScreen } from "@/screens/Today/PrayersScreen";
import { TodayScreen } from "@/screens/Today/TodayScreen";
import { useTheme } from "@/theme";

import { navigationRef } from "./navigationRef";
import type {
  ConfessStackParamList,
  ExamineStackParamList,
  JournalStackParamList,
  MainTabParamList,
  RootStackParamList,
  TodayStackParamList,
} from "./types";

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const TodayStack = createNativeStackNavigator<TodayStackParamList>();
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
        options={{ title: "Patterns & Temptations" }}
      />
      <TodayStack.Screen
        name="Prayers"
        component={PrayersScreen}
        options={{ title: "Prayers & Rites" }}
      />
    </TodayStack.Navigator>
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
      <NavigationContainer ref={navigationRef} theme={navTheme}>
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
        </RootStack.Navigator>
      </NavigationContainer>

      <UndoSnackbar
        visible={Boolean(toast)}
        message={toast?.message ?? ""}
        undoLabel={toast?.undoLabel}
        onUndo={toast?.onUndo}
        onDismiss={dismissToast}
        bottomOffset={72}
      />
    </View>
  );
}
