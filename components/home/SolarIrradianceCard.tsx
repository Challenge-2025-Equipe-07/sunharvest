import { Callout } from "@/components/ui/Callout";
import { BRAZILIAN_FARM_SOLAR_INDEX } from "@/constants/irrigation/solar-index";
import { calculateEnergySufficiency } from "@/services/irrigation/eto.service";
import { formatDateShort } from "@/utils/date";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

type SolarIrradianceCardProps = {
  value: number;
  unit?: string;
  date: string;
  solarEnergyKwh: number;
  pumpRunHours: number;
  solarPanelCapacityW: number;
  pumpPowerW: number;
  isEstimate: boolean;
};

function getSolarStatus(value: number): string {
  if (value > 20) return "Excelente";
  if (value > 15) return "Bom";
  if (value > 10) return "Moderado";
  return "Baixo";
}

type StatusStyle = {
  bg: string;
  text: string;
  bar: string;
};

function getStatusStyle(value: number): StatusStyle {
  if (value > 20) {
    return {
      bg: "bg-[#2d6a4f]/10",
      text: "text-[#2d6a4f]",
      bar: "bg-[#2d6a4f]",
    };
  }
  if (value > 15) {
    return {
      bg: "bg-[#40916c]/10",
      text: "text-[#40916c]",
      bar: "bg-[#40916c]",
    };
  }
  if (value > 10) {
    return {
      bg: "bg-[#d4a373]/10",
      text: "text-[#d4a373]",
      bar: "bg-[#d4a373]",
    };
  }
  return { bg: "bg-[#e63946]/10", text: "text-[#e63946]", bar: "bg-[#e63946]" };
}

export function SolarIrradianceCard({
  value,
  unit = "MJ/m²/dia",
  date,
  solarEnergyKwh,
  pumpRunHours,
  solarPanelCapacityW,
  pumpPowerW,
  isEstimate,
}: SolarIrradianceCardProps) {
  const status = getSolarStatus(value);
  const style = getStatusStyle(value);

  const sufficiency = calculateEnergySufficiency(
    solarEnergyKwh,
    pumpPowerW,
    pumpRunHours,
  );

  const progressWidth = `${Math.min((value / 30) * 100, 100)}%` as `${number}%`;

  return (
    <View className="bg-white rounded-3xl p-5 gap-y-3 shadow-lg">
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
        <View className={`px-3 py-1 rounded-full ${style.bg}`}>
          <Text className={`text-label-sm font-sans-medium ${style.text}`}>
            {status}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-x-1">
        <MaterialIcons name="schedule" size={12} color="#a0a0a0" />
        <Text className="text-label-sm text-on-surface-variant font-sans-light">
          Atualizado em {formatDateShort(date)}
        </Text>
      </View>

      <View className="flex-row items-baseline gap-x-2">
        <Text className="text-display-lg text-on-surface font-sans-bold">
          {value.toFixed(1)}
        </Text>
        <Text className="text-body-lg text-on-surface-variant font-sans">
          {unit}
        </Text>
      </View>

      <View className="flex-row items-center gap-x-1.5">
        <View className="h-1.5 flex-1 rounded-full overflow-hidden bg-gray-100">
          <View
            className={`h-full rounded-full ${style.bar}`}
            style={{ width: progressWidth }}
          />
        </View>
        <Text className="text-label-sm text-on-surface-variant font-sans-light">
          {Math.round((value / 30) * 100)}%
        </Text>
      </View>

      <Callout
        intent={sufficiency.isSufficient ? "success" : "danger"}
        title={
          sufficiency.isSufficient
            ? "Energia suficiente"
            : "Energia insuficiente"
        }
        description={
          sufficiency.isSufficient
            ? `Geração: ${sufficiency.energyGeneratedKwh.toFixed(1)} kWh ≥ Demanda: ${sufficiency.energyRequiredKwh.toFixed(1)} kWh`
            : `Faltam ${sufficiency.deficitKwh.toFixed(1)} kWh — ${BRAZILIAN_FARM_SOLAR_INDEX.DESCRIPTION}`
        }
      >
        {isEstimate && (
          <Text className="text-label-sm text-on-surface-variant font-sans-light">
            Usando valores estimados. Configure sua fazenda para resultados
            precisos.
          </Text>
        )}
      </Callout>

      <View className="bg-surface-variant/30 rounded-xl p-3 gap-y-1">
        <Text className="text-body-sm text-on-surface-variant font-sans-light leading-relaxed">
          Conversões da irradiância diária para planejamento energético da bomba
          solar.
        </Text>
      </View>

      <View className="flex-row gap-x-3 pt-1">
        <View className="flex-1 bg-surface-variant/40 rounded-xl p-3 gap-y-1">
          <MaterialIcons name="solar-power" size={16} color="#40916c" />
          <Text className="text-heading-md text-on-surface font-sans-medium">
            {(value / 3.6).toFixed(1)}
          </Text>
          <Text className="text-label-sm text-on-surface-variant font-sans-light">
            kWh/m²/dia
          </Text>
        </View>
        <View className="flex-1 bg-surface-variant/40 rounded-xl p-3 gap-y-1">
          <MaterialIcons name="trending-up" size={16} color="#40916c" />
          <Text className="text-heading-md text-on-surface font-sans-medium">
            {(value / 24).toFixed(1)}
          </Text>
          <Text className="text-label-sm text-on-surface-variant font-sans-light">
            MJ/m²/hora
          </Text>
        </View>
      </View>

      <Link href="/settings" asChild>
        <Pressable className="flex-row items-center justify-center gap-x-1 py-2 mt-1">
          <MaterialIcons name="settings" size={14} color="#40916c" />
          <Text className="text-body-sm text-[#40916c] font-sans-medium">
            Configurar dados da bomba e painéis
          </Text>
          <MaterialIcons name="chevron-right" size={14} color="#40916c" />
        </Pressable>
      </Link>
    </View>
  );
}
