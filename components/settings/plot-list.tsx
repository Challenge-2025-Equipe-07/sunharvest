import { MAX_PLOTS } from "@/constants/settings/plot-limits";
import type { PlotConfig } from "@/types/irrigation/plot.types";
import type { PlotListProps } from "@/types/settings/plot-list.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, Text, View } from "react-native";
import { PlotEditor } from "./plot-editor";

export function PlotList({ plots, onChange }: PlotListProps) {
  function updatePlot(index: number, updated: PlotConfig) {
    const next = [...plots];
    next[index] = updated;
    onChange(next);
  }

  function removePlot(index: number) {
    const next = [...plots];
    next.splice(index, 1);
    onChange(next);
  }

  function addPlot() {
    if (plots.length >= MAX_PLOTS) return;
    const nextId = `plot-${Date.now()}`;
    const next: PlotConfig = {
      id: nextId,
      name: `Talhão ${plots.length + 1}`,
      cropType: "Milho",
      soilType: "Franco",
      areaHectares: 0,
    };
    onChange([...plots, next]);
  }

  return (
    <View className="gap-y-4">
      {plots.map((plot, index) => (
        <PlotEditor
          key={plot.id}
          plot={plot}
          onChange={(updated) => updatePlot(index, updated)}
          onRemove={() => removePlot(index)}
          canRemove={plots.length > 1}
        />
      ))}

      <Pressable
        onPress={addPlot}
        disabled={plots.length >= MAX_PLOTS}
        className={`flex-row items-center justify-center gap-x-2 rounded-2xl h-14 border-2 border-dashed ${
          plots.length >= MAX_PLOTS
            ? "border-outline/30 bg-white/50"
            : "border-primary bg-white"
        }`}
      >
        <MaterialIcons
          name="add"
          size={20}
          color={plots.length >= MAX_PLOTS ? "#a0a0a0" : "#2d6a4f"}
        />
        <Text
          className={`text-body-md font-sans-medium ${
            plots.length >= MAX_PLOTS
              ? "text-on-surface-variant"
              : "text-primary"
          }`}
        >
          Adicionar talhão
        </Text>
      </Pressable>
    </View>
  );
}
