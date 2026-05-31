import { acknowledgeAlert, fetchAlerts } from "@/services/alerts/alert.service";
import { type Alert, type UseAlertsReturn } from "@/types/alerts/alert.types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

type AlertsContextValue = UseAlertsReturn;

const AlertsContext = createContext<AlertsContextValue | null>(null);

export function AlertsProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAlerts();
      setAlerts(data);
    } catch (err) {
      console.error("AlertsProvider: falha ao carregar alertas", err);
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

  const value: AlertsContextValue = {
    alerts,
    loading,
    error,
    acknowledge: handleAcknowledge,
    refresh: load,
  };

  return (
    <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>
  );
}

export function useAlertsContext(): AlertsContextValue {
  const context = useContext(AlertsContext);
  if (!context) {
    throw new Error(
      "useAlertsContext must be used within an AlertsProvider",
    );
  }
  return context;
}
