import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2d6a4f",
        tabBarInactiveTintColor: "#a0a0a0",
        tabBarStyle: { backgroundColor: "#fff", borderTopColor: "#e5e5e5" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="farm"
        options={{
          title: "Fazenda",
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="eco" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="energy"
        options={{
          title: "Energia",
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="bolt" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
