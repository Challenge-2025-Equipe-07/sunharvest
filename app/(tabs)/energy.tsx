import { EnergyDetailView } from "@/components/energy/energy-detail-view";
import { SunSpinner } from "@/components/spinners/sun-spinner";
import { useAsyncStorage } from "@/hooks/storage/use-async-storage";
import { useSolarForecast } from "@/hooks/weather/use-solar-forecast";
import { useWeather } from "@/hooks/weather/use-weather";
import {
  calculateEstimateIrrigation,
  calculateEto,
  calculateFarmIrrigation,
  toEtoResult,
} from "@/services/irrigation/eto.service";
import { fetchExpectedIrradiance } from "@/services/weather/weather.service";
import {
  DEFAULT_FARM_CONFIG,
  type EtoResult,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import { getDayOfYearFromString } from "@/utils/date";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";

const STORAGE_KEY = "sunharvest_farm_config";

export default function EnergyScreen() {
  const { weather, location, loading, error, refresh } = useWeather();
  const { value: config } = useAsyncStorage<FarmConfig>(STORAGE_KEY);
  const [etoResult, setEtoResult] = useState<EtoResult | null>(null);
  const [expectedIrradiance, setExpectedIrradiance] = useState<number | null>(
    null,
  );

  const { forecast, loading: forecastLoading } = useSolarForecast(
    location?.latitude ?? -15.78,
    location?.longitude ?? -47.93,
  );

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
      setEtoResult(toEtoResult(fResult));
    } else {
      setEtoResult(
        calculateEstimateIrrigation(etoBase.eto, weather.solarIrradiance),
      );
    }
  }, [weather, location, config]);

  useEffect(() => {
    let cancelled = false;

    if (location) {
      fetchExpectedIrradiance(location.latitude, location.longitude).then(
        (expected) => {
          if (!cancelled) setExpectedIrradiance(expected);
        },
      );
    }

    return () => {
      cancelled = true;
    };
  }, [location]);

  return (
    <View className="flex-1 bg-background">
      <View className="pt-14 px-5 pb-4 flex-row items-center gap-x-3">
        <View className="w-10 h-10 rounded-full items-center justify-center bg-primary/10">
          <MaterialIcons name="bolt" size={22} color="#2d6a4f" />
        </View>
        <View>
          <Text className="text-heading-lg text-on-surface font-sans-bold">
            Energia Solar
          </Text>
          <Text className="text-body-sm text-on-surface-variant font-sans-light">
            Irrigação e painéis fotovoltaicos
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor="#2d6a4f"
          />
        }
      >
        <View className="px-5 pb-8 gap-y-4">
          {loading && !weather ? (
            <View className="flex-1 items-center justify-center py-20">
              <SunSpinner />
              <Text className="text-on-surface-variant text-body-md font-sans-light mt-4">
                Carregando dados climáticos...
              </Text>
            </View>
          ) : error ? (
            <View className="flex-1 items-center justify-center py-20 px-8 gap-y-4">
              <MaterialIcons name="cloud-off" size={48} color="#a0a0a0" />
              <Text className="text-on-surface text-body-md text-center font-sans-medium">
                {error}
              </Text>
              <Text className="text-on-surface-variant text-body-sm text-center font-sans-light">
                Puxe para baixo para tentar novamente
              </Text>
            </View>
          ) : weather && etoResult ? (
            <EnergyDetailView
              value={weather.solarIrradiance}
              date={weather.date}
              solarEnergyKwh={etoResult.solarEnergyKwh}
              pumpRunHours={etoResult.pumpRunHours}
              solarPanelCapacityW={
                config?.solarPanelCapacityW ??
                DEFAULT_FARM_CONFIG.solarPanelCapacityW
              }
              pumpPowerW={config?.pumpPowerW ?? DEFAULT_FARM_CONFIG.pumpPowerW}
              isEstimate={etoResult.isEstimate}
              latitude={location?.latitude ?? -15.78}
              longitude={location?.longitude ?? -47.93}
              irrigationMm={etoResult.irrigationMm}
              totalIrrigationLiters={etoResult.totalIrrigationLiters}
              eto={etoResult.eto}
              expectedIrradiance={expectedIrradiance}
              forecast={forecast}
              forecastLoading={forecastLoading}
            />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
