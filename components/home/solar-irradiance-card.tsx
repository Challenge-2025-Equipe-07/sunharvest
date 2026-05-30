import { SolarForecastStrip } from "@/components/home/solar-forecast-strip";
import { SunSpinner } from "@/components/spinners/sun-spinner";
import { Callout } from "@/components/ui/callout";
import { BRAZILIAN_FARM_SOLAR_INDEX } from "@/constants/irrigation/solar-index";
import { useSolarForecast } from "@/hooks/weather/use-solar-forecast";
import { calculateEnergySufficiency } from "@/services/irrigation/eto.service";
import { fetchExpectedIrradiance } from "@/services/weather/weather.service";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

type SolarIrradianceCardProps = {
  value: number;
  solarEnergyKwh: number;
  pumpRunHours: number;
  pumpPowerW: number;
  isEstimate: boolean;
  latitude: number;
  longitude: number;
  irrigationMm: number;
  totalIrrigationLiters: number;
  eto: number;
};

export function SolarIrradianceCard({
  value,
  solarEnergyKwh,
  pumpRunHours,
  pumpPowerW,
  isEstimate,
  latitude,
  longitude,
  irrigationMm,
  totalIrrigationLiters,
  eto,
}: SolarIrradianceCardProps) {
  const sufficiency = calculateEnergySufficiency(
    solarEnergyKwh,
    pumpPowerW,
    pumpRunHours,
  );

  const { forecast, loading: forecastLoading } = useSolarForecast(
    latitude,
    longitude,
  );

  const [expectedIrradiance, setExpectedIrradiance] = useState<number | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;

    fetchExpectedIrradiance(latitude, longitude).then((expected) => {
      if (!cancelled) setExpectedIrradiance(expected);
    });

    return () => {
      cancelled = true;
    };
  }, [latitude, longitude]);

  const performanceRatio =
    expectedIrradiance && expectedIrradiance > 0
      ? value / expectedIrradiance
      : null;

  const adjustedRunHours =
    pumpPowerW > 0 && !sufficiency.isSufficient
      ? sufficiency.energyGeneratedKwh / (pumpPowerW / 1000)
      : null;

  return (
    <Pressable
      onPress={() => router.push("/(tabs)/energy")}
      className="bg-white rounded-3xl p-5 gap-y-3 shadow-lg active:opacity-90"
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-x-4">
          <SunSpinner color="black" />
          <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase">
            Energia Solar
          </Text>
        </View>
        <MaterialIcons name="chevron-right" size={20} color="#a0a0a0" />
      </View>

      {performanceRatio !== null && (
        <Callout
          intent={performanceRatio < 0.8 ? "alert" : "success"}
          title={
            performanceRatio < 0.8
              ? "Irradiância abaixo do esperado"
              : "Irradiância dentro da média"
          }
          description={
            performanceRatio < 0.8
              ? `Hoje: ${value.toFixed(1)} MJ/m² — Média dos últimos 14 dias: ${expectedIrradiance?.toFixed(1)} MJ/m². Painéis podem estar sujos ou sombreados.`
              : `Hoje: ${value.toFixed(1)} MJ/m² — Média dos últimos 14 dias: ${expectedIrradiance?.toFixed(1)} MJ/m².`
          }
        />
      )}

      <Callout
        intent={sufficiency.isSufficient ? "success" : "danger"}
        title={
          sufficiency.isSufficient
            ? `Energia suficiente para ${pumpRunHours.toFixed(1)}h de bomba`
            : "Energia insuficiente"
        }
        description={
          sufficiency.isSufficient
            ? `≈ ${totalIrrigationLiters.toLocaleString("pt-BR")} L (${irrigationMm.toFixed(1)} mm) — ETo: ${eto.toFixed(1)} mm`
            : `Faltam ${sufficiency.deficitKwh.toFixed(1)} kWh — ${BRAZILIAN_FARM_SOLAR_INDEX.DESCRIPTION}`
        }
      >
        {!sufficiency.isSufficient && adjustedRunHours !== null && (
          <Text className="text-label-sm text-on-surface-variant font-sans-light">
            Ajuste para {adjustedRunHours.toFixed(1)}h de operação com a energia
            disponível.
          </Text>
        )}
        {isEstimate && sufficiency.isSufficient && (
          <Text className="text-label-sm text-on-surface-variant font-sans-light">
            Usando valores estimados. Configure sua fazenda para resultados
            precisos.
          </Text>
        )}
      </Callout>

      {!forecastLoading && <SolarForecastStrip forecast={forecast} />}
    </Pressable>
  );
}
