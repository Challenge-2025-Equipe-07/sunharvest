import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Text, View } from "react-native";

type InfoCardProps = {
  title: string;
  value: string;
  unit: string;
  icon: keyof typeof MaterialIcons.glyphMap;
};

export function InfoCard({ title, value, unit, icon }: InfoCardProps) {
  return (
    <View className="bg-white rounded-2xl p-4 gap-y-2 shadow-lg flex-1 justify-between">
      <View className="flex-row items-center gap-x-2">
        <MaterialIcons name={icon} size={18} color="#2d6a4f" />
        <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase flex-1">
          {title}
        </Text>
      </View>
      <View className="flex-row items-baseline gap-x-1">
        <Text className="text-display-md text-on-surface font-sans-bold">
          {value}
        </Text>
        <Text className="text-body-lg text-on-surface-variant font-sans">
          {unit}
        </Text>
      </View>
    </View>
  );
}
