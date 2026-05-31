import { ENERGY_STORAGE_KEY } from "@/constants/energy/energy-storage";
import { DEFAULT_LAT, DEFAULT_LON } from "@/constants/weather/default-location";
import { useAsyncStorage } from "@/hooks/storage/use-async-storage";
import { useDayNight } from "@/hooks/time/use-day-night";
import { useSolarForecast } from "@/hooks/weather/use-solar-forecast";
import { useWeather } from "@/hooks/weather/use-weather";
import {
  calculateEstimateIrrigation,
  calculateEto,
  calculateFarmIrrigation,
  toEtoResult,
} from "@/services/irrigation/eto.service";
import { fetchExpectedIrradiance } from "@/services/weather/weather.service";
import type {
  EnergyDetailContextValue,
  EnergyDetailProviderProps,
} from "@/types/energy/energy-detail.types";
import {
  DEFAULT_FARM_CONFIG,
  type EtoResult,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import { getDayOfYearFromString } from "@/utils/date";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const EnergyDetailContext = createContext<EnergyDetailContextValue | null>(
  null,
);

export function useEnergyDetail(): EnergyDetailContextValue {
  const ctx = useContext(EnergyDetailContext);
  if (!ctx) {
    throw new Error("useEnergyDetail must be used within EnergyDetailProvider");
  }
  return ctx;
}

function getSolarStatus(value: number): string {
  if (value > 20) return "Excelente";
  if (value > 15) return "Bom";
  if (value > 10) return "Moderado";
  return "Baixo";
}

function getStatusStyle(
  value: number,
): EnergyDetailContextValue["statusStyle"] {
  if (value > 20) {
    return {
      bg: "bg-[#2d6a4f]/10",
      text: "text-[#2d6a4f]",
      bar: "bg-[#2d6a4f]",
    };
  }
  if (value > 15) {
    return {
      bg: "bg-[#40916c]/10",
      text: "text-[#40916c]",
      bar: "bg-[#40916c]",
    };
  }
  if (value > 10) {
    return {
      bg: "bg-[#d4a373]/10",
      text: "text-[#d4a373]",
      bar: "bg-[#d4a373]",
    };
  }
  return {
    bg: "bg-[#e63946]/10",
    text: "text-[#e63946]",
    bar: "bg-[#e63946]",
  };
}

export function EnergyDetailProvider({ children }: EnergyDetailProviderProps) {
  const { weather, location, loading, error, refresh } = useWeather();
  const { value: config } = useAsyncStorage<FarmConfig>(ENERGY_STORAGE_KEY);
  const [etoResult, setEtoResult] = useState<EtoResult | null>(null);
  const [expectedIrradiance, setExpectedIrradiance] = useState<number | null>(
    null,
  );

  const { isNight } = useDayNight();

  const { forecast, loading: forecastLoading } = useSolarForecast(
    location?.latitude ?? DEFAULT_LAT,
    location?.longitude ?? DEFAULT_LON,
  );

  useEffect(() => {
    if (!weather || !location) return;

    const input = {
      tMax: weather.tMax,
      tMin: weather.tMin,
      tMean: weather.temperature,
      rhMean: weather.humidity,
      windSpeed: weather.windSpeed,
      solarRadiation: weather.solarIrradiance,
      latitude: location.latitude,
      altitude: config?.altitudeMeters || DEFAULT_FARM_CONFIG.altitudeMeters,
      dayOfYear: getDayOfYearFromString(weather.date),
    };

    const etoBase = calculateEto(input);
    if (config) {
      const fResult = calculateFarmIrrigation(
        etoBase.eto,
        weather.solarIrradiance,
        config,
      );
      setEtoResult(toEtoResult(fResult));
    } else {
      setEtoResult(
        calculateEstimateIrrigation(etoBase.eto, weather.solarIrradiance),
      );
    }
  }, [weather, location, config]);

  useEffect(() => {
    let cancelled = false;

    if (location) {
      fetchExpectedIrradiance(location.latitude, location.longitude).then(
        (expected) => {
          if (!cancelled) setExpectedIrradiance(expected);
        },
      );
    }

    return () => {
      cancelled = true;
    };
  }, [location]);

  const value = useMemo((): EnergyDetailContextValue => {
    return {
      weather,
      loading,
      error,
      refresh,
      irradiance: weather?.solarIrradiance ?? 0,
      unit: "MJ/m²/dia",
      date: weather?.date ?? "",
      status: getSolarStatus(weather?.solarIrradiance ?? 0),
      statusStyle: getStatusStyle(weather?.solarIrradiance ?? 0),
      expectedIrradiance,
      solarEnergyKwh: etoResult?.solarEnergyKwh ?? 0,
      pumpRunHours: etoResult?.pumpRunHours ?? 0,
      solarPanelCapacityW:
        config?.solarPanelCapacityW ?? DEFAULT_FARM_CONFIG.solarPanelCapacityW,
      pumpPowerW: config?.pumpPowerW ?? DEFAULT_FARM_CONFIG.pumpPowerW,
      isEstimate: etoResult?.isEstimate ?? true,
      irrigationMm: etoResult?.irrigationMm ?? 0,
      totalIrrigationLiters: etoResult?.totalIrrigationLiters ?? 0,
      eto: etoResult?.eto ?? 0,
      forecast,
      forecastLoading,
    };
  }, [
    weather,
    loading,
    error,
    refresh,
    etoResult,
    expectedIrradiance,
    config,
    forecast,
    forecastLoading,
  ]);

  return (
    <EnergyDetailContext.Provider value={value}>
      {children}
    </EnergyDetailContext.Provider>
  );
}
