export type AlertSeverity = "critical" | "warning" | "info";

export type AlertClassification =
  | "INVERTER_OR_FAULT"
  | "WEATHER"
  | "PARTIAL_SHADING"
  | "SOILING_SUSPECT"
  | "SOIL_DRY"
  | "PUMP_UNDERPERFORMING";

export type Alert = {
  id: string;
  siteId: string;
  severity: AlertSeverity;
  classification: AlertClassification;
  message: string;
  detectedAt: string; // ISO 8601
  acknowledged: boolean;
  performanceRatio?: number;
};

export type UseAlertsReturn = {
  alerts: Alert[];
  loading: boolean;
  error: string | null;
  acknowledge: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
};

export type AlertCardProps = {
  alert: Alert;
  onAcknowledge: (id: string) => void;
};

export type FilterKey = "lido" | "critical" | "warning" | "info";
