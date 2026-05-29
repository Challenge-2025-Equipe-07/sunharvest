import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Text, View } from "react-native";

type FrostedPillProps = {
  icon: keyof typeof MaterialIcons.glyphMap;
  value: number;
  unit: string;
  label: string;
};

export function FrostedPill({ icon, value, unit, label }: FrostedPillProps) {
  return (
    <View className="flex-1 items-center py-3 px-1 gap-y-1 rounded-2xl border bg-white/15 border-white/20">
      <MaterialIcons name={icon} size={18} color="rgba(255,255,255,0.85)" />
      <Text className="text-white text-heading-md font-sans-medium">
        {value.toFixed(1)}
        {unit}
      </Text>
      <Text className="text-white/60 text-label-sm font-sans-light">
        {label}
      </Text>
    </View>
  );
}
