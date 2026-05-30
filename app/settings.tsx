import {
  SOLAR_FIELDS,
  STORAGE_KEY,
  TALHAO_FIELDS,
} from "@/constants/settings/settings";
import { useAsyncStorage } from "@/hooks/storage/use-async-storage";
import {
  CROP_OPTIONS,
  DEFAULT_FARM_CONFIG,
  SOIL_OPTIONS,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import {
  settingsFormSchema,
  type SettingsFormData,
} from "@/types/settings/settings.dto";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, ScrollView, Text, View } from "react-native";

import { Label } from "@/components/settings/label";
import { NumberFieldGroup } from "@/components/settings/number-field-group";
import { Section } from "@/components/settings/section";

export default function SettingsScreen() {
  const {
    value: stored,
    setValue: saveToStorage,
    loaded,
  } = useAsyncStorage<FarmConfig>(STORAGE_KEY);

  const { control, handleSubmit, watch, reset } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      cropType: DEFAULT_FARM_CONFIG.cropType,
      soilType: DEFAULT_FARM_CONFIG.soilType,
      areaHectares: "",
      irrigationEfficiency: "",
      solarPanelCapacityW: "",
      pumpPowerW: "",
      altitudeMeters: "",
    },
  });

  useEffect(() => {
    if (!loaded) return;
    const config = stored ?? DEFAULT_FARM_CONFIG;
    reset({
      cropType: config.cropType,
      soilType: config.soilType,
      areaHectares: config.areaHectares > 0 ? String(config.areaHectares) : "",
      irrigationEfficiency:
        config.irrigationEfficiency > 0
          ? String(config.irrigationEfficiency)
          : "",
      solarPanelCapacityW:
        config.solarPanelCapacityW > 0
          ? String(config.solarPanelCapacityW)
          : "",
      pumpPowerW: config.pumpPowerW > 0 ? String(config.pumpPowerW) : "",
      altitudeMeters:
        config.altitudeMeters > 0 ? String(config.altitudeMeters) : "",
    });
  }, [stored, loaded, reset]);

  function onSubmit(data: SettingsFormData) {
    const config: FarmConfig = {
      cropType: data.cropType,
      soilType: data.soilType,
      areaHectares: data.areaHectares ? Number(data.areaHectares) : 0,
      irrigationEfficiency: data.irrigationEfficiency
        ? Number(data.irrigationEfficiency)
        : 0,
      solarPanelCapacityW: data.solarPanelCapacityW
        ? Number(data.solarPanelCapacityW)
        : 0,
      pumpPowerW: data.pumpPowerW ? Number(data.pumpPowerW) : 0,
      altitudeMeters: data.altitudeMeters ? Number(data.altitudeMeters) : 0,
    };
    saveToStorage(config);
  }

  const areaHectares = watch("areaHectares");
  const irrigationEfficiency = watch("irrigationEfficiency");
  const solarPanelCapacityW = watch("solarPanelCapacityW");
  const pumpPowerW = watch("pumpPowerW");
  const altitudeMeters = watch("altitudeMeters");

  const allFilled =
    areaHectares &&
    irrigationEfficiency &&
    solarPanelCapacityW &&
    pumpPowerW &&
    altitudeMeters;

  return (
    <View className="flex-1 bg-surface">
      <View className="pt-14 px-5 pb-4 flex-row items-center justify-between bg-white">
        <Pressable onPress={() => router.back()} className="p-2 -ml-2">
          <MaterialIcons name="arrow-back" size={24} color="#1a1a1a" />
        </Pressable>
        <Text className="text-heading-xl text-on-surface font-sans-medium">
          Configurações da Fazenda
        </Text>
        <View className="w-8" />
      </View>

      <ScrollView
        className="flex-1 px-5 pt-4 pb-8"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {!allFilled && (
          <View className="bg-warning/15 rounded-2xl p-4 mb-5 flex-row items-start gap-x-2.5">
            <MaterialIcons name="info" size={18} color="#d4a373" />
            <View className="flex-1 gap-y-1">
              <Text className="text-body-md text-on-surface font-sans-medium">
                Valores padrão ativos
              </Text>
              <Text className="text-body-sm text-on-surface-variant font-sans-light">
                Campos vazios usam valores simulados (Milho, Franco, 5 ha, 85%
                eficiência, 3 kWp painéis, 1,1 kW bomba, 500 m altitude).
                Preencha todos para resultados precisos.
              </Text>
            </View>
          </View>
        )}

        <View className="gap-y-5">
          <Section title="Cultura e Solo">
            <Label> tipo de cultura</Label>
            <Controller
              control={control}
              name="cropType"
              render={({ field: { value, onChange } }) => (
                <View className="flex-row flex-wrap gap-2">
                  {CROP_OPTIONS.map((crop) => (
                    <Pressable
                      key={crop.name}
                      onPress={() => onChange(crop.name)}
                      className={`px-4 py-2.5 rounded-xl border ${
                        value === crop.name
                          ? "bg-primary border-primary"
                          : "bg-white border-outline"
                      }`}
                    >
                      <Text
                        className={`text-body-md font-sans-medium ${
                          value === crop.name ? "text-white" : "text-on-surface"
                        }`}
                      >
                        {crop.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />

            <Label>Tipo de solo</Label>
            <Controller
              control={control}
              name="soilType"
              render={({ field: { value, onChange } }) => (
                <View className="flex-row flex-wrap gap-2">
                  {SOIL_OPTIONS.map((soil) => (
                    <Pressable
                      key={soil.name}
                      onPress={() => onChange(soil.name)}
                      className={`px-4 py-2.5 rounded-xl border ${
                        value === soil.name
                          ? "bg-primary border-primary"
                          : "bg-white border-outline"
                      }`}
                    >
                      <Text
                        className={`text-body-md font-sans-medium ${
                          value === soil.name ? "text-white" : "text-on-surface"
                        }`}
                      >
                        {soil.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />
          </Section>

          <Section title="Talhão">
            <NumberFieldGroup fields={TALHAO_FIELDS} control={control} />
          </Section>

          <Section title="Energia Solar">
            <NumberFieldGroup fields={SOLAR_FIELDS} control={control} />
          </Section>
        </View>

        <Pressable
          onPress={handleSubmit(onSubmit)}
          className="mt-8 bg-primary rounded-2xl h-14 items-center justify-center"
        >
          <Text className="text-white text-body-lg font-sans-medium">
            Salvar Configurações
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
