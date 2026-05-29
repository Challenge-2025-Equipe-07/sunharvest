import type { WeatherDayData } from "@/types/weather/nasa-power.dto";

export function getWeatherLabel(data: WeatherDayData): string {
  if (data.humidity > 90) return "Chuva";
  if (data.solarIrradiance > 20) return "Ensolarado";
  if (data.solarIrradiance > 10) return "Parcialmente nublado";
  return "Nublado";
}
