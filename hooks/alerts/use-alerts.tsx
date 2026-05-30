import { useAlertsContext } from "@/providers/alerts/AlertsProvider";
import { type UseAlertsReturn } from "@/types/alerts/alert.types";

export function useAlerts(): UseAlertsReturn {
  return useAlertsContext();
}
