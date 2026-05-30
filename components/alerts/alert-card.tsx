import {
  CLASSIFICATION_LABELS,
  SEVERITY_CONFIG,
} from "@/constants/alerts/alert-config";
import { type AlertCardProps } from "@/types/alerts/alert.types";
import { formatRelativeTime } from "@/utils/date";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, Text, View } from "react-native";

export function AlertCard({ alert, onAcknowledge }: AlertCardProps) {
  const sev = SEVERITY_CONFIG[alert.severity];

  return (
    <View className={`rounded-2xl p-4 gap-y-2 ${sev.bg}`}>
      <View className="flex-row items-start gap-x-3">
        <View
          className={`w-9 h-9 rounded-full items-center justify-center ${sev.bgIcon}`}
        >
          <MaterialIcons name={sev.icon} size={20} color={sev.hex} />
        </View>

        <View className="flex-1 gap-y-0.5">
          <View className="flex-row items-center gap-x-2">
            <Text className={`text-body-md ${sev.text} font-sans-medium`}>
              {sev.label}
            </Text>
            <Text className="text-label-sm text-on-surface-variant font-sans-light">
              {formatRelativeTime(alert.detectedAt)}
            </Text>
          </View>
          <Text className="text-body-sm text-on-surface-variant font-sans-light">
            {CLASSIFICATION_LABELS[alert.classification]}
          </Text>
        </View>

        {!alert.acknowledged ? (
          <Pressable
            onPress={() => onAcknowledge(alert.id)}
            className="w-8 h-8 rounded-full items-center justify-center"
          >
            <MaterialIcons name="close" size={18} color={sev.hex} />
          </Pressable>
        ) : (
          <View className="w-8 h-8 rounded-full bg-success/20 items-center justify-center">
            <MaterialIcons name="check" size={18} color="#16a34a" />
          </View>
        )}
      </View>

      <Text className="text-body-sm text-on-surface font-sans pl-12">
        {alert.message}
      </Text>

      {alert.performanceRatio !== undefined && (
        <View className="flex-row items-center gap-x-1.5 pl-12">
          <MaterialIcons name="speed" size={14} color="#6b7280" />
          <Text className="text-body-sm text-on-surface-variant font-sans-light">
            Performance: {(alert.performanceRatio * 100).toFixed(0)}%
          </Text>
        </View>
      )}

      {!alert.acknowledged && (
        <Pressable
          onPress={() => onAcknowledge(alert.id)}
          className="self-start flex-row items-center gap-x-1.5 bg-primary/10 rounded-lg px-3 py-1.5 ml-12"
        >
          <MaterialIcons name="check" size={16} color="#2d6a4f" />
          <Text className="text-body-sm text-primary font-sans-medium">
            Marcar como lido
          </Text>
        </Pressable>
      )}
    </View>
  );
}
