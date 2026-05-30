import {
  CROP_OPTIONS,
  DEFAULT_FARM_CONFIG,
  type EtoInput,
  type EtoResult,
  type FarmConfig,
} from "@/types/irrigation/eto.types";
import type {
  FarmIrrigationResult,
  PlotConfig,
  PlotIrrigationResult,
} from "@/types/irrigation/plot.types";

/**
 * Physical constants used throughout the Penman-Monteith calculations.
 * All values are taken from FAO-56 (Allen et al., 1998).
 *
 * @see FAO Irrigation and Drainage Paper 56:
 *      "Crop Evapotranspiration – Guidelines for computing crop water
 *      requirements", R.G. Allen, L.S. Pereira, D. Raes, M. Smith (1998).
 */

/** Solar constant [MJ m⁻² min⁻¹] — FAO-56, eq. 21. */
const GSC = 0.082;

/** Albedo for the grass reference surface — FAO-56, eq. 38. */
const ALBEDO = 0.23;

/** Stefan-Boltzmann constant [MJ K⁻⁴ m⁻² day⁻¹] — FAO-56, eq. 39. */
const STEFAN_BOLTZMANN = 4.903e-9;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Saturation vapour pressure from air temperature [kPa].
 *
 * Uses the Tetens formula (Tetens, 1930), cited as FAO-56 eq. 11:
 *
 *   es = 0.6108 × exp( 17.27 × T / (T + 237.3) )
 *
 * @see Tetens, O. (1930). "Über einige meteorologische Begriffe".
 * @see FAO-56, eq. 11.
 */
function saturationVaporPressure(t: number): number {
  return 0.6108 * Math.exp((17.27 * t) / (t + 237.3));
}

/**
 * Atmospheric pressure [kPa] from altitude [m].
 *
 * Formula — FAO-56, eq. 7:
 *
 *   P = 101.3 × ( (293 − 0.0065 × z) / 293 )^5.26
 *
 * @see FAO-56, eq. 7.
 */
function atmosphericPressure(altitude: number): number {
  return 101.3 * Math.pow((293 - 0.0065 * altitude) / 293, 5.26);
}

/**
 * Psychrometric constant [kPa °C⁻¹] from atmospheric pressure.
 *
 * Formula — FAO-56, eq. 8:
 *
 *   γ = 0.000665 × P
 *
 * @see FAO-56, eq. 8.
 */
function psychrometricConstant(pressure: number): number {
  return 0.000665 * pressure;
}

/**
 * Slope of the saturation vapour pressure curve Δ [kPa °C⁻¹].
 *
 * Formula — FAO-56, eq. 13:
 *
 *   Δ = 4098 × es / (T + 237.3)²
 *
 * @see FAO-56, eq. 13.
 */
function slopeVaporPressureCurve(tMean: number): number {
  const esT = saturationVaporPressure(tMean);
  return (4098 * esT) / Math.pow(tMean + 237.3, 2);
}

/**
 * Extraterrestrial radiation Ra [MJ m⁻² day⁻¹].
 *
 * Implements the full solar-geometry chain from FAO-56:
 *   • inverse relative distance Earth–Sun (dr) — eq. 23
 *   • solar declination (δ)               — eq. 24
 *   • sunset hour angle (ωs)              — eq. 25
 *   • Ra                                  — eq. 21
 *
 * @see FAO-56, eq. 21–27.
 */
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

/**
 * Net radiation Rn [MJ m⁻² day⁻¹].
 *
 * Rn = Rns − Rnl
 *
 *   Rns — net short-wave radiation (eq. 38)
 *   Rnl — net long-wave radiation (eq. 39)
 *
 * @see FAO-56, eq. 38–40.
 */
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

/**
 * Reference evapotranspiration ETo [mm day⁻¹] via the
 * Penman-Monteith equation for a grass reference surface.
 *
 * Formula — FAO-56, eq. 6:
 *
 *   ETo = [0.408 × Δ × (Rn − G) + γ × (900 / (T + 273)) × u₂ × (es − ea)]
 *         ──────────────────────────────────────────────────────────────────
 *                           Δ + γ × (1 + 0.34 × u₂)
 *
 * Where:
 *   Δ  = slope of saturation vapour pressure curve
 *   γ  = psychrometric constant
 *   Rn = net radiation
 *   G  = soil heat flux (≈ 0 for daily time-steps)
 *   T  = mean air temperature [°C]
 *   u₂ = wind speed at 2 m [m s⁻¹]
 *   es = saturation vapour pressure [kPa]
 *   ea = actual vapour pressure [kPa]
 *
 * @see FAO-56, eq. 6.
 */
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

/**
 * Per-plot irrigation demand calculation.
 *
 * 1. Crop evapotranspiration under mid-season conditions:
 *    ETc = ETo × KcMid
 *    — FAO-56, single crop-coefficient approach (Chapter 6).
 *
 * 2. Gross irrigation depth accounting for application efficiency:
 *    Irrigation [mm] = ETc / η
 *    — FAO-56, eq. 3 for net irrigation; η = field application efficiency.
 *
 * 3. Volume conversion:
 *    1 mm over 1 ha = 10 000 L
 *    — standard unit conversion.
 */
export function calculateFullIrrigation(
  baseEto: number,
  plot: PlotConfig,
  irrigationEfficiency: number,
): PlotIrrigationResult {
  const crop = CROP_OPTIONS.find((c) => c.name === plot.cropType);
  const kc = crop?.kcMid ?? 1.0;
  const etc = baseEto * kc;

  const efficiency = irrigationEfficiency / 100;
  const irrigationMm = etc / efficiency;
  const irrigationLitersPerHa = irrigationMm * 10000;
  const totalIrrigationLiters = irrigationLitersPerHa * plot.areaHectares;

  return {
    plotId: plot.id,
    plotName: plot.name,
    eto: baseEto,
    etc,
    irrigationMm,
    irrigationLitersPerHa,
    totalIrrigationLiters,
    areaHectares: plot.areaHectares,
  };
}

/**
 * Farm-wide irrigation calculation: loops all plots, computes shared
 * solar energy and total pump hours from aggregated totals.
 */
export function calculateFarmIrrigation(
  baseEto: number,
  solarRadiationMj: number,
  farmConfig: FarmConfig,
): FarmIrrigationResult {
  const plotResults = farmConfig.plots.map((plot) =>
    calculateFullIrrigation(baseEto, plot, farmConfig.irrigationEfficiency),
  );

  const totalAreaHa = plotResults.reduce((sum, p) => sum + p.areaHectares, 0);
  const totalLiters = plotResults.reduce(
    (sum, p) => sum + p.totalIrrigationLiters,
    0,
  );

  const solarIrradianceKwh = solarRadiationMj / 3.6;
  const panelCapacityKw = farmConfig.solarPanelCapacityW / 1000;
  const solarEnergyKwh = solarIrradianceKwh * panelCapacityKw;

  const flowRateLph = farmConfig.pumpPowerW * 7.5;
  const totalPumpHours = flowRateLph > 0 ? totalLiters / flowRateLph : 0;

  return {
    plots: plotResults,
    totals: {
      totalAreaHa,
      totalLiters,
      totalPumpHours,
      solarEnergyKwh,
    },
  };
}

export function toEtoResult(farmResult: FarmIrrigationResult): EtoResult {
  const summary = farmResult.plots[0];
  return {
    eto: summary?.eto ?? 0,
    etc: summary?.etc ?? 0,
    irrigationMm: summary?.irrigationMm ?? 0,
    irrigationLitersPerHa: summary?.irrigationLitersPerHa ?? 0,
    totalIrrigationLiters: farmResult.totals.totalLiters,
    solarEnergyKwh: farmResult.totals.solarEnergyKwh,
    pumpRunHours: farmResult.totals.totalPumpHours,
    isEstimate: true,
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

/**
 * Convenience wrapper that runs `calculateFarmIrrigation` with the
 * built-in `DEFAULT_FARM_CONFIG` and returns a legacy `EtoResult`.
 */
export function calculateEstimateIrrigation(
  baseEto: number,
  solarRadiationMj: number,
): EtoResult {
  return toEtoResult(
    calculateFarmIrrigation(baseEto, solarRadiationMj, DEFAULT_FARM_CONFIG),
  );
}

type EnergySufficiencyResult = {
  isSufficient: boolean;
  energyGeneratedKwh: number;
  energyRequiredKwh: number;
  deficitKwh: number;
};

/**
 * Compare solar energy generated today against the energy needed
 * to run the irrigation pump for the calculated duration.
 *
 * Energy required [kWh] = pump_power_W × pump_run_hours / 1000
 * — basic electrical-energy formula: E = P × t.
 *
 * @see Joule's law / electrical energy: E [Wh] = P [W] × t [h].
 */
export function calculateEnergySufficiency(
  solarEnergyKwh: number,
  pumpPowerW: number,
  pumpRunHours: number,
): EnergySufficiencyResult {
  const energyRequiredKwh = (pumpPowerW * pumpRunHours) / 1000;
  const deficitKwh = Math.max(0, energyRequiredKwh - solarEnergyKwh);

  return {
    isSufficient: solarEnergyKwh >= energyRequiredKwh,
    energyGeneratedKwh: solarEnergyKwh,
    energyRequiredKwh,
    deficitKwh,
  };
}
