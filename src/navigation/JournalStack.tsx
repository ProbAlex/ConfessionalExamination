import { createNativeStackNavigator } from "@react-navigation/native-stack";

import EntryDetailScreen from "@/screens/Journal/EntryDetailScreen";
import JournalHomeScreen from "@/screens/Journal/JournalHomeScreen";
import NewEntryScreen from "@/screens/Journal/NewEntryScreen";
import type { RootStackParamList } from "@/navigation/navigationRef";

const Stack = createNativeStackNavigator<RootStackParamList>();

export const JournalStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: "#FAF7F2" },
      headerTintColor: "#7B1F2E",
      headerBackButtonDisplayMode: "minimal",
      contentStyle: { backgroundColor: "#FAF7F2" },
    }}
  >
    <Stack.Screen name="JournalHome" component={JournalHomeScreen} options={{ headerShown: false }} />
    <Stack.Screen
      name="NewEntry"
      component={NewEntryScreen}
      options={({ route }) => ({
        title: route.params?.entryId ? "Edit Entry" : "New Entry",
        presentation: "modal",
      })}
    />
    <Stack.Screen name="EntryDetail" component={EntryDetailScreen} options={{ title: "Entry" }} />
  </Stack.Navigator>
);