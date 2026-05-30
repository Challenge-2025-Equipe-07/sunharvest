import { CurvedBottomTabs } from "@/components/ui/curved-bottom-tabs";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => (
        <CurvedBottomTabs
          {...props}
          gradients={["#2d6a4f", "#1b4332"]}
          labelColor="#ffffff"
        />
      )}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="farm/index"
        options={{
          title: "Fazenda",
          tabBarLabel: "Fazenda",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="eco" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="energy"
        options={{
          title: "Energia",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="bolt" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
