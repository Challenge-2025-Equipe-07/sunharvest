import { FrostedPill } from "@/components/home/frosted-pill";
import { InfoCard } from "@/components/home/info-card";
import { IrrigationSummaryCard } from "@/components/home/irrigation-summary-card";
import { SolarIrradianceCard } from "@/components/home/solar-irradiance-card";
import { SunSpinner } from "@/components/spinners/sun-spinner";
import { ENERGY_STORAGE_KEY } from "@/constants/energy/energy-storage";
import { DEFAULT_LAT, DEFAULT_LON } from "@/constants/weather/default-location";
import { useAsyncStorage } from "@/hooks/storage/use-async-storage";
import { useDayNight } from "@/hooks/time/use-day-night";
import { useWeather } from "@/hooks/weather/use-weather";
import { useAlertsContext } from "@/providers/alerts/alerts-provider";
import {
  calculateEstimateIrrigation,
  calculateEto,
  calculateFarmIrrigation,
  toEtoResult,
} from "@/services/irrigation/eto.service";
import {
  DEFAULT_FARM_CONFIG,
  type EtoResult,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import type { FarmIrrigationResult } from "@/types/irrigation/plot.types";
import { formatDateShort, getDayOfYearFromString } from "@/utils/date";
import { getWeatherLabel } from "@/utils/weather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { withUniwind } from "uniwind";

const StyledImage = withUniwind(Image);
const StyledLinearGradient = withUniwind(LinearGradient);

export default function HomeScreen() {
  const { weather, location, loading, error, refresh } = useWeather();
  const { value: config } = useAsyncStorage<FarmConfig>(ENERGY_STORAGE_KEY);
  const { alerts } = useAlertsContext();
  const [etoResult, setEtoResult] = useState<EtoResult | null>(null);
  const [farmResult, setFarmResult] = useState<FarmIrrigationResult | null>(
    null,
  );

  const weatherLabel = useMemo(
    () => (weather ? getWeatherLabel(weather) : ""),
    [weather],
  );

  const { isNight, greeting } = useDayNight();

  const unacknowledgedCriticalWarningCount = useMemo(() => {
    return alerts.filter(
      (a) =>
        !a.acknowledged &&
        (a.severity === "critical" || a.severity === "warning"),
    ).length;
  }, [alerts]);

  const hasUnacknowledgedCritical = useMemo(() => {
    return alerts.some((a) => !a.acknowledged && a.severity === "critical");
  }, [alerts]);

  useEffect(() => {
    if (!weather || !location) return;

    const input = {
      tMax: weather.tMax,
      tMin: weather.tMin,
      tMean: weather.temperature,
      rhMean: weather.humidity,
      windSpeed: weather.windSpeed,
      solarRadiation: weather.solarIrradiance,
      latitude: location.latitude,
      altitude: config?.altitudeMeters || DEFAULT_FARM_CONFIG.altitudeMeters,
      dayOfYear: getDayOfYearFromString(weather.date),
    };

    const etoBase = calculateEto(input);
    if (config) {
      const fResult = calculateFarmIrrigation(
        etoBase.eto,
        weather.solarIrradiance,
        config,
      );
      setFarmResult(fResult);
      setEtoResult(toEtoResult(fResult));
    } else {
      setFarmResult(null);
      setEtoResult(
        calculateEstimateIrrigation(etoBase.eto, weather.solarIrradiance),
      );
    }
  }, [weather, location, config]);

  return (
    <View className="flex-1 pb-16">
      <StyledImage
        source={
          isNight
            ? require("../../assets/home-bg-night.png")
            : require("../../assets/home-bg-day.jpg")
        }
        className="absolute inset-0"
        contentFit="cover"
      />
      <StyledLinearGradient
        colors={["rgba(0,0,0,0.60)", "rgba(0,0,0,0.4)", "rgba(0,0,0,0)"]}
        className="absolute inset-0"
      />

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor="white"
          />
        }
      >
        <View className="pb-8">
          <View className="pt-14 px-5 flex-row items-center justify-between">
            <Link href="/settings" asChild>
              <Pressable className="w-10 h-10 rounded-full items-center justify-center bg-white/15">
                <MaterialIcons name="settings" size={20} color="white" />
              </Pressable>
            </Link>
            <Link href="/alerts" asChild>
              <Pressable className="w-10 h-10 rounded-full items-center justify-center bg-white/15 relative">
                <MaterialIcons name="notifications" size={20} color="white" />
                {unacknowledgedCriticalWarningCount > 0 && (
                  <View
                    className={`absolute -top-1 -right-1 min-w-4.5 h-4.5 rounded-full items-center justify-center px-1 ${hasUnacknowledgedCritical ? "bg-error" : "bg-warning"}`}
                  >
                    <Text className="text-white text-[10px] font-sans-bold leading-none">
                      {unacknowledgedCriticalWarningCount}
                    </Text>
                  </View>
                )}
              </Pressable>
            </Link>
          </View>

          <View className="mt-4 px-5 gap-y-1">
            <Text className="text-white text-body-lg font-sans-medium">
              {`Olá, ${greeting}`}
            </Text>
            <View className="flex-row items-center gap-x-1.5">
              <MaterialIcons name="location-on" size={14} color="white" />
              <Text className="text-white/90 text-body-sm font-sans">
                {location?.city ?? "Localizando..."}
              </Text>
            </View>
          </View>

          {loading && !weather ? (
            <View className="flex-1 items-center justify-center py-20">
              <SunSpinner />
              <Text className="text-white/70 text-body-md font-sans-light mt-4">
                Carregando dados climáticos...
              </Text>
            </View>
          ) : error ? (
            <View className="flex-1 items-center justify-center py-20 px-8 gap-y-4">
              <MaterialIcons
                name="cloud-off"
                size={48}
                color="rgba(255,255,255,0.6)"
              />
              <Text className="text-white text-body-md text-center font-sans-medium">
                {error}
              </Text>
              <Text className="text-white/50 text-body-sm text-center font-sans-light">
                Puxe para baixo para tentar novamente
              </Text>
            </View>
          ) : weather ? (
            <>
              <View className="mt-6 px-5 flex-row items-end justify-between">
                <View className="flex-row items-start">
                  <Text className="text-white text-display-2xl font-sans-bold">
                    {Math.round(weather.temperature)}
                  </Text>
                  <Text className="text-white text-display-lg font-display mt-2">
                    °C
                  </Text>
                </View>
                <View className="items-end gap-y-1 pb-1">
                  <View className="flex-row items-center gap-x-1.5">
                    <MaterialIcons name="wb-sunny" size={14} color="white" />
                    <Text className="text-white text-body-sm font-sans-medium capitalize">
                      {weatherLabel}
                    </Text>
                  </View>
                  <Text className="text-white/70 text-body-sm font-sans-light">
                    {formatDateShort(weather.date)}
                  </Text>
                </View>
              </View>

              <View className="mt-6 mx-5 flex-row gap-x-2">
                <FrostedPill
                  icon="wb-sunny"
                  value={weather.solarIrradiance}
                  unit=" MJ/m²"
                  label="Irradiância"
                />
                <FrostedPill
                  icon="air"
                  value={weather.windSpeed}
                  unit=" m/s"
                  label="Vento"
                />
                <FrostedPill
                  icon="water-drop"
                  value={weather.humidity}
                  unit="%"
                  label="Umidade"
                />
              </View>

              {etoResult && (
                <View className="mt-6">
                  <IrrigationSummaryCard
                    result={etoResult}
                    totalAreaHa={farmResult?.totals.totalAreaHa}
                    plotCount={farmResult?.plots.length}
                  />
                </View>
              )}

              <View className="mt-6 mx-5 gap-y-3">
                <SolarIrradianceCard
                  value={weather.solarIrradiance}
                  solarEnergyKwh={etoResult?.solarEnergyKwh ?? 0}
                  pumpRunHours={etoResult?.pumpRunHours ?? 0}
                  pumpPowerW={
                    config?.pumpPowerW ?? DEFAULT_FARM_CONFIG.pumpPowerW
                  }
                  isEstimate={etoResult?.isEstimate ?? true}
                  latitude={location?.latitude ?? DEFAULT_LAT}
                  longitude={location?.longitude ?? DEFAULT_LON}
                  irrigationMm={etoResult?.irrigationMm ?? 0}
                  totalIrrigationLiters={etoResult?.totalIrrigationLiters ?? 0}
                  eto={etoResult?.eto ?? 0}
                />

                <View className="flex-row gap-x-3">
                  <View className="flex-1">
                    <InfoCard
                      title="Temp. Máx"
                      value={Math.round(weather.tMax).toString()}
                      unit="°C"
                      icon="thermostat"
                    />
                  </View>
                  <View className="flex-1">
                    <InfoCard
                      title="Temp. Mín"
                      value={Math.round(weather.tMin).toString()}
                      unit="°C"
                      icon="ac-unit"
                    />
                  </View>
                </View>

                <View className="flex-row gap-x-3">
                  <View className="flex-1">
                    <InfoCard
                      title="Umidade do Ar"
                      value={Math.round(weather.humidity).toString()}
                      unit="%"
                      icon="opacity"
                    />
                  </View>
                  <View className="flex-1">
                    <InfoCard
                      title="Velocidade do Vento"
                      value={weather.windSpeed.toFixed(1)}
                      unit="m/s"
                      icon="air"
                    />
                  </View>
                </View>

                <Link href="/(tabs)/farm" asChild>
                  <Pressable className="bg-white rounded-2xl p-4 flex-row items-center justify-between shadow-sm mt-2">
                    <View className="flex-row items-center gap-x-3">
                      <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                        <MaterialIcons name="eco" size={20} color="#2d6a4f" />
                      </View>
                      <View>
                        <Text className="text-body-lg text-on-surface font-sans-medium">
                          Ver detalhes da fazenda
                        </Text>
                        <Text className="text-body-sm text-on-surface-variant font-sans-light">
                          Irrigação, clima e energia solar
                        </Text>
                      </View>
                    </View>
                    <MaterialIcons
                      name="chevron-right"
                      size={24}
                      color="#a0a0a0"
                    />
                  </Pressable>
                </Link>

                <View className="mt-2 px-1">
                  <Text className="text-white text-body-sm font-sans-light text-center">
                    Dados via NASA POWER (~50 km resolução)
                  </Text>
                </View>
              </View>
            </>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
