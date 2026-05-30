import {
  openMeteoForecastResponseSchema,
  type OpenMeteoForecastResponse,
  type SolarForecastDay,
} from "@/types/weather/forecast.dto";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "https://api.open-meteo.com/v1/forecast";
const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_KEY_PREFIX = "open_meteo_forecast_cache_v1_";

function buildCacheKey(lat: number, lon: number): string {
  return `${CACHE_KEY_PREFIX}${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

async function getFromCache(
  lat: number,
  lon: number,
): Promise<SolarForecastDay[] | null> {
  try {
    const key = buildCacheKey(lat, lon);
    const cached = await AsyncStorage.getItem(key);
    if (!cached) return null;

    const entry = JSON.parse(cached) as {
      data: SolarForecastDay[];
      cachedAt: number;
    };
    const age = Date.now() - entry.cachedAt;

    if (age > CACHE_TTL_MS) {
      await AsyncStorage.removeItem(key);
      return null;
    }

    return entry.data;
  } catch {
    return null;
  }
}

async function saveToCache(
  lat: number,
  lon: number,
  data: SolarForecastDay[],
): Promise<void> {
  try {
    const entry = { data, cachedAt: Date.now() };
    await AsyncStorage.setItem(
      buildCacheKey(lat, lon),
      JSON.stringify(entry),
    );
  } catch {
    // Cache write failure is non-critical
  }
}

function parseForecastData(response: OpenMeteoForecastResponse): SolarForecastDay[] {
  const { time, shortwave_radiation_sum } = response.daily;

  return time
    .map((dateStr, index) => {
      const irradiance = shortwave_radiation_sum[index];
      return {
        date: dateStr,
        irradiance: irradiance ?? 0,
      };
    })
    .filter((day) => day.irradiance > 0);
}

export async function fetchSolarForecast(
  latitude: number,
  longitude: number,
): Promise<SolarForecastDay[]> {
  const cached = await getFromCache(latitude, longitude);
  if (cached) return cached;

  const url =
    `${BASE_URL}?latitude=${latitude.toFixed(4)}` +
    `&longitude=${longitude.toFixed(4)}` +
    `&daily=shortwave_radiation_sum` +
    `&timezone=America%2FSao_Paulo` +
    `&forecast_days=7`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Open-Meteo API error: ${response.status}`);
  }

  const raw = (await response.json()) as unknown;
  const data = openMeteoForecastResponseSchema.parse(raw);
  const forecast = parseForecastData(data);

  await saveToCache(latitude, longitude, forecast);

  return forecast;
}
