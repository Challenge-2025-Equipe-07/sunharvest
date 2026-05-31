import { SolarForecastStrip } from "@/components/home/solar-forecast-strip";
import { Callout } from "@/components/ui/callout";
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
  const { status, statusStyle } = useEnergyDetail();

  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-x-2">
        <View className="w-10 h-10 rounded-full items-center justify-center bg-[#2d6a4f]/12">
          <MaterialIcons name="wb-sunny" size={22} color="#2d6a4f" />
        </View>
        <View>
          <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase">
            Irradiância Solar
          </Text>
          <Text className="text-body-sm text-on-surface-variant font-sans-light">
            Radiação incidente na superfície
          </Text>
        </View>
      </View>
      <View className={`px-3 py-1 rounded-full ${statusStyle.bg}`}>
        <Text className={`text-label-sm font-sans-medium ${statusStyle.text}`}>
          {status}
        </Text>
      </View>
    </View>
  );
}

export function EnergyDetailLastUpdated() {
  const { date } = useEnergyDetail();

  return (
    <View className="flex-row items-center gap-x-1">
      <MaterialIcons name="schedule" size={12} color="#a0a0a0" />
      <Text className="text-label-sm text-on-surface-variant font-sans-light">
        Atualizado em {formatDateShort(date)}
      </Text>
    </View>
  );
}

export function EnergyDetailMainValue() {
  const { irradiance, unit } = useEnergyDetail();

  return (
    <View className="flex-row items-baseline gap-x-2">
      <Text className="text-display-lg text-on-surface font-sans-bold">
        {irradiance.toFixed(1)}
      </Text>
      <Text className="text-body-lg text-on-surface-variant font-sans">
        {unit}
      </Text>
    </View>
  );
}

export function EnergyDetailProgressBar() {
  const { irradiance, statusStyle } = useEnergyDetail();

  const progressWidth =
    `${Math.min((irradiance / 30) * 100, 100)}%` as `${number}%`;

  return (
    <View className="flex-row items-center gap-x-1.5">
      <View className="h-1.5 flex-1 rounded-full overflow-hidden bg-gray-100">
        <View
          className={`h-full rounded-full ${statusStyle.bar}`}
          style={{ width: progressWidth }}
        />
      </View>
      <Text className="text-label-sm text-on-surface-variant font-sans-light">
        {Math.round((irradiance / 30) * 100)}%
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
