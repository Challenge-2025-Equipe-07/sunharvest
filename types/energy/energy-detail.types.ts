import type { SolarForecastDay } from "@/types/weather/forecast.dto";
import type { WeatherDayData } from "@/types/weather/nasa-power.dto";

export type StatusStyle = {
  bg: string;
  text: string;
  bar: string;
};

export type EnergyDetailContextValue = {
  weather: WeatherDayData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  irradiance: number;
  unit: string;
  date: string;
  status: string;
  statusStyle: StatusStyle;
  statusLevel: 1 | 2 | 3 | 4;
  expectedIrradiance: number | null;
  solarEnergyKwh: number;
  pumpRunHours: number;
  solarPanelCapacityW: number;
  pumpPowerW: number;
  isEstimate: boolean;
  irrigationMm: number;
  totalIrrigationLiters: number;
  eto: number;
  forecast: SolarForecastDay[];
  forecastLoading: boolean;
};

export type EnergyDetailViewProps = {
  children: React.ReactNode;
};

export type EnergyDetailProviderProps = {
  children: React.ReactNode;
};
