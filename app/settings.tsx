import { IrrigationEfficiencyGuide } from "@/components/settings/irrigation-efficiency-guide";
import { NumberFieldGroup } from "@/components/settings/number-field-group";
import { PlotList } from "@/components/settings/plot-list";
import { Section } from "@/components/settings/section";
import { SolarPresetsSheet } from "@/components/settings/solar-presets-sheet";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import {
  SOLAR_FIELDS,
  STORAGE_KEY,
  TALHAO_FIELDS,
} from "@/constants/settings/settings";
import { useAsyncStorage } from "@/hooks/storage/use-async-storage";
import {
  DEFAULT_FARM_CONFIG,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import type { PlotConfig } from "@/types/irrigation/plot.types";
import {
  settingsFormSchema,
  type SettingsFormData,
} from "@/types/settings/settings.dto";
import type { BottomSheetMethods } from "@/types/ui/bottom-sheet.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import type { SubmitErrorHandler } from "react-hook-form";
import { useForm } from "react-hook-form";
import { Pressable, ScrollView, Text, View } from "react-native";

export default function SettingsScreen() {
  const {
    value: storedRaw,
    setValue: saveToStorage,
    loaded,
  } = useAsyncStorage<FarmConfig>(STORAGE_KEY);

  const sheetRef = useRef<BottomSheetMethods>(null);
  const solarPresetsSheetRef = useRef<BottomSheetMethods>(null);

  const [plots, setPlots] = useState<PlotConfig[]>(DEFAULT_FARM_CONFIG.plots);

  const { control, handleSubmit, watch, reset } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      irrigationEfficiency: "",
      solarPanelCapacityW: "",
      pumpPowerW: "",
      altitudeMeters: "",
    },
  });

  useEffect(() => {
    if (!loaded) return;
    const config = storedRaw ?? DEFAULT_FARM_CONFIG;

    setPlots(
      config.plots.length > 0 ? config.plots : DEFAULT_FARM_CONFIG.plots,
    );

    reset({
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
  }, [storedRaw, loaded, reset]);

  async function onSubmit(data: SettingsFormData) {
    const config: FarmConfig = {
      plots: plots.length > 0 ? plots : DEFAULT_FARM_CONFIG.plots,
      irrigationEfficiency: data.irrigationEfficiency
        ? Number(data.irrigationEfficiency)
        : 0,
      solarPanelCapacityW: data.solarPanelCapacityW
        ? Number(data.solarPanelCapacityW)
        : 0,
      pumpPowerW: data.pumpPowerW ? Number(data.pumpPowerW) : 0,
      altitudeMeters: data.altitudeMeters ? Number(data.altitudeMeters) : 0,
    };
    try {
      await saveToStorage(config);
    } catch (err) {
      console.error("SettingsScreen: falha ao salvar configurações", err);
    }
  }

  const onError: SubmitErrorHandler<SettingsFormData> = (errors) => {
    console.error("SettingsScreen: validação falhou", errors);
  };

  const irrigationEfficiency = watch("irrigationEfficiency");
  const solarPanelCapacityW = watch("solarPanelCapacityW");
  const pumpPowerW = watch("pumpPowerW");
  const altitudeMeters = watch("altitudeMeters");

  const allScalarsFilled =
    irrigationEfficiency && solarPanelCapacityW && pumpPowerW && altitudeMeters;

  const hasEmptyPlotArea = plots.some((p) => p.areaHectares <= 0);
  const showDefaultBanner =
    !allScalarsFilled || plots.length === 0 || hasEmptyPlotArea;

  return (
    <View className="flex-1 bg-surface pb-12">
      <View className="pt-14 px-5 pb-4 flex-row items-center gap-x-3">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-variant items-center justify-center"
        >
          <MaterialIcons name="arrow-back" size={20} color="#2d6a4f" />
        </Pressable>
        <Text className="text-heading-xl text-on-surface font-sans-medium">
          Configurações da Fazenda
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-5 pt-4 pb-8"
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="on-drag"
      >
        {showDefaultBanner && (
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
          <Section
            title="Talhões"
            description="Configure até 5 talhões independentes, cada um com sua cultura, solo e área. O app calcula a necessidade hídrica de cada talhão separadamente e soma os volumes."
          >
            <PlotList plots={plots} onChange={setPlots} />
          </Section>

          <Section
            title="Talhão"
            description="Parâmetros gerais que afetam todos os talhões: como o sistema aplica a água e as condições atmosféricas da localização."
          >
            <NumberFieldGroup fields={TALHAO_FIELDS} control={control} />
            <Pressable
              onPress={() => sheetRef.current?.expand()}
              className="mt-3 self-start"
            >
              <Text className="text-body-sm text-primary font-sans-medium">
                Como descobrir a eficiência do meu sistema?
              </Text>
            </Pressable>
          </Section>

          <Section
            title="Energia Solar"
            description="Infraestrutura compartilhada entre todos os talhões: potência dos painéis fotovoltaicos e da bomba solar, usados para calcular energia disponível e tempo de irrigação."
          >
            <NumberFieldGroup fields={SOLAR_FIELDS} control={control} />
            <Pressable
              onPress={() => solarPresetsSheetRef.current?.expand()}
              className="mt-3 self-start"
            >
              <Text className="text-body-sm text-primary font-sans-medium">
                Não sabe os valores? Use uma configuração recomendada
              </Text>
            </Pressable>
          </Section>
        </View>

        <Pressable
          onPress={() => {
            console.log("SettingsScreen: botão Salvar pressionado");
            handleSubmit(onSubmit, onError)().catch((err) => {
              console.error("SettingsScreen: erro inesperado no submit", err);
            });
          }}
          onPressIn={() => {
            console.log("SettingsScreen: onPressIn no botão Salvar");
          }}
          className="mt-8 bg-primary rounded-2xl h-14 items-center justify-center"
        >
          <Text className="text-white text-body-lg font-sans-medium">
            Salvar Configurações
          </Text>
        </Pressable>
      </ScrollView>

      <BottomSheet ref={sheetRef} snapPoints={["75%"]}>
        <IrrigationEfficiencyGuide />
      </BottomSheet>

      <BottomSheet ref={solarPresetsSheetRef} snapPoints={["75%"]}>
        <SolarPresetsSheet
          onSelectSolar={(capacityW) => {
            reset({
              irrigationEfficiency,
              solarPanelCapacityW: String(capacityW),
              pumpPowerW,
              altitudeMeters,
            });
            solarPresetsSheetRef.current?.close();
          }}
          onSelectPump={(powerW) => {
            reset({
              irrigationEfficiency,
              solarPanelCapacityW,
              pumpPowerW: String(powerW),
              altitudeMeters,
            });
            solarPresetsSheetRef.current?.close();
          }}
          onClose={() => solarPresetsSheetRef.current?.close()}
        />
      </BottomSheet>
    </View>
  );
}
