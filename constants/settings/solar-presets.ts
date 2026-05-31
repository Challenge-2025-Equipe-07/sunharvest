import type {
  PumpPreset,
  SolarPanelPreset,
} from "@/types/settings/solar-presets.types";

export const SOLAR_PANEL_PRESETS: SolarPanelPreset[] = [
  {
    label: "2 kWp",
    capacityW: 2000,
    panelCount: 4,
    panelWattage: 500,
    description: "4 painéis de 500 W",
    brands: ["Canadian Solar", "JinkoSolar"],
  },
  {
    label: "3 kWp",
    capacityW: 3000,
    panelCount: 6,
    panelWattage: 500,
    description: "6 painéis de 500 W",
    brands: ["Canadian Solar", "Trina Solar", "LONGi"],
  },
  {
    label: "4,5 kWp",
    capacityW: 4500,
    panelCount: 9,
    panelWattage: 500,
    description: "9 painéis de 500 W",
    brands: ["JinkoSolar", "Trina Solar", "JA Solar"],
  },
  {
    label: "6 kWp",
    capacityW: 6000,
    panelCount: 12,
    panelWattage: 500,
    description: "12 painéis de 500 W",
    brands: ["LONGi", "JA Solar", "Risen Energy"],
  },
];

export const PUMP_PRESETS: PumpPreset[] = [
  {
    label: "0,5 CV",
    powerW: 370,
    hp: 0.5,
    typicalFlowM3h: 1.5,
    description: "370 W",
    brands: ["Shurflo", "SolarTech", "Hober"],
  },
  {
    label: "1 CV",
    powerW: 750,
    hp: 1,
    typicalFlowM3h: 3,
    description: "750 W",
    brands: ["Lorentz", "Grundfos", "SolarTech"],
  },
  {
    label: "1,5 CV",
    powerW: 1100,
    hp: 1.5,
    typicalFlowM3h: 4.5,
    description: "1.100 W",
    brands: ["Lorentz", "Grundfos", "Jacuzzi"],
  },
  {
    label: "2 CV",
    powerW: 1500,
    hp: 2,
    typicalFlowM3h: 6,
    description: "1.500 W",
    brands: ["Lorentz", "Grundfos", "Schneider"],
  },
  {
    label: "3 CV",
    powerW: 2200,
    hp: 3,
    typicalFlowM3h: 9,
    description: "2.200 W",
    brands: ["Lorentz", "Grundfos", "Schneider"],
  },
];
