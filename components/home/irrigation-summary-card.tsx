import { FrostedPill } from "@/components/home/frosted-pill";
import { Tooltip } from "@/components/ui/tooltip";
import type { IrrigationSummaryCardProps } from "@/types/irrigation/irrigation-summary.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Text, View } from "react-native";
import { withUniwind } from "uniwind";

const StyledLinearGradient = withUniwind(LinearGradient);

export function IrrigationSummaryCard({
  result,
  totalAreaHa,
  plotCount,
}: IrrigationSummaryCardProps) {
  const recommendation =
    result.irrigationMm > 0
      ? `Irrigue ${result.irrigationMm.toFixed(1)} mm`
      : "Dados insuficientes";

  return (
    <View className="mx-5 rounded-3xl overflow-hidden shadow-lg">
      <Image
        source={require("@/assets/irrigation-bg.jpg")}
        className="absolute size-130 -right-22 -bottom-6"
        resizeMode="contain"
      />
      <StyledLinearGradient
        colors={[
          "rgba(10,31,21,1)",
          "rgba(20,61,43,1)",
          "rgba(31,107,78,0.54)",
          "rgba(46,204,113,0.15)",
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="absolute inset-0"
      />
      <BlurView intensity={10} className="absolute inset-0" tint="dark" />
      <View className="p-5 gap-y-4">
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
          <Text className="text-white text-display-md font-sans-bold">
            {recommendation}
          </Text>
          {result.etc > 0 && (
            <Text className="text-white/60 text-body-sm font-sans-light">
              ETc: {result.etc.toFixed(1)} mm/dia (ETo × Kc)
            </Text>
          )}
          {plotCount !== undefined && totalAreaHa !== undefined && (
            <Text className="text-white/60 text-body-sm font-sans-light">
              {plotCount} talh{plotCount === 1 ? "ão" : "ões"},{" "}
              {totalAreaHa.toFixed(1)} ha
            </Text>
          )}
        </View>

        <View className="flex-row gap-x-3">
          <FrostedPill
            icon="solar-power"
            value={result.solarEnergyKwh}
            unit=" kWh"
            label="Energia solar"
            alignment="left"
          />
          <FrostedPill
            icon="timer"
            value={result.pumpRunHours}
            unit=" h"
            label="Tempo bomba"
            alignment="left"
            fallback={result.pumpRunHours > 0 ? undefined : "—"}
          />
        </View>

        {result.isEstimate && (
          <View className="flex-row items-center gap-x-1.5">
            <MaterialIcons
              name="warning-amber"
              size={14}
              color="rgba(255,255,255,0.5)"
            />
            <Text className="text-white/50 text-body-sm font-sans-light">
              Estimativa — configure sua fazenda para dados precisos
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
