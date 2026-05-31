import type { MetricCardProps } from "@/types/farm/metric-card.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Text, View } from "react-native";

export function MetricCard({ label, value, icon }: MetricCardProps) {
  return (
    <View className="flex-1 bg-surface-variant/30 rounded-xl p-3 gap-y-2">
      <View className="flex-row items-center gap-x-1.5">
        <MaterialIcons name={icon} size={14} color="#40916c" />
        <Text className="text-label-sm text-on-surface-variant font-sans-light">
          {label}
        </Text>
      </View>
      <Text className="text-heading-lg text-on-surface font-sans-medium">
        {value}
      </Text>
    </View>
  );
}
