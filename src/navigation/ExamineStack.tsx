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
      headerBackTitle: "",
      contentStyle: { backgroundColor: "#FAF7F2" },
    }}
  >
    <Stack.Screen name="ExamenIntro" component={ExamenIntroScreen} options={{ headerShown: false }} />
    <Stack.Screen name="ExamenList" component={ExamenListScreen} options={{ headerShown: false }} />
    <Stack.Screen name="ExamenResults" component={ExamenResultsScreen} options={{ title: "Results", headerBackTitle: "" }} />
    <Stack.Screen name="ActOfContrition" component={ActOfContritionScreen} options={{ title: "Act of Contrition" }} />
    <Stack.Screen name="ExamenComplete" component={ExamenCompleteScreen} options={{ headerShown: false }} />
  </Stack.Navigator>
);