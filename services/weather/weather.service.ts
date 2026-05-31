import {
  nasaPowerDailyResponseSchema,
  type NasaCacheEntry,
  type NasaPowerDailyResponse,
  type WeatherDayData,
} from "@/types/weather/nasa-power.dto";
import { toNasaDateFormat } from "@/utils/date";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "https://power.larc.nasa.gov/api/temporal/daily/point";
const PARAMETERS = "T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,ALLSKY_SFC_SW_DWN";
const COMMUNITY = "AG";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const CACHE_KEY_PREFIX = "nasa_power_cache_v2_";

function buildCacheKey(lat: number, lon: number, endDate: string): string {
  return `${CACHE_KEY_PREFIX}${lat.toFixed(2)}_${lon.toFixed(2)}_${endDate}`;
}

async function getFromCache(
  lat: number,
  lon: number,
  endDate: string,
): Promise<NasaPowerDailyResponse | null> {
  try {
    const key = buildCacheKey(lat, lon, endDate);
    const cached = await AsyncStorage.getItem(key);
    if (!cached) return null;

    const entry: NasaCacheEntry = JSON.parse(cached);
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
  endDate: string,
  data: NasaPowerDailyResponse,
): Promise<void> {
  try {
    const entry: NasaCacheEntry = {
      data,
      cachedAt: Date.now(),
      latitude: lat,
      longitude: lon,
    };
    await AsyncStorage.setItem(
      buildCacheKey(lat, lon, endDate),
      JSON.stringify(entry),
    );
  } catch {
    // Cache write failure is non-critical
  }
}

function extractLatestValid(
  data: NasaPowerDailyResponse,
): WeatherDayData | null {
  const fillValue = data.header?.fill_value ?? -999;
  const params = data.properties.parameter;

  const dates = Object.keys(params.T2M).sort((a, b) => b.localeCompare(a));
  const dateKey = dates.find(
    (d) =>
      params.T2M[d] !== fillValue && params.ALLSKY_SFC_SW_DWN[d] !== fillValue,
  );

  if (!dateKey) return null;

  return {
    date: dateKey,
    temperature: params.T2M[dateKey],
    tMax: params.T2M_MAX[dateKey],
    tMin: params.T2M_MIN[dateKey],
    solarIrradiance: params.ALLSKY_SFC_SW_DWN[dateKey],
    windSpeed: params.WS2M[dateKey],
    humidity: params.RH2M[dateKey],
  };
}

async function fetchRawData(
  latitude: number,
  longitude: number,
  daysBack: number,
): Promise<NasaPowerDailyResponse> {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - daysBack);
  const endStr = toNasaDateFormat(end);

  const cached = await getFromCache(latitude, longitude, endStr);
  if (cached) return cached;

  const url =
    `${BASE_URL}?parameters=${PARAMETERS}` +
    `&community=${COMMUNITY}` +
    `&longitude=${longitude.toFixed(4)}` +
    `&latitude=${latitude.toFixed(4)}` +
    `&start=${toNasaDateFormat(start)}` +
    `&end=${endStr}` +
    `&format=JSON`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`NASA POWER API error: ${response.status}`);
  }

  const raw = (await response.json()) as unknown;
  const data = nasaPowerDailyResponseSchema.parse(raw);
  await saveToCache(latitude, longitude, endStr, data);

  return data;
}

export async function fetchNasaPowerData(
  latitude: number,
  longitude: number,
  daysBack: number = 14,
): Promise<NasaPowerDailyResponse> {
  return fetchRawData(latitude, longitude, daysBack);
}

export async function fetchDailyWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherDayData | null> {
  const ranges = [7, 14, 30];

  for (const days of ranges) {
    try {
      const data = await fetchRawData(latitude, longitude, days);
      const result = extractLatestValid(data);
      if (result) return result;
    } catch {
      // Try next range
    }
  }

  return null;
}

function extractAllValidDays(data: NasaPowerDailyResponse): WeatherDayData[] {
  const fillValue = data.header?.fill_value ?? -999;
  const params = data.properties.parameter;
  const dates = Object.keys(params.T2M).sort((a, b) => b.localeCompare(a));

  return dates
    .filter(
      (d) =>
        params.T2M[d] !== fillValue &&
        params.ALLSKY_SFC_SW_DWN[d] !== fillValue,
    )
    .map((dateKey) => ({
      date: dateKey,
      temperature: params.T2M[dateKey],
      tMax: params.T2M_MAX[dateKey],
      tMin: params.T2M_MIN[dateKey],
      solarIrradiance: params.ALLSKY_SFC_SW_DWN[dateKey],
      windSpeed: params.WS2M[dateKey],
      humidity: params.RH2M[dateKey],
    }));
}

export async function fetchWeatherHistory(
  latitude: number,
  longitude: number,
  days: number = 7,
): Promise<WeatherDayData[]> {
  const data = await fetchRawData(latitude, longitude, days * 2);
  const allValid = extractAllValidDays(data);
  return allValid.slice(0, days);
}

export async function fetchExpectedIrradiance(
  latitude: number,
  longitude: number,
): Promise<number | null> {
  try {
    const history = await fetchWeatherHistory(latitude, longitude, 14);

    if (history.length < 2) return null;

    const todayStr = toNasaDateFormat(new Date());
    const pastDays = history.filter((day) => day.date !== todayStr);

    if (pastDays.length === 0) return null;

    const sum = pastDays.reduce((acc, day) => acc + day.solarIrradiance, 0);
    return sum / pastDays.length;
  } catch {
    return null;
  }
}
