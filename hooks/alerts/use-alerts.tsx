import { useAlertsContext } from "@/providers/alerts/alerts-provider";
import { type UseAlertsReturn } from "@/types/alerts/alert.types";

export function useAlerts(): UseAlertsReturn {
  return useAlertsContext();
}
