import "@expo/metro-runtime";
import "react-native-gesture-handler";
import "react-native-reanimated";

import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ExamenSessionProvider } from "@/context/ExamenSessionContext";
import { RootNavigator } from "@/navigation/RootNavigator";
import { registerNotificationTapRouting, requestNotificationPermissions } from "@/services/notifications";

export default function App() {
  useEffect(() => {
    void requestNotificationPermissions();
    const subscription = registerNotificationTapRouting();
    return () => subscription.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ExamenSessionProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </ExamenSessionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}