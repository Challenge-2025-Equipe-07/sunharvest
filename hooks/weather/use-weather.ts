import { DEFAULT_LAT, DEFAULT_LON } from "@/constants/weather/default-location";
import { fetchDailyWeather } from "@/services/weather/weather.service";
import type { WeatherDayData } from "@/types/weather/nasa-power.dto";
import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";

export function useWeather() {
  const [weather, setWeather] = useState<WeatherDayData | null>(null);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    city?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      let lat = DEFAULT_LAT;
      let lon = DEFAULT_LON;
      let city: string | undefined;

      if (status === Location.PermissionStatus.GRANTED) {
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        lat = currentLocation.coords.latitude;
        lon = currentLocation.coords.longitude;

        if (lat > 0) {
          lat = DEFAULT_LAT;
          lon = DEFAULT_LON;
          city = "Brasília (simulador)";
        } else {
          try {
            const reverse = await Location.reverseGeocodeAsync({
              latitude: lat,
              longitude: lon,
            });
            const first = reverse[0];
            if (first?.city) {
              city = first.city;
            } else if (first?.subregion) {
              city = first.subregion;
            }
          } catch {}
        }
      } else {
        city = "Brasília (padrão)";
      }

      setLocation({ latitude: lat, longitude: lon, city });
      const data = await fetchDailyWeather(lat, lon);
      if (data) {
        setWeather(data);
      } else {
        setError("Nenhum dado disponível nos últimos 30 dias");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erro ao carregar dados climáticos",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { weather, location, loading, error, refresh };
}
