import { type Alert } from "@/types/alerts/alert.types";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACK_STORAGE_KEY = "sunharvest_acknowledged_alert_ids";

const MOCK_ALERTS: Alert[] = [
  {
    id: "alert-001",
    siteId: "site-001",
    severity: "critical",
    classification: "INVERTER_OR_FAULT",
    message:
      "Sua bomba entregou apenas 40% da vazão esperada nas últimas 4h. Verifique painel ou inversor.",
    detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    acknowledged: false,
    performanceRatio: 0.38,
  },
  {
    id: "alert-002",
    siteId: "site-001",
    severity: "warning",
    classification: "SOILING_SUSPECT",
    message:
      "Desempenho do painel caiu 7% nos últimos 7 dias. Considere limpar os painéis solares.",
    detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    acknowledged: false,
    performanceRatio: 0.72,
  },
  {
    id: "alert-003",
    siteId: "site-001",
    severity: "info",
    classification: "WEATHER",
    message:
      "Previsão de 3 dias nublados. Irrigação pode ficar abaixo do ideal — antecipe se possível.",
    detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    acknowledged: false,
  },
  {
    id: "alert-004",
    siteId: "site-001",
    severity: "warning",
    classification: "SOIL_DRY",
    message:
      "Umidade do solo abaixo do ponto de murcha permanente. Irrigação recomendada: 18 mm.",
    detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    acknowledged: false,
  },
  {
    id: "alert-005",
    siteId: "site-001",
    severity: "critical",
    classification: "PUMP_UNDERPERFORMING",
    message:
      "Vazão da bomba caiu 55% em relação à média. Possível obstrução na tubulação.",
    detectedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    acknowledged: false,
    performanceRatio: 0.45,
  },
];

export async function fetchAlerts(): Promise<Alert[]> {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 400));

  const acknowledgedIds = await getAcknowledgedIds();

  return MOCK_ALERTS.map((alert) => ({
    ...alert,
    acknowledged: acknowledgedIds.has(alert.id),
  })).sort((a, b) => {
    // Unacknowledged first, then by date descending
    if (a.acknowledged !== b.acknowledged) {
      return a.acknowledged ? 1 : -1;
    }
    return (
      new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()
    );
  });
}

export async function acknowledgeAlert(id: string): Promise<void> {
  const ids = await getAcknowledgedIds();
  ids.add(id);
  await AsyncStorage.setItem(ACK_STORAGE_KEY, JSON.stringify([...ids]));
}

export async function getAcknowledgedIds(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(ACK_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: string[] = JSON.parse(raw);
    return new Set(parsed);
  } catch {
    return new Set();
  }
}
