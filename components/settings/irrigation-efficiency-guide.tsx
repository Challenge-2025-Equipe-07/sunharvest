import {
  EFFICIENCY_GUIDE_CATCH_CAN_DESCRIPTION,
  EFFICIENCY_GUIDE_CATCH_CAN_TITLE,
  EFFICIENCY_GUIDE_TIP,
  EFFICIENCY_GUIDE_TITLE,
  IRRIGATION_METHODS,
} from "@/constants/settings/irrigation-efficiency";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { ScrollView, Text, View } from "react-native";

export function IrrigationEfficiencyGuide() {
  return (
    <ScrollView
      className="flex-1 px-6 pb-8"
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-heading-lg text-on-surface font-sans-medium mb-4">
        {EFFICIENCY_GUIDE_TITLE}
      </Text>

      <View className="gap-y-3 mb-6">
        {IRRIGATION_METHODS.map((method) => (
          <View
            key={method.label}
            className="flex-row items-center gap-x-3 bg-surface-variant rounded-xl px-4 py-3"
          >
            <MaterialIcons
              name={method.icon}
              size={22}
              color="#2d6a4f"
            />
            <View className="flex-1">
              <Text className="text-body-md text-on-surface font-sans">
                {method.label}
              </Text>
            </View>
            <Text className="text-body-md text-primary font-sans-medium">
              {method.rangeLabel}
            </Text>
          </View>
        ))}
      </View>

      <View className="bg-primary/10 rounded-xl p-4 gap-y-2 mb-5">
        <View className="flex-row items-center gap-x-2">
          <MaterialIcons name="science" size={20} color="#2d6a4f" />
          <Text className="text-heading-md text-on-surface font-sans-medium">
            {EFFICIENCY_GUIDE_CATCH_CAN_TITLE}
          </Text>
        </View>
        <Text className="text-body-sm text-on-surface-variant font-sans-light leading-relaxed">
          {EFFICIENCY_GUIDE_CATCH_CAN_DESCRIPTION}
        </Text>
      </View>

      <View className="flex-row items-start gap-x-2">
        <MaterialIcons name="lightbulb" size={18} color="#d4a373" />
        <Text className="text-body-sm text-on-surface-variant font-sans-light flex-1 leading-relaxed">
          {EFFICIENCY_GUIDE_TIP}
        </Text>
      </View>
    </ScrollView>
  );
}
