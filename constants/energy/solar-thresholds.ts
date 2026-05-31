export const SOLAR_IRRADIANCE_THRESHOLDS = {
  /** Limite inferior para irradiância moderada (MJ/m²/dia) */
  MODERATE: 10,
  /** Limite inferior para irradiância boa (MJ/m²/dia) */
  GOOD: 15,
  /** Limite inferior para irradiância excelente (MJ/m²/dia) */
  EXCELLENT: 20,
} as const;

export const SOLAR_STATUS_LABELS = {
  LOW: "Baixo",
  MODERATE: "Moderado",
  GOOD: "Bom",
  EXCELLENT: "Excelente",
} as const;
