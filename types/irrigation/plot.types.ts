export type PlotConfig = {
  id: string;
  name: string;
  cropType: string;
  soilType: string;
  areaHectares: number;
};

export type PlotIrrigationResult = {
  plotId: string;
  plotName: string;
  eto: number;
  etc: number;
  irrigationMm: number;
  irrigationLitersPerHa: number;
  totalIrrigationLiters: number;
  areaHectares: number;
};

export type FarmIrrigationResult = {
  plots: PlotIrrigationResult[];
  totals: {
    totalAreaHa: number;
    totalLiters: number;
    totalPumpHours: number;
    solarEnergyKwh: number;
  };
};
