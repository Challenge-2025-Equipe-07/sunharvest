import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  type AlertClassification,
  type AlertSeverity,
} from "@/types/alerts/alert.types";

export const SEVERITY_CONFIG: Record<
  AlertSeverity,
  {
    label: string;
    bg: string;
    bgIcon: string;
    text: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    hex: string;
  }
> = {
  critical: {
    label: "Crítico",
    bg: "bg-error/10",
    bgIcon: "bg-error/20",
    text: "text-error",
    icon: "error",
    hex: "#dc2626",
  },
  warning: {
    label: "Atenção",
    bg: "bg-warning/10",
    bgIcon: "bg-warning/20",
    text: "text-warning",
    icon: "warning",
    hex: "#f59e0b",
  },
  info: {
    label: "Info",
    bg: "bg-primary/10",
    bgIcon: "bg-primary/20",
    text: "text-primary",
    icon: "info",
    hex: "#2d6a4f",
  },
};

export const CLASSIFICATION_LABELS: Record<AlertClassification, string> = {
  INVERTER_OR_FAULT: "Inversor / Falha",
  WEATHER: "Clima",
  PARTIAL_SHADING: "Sombreamento Parcial",
  SOILING_SUSPECT: "Painel Sujo",
  SOIL_DRY: "Solo Seco",
  PUMP_UNDERPERFORMING: "Bomba Subperformando",
};
