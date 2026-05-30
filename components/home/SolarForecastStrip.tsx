import type { SolarForecastDay } from "@/types/weather/forecast.dto";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

type SolarForecastStripProps = {
  forecast: SolarForecastDay[];
};

function getDayLabel(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const forecastDate = new Date(dateStr + "T12:00:00");
  forecastDate.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (forecastDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 0) return "Hoje";

  return date.toLocaleDateString("pt-BR", { weekday: "short" }).slice(0, 3);
}

function isToday(dateStr: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const forecastDate = new Date(dateStr + "T12:00:00");
  forecastDate.setHours(0, 0, 0, 0);
  return today.getTime() === forecastDate.getTime();
}

function getBarColor(value: number, today: boolean): string {
  if (today) return "bg-[#40916c]";
  if (value > 20) return "bg-[#7fc4a3]";
  if (value > 15) return "bg-[#a8dac0]";
  if (value > 10) return "bg-[#f0db98]";
  return "bg-[#e8a0a0]";
}

type ForecastBarProps = {
  day: SolarForecastDay;
  maxValue: number;
  index: number;
};

function ForecastBar({ day, maxValue, index }: ForecastBarProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(16);

  useEffect(() => {
    opacity.value = withDelay(index * 70, withTiming(1, { duration: 450 }));
    translateY.value = withDelay(index * 70, withTiming(0, { duration: 450 }));
  }, [index, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const barHeight = Math.max((day.irradiance / maxValue) * 100, 10);
  const today = isToday(day.date);

  return (
    <Animated.View
      style={animatedStyle}
      className="flex-1 items-center gap-y-2"
    >
      <View className="w-full h-20 justify-end items-center">
        <View
          className={`w-4/5 rounded-t-xl border-2 border-white ${getBarColor(day.irradiance, today)}`}
          style={{ height: `${barHeight}%` }}
        />
      </View>
      <Text
        className={`text-label-sm font-sans-medium ${today ? "text-primary" : "text-on-surface-variant"}`}
      >
        {getDayLabel(day.date)}
      </Text>
      <Text
        className={`text-label-sm font-sans ${today ? "text-on-surface font-sans-bold" : "text-on-surface-variant/60"}`}
      >
        {day.irradiance.toFixed(0)}
      </Text>
    </Animated.View>
  );
}

export function SolarForecastStrip({ forecast }: SolarForecastStripProps) {
  if (forecast.length === 0) return null;

  const maxValue = Math.max(...forecast.map((d) => d.irradiance), 1);

  return (
    <View className="gap-y-3">
      <View className="flex-row items-center gap-x-1.5">
        <MaterialIcons name="calendar-today" size={14} color="#a0a0a0" />
        <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase tracking-wide">
          Previsão dos próximos 7 dias
        </Text>
      </View>

      <View className="bg-gray-50/80 rounded-2xl p-4">
        <View className="flex-row gap-x-3 justify-between">
          {forecast.map((day, index) => (
            <ForecastBar
              key={`${day.date}-${index}`}
              day={day}
              maxValue={maxValue}
              index={index}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
