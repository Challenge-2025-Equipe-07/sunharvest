import { Tooltip } from "@/components/ui/Tooltip";
import type { EtoResult } from "@/types/irrigation/eto.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";
import { withUniwind } from "uniwind";

const StyledLinearGradient = withUniwind(LinearGradient);

type IrrigationSummaryCardProps = {
  result: EtoResult;
};

export function IrrigationSummaryCard({ result }: IrrigationSummaryCardProps) {
  const recommendation = result.irrigationMm > 0
    ? `Irrigue ${result.irrigationMm.toFixed(1)} mm`
    : "Dados insuficientes";

  return (
    <View className="mx-5 rounded-3xl overflow-hidden shadow-lg">
      <StyledLinearGradient
        colors={["#1b4332", "#2d6a4f", "#40916c"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="p-5 gap-y-4"
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-x-2">
            <MaterialIcons name="water-drop" size={20} color="white" />
            <Text className="text-white text-heading-lg font-sans-medium">
              Recomendação de Irrigação
            </Text>
          </View>
          <Tooltip
            title="O que é ETo?"
            content="ETo (evapotranspiração de referência) mede quanta água uma cultura de grama de referência perde para a atmosfera. Combinado com o coeficiente da cultura (Kc), calculamos a necessidade hídrica real da sua lavoura."
          />
        </View>

        <View className="gap-y-1">
          <Text className="text-white/70 text-body-sm font-sans-light">
            Demanda hídrica estimada
          </Text>
          <Text className="text-white text-display-md font-display">
            {recommendation}
          </Text>
          {result.etc > 0 && (
            <Text className="text-white/60 text-body-sm font-sans-light">
              ETc: {result.etc.toFixed(1)} mm/dia (ETo × Kc)
            </Text>
          )}
        </View>

        <View className="flex-row gap-x-3">
          <View className="flex-1 bg-white/15 rounded-2xl p-3 gap-y-1">
            <MaterialIcons name="solar-power" size={16} color="rgba(255,255,255,0.7)" />
            <Text className="text-white text-heading-md font-sans-medium">
              {result.solarEnergyKwh.toFixed(1)} kWh
            </Text>
            <Text className="text-white/50 text-label-sm font-sans-light">
              Energia solar
            </Text>
          </View>
          <View className="flex-1 bg-white/15 rounded-2xl p-3 gap-y-1">
            <MaterialIcons name="timer" size={16} color="rgba(255,255,255,0.7)" />
            <Text className="text-white text-heading-md font-sans-medium">
              {result.pumpRunHours > 0
                ? `${result.pumpRunHours.toFixed(1)} h`
                : "—"}
            </Text>
            <Text className="text-white/50 text-label-sm font-sans-light">
              Tempo bomba
            </Text>
          </View>
        </View>

        {result.isEstimate && (
          <View className="flex-row items-center gap-x-1.5">
            <MaterialIcons name="warning-amber" size={14} color="rgba(255,255,255,0.5)" />
            <Text className="text-white/50 text-body-sm font-sans-light">
              Estimativa — configure sua fazenda para dados precisos
            </Text>
          </View>
        )}
      </StyledLinearGradient>
    </View>
  );
}
