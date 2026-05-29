import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Text, View } from "react-native";

type SolarIrradianceCardProps = {
  value: number;
  unit?: string;
};

function getSolarStatus(value: number): string {
  if (value > 20) return "Excelente";
  if (value > 15) return "Bom";
  if (value > 10) return "Moderado";
  return "Baixo";
}

function getSolarStatusColor(value: number): string {
  if (value > 20) return "#2d6a4f";
  if (value > 15) return "#40916c";
  if (value > 10) return "#d4a373";
  return "#e63946";
}

export function SolarIrradianceCard({
  value,
  unit = "MJ/m²/dia",
}: SolarIrradianceCardProps) {
  const status = getSolarStatus(value);
  const statusColor = getSolarStatusColor(value);

  return (
    <View className="bg-white rounded-3xl p-5 gap-y-3 shadow-lg">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-x-2">
          <View
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{ backgroundColor: "rgba(45,106,79,0.12)" }}
          >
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
        <View
          className="px-3 py-1 rounded-full"
          style={{ backgroundColor: `${statusColor}18` }}
        >
          <Text
            className="text-label-sm font-sans-medium"
            style={{ color: statusColor }}
          >
            {status}
          </Text>
        </View>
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
            className="h-full rounded-full"
            style={{
              width: `${Math.min((value / 30) * 100, 100)}%`,
              backgroundColor: statusColor,
            }}
          />
        </View>
        <Text className="text-label-sm text-on-surface-variant font-sans-light">
          {Math.round((value / 30) * 100)}%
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
    </View>
  );
}
