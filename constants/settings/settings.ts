import type { FormField } from "@/types/settings/settings.types";

export const STORAGE_KEY = "sunharvest_farm_config";

export const TALHAO_FIELDS: Record<string, FormField> = {
  irrigationEfficiency: {
    label: "Eficiência de irrigação",
    description:
      "Define quanta água aplicada realmente chega às raízes. Usada para calcular a profundidade bruta de irrigação a partir da evapotranspiração da cultura.",
    placeholder: "Ex: 85",
    suffix: "%",
    keyboard: "numeric",
  },
  altitudeMeters: {
    label: "Altitude da fazenda",
    description:
      "Afeta a pressão atmosférica e, consequentemente, o cálculo da evapotranspiração de referência (ETo) e da radiação solar líquida.",
    placeholder: "Ex: 500",
    suffix: "m",
    keyboard: "numeric",
  },
};

export const SOLAR_FIELDS: Record<string, FormField> = {
  solarPanelCapacityW: {
    label: "Capacidade dos painéis",
    description:
      "Usada para estimar a energia solar disponível por dia (kWh), que determina se há energia suficiente para a bomba.",
    placeholder: "Ex: 3000",
    suffix: "W",
    keyboard: "numeric",
  },
  pumpPowerW: {
    label: "Potência da bomba",
    description:
      "Determina a vazão estimada e o tempo de funcionamento necessário para bombear o volume total calculado.",
    placeholder: "Ex: 1100",
    suffix: "W",
    keyboard: "numeric",
  },
};
