import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AddSinScreen from "@/screens/Confession/AddSinScreen";
import ConfessionListScreen from "@/screens/Confession/ConfessionListScreen";
import type { RootStackParamList } from "@/navigation/navigationRef";

const Stack = createNativeStackNavigator<RootStackParamList>();

export const ConfessionStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: "#FAF7F2" },
      headerTintColor: "#7B1F2E",
      contentStyle: { backgroundColor: "#FAF7F2" },
    }}
  >
    <Stack.Screen name="ConfessionList" component={ConfessionListScreen} options={{ title: "My Confession List" }} />
    <Stack.Screen name="AddSin" component={AddSinScreen} options={{ title: "Add Sin" }} />
  </Stack.Navigator>
);