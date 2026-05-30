import { acknowledgeAlert, fetchAlerts } from "@/services/alerts/alert.service";
import { type Alert, type UseAlertsReturn } from "@/types/alerts/alert.types";
import { useCallback, useEffect, useState } from "react";

export function useAlerts(): UseAlertsReturn {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAlerts();
      setAlerts(data);
    } catch {
      setError("Não foi possível carregar os alertas.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAcknowledge = useCallback(async (id: string) => {
    await acknowledgeAlert(id);
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)),
    );
  }, []);

  return {
    alerts,
    loading,
    error,
    acknowledge: handleAcknowledge,
    refresh: load,
  };
}
