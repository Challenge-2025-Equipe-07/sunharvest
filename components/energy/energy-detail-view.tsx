import { SolarForecastStrip } from "@/components/home/solar-forecast-strip";
import { Callout } from "@/components/ui/callout";
import { SOLAR_STATUS_LABELS } from "@/constants/energy/solar-thresholds";
import { BRAZILIAN_FARM_SOLAR_INDEX } from "@/constants/irrigation/solar-index";
import { useEnergyDetail } from "@/providers/energy/energy-detail-provider";
import { calculateEnergySufficiency } from "@/services/irrigation/eto.service";
import type { EnergyDetailViewProps } from "@/types/energy/energy-detail.types";
import { formatDateShort } from "@/utils/date";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

export function EnergyDetailView({ children }: EnergyDetailViewProps) {
  return <View className="gap-y-4">{children}</View>;
}

export function EnergyDetailHeader() {
  const { status } = useEnergyDetail();

  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-x-2">
        <View className="w-10 h-10 rounded-full items-center justify-center bg-white/15">
          <MaterialIcons name="wb-sunny" size={22} color="white" />
        </View>
        <View>
          <Text className="text-label-sm font-sans-medium uppercase text-white">
            Irradiância Solar
          </Text>
          <Text className="text-body-sm font-sans-light text-white/70">
            Radiação incidente na superfície
          </Text>
        </View>
      </View>
      <View className="px-3 py-1 rounded-full bg-white/20">
        <Text className="text-label-sm font-sans-medium text-white">
          {status}
        </Text>
      </View>
    </View>
  );
}

export function EnergyDetailLastUpdated() {
  const { date } = useEnergyDetail();

  return (
    <View className="flex-row items-center gap-x-1 mb-2">
      <MaterialIcons name="schedule" size={12} color="white" />
      <Text className="text-label-sm text-white font-sans-light">
        Atualizado em {formatDateShort(date)}
      </Text>
    </View>
  );
}

export function EnergyDetailMainValue() {
  const { irradiance, unit } = useEnergyDetail();

  return (
    <View className="flex-row items-start gap-x-2">
      <Text className="text-white text-display-2xl font-sans-bold">
        {irradiance.toFixed(1)}
      </Text>
      <Text className="text-white/70 text-sans font-sans mt-2">{unit}</Text>
    </View>
  );
}

export function EnergyDetailSolarGauge() {
  const { irradiance, status, statusStyle, statusLevel } = useEnergyDetail();

  const segments = [
    {
      label: SOLAR_STATUS_LABELS.LOW,
      level: 1 as const,
      height: "h-3" as const,
      range: "≤10",
    },
    {
      label: SOLAR_STATUS_LABELS.MODERATE,
      level: 2 as const,
      height: "h-4" as const,
      range: "11–15",
    },
    {
      label: SOLAR_STATUS_LABELS.GOOD,
      level: 3 as const,
      height: "h-5" as const,
      range: "16–20",
    },
    {
      label: SOLAR_STATUS_LABELS.EXCELLENT,
      level: 4 as const,
      height: "h-6" as const,
      range: ">20",
    },
  ];

  return (
    <View className="gap-y-3">
      <View className="gap-y-1">
        <Text className="text-heading-lg text-on-surface font-sans-medium">
          Índice Solar
        </Text>
        <Text className="text-body-sm text-on-surface-variant font-sans-light">
          Radiação solar incidente em MJ/m² por dia. Quanto mais alto, mais
          energia disponível para os painéis fotovoltaicos.
        </Text>
      </View>
      <View className="gap-y-2">
        <View className="flex-row items-end gap-x-1.5">
          {segments.map((segment) => {
            const isFilled = segment.level <= statusLevel;
            return (
              <View
                key={segment.label}
                className={`flex-1 rounded-t-md ${segment.height} ${
                  isFilled ? statusStyle.bar : "bg-gray-200"
                }`}
              />
            );
          })}
        </View>
        <View className="flex-row justify-between">
          {segments.map((segment) => {
            const isActive = segment.level === statusLevel;
            return (
              <View key={segment.label} className="items-center flex-1">
                <Text
                  className={`text-xs ${
                    isActive
                      ? "text-foreground font-sans-medium"
                      : "text-gray-400 font-sans-light"
                  }`}
                >
                  {segment.label}
                </Text>
                <Text
                  className={`text-xs ${
                    isActive
                      ? "text-foreground font-sans-light"
                      : "text-gray-400 font-sans-light"
                  }`}
                >
                  {segment.range} MJ/m²
                </Text>
              </View>
            );
          })}
        </View>
      </View>
      <Text className="text-label-sm text-on-surface-variant font-sans-light text-center">
        {irradiance.toFixed(1)} MJ/m² · {status}
      </Text>
    </View>
  );
}

export function EnergyDetailPerformance() {
  const { irradiance, expectedIrradiance } = useEnergyDetail();

  const performanceRatio =
    expectedIrradiance && expectedIrradiance > 0
      ? irradiance / expectedIrradiance
      : null;

  if (performanceRatio === null) return null;

  return (
    <Callout
      intent={performanceRatio < 0.8 ? "alert" : "success"}
      title={
        performanceRatio < 0.8
          ? "Irradiância abaixo do esperado"
          : "Irradiância dentro da média"
      }
      description={
        performanceRatio < 0.8
          ? `Hoje: ${irradiance.toFixed(1)} MJ/m² — Média dos últimos 14 dias: ${expectedIrradiance?.toFixed(1)} MJ/m². Painéis podem estar sujos ou sombreados.`
          : `Hoje: ${irradiance.toFixed(1)} MJ/m² — Média dos últimos 14 dias: ${expectedIrradiance?.toFixed(1)} MJ/m².`
      }
    />
  );
}

export function EnergyDetailSufficiency() {
  const {
    solarEnergyKwh,
    pumpRunHours,
    pumpPowerW,
    isEstimate,
    irrigationMm,
    totalIrrigationLiters,
    eto,
  } = useEnergyDetail();

  const sufficiency = calculateEnergySufficiency(
    solarEnergyKwh,
    pumpPowerW,
    pumpRunHours,
  );

  const adjustedRunHours =
    pumpPowerW > 0 && !sufficiency.isSufficient
      ? sufficiency.energyGeneratedKwh / (pumpPowerW / 1000)
      : null;

  return (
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
  );
}

export function EnergyDetailForecast() {
  const { forecast, forecastLoading } = useEnergyDetail();
  if (forecastLoading) return null;
  return <SolarForecastStrip forecast={forecast} />;
}

export function EnergyDetailSettingsLink() {
  return (
    <Link href="/settings" asChild>
      <Pressable className="flex-row items-center justify-center gap-x-1 py-2 mt-1">
        <MaterialIcons name="settings" size={14} color="#40916c" />
        <Text className="text-body-sm text-[#40916c] font-sans-medium">
          Configurar dados da bomba e painéis
        </Text>
        <MaterialIcons name="chevron-right" size={14} color="#40916c" />
      </Pressable>
    </Link>
  );
}
