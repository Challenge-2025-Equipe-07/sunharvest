import type { PlotConfig } from "./plot.types";

export type CropType = {
  name: string;
  kcMid: number;
  kcInitial: number;
  kcLate: number;
};

export type SoilType = {
  name: string;
  infiltrationRate: "low" | "medium" | "high";
  waterHoldingCapacity: "low" | "medium" | "high";
};

export type FarmConfig = {
  plots: PlotConfig[];
  irrigationEfficiency: number;
  solarPanelCapacityW: number;
  pumpPowerW: number;
  altitudeMeters: number;
};

export type EtoInput = {
  tMax: number;
  tMin: number;
  tMean: number;
  rhMean: number;
  windSpeed: number;
  solarRadiation: number;
  latitude: number;
  altitude: number;
  dayOfYear: number;
};

export type EtoResult = {
  eto: number;
  etc: number;
  irrigationMm: number;
  irrigationLitersPerHa: number;
  totalIrrigationLiters: number;
  solarEnergyKwh: number;
  pumpRunHours: number;
  isEstimate: boolean;
  details: {
    delta: number;
    gamma: number;
    rn: number;
    es: number;
    ea: number;
    ra: number;
    rso: number;
  };
};

export const CROP_OPTIONS: CropType[] = [
  { name: "Milho", kcMid: 1.15, kcInitial: 0.3, kcLate: 0.5 },
  { name: "Soja", kcMid: 1.15, kcInitial: 0.3, kcLate: 0.5 },
  { name: "Café", kcMid: 0.95, kcInitial: 0.3, kcLate: 0.4 },
  { name: "Tomate", kcMid: 1.15, kcInitial: 0.4, kcLate: 0.7 },
  { name: "Cana-de-açúcar", kcMid: 1.25, kcInitial: 0.4, kcLate: 0.6 },
  { name: "Feijão", kcMid: 1.15, kcInitial: 0.3, kcLate: 0.35 },
  { name: "Algodão", kcMid: 1.2, kcInitial: 0.35, kcLate: 0.7 },
  { name: "Arroz", kcMid: 1.2, kcInitial: 1.05, kcLate: 0.95 },
];

export const SOIL_OPTIONS: SoilType[] = [
  { name: "Arenoso", infiltrationRate: "high", waterHoldingCapacity: "low" },
  { name: "Argiloso", infiltrationRate: "low", waterHoldingCapacity: "high" },
  {
    name: "Franco",
    infiltrationRate: "medium",
    waterHoldingCapacity: "medium",
  },
  {
    name: "Silto-argiloso",
    infiltrationRate: "medium",
    waterHoldingCapacity: "medium",
  },
];

export const DEFAULT_FARM_CONFIG: FarmConfig = {
  plots: [
    {
      id: "default-plot",
      name: "Talhão 1",
      cropType: "Milho",
      soilType: "Franco",
      areaHectares: 5,
    },
  ],
  irrigationEfficiency: 85,
  solarPanelCapacityW: 3000,
  pumpPowerW: 1100,
  altitudeMeters: 500,
};
