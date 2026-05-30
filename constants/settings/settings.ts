import type { FormField } from "@/types/settings/settings.types";

export const STORAGE_KEY = "sunharvest_farm_config";

export const TALHAO_FIELDS: Record<string, FormField> = {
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

export const SOLAR_FIELDS: Record<string, FormField> = {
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
