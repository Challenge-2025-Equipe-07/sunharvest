export type SolarPanelPreset = {
  label: string;
  capacityW: number;
  panelCount: number;
  panelWattage: number;
  description: string;
  brands: string[];
};

export type PumpPreset = {
  label: string;
  powerW: number;
  hp: number;
  typicalFlowM3h: number;
  description: string;
  brands: string[];
};

export type SolarPresetsSheetProps = {
  onSelectSolar: (capacityW: number) => void;
  onSelectPump: (powerW: number) => void;
  onClose: () => void;
};
