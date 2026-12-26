import "@expo/metro-runtime";
import "react-native-gesture-handler";
import "react-native-reanimated";

import React, { useEffect } from "react";
import { View } from "react-native";
import {
  Newsreader_400Regular,
  Newsreader_400Regular_Italic,
  Newsreader_500Medium,
  Newsreader_600SemiBold,
  Newsreader_700Bold,
  useFonts,
} from "@expo-google-fonts/newsreader";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppLockGate } from "@/components/AppLockGate";
import { AppStoreProvider, useAppStore } from "@/context/AppStoreContext";
import { routeFromNotification } from "@/navigation/navigationRef";
import { RootNavigator } from "@/navigation/RootNavigator";
import { registerNotificationTapRouting } from "@/services/notifications";
import { ThemeProvider, useTheme } from "@/theme";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

function StatusBarSync() {
  const { colors } = useTheme();
  return <StatusBar style={colors.scheme === "dark" ? "light" : "dark"} />;
}

function AppShell({
  fontsLoaded,
  fontsReady,
}: {
  fontsLoaded: boolean;
  fontsReady: boolean;
}) {
  const { settings, isHydrated } = useAppStore();

  useEffect(() => {
    const subscription = registerNotificationTapRouting(routeFromNotification);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (isHydrated && fontsReady) {
      void SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [isHydrated, fontsReady]);

  if (!isHydrated) {
    return <View style={{ flex: 1 }} />;
  }

  return (
    <ThemeProvider
      themeMode={settings.themeMode}
      readingScale={settings.readingScale}
      hasSerifFont={fontsLoaded}
    >
      <StatusBarSync />
      <AppLockGate>
        <RootNavigator />
      </AppLockGate>
    </ThemeProvider>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
    Newsreader_600SemiBold,
    Newsreader_700Bold,
  });

  // Never block rendering indefinitely if a font fails to load on web/offline test env
  const fontsReady = fontsLoaded || Boolean(fontError);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppStoreProvider>
          <AppShell fontsLoaded={fontsLoaded} fontsReady={fontsReady} />
        </AppStoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
