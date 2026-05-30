import { fetchSolarForecast } from "@/services/weather/forecast.service";
import type { SolarForecastDay } from "@/types/weather/forecast.dto";
import { useCallback, useEffect, useState } from "react";

export function useSolarForecast(latitude: number, longitude: number) {
  const [forecast, setForecast] = useState<SolarForecastDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchSolarForecast(latitude, longitude);
      setForecast(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erro ao carregar previsão solar",
      );
    } finally {
      setLoading(false);
    }
  }, [latitude, longitude]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { forecast, loading, error, refresh };
}
