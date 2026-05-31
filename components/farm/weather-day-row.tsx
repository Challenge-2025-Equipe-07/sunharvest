import type { WeatherDayRowProps } from "@/types/farm/weather-day-row.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { parseNasaDate } from "@/utils/date";
import { Text, View } from "react-native";

export function WeatherDayRow({ day }: WeatherDayRowProps) {
  return (
    <View className="flex-row items-center py-3 border-b border-outline/30 last:border-b-0">
      <View className="w-20">
        <Text className="text-body-sm text-on-surface-variant font-sans-light">
          {parseNasaDate(day.date).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
          })}
        </Text>
      </View>
      <View className="flex-1 flex-row items-center gap-x-1">
        <MaterialIcons name="thermostat" size={14} color="#40916c" />
        <Text className="text-body-md text-on-surface font-sans-medium">
          {Math.round(day.temperature)}°C
        </Text>
      </View>
      <View className="flex-1 flex-row items-center gap-x-1">
        <MaterialIcons name="wb-sunny" size={14} color="#d4a373" />
        <Text className="text-body-md text-on-surface font-sans">
          {day.solarIrradiance.toFixed(1)}
        </Text>
      </View>
      <View className="flex-1 flex-row items-center gap-x-1">
        <MaterialIcons name="water-drop" size={14} color="#4a90e2" />
        <Text className="text-body-md text-on-surface font-sans">
          {Math.round(day.humidity)}%
        </Text>
      </View>
    </View>
  );
}
