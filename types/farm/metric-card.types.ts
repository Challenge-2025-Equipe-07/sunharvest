import type MaterialIcons from "@expo/vector-icons/MaterialIcons";

export type MetricCardProps = {
  label: string;
  value: string;
  icon: keyof typeof MaterialIcons.glyphMap;
};
