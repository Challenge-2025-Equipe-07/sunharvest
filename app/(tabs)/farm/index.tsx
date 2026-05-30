import { useAsyncStorage } from "@/hooks/storage/use-async-storage";
import {
  calculateEstimateIrrigation,
  calculateEto,
  calculateFullIrrigation,
} from "@/services/irrigation/eto.service";
import { fetchWeatherHistory } from "@/services/weather/weather.service";
import {
  CROP_OPTIONS,
  DEFAULT_FARM_CONFIG,
  type EtoResult,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import type { WeatherDayData } from "@/types/weather/nasa-power.dto";
import { getDayOfYearFromString } from "@/utils/date";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

const STORAGE_KEY = "sunharvest_farm_config";
const DEFAULT_LAT = -15.78;
const DEFAULT_LON = -47.93;

export default function FarmScreen() {
  const { value: config, loaded: configLoaded } =
    useAsyncStorage<FarmConfig>(STORAGE_KEY);

  const [history, setHistory] = useState<WeatherDayData[]>([]);
  const [result, setResult] = useState<EtoResult | null>(null);
  const [loading, setLoading] = useState(true);

  const activeConfig = config ?? DEFAULT_FARM_CONFIG;
  const isConfigured = !!config;
  const crop = CROP_OPTIONS.find((c) => c.name === activeConfig.cropType);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const historyData = await fetchWeatherHistory(
        DEFAULT_LAT,
        DEFAULT_LON,
        7,
      );
      setHistory(historyData);

      if (historyData.length > 0) {
        const today = historyData[0];
        const input = {
          tMax: today.tMax,
          tMin: today.tMin,
          tMean: today.temperature,
          rhMean: today.humidity,
          windSpeed: today.windSpeed,
          solarRadiation: today.solarIrradiance,
          latitude: DEFAULT_LAT,
          altitude: activeConfig.altitudeMeters || 500,
          dayOfYear: getDayOfYearFromString(today.date),
        };

        const etoBase = calculateEto(input);
        const fullResult = isConfigured
          ? calculateFullIrrigation(
              etoBase.eto,
              today.solarIrradiance,
              activeConfig,
            )
          : calculateEstimateIrrigation(etoBase.eto, today.solarIrradiance);

        setResult(fullResult);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [activeConfig, isConfigured]);

  useEffect(() => {
    if (configLoaded) {
      load();
    }
  }, [configLoaded, load]);

  return (
    <View className="flex-1 bg-surface">
      <View className="pt-14 px-5 pb-4 bg-white flex-row items-center justify-between">
        <Text className="text-heading-xl text-on-surface font-sans-medium">
          Fazenda
        </Text>
        <Pressable onPress={() => router.push("/settings")}>
          <MaterialIcons name="settings" size={24} color="#1a1a1a" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={load}
            tintColor="#2d6a4f"
          />
        }
      >
        <View className="px-5 pt-4 pb-8 gap-y-5">
          {!isConfigured && (
            <Pressable
              onPress={() => router.push("/settings")}
              className="bg-warning/15 rounded-2xl p-4 flex-row items-center gap-x-3"
            >
              <MaterialIcons name="settings" size={20} color="#d4a373" />
              <View className="flex-1">
                <Text className="text-body-md text-on-surface font-sans-medium">
                  Configure sua fazenda
                </Text>
                <Text className="text-body-sm text-on-surface-variant font-sans-light">
                  Dados simulados ativos. Toque para configurar.
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color="#a0a0a0" />
            </Pressable>
          )}

          {result && (
            <View className="bg-white rounded-2xl p-5 gap-y-4 shadow-sm">
              <View className="flex-row items-center justify-between">
                <Text className="text-heading-lg text-on-surface font-sans-medium">
                  Irrigação Hoje
                </Text>
                <View className="bg-primary/10 px-3 py-1 rounded-full">
                  <Text className="text-label-sm text-primary font-sans-medium">
                    {crop?.name ?? activeConfig.cropType}
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-x-3">
                <MetricCard
                  label="ETo"
                  value={`${result.eto.toFixed(1)} mm`}
                  icon="water"
                />
                <MetricCard
                  label="ETc"
                  value={`${result.etc.toFixed(1)} mm`}
                  icon="grass"
                />
              </View>

              <View className="bg-surface-variant/30 rounded-xl p-4 gap-y-2">
                <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase">
                  Recomendação
                </Text>
                <Text className="text-display-sm text-on-surface font-display">
                  {result.irrigationMm.toFixed(1)} mm
                </Text>
                <Text className="text-body-sm text-on-surface-variant font-sans-light">
                  {result.totalIrrigationLiters.toLocaleString("pt-BR")} L total
                  {isConfigured
                    ? ` (${activeConfig.areaHectares} ha)`
                    : " (estimado 5 ha)"}
                </Text>
              </View>

              <View className="flex-row gap-x-3">
                <MetricCard
                  label="Energia Solar"
                  value={`${result.solarEnergyKwh.toFixed(1)} kWh`}
                  icon="solar-power"
                />
                <MetricCard
                  label="Bomba"
                  value={`${result.pumpRunHours.toFixed(1)} h`}
                  icon="timer"
                />
              </View>
            </View>
          )}

          <View className="bg-white rounded-2xl p-5 gap-y-4 shadow-sm">
            <View className="flex-row items-center justify-between">
              <Text className="text-heading-lg text-on-surface font-sans-medium">
                Histórico Climático
              </Text>
              <Text className="text-body-sm text-on-surface-variant font-sans-light">
                Últimos 7 dias
              </Text>
            </View>

            {history.length === 0 && loading ? (
              <Text className="text-body-md text-on-surface-variant font-sans-light text-center py-4">
                Carregando...
              </Text>
            ) : (
              <View className="gap-y-2">
                {history.map((day) => (
                  <View
                    key={day.date}
                    className="flex-row items-center py-3 border-b border-outline/30 last:border-b-0"
                  >
                    <View className="w-20">
                      <Text className="text-body-sm text-on-surface-variant font-sans-light">
                        {formatDate(day.date)}
                      </Text>
                    </View>
                    <View className="flex-1 flex-row items-center gap-x-1">
                      <MaterialIcons
                        name="thermostat"
                        size={14}
                        color="#40916c"
                      />
                      <Text className="text-body-md text-on-surface font-sans-medium">
                        {Math.round(day.temperature)}°C
                      </Text>
                    </View>
                    <View className="flex-1 flex-row items-center gap-x-1">
                      <MaterialIcons
                        name="wb-sunny"
                        size={14}
                        color="#d4a373"
                      />
                      <Text className="text-body-md text-on-surface font-sans">
                        {day.solarIrradiance.toFixed(1)}
                      </Text>
                    </View>
                    <View className="flex-1 flex-row items-center gap-x-1">
                      <MaterialIcons
                        name="water-drop"
                        size={14}
                        color="#4a90e2"
                      />
                      <Text className="text-body-md text-on-surface font-sans">
                        {Math.round(day.humidity)}%
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}) {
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

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}
