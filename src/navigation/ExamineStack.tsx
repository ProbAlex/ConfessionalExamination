import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ActOfContritionScreen from "@/screens/Examine/ActOfContritionScreen";
import ExamenCompleteScreen from "@/screens/Examine/ExamenCompleteScreen";
import ExamenIntroScreen from "@/screens/Examine/ExamenIntroScreen";
import ExamenListScreen from "@/screens/Examine/ExamenListScreen";
import ExamenResultsScreen from "@/screens/Examine/ExamenResultsScreen";
import type { RootStackParamList } from "@/navigation/navigationRef";

const Stack = createNativeStackNavigator<RootStackParamList>();

export const ExamineStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: "#FAF7F2" },
      headerTintColor: "#7B1F2E",
      // "minimal" hides the back-button label on iOS 14+. headerBackTitle is
      // ignored in this mode, which is exactly what we want — otherwise iOS
      // falls back to the previous route name (e.g. "ExamenList").
      headerBackButtonDisplayMode: "minimal",
      contentStyle: { backgroundColor: "#FAF7F2" },
    }}
  >
    <Stack.Screen name="ExamenIntro" component={ExamenIntroScreen} options={{ headerShown: false }} />
    <Stack.Screen name="ExamenList" component={ExamenListScreen} options={{ headerShown: false }} />
    <Stack.Screen name="ExamenResults" component={ExamenResultsScreen} options={{ title: "Results", headerShown: true }} />
    <Stack.Screen name="ActOfContrition" component={ActOfContritionScreen} options={{ title: "Act of Contrition" }} />
    <Stack.Screen name="ExamenComplete" component={ExamenCompleteScreen} options={{ headerShown: false }} />
  </Stack.Navigator>
);