import {
  SOLAR_IRRADIANCE_THRESHOLDS,
  SOLAR_STATUS_LABELS,
} from "@/constants/energy/solar-thresholds";
import type { StatusStyle } from "@/types/energy/energy-detail.types";

export function getSolarStatus(value: number): string {
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.EXCELLENT)
    return SOLAR_STATUS_LABELS.EXCELLENT;
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.GOOD) return SOLAR_STATUS_LABELS.GOOD;
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.MODERATE)
    return SOLAR_STATUS_LABELS.MODERATE;
  return SOLAR_STATUS_LABELS.LOW;
}

export function getSolarLevel(value: number): 1 | 2 | 3 | 4 {
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.EXCELLENT) return 4;
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.GOOD) return 3;
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.MODERATE) return 2;
  return 1;
}

export function getStatusStyle(value: number): StatusStyle {
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.EXCELLENT) {
    return {
      bg: "bg-[#2d6a4f]/10",
      text: "text-[#2d6a4f]",
      bar: "bg-[#2d6a4f]",
    };
  }
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.GOOD) {
    return {
      bg: "bg-[#40916c]/10",
      text: "text-[#40916c]",
      bar: "bg-[#40916c]",
    };
  }
  if (value > SOLAR_IRRADIANCE_THRESHOLDS.MODERATE) {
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
