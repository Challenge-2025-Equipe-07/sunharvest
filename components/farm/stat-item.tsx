import type { StatItemProps } from "@/types/farm/stat-item.types";
import { Text, View } from "react-native";

export function StatItem({ label, value }: StatItemProps) {
  return (
    <View className="gap-y-1">
      <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase">
        {label}
      </Text>
      <Text className="text-heading-lg text-on-surface font-sans-medium">
        {value}
      </Text>
    </View>
  );
}
