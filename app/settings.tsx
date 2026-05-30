import { useAsyncStorage } from "@/hooks/storage/use-async-storage";
import {
  CROP_OPTIONS,
  DEFAULT_FARM_CONFIG,
  SOIL_OPTIONS,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

const STORAGE_KEY = "sunharvest_farm_config";

type FormField = {
  label: string;
  placeholder: string;
  suffix?: string;
  keyboard?: "default" | "numeric";
};

const TALHAO_FIELDS: Record<string, FormField> = {
  areaHectares: {
    label: "Área do talhão",
    placeholder: "Ex: 5",
    suffix: "ha",
    keyboard: "numeric",
  },
  irrigationEfficiency: {
    label: "Eficiência de irrigação",
    placeholder: "Ex: 85",
    suffix: "%",
    keyboard: "numeric",
  },
  altitudeMeters: {
    label: "Altitude da fazenda",
    placeholder: "Ex: 500",
    suffix: "m",
    keyboard: "numeric",
  },
};

const SOLAR_FIELDS: Record<string, FormField> = {
  solarPanelCapacityW: {
    label: "Capacidade dos painéis",
    placeholder: "Ex: 3000",
    suffix: "W",
    keyboard: "numeric",
  },
  pumpPowerW: {
    label: "Potência da bomba",
    placeholder: "Ex: 1100",
    suffix: "W",
    keyboard: "numeric",
  },
};

export default function SettingsScreen() {
  const {
    value: stored,
    setValue,
    loaded,
  } = useAsyncStorage<FarmConfig>(STORAGE_KEY);

  const [cropType, setCropType] = useState(DEFAULT_FARM_CONFIG.cropType);
  const [soilType, setSoilType] = useState(DEFAULT_FARM_CONFIG.soilType);
  const [areaHectares, setAreaHectares] = useState("");
  const [irrigationEfficiency, setIrrigationEfficiency] = useState("");
  const [solarPanelCapacityW, setSolarPanelCapacityW] = useState("");
  const [pumpPowerW, setPumpPowerW] = useState("");
  const [altitudeMeters, setAltitudeMeters] = useState("");

  useEffect(() => {
    if (!loaded) return;
    const config = stored ?? DEFAULT_FARM_CONFIG;
    setCropType(config.cropType);
    setSoilType(config.soilType);
    setAreaHectares(config.areaHectares > 0 ? String(config.areaHectares) : "");
    setIrrigationEfficiency(
      config.irrigationEfficiency > 0
        ? String(config.irrigationEfficiency)
        : "",
    );
    setSolarPanelCapacityW(
      config.solarPanelCapacityW > 0 ? String(config.solarPanelCapacityW) : "",
    );
    setPumpPowerW(config.pumpPowerW > 0 ? String(config.pumpPowerW) : "");
    setAltitudeMeters(
      config.altitudeMeters > 0 ? String(config.altitudeMeters) : "",
    );
  }, [stored, loaded]);

  function handleSave() {
    const config: FarmConfig = {
      cropType,
      soilType,
      areaHectares: areaHectares ? Number(areaHectares) : 0,
      irrigationEfficiency: irrigationEfficiency
        ? Number(irrigationEfficiency)
        : 0,
      solarPanelCapacityW: solarPanelCapacityW
        ? Number(solarPanelCapacityW)
        : 0,
      pumpPowerW: pumpPowerW ? Number(pumpPowerW) : 0,
      altitudeMeters: altitudeMeters ? Number(altitudeMeters) : 0,
    };
    setValue(config);
  }

  const isPartiallyFilled =
    areaHectares ||
    irrigationEfficiency ||
    solarPanelCapacityW ||
    pumpPowerW ||
    altitudeMeters;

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
            <View className="flex-row flex-wrap gap-2">
              {CROP_OPTIONS.map((crop) => (
                <Pressable
                  key={crop.name}
                  onPress={() => setCropType(crop.name)}
                  className={`px-4 py-2.5 rounded-xl border ${
                    cropType === crop.name
                      ? "bg-primary border-primary"
                      : "bg-white border-outline"
                  }`}
                >
                  <Text
                    className={`text-body-md font-sans-medium ${
                      cropType === crop.name ? "text-white" : "text-on-surface"
                    }`}
                  >
                    {crop.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Label>Tipo de solo</Label>
            <View className="flex-row flex-wrap gap-2">
              {SOIL_OPTIONS.map((soil) => (
                <Pressable
                  key={soil.name}
                  onPress={() => setSoilType(soil.name)}
                  className={`px-4 py-2.5 rounded-xl border ${
                    soilType === soil.name
                      ? "bg-primary border-primary"
                      : "bg-white border-outline"
                  }`}
                >
                  <Text
                    className={`text-body-md font-sans-medium ${
                      soilType === soil.name ? "text-white" : "text-on-surface"
                    }`}
                  >
                    {soil.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Section>

          <Section title="Talhão">
            <NumberFieldGroup
              fields={TALHAO_FIELDS}
              values={{
                areaHectares,
                irrigationEfficiency,
                altitudeMeters,
              }}
              setters={{
                areaHectares: setAreaHectares,
                irrigationEfficiency: setIrrigationEfficiency,
                altitudeMeters: setAltitudeMeters,
              }}
            />
          </Section>

          <Section title="Energia Solar">
            <NumberFieldGroup
              fields={SOLAR_FIELDS}
              values={{
                solarPanelCapacityW,
                pumpPowerW,
              }}
              setters={{
                solarPanelCapacityW: setSolarPanelCapacityW,
                pumpPowerW: setPumpPowerW,
              }}
            />
          </Section>
        </View>

        <Pressable
          onPress={handleSave}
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

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="bg-white rounded-2xl p-5 gap-y-4 shadow-sm">
      <Text className="text-heading-lg text-on-surface font-sans-medium">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Label({ children }: { children: string }) {
  return (
    <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase">
      {children}
    </Text>
  );
}

type NumberFieldGroupProps = {
  fields: Record<string, FormField>;
  values: Record<string, string>;
  setters: Record<string, (v: string) => void>;
};

function NumberFieldGroup({ fields, values, setters }: NumberFieldGroupProps) {
  return (
    <>
      {Object.entries(fields).map(([key, field]) => (
        <View key={key} className="gap-y-1.5">
          <Label>{field.label}</Label>
          <View className="flex-row items-center bg-white rounded-xl border border-outline px-4">
            <TextInput
              value={values[key] ?? ""}
              onChangeText={setters[key]}
              placeholder={field.placeholder}
              keyboardType={
                field.keyboard === "numeric" ? "numeric" : "default"
              }
              className="flex-1 h-12 text-body-lg text-on-surface font-sans"
              placeholderTextColor="#a0a0a0"
            />
            {field.suffix && (
              <Text className="text-body-md text-on-surface-variant font-sans-light ml-2">
                {field.suffix}
              </Text>
            )}
          </View>
        </View>
      ))}
    </>
  );
}
