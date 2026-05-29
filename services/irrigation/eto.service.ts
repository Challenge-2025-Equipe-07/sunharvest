import {
  CROP_OPTIONS,
  DEFAULT_FARM_CONFIG,
  type EtoInput,
  type EtoResult,
  type FarmConfig,
} from "@/types/irrigation/eto.types";

const GSC = 0.082;
const ALBEDO = 0.23;
const STEFAN_BOLTZMANN = 4.903e-9;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function saturationVaporPressure(t: number): number {
  return 0.6108 * Math.exp((17.27 * t) / (t + 237.3));
}

function atmosphericPressure(altitude: number): number {
  return 101.3 * Math.pow((293 - 0.0065 * altitude) / 293, 5.26);
}

function psychrometricConstant(pressure: number): number {
  return 0.000665 * pressure;
}

function slopeVaporPressureCurve(tMean: number): number {
  const esT = saturationVaporPressure(tMean);
  return (4098 * esT) / Math.pow(tMean + 237.3, 2);
}

function extraterrestrialRadiation(
  latitude: number,
  dayOfYear: number,
): number {
  const phi = toRadians(latitude);
  const dr = 1 + 0.033 * Math.cos((2 * Math.PI * dayOfYear) / 365);
  const delta = 0.409 * Math.sin((2 * Math.PI * dayOfYear) / 365 - 1.39);
  const tanPhi = Math.tan(phi);
  const tanDelta = Math.tan(delta);
  const omegaS = Math.acos(Math.max(-1, Math.min(1, -tanPhi * tanDelta)));

  const term1 = omegaS * Math.sin(phi) * Math.sin(delta);
  const term2 = Math.cos(phi) * Math.cos(delta) * Math.sin(omegaS);

  return ((24 * 60) / Math.PI) * GSC * dr * (term1 + term2);
}

function netRadiation(
  tMax: number,
  tMin: number,
  ea: number,
  rs: number,
  rso: number,
): number {
  const rns = (1 - ALBEDO) * rs;

  const tMaxK = tMax + 273.16;
  const tMinK = tMin + 273.16;
  const avgT4 = (Math.pow(tMaxK, 4) + Math.pow(tMinK, 4)) / 2;

  const bracket1 = 0.34 - 0.14 * Math.sqrt(ea);
  const rsRso = Math.min(rs / rso, 1.0);
  const bracket2 = 1.35 * rsRso - 0.35;

  const rnl = STEFAN_BOLTZMANN * avgT4 * bracket1 * Math.max(0, bracket2);

  return rns - rnl;
}

export function calculateEto(input: EtoInput): EtoResult {
  const {
    tMax,
    tMin,
    tMean,
    rhMean,
    windSpeed,
    solarRadiation,
    latitude,
    altitude,
    dayOfYear,
  } = input;

  const esMax = saturationVaporPressure(tMax);
  const esMin = saturationVaporPressure(tMin);
  const es = (esMax + esMin) / 2;
  const ea = (rhMean / 100) * es;

  const delta = slopeVaporPressureCurve(tMean);
  const pressure = atmosphericPressure(altitude);
  const gamma = psychrometricConstant(pressure);

  const ra = extraterrestrialRadiation(latitude, dayOfYear);
  const rso = (0.75 + (2 * altitude) / 100000) * ra;
  const rn = netRadiation(tMax, tMin, ea, solarRadiation, rso);

  const soilHeatFlux = 0;

  const numerator1 = 0.408 * delta * (rn - soilHeatFlux);
  const numerator2 = gamma * (900 / (tMean + 273)) * windSpeed * (es - ea);
  const denominator = delta + gamma * (1 + 0.34 * windSpeed);

  const eto = (numerator1 + numerator2) / denominator;

  return {
    eto: Math.max(0, eto),
    etc: 0,
    irrigationMm: 0,
    irrigationLitersPerHa: 0,
    totalIrrigationLiters: 0,
    solarEnergyKwh: 0,
    pumpRunHours: 0,
    isEstimate: false,
    details: {
      delta,
      gamma,
      rn,
      es,
      ea,
      ra,
      rso,
    },
  };
}

export function calculateFullIrrigation(
  baseEto: number,
  solarRadiationMj: number,
  config: FarmConfig,
): EtoResult {
  const crop = CROP_OPTIONS.find((c) => c.name === config.cropType);
  const kc = crop?.kcMid ?? 1.0;
  const etc = baseEto * kc;

  const efficiency = config.irrigationEfficiency / 100;
  const irrigationMm = etc / efficiency;
  const irrigationLitersPerHa = irrigationMm * 10000;
  const totalIrrigationLiters = irrigationLitersPerHa * config.areaHectares;

  const solarIrradianceKwh = solarRadiationMj / 3.6;
  const panelCapacityKw = config.solarPanelCapacityW / 1000;
  const solarEnergyKwh = solarIrradianceKwh * panelCapacityKw;

  const flowRateLph = config.pumpPowerW * 7.5;
  const pumpRunHours =
    flowRateLph > 0 ? totalIrrigationLiters / flowRateLph : 0;

  return {
    eto: baseEto,
    etc,
    irrigationMm,
    irrigationLitersPerHa,
    totalIrrigationLiters,
    solarEnergyKwh,
    pumpRunHours,
    isEstimate: false,
    details: {
      delta: 0,
      gamma: 0,
      rn: 0,
      es: 0,
      ea: 0,
      ra: 0,
      rso: 0,
    },
  };
}

export function calculateEstimateIrrigation(
  baseEto: number,
  solarRadiationMj: number,
): EtoResult {
  return calculateFullIrrigation(
    baseEto,
    solarRadiationMj,
    DEFAULT_FARM_CONFIG,
  );
}
