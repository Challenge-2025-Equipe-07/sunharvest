import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Text, View } from "react-native";

type FrostedPillProps = {
  icon: keyof typeof MaterialIcons.glyphMap;
  value: number;
  unit: string;
  label: string;
  alignment?: "center" | "left";
  fallback?: string;
};

export function FrostedPill({
  icon,
  value,
  unit,
  label,
  alignment = "center",
  fallback,
}: FrostedPillProps) {
  return (
    <View
      className={`flex-1 ${alignment === "center" ? "items-center" : "items-start"} py-3 px-3 gap-y-1 rounded-2xl border bg-gray-300/20 border-white/25`}
    >
      <MaterialIcons name={icon} size={16} color="rgba(255,255,255,0.85)" />
      <Text className="text-white text-heading-md font-sans-medium">
        {fallback ?? `${value.toFixed(1)}${unit}`}
      </Text>
      <Text className="text-white/60 text-label-sm font-sans-light">
        {label}
      </Text>
    </View>
  );
}
