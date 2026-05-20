import { createNativeStackNavigator } from "@react-navigation/native-stack";

import DashboardScreen from "@/screens/Dashboard/DashboardScreen";
import ConditionsChecklistScreen from "@/screens/Dashboard/ConditionsChecklistScreen";
import IndulgenceChecklistScreen from "@/screens/Dashboard/IndulgenceChecklistScreen";
import SettingsScreen from "@/screens/Settings/SettingsScreen";
import type { RootStackParamList } from "@/navigation/navigationRef";

const Stack = createNativeStackNavigator<RootStackParamList>();

export const HomeStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: "#FAF7F2" },
      headerTintColor: "#7B1F2E",
      headerBackButtonDisplayMode: "minimal",
      contentStyle: { backgroundColor: "#FAF7F2" },
    }}
  >
    <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
    <Stack.Screen name="ConditionsChecklist" component={ConditionsChecklistScreen} options={{ title: "After Your Confession" }} />
    <Stack.Screen name="IndulgenceChecklist" component={IndulgenceChecklistScreen} options={{ title: "Plenary Indulgence" }} />
    <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: "Settings", presentation: "modal" }} />
  </Stack.Navigator>
);