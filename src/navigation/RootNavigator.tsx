import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { ConfessionStack } from "@/navigation/ConfessionStack";
import { ExamineStack } from "@/navigation/ExamineStack";
import { HomeStack } from "@/navigation/HomeStack";
import { JournalStack } from "@/navigation/JournalStack";
import { navigationRef } from "@/navigation/navigationRef";

const Tab = createBottomTabNavigator();

export const RootNavigator = () => (
  <NavigationContainer ref={navigationRef}>
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#7B1F2E",
        tabBarInactiveTintColor: "#8A847D",
        tabBarStyle: {
          backgroundColor: "#FAF7F2",
          borderTopColor: "#E4DCD2",
        },
        tabBarIcon: ({ color, size }) => {
          const iconName =
            route.name === "HomeTab"
              ? "home"
              : route.name === "ExamineTab"
                ? "search"
                : route.name === "ConfessionTab"
                  ? "list"
                  : "book";

          return <Ionicons name={iconName as keyof typeof Ionicons.glyphMap} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: "Home", tabBarLabel: "Home" }} />
      <Tab.Screen name="ExamineTab" component={ExamineStack} options={{ title: "Examine", tabBarLabel: "Examine" }} />
      <Tab.Screen name="ConfessionTab" component={ConfessionStack} options={{ title: "Confession", tabBarLabel: "Confession" }} />
      <Tab.Screen name="JournalTab" component={JournalStack} options={{ title: "Journal", tabBarLabel: "Journal" }} />
    </Tab.Navigator>
  </NavigationContainer>
);