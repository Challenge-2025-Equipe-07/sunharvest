/**
 * Índice nacional de energia solar para irrigação em fazendas brasileiras.
 *
 * Referências:
 * - Embrapa — Irrigador Solar (sistema de gotejamento acionado por luz solar)
 * - Labor Rural — Irrigação solar na cafeicultura: ~7,38 kWp para 10 ha
 *   (≈0,74 kWp/ha); média de 1.215,6 kWh/ano por ha de café
 * - WEG Solar + Reservatório — maior case de bombeamento solar do Brasil
 *   (regiões Norte/Nordeste, áreas sem rede elétrica)
 * - AgroBombas / Coliseu Ferramentas — kits típicos de bomba solar:
 *   bombas de 2–4 CV (~1,5–3 kW) acopladas a 8–16 placas de 450 W
 *   (≈3,6–7,2 kWp totais)
 *
 * Para uma propriedade média de ~5 ha, o dimensionamento típico
 * adotado no Brasil é de aproximadamente 3 kWp de painéis fotovoltaicos
 * e uma bomba de ~1,1 kW (≈1,5 CV).
 */

export const BRAZILIAN_FARM_SOLAR_INDEX = {
  /** Potência dos painéis fotovoltaicos (W) */
  SOLAR_PANEL_CAPACITY_W: 3000,

  /** Potência da bomba de irrigação (W) */
  PUMP_POWER_W: 1100,

  /** Descrição do índice para exibição */
  DESCRIPTION:
    "Índice nacional: 3 kWp de painéis e bomba de 1,1 kW (≈1,5 CV)",
} as const;
