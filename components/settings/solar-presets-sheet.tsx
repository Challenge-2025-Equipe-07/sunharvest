import {
  PUMP_PRESETS,
  SOLAR_PANEL_PRESETS,
} from "@/constants/settings/solar-presets";
import type { SolarPresetsSheetProps } from "@/types/settings/solar-presets.types";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";

export function SolarPresetsSheet({
  onSelectSolar,
  onSelectPump,
  onClose,
}: SolarPresetsSheetProps) {
  const [selectedSolarCapacityW, setSelectedSolarCapacityW] = useState<
    number | null
  >(null);
  const [selectedPumpPowerW, setSelectedPumpPowerW] = useState<number | null>(
    null,
  );

  function handleSelectSolar(capacityW: number) {
    setSelectedSolarCapacityW(capacityW);
    onSelectSolar(capacityW);
  }

  function handleSelectPump(powerW: number) {
    setSelectedPumpPowerW(powerW);
    onSelectPump(powerW);
  }

  return (
    <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
      <View className="pb-30">
        <Text className="text-heading-lg text-on-surface font-sans-medium mb-4">
          Configurações recomendadas
        </Text>

        <Text className="text-body-md text-on-surface font-sans-medium mb-3">
          Painéis
        </Text>
        <View className="-mx-1.5 mb-6">
          {SOLAR_PANEL_PRESETS.map((preset) => {
            const isSelected = selectedSolarCapacityW === preset.capacityW;
            return (
              <View key={preset.label} className="px-1.5 mb-3">
                <Pressable
                  onPress={() => handleSelectSolar(preset.capacityW)}
                  className={`rounded-xl border p-3 gap-y-1 ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-white"
                  }`}
                >
                  <Text className="text-body-md text-on-surface font-sans-medium">
                    {preset.label}
                  </Text>
                  <Text className="text-body-xs text-on-surface-variant font-sans-light">
                    {preset.description}
                  </Text>
                  <Text className="text-body-xs text-primary font-sans-medium">
                    {preset.capacityW.toLocaleString("pt-BR")} W
                  </Text>
                  <Text className="text-body-xs text-on-surface-variant font-sans-light">
                    {preset.brands.join(", ")}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        <Text className="text-body-md text-on-surface font-sans-medium mb-3">
          Bombas
        </Text>
        <View className="-mx-1.5">
          {PUMP_PRESETS.map((preset) => {
            const isSelected = selectedPumpPowerW === preset.powerW;
            return (
              <View key={preset.label} className="px-1.5 mb-3">
                <Pressable
                  onPress={() => handleSelectPump(preset.powerW)}
                  className={`rounded-xl border p-3 gap-y-1 ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-white"
                  }`}
                >
                  <Text className="text-body-md text-on-surface font-sans-medium">
                    {preset.label}
                  </Text>
                  <Text className="text-body-xs text-on-surface-variant font-sans-light">
                    {preset.description}
                  </Text>
                  <Text className="text-body-xs text-primary font-sans-medium">
                    {preset.hp} CV
                  </Text>
                  <Text className="text-body-xs text-on-surface-variant font-sans-light">
                    {preset.brands.join(", ")}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        <Pressable
          onPress={onClose}
          className="bg-primary rounded-2xl h-14 items-center justify-center mt-4"
        >
          <Text className="text-white text-body-lg font-sans-medium">
            Fechar
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
