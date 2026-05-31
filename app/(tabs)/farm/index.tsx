import { MetricCard } from "@/components/farm/metric-card";
import { StatItem } from "@/components/farm/stat-item";
import { WeatherDayRow } from "@/components/farm/weather-day-row";
import { SunSpinner } from "@/components/spinners/sun-spinner";
import { DEFAULT_LAT, DEFAULT_LON } from "@/constants/weather/default-location";
import { useAsyncStorage } from "@/hooks/storage/use-async-storage";
import { useDayNight } from "@/hooks/time/use-day-night";
import {
  calculateEto,
  calculateFarmIrrigation,
} from "@/services/irrigation/eto.service";
import { fetchWeatherHistory } from "@/services/weather/weather.service";
import {
  DEFAULT_FARM_CONFIG,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import type { FarmIrrigationResult } from "@/types/irrigation/plot.types";
import type { WeatherDayData } from "@/types/weather/nasa-power.dto";
import { getDayOfYearFromString } from "@/utils/date";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import MaskedView from "@react-native-masked-view/masked-view";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Link, router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const STORAGE_KEY = "sunharvest_farm_config";

export default function FarmScreen() {
  const { value: config, loaded: configLoaded } =
    useAsyncStorage<FarmConfig>(STORAGE_KEY);

  const [history, setHistory] = useState<WeatherDayData[]>([]);
  const [farmResult, setFarmResult] = useState<FarmIrrigationResult | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  const { isNight } = useDayNight();

  const activeConfig = config ?? DEFAULT_FARM_CONFIG;
  const isConfigured = !!config;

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
        const fullResult = calculateFarmIrrigation(
          etoBase.eto,
          today.solarIrradiance,
          activeConfig,
        );

        setFarmResult(fullResult);
      }
    } catch (err) {
      console.error("FarmScreen: failed to load weather/irrigation data", err);
    } finally {
      setLoading(false);
    }
  }, [activeConfig]);

  useEffect(() => {
    if (configLoaded) {
      load();
    }
  }, [configLoaded, load]);

  return (
    <View className="flex-1 bg-surface pb-30">
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={load}
            tintColor="#d4a373"
          />
        }
      >
        {farmResult && (
          <>
            <View className="h-100 rounded-b-xl overflow-hidden">
              <MaskedView
                className="flex-1"
                maskElement={
                  <BlurView
                    intensity={20}
                    style={StyleSheet.absoluteFillObject}
                  />
                }
              >
                <Image
                  source={
                    isNight
                      ? require("../../../assets/plantation-bg-night.png")
                      : require("../../../assets/plantation-bg.jpg")
                  }
                  className="w-full h-full"
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={["rgba(0,0,0,0.5)", "rgba(0,0,0,0.1)"]}
                  style={StyleSheet.absoluteFillObject}
                />
              </MaskedView>
              <View className="absolute top-0 left-0 right-0 pt-14 px-5 flex-row items-center justify-between">
                <Pressable
                  onPress={() => router.back()}
                  className="w-10 h-10 rounded-full items-center justify-center bg-white/25"
                >
                  <MaterialIcons name="arrow-back" size={20} color="white" />
                </Pressable>
                <Link href="/settings" asChild>
                  <Pressable className="w-10 h-10 rounded-full items-center justify-center bg-white/25">
                    <MaterialIcons name="settings" size={20} color="white" />
                  </Pressable>
                </Link>
              </View>
            </View>

            <View className="px-5 -mt-10">
              <View className="bg-white rounded-3xl p-6 shadow-sm gap-y-4">
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <Text className="text-heading-xl text-on-surface font-sans-medium">
                      Fazenda Boa Vista
                    </Text>
                    <View className="flex-row items-center gap-x-1 mt-1">
                      <MaterialIcons
                        name="location-on"
                        size={14}
                        color="#40916c"
                      />
                      <Text className="text-body-sm text-on-surface-variant font-sans-light">
                        Brasília, DF
                      </Text>
                    </View>
                  </View>
                  <View className="bg-primary/10 px-3 py-1 rounded-full self-start">
                    <Text className="text-label-sm text-primary font-sans-medium">
                      {farmResult.plots.length} talh
                      {farmResult.plots.length === 1 ? "ão" : "ões"}
                    </Text>
                  </View>
                </View>

                <View className="flex-row gap-x-4">
                  <View className="flex-1 gap-y-3">
                    <StatItem
                      label="Área Total"
                      value={`${farmResult.totals.totalAreaHa.toFixed(1)} ha`}
                    />
                    <StatItem
                      label="Energia Solar"
                      value={`${farmResult.totals.solarEnergyKwh.toFixed(1)} kWh`}
                    />
                  </View>
                  <View className="flex-1 gap-y-3">
                    <StatItem
                      label="Irrigação Hoje"
                      value={`${farmResult.totals.totalLiters.toLocaleString("pt-BR")} L`}
                    />
                    <StatItem
                      label="Tempo Bomba"
                      value={`${farmResult.totals.totalPumpHours.toFixed(1)} h`}
                    />
                  </View>
                </View>
              </View>
            </View>
          </>
        )}

        <View className={`px-5 ${farmResult ? "pt-6" : "pt-4"} pb-8 gap-y-5`}>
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

          {farmResult && (
            <View className="bg-white rounded-2xl p-5 gap-y-4 shadow-sm">
              <View className="flex-row items-center justify-between">
                <Text className="text-heading-lg text-on-surface font-sans-medium">
                  Irrigação Hoje
                </Text>
                <View className="bg-primary/10 px-3 py-1 rounded-full">
                  <Text className="text-label-sm text-primary font-sans-medium">
                    {farmResult.plots.length} talh
                    {farmResult.plots.length === 1 ? "ão" : "ões"}
                  </Text>
                </View>
              </View>

              <View className="bg-surface-variant/30 rounded-xl p-4 gap-y-2">
                <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase">
                  Recomendação
                </Text>
                <Text className="text-display-sm text-on-surface font-sans-bold">
                  {farmResult.totals.totalLiters.toLocaleString("pt-BR")} L
                </Text>
                <Text className="text-body-sm text-on-surface-variant font-sans-light">
                  {farmResult.totals.totalAreaHa.toFixed(1)} ha totais
                </Text>
              </View>

              <View className="flex-row gap-x-3">
                <MetricCard
                  label="Energia Solar"
                  value={`${farmResult.totals.solarEnergyKwh.toFixed(1)} kWh`}
                  icon="solar-power"
                />
                <MetricCard
                  label="Bomba"
                  value={`${farmResult.totals.totalPumpHours.toFixed(1)} h`}
                  icon="timer"
                />
              </View>

              {farmResult.plots.map((plot) => (
                <View
                  key={plot.plotId}
                  className="bg-surface-variant/20 rounded-xl p-4 gap-y-3"
                >
                  <Text className="text-body-md text-on-surface font-sans-medium">
                    {plot.plotName}
                  </Text>
                  <View className="flex-row gap-x-3">
                    <MetricCard
                      label="ETo"
                      value={`${plot.eto.toFixed(1)} mm`}
                      icon="water"
                    />
                    <MetricCard
                      label="ETc"
                      value={`${plot.etc.toFixed(1)} mm`}
                      icon="grass"
                    />
                  </View>
                  <View className="flex-row gap-x-3">
                    <MetricCard
                      label="Irrigação"
                      value={`${plot.irrigationMm.toFixed(1)} mm`}
                      icon="water-drop"
                    />
                    <MetricCard
                      label="Volume"
                      value={`${plot.totalIrrigationLiters.toLocaleString("pt-BR")} L`}
                      icon="opacity"
                    />
                  </View>
                </View>
              ))}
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
              <View className="items-center py-4">
                <SunSpinner color="black" />
              </View>
            ) : (
              <View className="gap-y-2">
                {history.map((day) => (
                  <WeatherDayRow key={day.date} day={day} />
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
