import { CROP_OPTIONS, SOIL_OPTIONS } from "@/types/irrigation/eto.types";
import type { PlotConfig } from "@/types/irrigation/plot.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, Text, TextInput, View } from "react-native";
import { Label } from "./label";

type PlotEditorProps = {
  plot: PlotConfig;
  onChange: (plot: PlotConfig) => void;
  onRemove: () => void;
  canRemove: boolean;
};

export function PlotEditor({ plot, onChange, onRemove, canRemove }: PlotEditorProps) {
  return (
    <View className="bg-white rounded-2xl p-5 gap-y-4 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-heading-sm text-on-surface font-sans-medium">
          {plot.name}
        </Text>
        {canRemove && (
          <Pressable onPress={onRemove} className="p-1">
            <MaterialIcons name="delete-outline" size={20} color="#d32f2f" />
          </Pressable>
        )}
      </View>

      <View className="gap-y-1.5">
        <Label>Nome do talhão</Label>
        <View className="flex-row items-center bg-white rounded-xl border border-outline px-4">
          <TextInput
            value={plot.name}
            onChangeText={(text) => onChange({ ...plot, name: text })}
            placeholder="Ex: Talhão Norte"
            className="flex-1 h-12 text-body-lg text-on-surface font-sans"
            placeholderTextColor="#a0a0a0"
          />
        </View>
      </View>

      <View className="gap-y-2">
        <Label>Cultura</Label>
        <View className="flex-row flex-wrap gap-2">
          {CROP_OPTIONS.map((crop) => (
            <Pressable
              key={crop.name}
              onPress={() => onChange({ ...plot, cropType: crop.name })}
              className={`px-3 py-2 rounded-xl border ${
                plot.cropType === crop.name
                  ? "bg-primary border-primary"
                  : "bg-white border-outline"
              }`}
            >
              <Text
                className={`text-body-sm font-sans-medium ${
                  plot.cropType === crop.name ? "text-white" : "text-on-surface"
                }`}
              >
                {crop.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="gap-y-2">
        <Label>Tipo de solo</Label>
        <View className="flex-row flex-wrap gap-2">
          {SOIL_OPTIONS.map((soil) => (
            <Pressable
              key={soil.name}
              onPress={() => onChange({ ...plot, soilType: soil.name })}
              className={`px-3 py-2 rounded-xl border ${
                plot.soilType === soil.name
                  ? "bg-primary border-primary"
                  : "bg-white border-outline"
              }`}
            >
              <Text
                className={`text-body-sm font-sans-medium ${
                  plot.soilType === soil.name ? "text-white" : "text-on-surface"
                }`}
              >
                {soil.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="gap-y-1.5">
        <Label>Área</Label>
        <View className="flex-row items-center bg-white rounded-xl border border-outline px-4">
          <TextInput
            value={plot.areaHectares > 0 ? String(plot.areaHectares) : ""}
            onChangeText={(text) => {
              const num = text ? Number(text) : 0;
              onChange({ ...plot, areaHectares: num });
            }}
            placeholder="Ex: 5"
            keyboardType="numeric"
            className="flex-1 h-12 text-body-lg text-on-surface font-sans"
            placeholderTextColor="#a0a0a0"
          />
          <Text className="text-body-md text-on-surface-variant font-sans-light ml-2">
            ha
          </Text>
        </View>
      </View>
    </View>
  );
}
