# SunHarvest — Prompt de Construção Completa (POC)

> Use este prompt para construir o aplicativo SunHarvest completo. O app é um **Proof of Concept** — chamadas externas reais apenas à NASA POWER API; todos os outros endpoints são mockados localmente. Idioma padrão: **Português Brasileiro**.

---

## Contexto do Projeto

**SunHarvest Agro** é um aplicativo mobile de irrigação solar inteligente para produtores rurais brasileiros. Ele resolve dois problemas:

1. **Irrigação por achismo** — calcula a evapotranspiração (ETo) usando dados NASA POWER e recomenda quantos mm irrigar por dia baseado na cultura, solo e clima.
2. **Bomba solar invisível** — monitora a performance da bomba solar comparando energia esperada (via irradiância satelital) vs energia real entregue (dados IoT mockados), diagnosticando falhas como painel sujo, sombreamento ou bomba com defeito.

---

## Abordagem POC

- **API NASA POWER** → chamada diretamente do app (sem backend). Não precisa de API key.
- **Todos os outros endpoints** → mockados com dados estáticos em `services/mock/`. Ver `ENDPOINTS.md` para payloads completos.
- **Login/Registro** → mockado com validação local. Token salvo em AsyncStorage.
- **Sem backend Java** → o app simula todas as respostas do servidor.

---

## Stack Técnica (obrigatória)

| Tecnologia | Uso |
|---|---|
| Expo SDK 54 (managed) | Framework mobile |
| Expo Router v6 | Navegação file-based com tabs |
| Uniwind (Tailwind CSS v4 para RN) | Estilização via `className` |
| tailwind-variants (`tv()`) | Variantes de componentes |
| TypeScript strict | Sem `any` — jamais |
| AsyncStorage | Token de auth + preferências + fazenda selecionada |
| React Native Reanimated 4 | Animações (progress ring, pull-to-refresh) |
| React Native Gesture Handler | Gestos |
| Expo Image | Imagens otimizadas |
| Expo Haptics | Feedback tátil em ações |
| Zod | Validação de DTOs (payloads de API) |

---

## Estrutura de Arquivos

```
src/
├── app/
│   ├── _layout.tsx                    # Root layout (AuthProvider, fonts)
│   ├── login.tsx                      # Tela de login
│   ├── register.tsx                   # Tela de registro
│   ├── (tabs)/
│   │   ├── _layout.tsx                # Tab layout (4 tabs)
│   │   ├── index.tsx                  # Dashboard (ETo + bomba + recomendação)
│   │   ├── alerts.tsx                 # Lista de alertas
│   │   ├── farm/
│   │   │   ├── index.tsx              # Lista/seleção de fazendas
│   │   │   └── [id].tsx              # Detalhe da fazenda
│   │   └── settings.tsx               # Configurações
│   └── farm/
│       ├── create.tsx                 # Criar nova fazenda
│       └── [id]/
│           ├── pump.tsx               # Detalhe da bomba solar
│           └── irrigation.tsx         # Histórico de irrigação
├── components/
│   ├── ui/
│   │   ├── Button.tsx                 # tv() com variantes primary/secondary/destructive/ghost
│   │   ├── Card.tsx                   # Container base com radius e padding
│   │   ├── Badge.tsx                  # StatusBadge (success/warning/error/neutral)
│   │   ├── Input.tsx                  # InputField com label e helper
│   │   ├── ProgressBar.tsx            # Barra horizontal de progresso
│   │   └── LoadingSpinner.tsx         # Spinner de carregamento
│   ├── dashboard/
│   │   ├── WeatherHeader.tsx          # Cabeçalho com clima NASA
│   │   ├── IrrigationRecommendation.tsx  # Card hero "Irrigue Xmm"
│   │   ├── PumpStatusWidget.tsx       # Widget status bomba com progress ring
│   │   ├── MetricCard.tsx             # Card de métrica grande (ETo, umidade solo)
│   │   └── SoilMoistureCard.tsx       # Card umidade do solo
│   ├── alerts/
│   │   ├── AlertCard.tsx              # Card de alerta com borda colorida
│   │   └── AlertDetail.tsx            # Detalhe expandido com readings
│   ├── farm/
│   │   ├── FarmCard.tsx               # Card resumo da fazenda
│   │   └── FarmForm.tsx               # Formulário criar/editar fazenda
│   ├── pump/
│   │   ├── PumpChart.tsx              # Gráfico esperado vs real (hourly)
│   │   └── PumpDiagnostics.tsx        # Diagnóstico painel/bomba/tubulação
│   └── irrigation/
│       ├── IrrigationChart.tsx        # Gráfico histórico ETo vs aplicado
│       └── IrrigationRow.tsx          # Linha de histórico por dia
├── services/
│   ├── mock/
│   │   ├── auth.service.ts            # Login/registro mockado
│   │   ├── farm.service.ts            # CRUD fazendas mockado
│   │   ├── dashboard.service.ts       # Dashboard mockado
│   │   ├── irrigation.service.ts      # Histórico irrigação mockado
│   │   ├── pump.service.ts            # Status bomba mockado
│   │   ├── alerts.service.ts          # Alertas mockados
│   │   └── settings.service.ts        # Configurações mockadas
│   └── nasa/
│       └── power.service.ts           # Chamada REAL à NASA POWER API
├── hooks/
│   ├── auth/
│   │   └── useAuth.tsx                # Hook de autenticação (login, logout, register, isAuthenticated)
│   ├── storage/
│   │   └── useAsyncStorage.tsx        # Hook genérico AsyncStorage
│   ├── dashboard/
│   │   └── useDashboard.tsx           # Hook que combina dados mock + NASA
│   ├── irrigation/
│   │   ├── useETo.tsx                 # Cálculo ETo Penman-Monteith
│   │   └── useIrrigationHistory.tsx   # Histórico
│   ├── pump/
│   │   └── usePumpStatus.tsx          # Status da bomba
│   ├── farm/
│   │   └── useFarms.tsx               # CRUD fazendas
│   └── alerts/
│       └── useAlerts.tsx              # Alertas + acknowledge
├── providers/
│   └── auth/
│       └── AuthProvider.tsx           # Context de autenticação
├── types/
│   ├── auth/
│   │   ├── auth.types.ts              # User, AuthState, LoginPayload, RegisterPayload
│   │   └── auth.dto.ts                # Zod schemas para login/register
│   ├── farm/
│   │   ├── farm.types.ts              # Farm, FarmCreatePayload
│   │   └── farm.dto.ts                # Zod schemas
│   ├── dashboard/
│   │   └── dashboard.types.ts         # DashboardData, WeatherData, EToData
│   ├── irrigation/
│   │   └── irrigation.types.ts        # IrrigationRecord, IrrigationHistory
│   ├── pump/
│   │   └── pump.types.ts              # PumpStatus, PumpReading, PumpHealth
│   ├── alerts/
│   │   └── alerts.types.ts            # Alert, AlertSeverity, AlertClassification
│   └── nasa/
│       └── power.types.ts             # NasaPowerResponse, NasaPowerParameters
├── constants/
│   ├── irrigation/
│   │   ├── crops.ts                   # Kc por cultura (feijão, milho, tomate, etc.)
│   │   └── thresholds.ts             # Limites de umidade por tipo de solo
│   ├── pump/
│   │   └── diagnostics.ts            # Thresholds de performance ratio
│   └── alerts/
│       └── classifications.ts         # Mapeamento classificação → mensagem PT-BR
├── utils/
│   ├── eto.ts                         # Fórmula FAO Penman-Monteith
│   ├── date.ts                        # Formatação de datas pt-BR
│   └── format.ts                      # Formatação de números (mm, %, W, etc.)
└── global.css                         # Tema Uniwind / Tailwind v4
```

---

## Design System (implementar conforme DESIGN.md)

### Cores (oklch no global.css)

```css
@import "uniwind";

@theme {
  --color-primary: oklch(0.38 0.08 160);          /* #2d6a4f deep forest green */
  --color-primary-foreground: oklch(0.98 0.01 145);
  --color-secondary: oklch(0.78 0.1 160);          /* #95d5b2 soft mint */
  --color-tertiary: oklch(0.9 0.2 110);            /* #c7f464 electric lime */
  --color-surface: oklch(0.97 0.01 130);           /* #f8faf5 */
  --color-surface-variant: oklch(0.94 0.02 130);   /* #eef2e6 */
  --color-foreground: oklch(0.18 0.03 160);        /* #1b2e20 */
  --color-foreground-muted: oklch(0.38 0.03 160);  /* #4a5d4f */
  --color-destructive: oklch(0.52 0.18 25);        /* #d64545 */
  --color-warning: oklch(0.72 0.15 80);            /* #e6a817 */
  --color-success: oklch(0.55 0.12 160);           /* #40916c */
  --color-border: oklch(0.87 0.02 150);            /* #d4ddd6 */
  --color-card: oklch(0.97 0.01 130);

  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 20px;
  --radius-xl: 28px;

  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 12px;
  --spacing-lg: 16px;
  --spacing-xl: 24px;
  --spacing-2xl: 32px;
  --spacing-page: 16px;
}
```

### Tipografia

- **Display (32px bold)**: Métricas hero — ETo, wattagem, temperatura
- **Headline (22px semibold)**: Títulos de tela
- **Title (16px semibold)**: Títulos de card
- **Body (14px regular)**: Descrições, mensagens
- **Caption (12px regular)**: Timestamps, dados secundários
- **Label (12px medium)**: Badges, pills

### Componentes com `tv()`

Todos os componentes UI usam `tailwind-variants` (`tv()`) para variantes. Exemplo:

```tsx
import { tv } from "tailwind-variants";

const badge = tv({
  base: "rounded-full px-3 py-1 flex-row items-center gap-1",
  variants: {
    status: {
      success: "bg-success/15",
      warning: "bg-warning/15",
      error: "bg-destructive/15",
      neutral: "bg-border/30",
    },
  },
});
```

---

## Telas Detalhadas

### 1. Login (`app/login.tsx`)

- Logo SunHarvest (ícone de sol + gota)
- Campos: email, senha
- Botão "Entrar" (variante primary/tertiary)
- Link "Criar conta" → register
- Validação com Zod
- Sucesso: salva token no AsyncStorage, navega para `(tabs)/`
- Credenciais mock aceitas: qualquer email com senha `123456`

### 2. Registro (`app/register.tsx`)

- Campos: nome, email, senha, confirmar senha
- Validação Zod (email válido, senha ≥ 6 chars, senhas iguais)
- Sucesso: salva token, navega para `(tabs)/`

### 3. Dashboard (`app/(tabs)/index.tsx`)

- **WeatherHeader**: temperatura, umidade, vento, radiação (dados NASA POWER reais)
- **IrrigationRecommendation**: card hero gradiente "Irrigue X mm hoje"
- **MetricCard (ETo)**: valor calculado com Penman-Monteith
- **SoilMoistureCard**: umidade atual vs range ideal
- **PumpStatusWidget**: potência atual, eficiência %, progress ring animado
- Pull-to-refresh com haptic feedback

### 4. Alertas (`app/(tabs)/alerts.tsx`)

- Lista de AlertCards ordenados por data (mais recentes primeiro)
- Filtro por severidade (todos, crítico, aviso, info)
- Swipe ou botão para acknowledge
- Indicador de não-lidos
- Tap → tela de detalhe com readings relacionados

### 5. Fazendas (`app/(tabs)/farm/index.tsx`)

- Lista de FarmCards com status resumido
- FAB "+" para criar nova fazenda
- Tap → `farm/[id].tsx` com detalhes

### 6. Detalhe Fazenda (`app/(tabs)/farm/[id].tsx`)

- Info: nome, localização, cultura, solo, área, capacidade bomba
- Acesso rápido: "Ver bomba", "Ver irrigação"
- Botão editar

### 7. Criar Fazenda (`app/farm/create.tsx`)

- Formulário: nome, latitude, longitude, cultura (picker), solo (picker), área, capacidade bomba
- Validação Zod
- Salva no mock

### 8. Bomba Solar (`app/farm/[id]/pump.tsx`)

- Status atual: potência, tensão, corrente
- Gráfico horário: esperado vs real
- Badge de eficiência
- Diagnósticos (painel, bomba, tubulação)
- Tendência 7 dias

### 9. Histórico Irrigação (`app/farm/[id]/irrigation.tsx`)

- Gráfico 7 dias: ETo vs recomendado vs aplicado
- Lista por dia com IrrigationRow
- Indicador se foi sub/sobre-irrigado

### 10. Configurações (`app/(tabs)/settings.tsx`)

- Seção conta: nome, email (read-only)
- Notificações: toggles por severidade
- Unidades (sempre métrico no POC)
- Sobre: versão, disclaimer NASA
- Botão "Sair" → limpa AsyncStorage, volta ao login

---

## Cálculo ETo (FAO Penman-Monteith Simplificado)

Implementar em `utils/eto.ts`:

```
ETo = [0.408 × Δ × (Rn - G) + γ × (900/(T+273)) × u2 × (es - ea)] / [Δ + γ × (1 + 0.34 × u2)]
```

Onde:
- **Rn** = radiação líquida (derivada de `ALLSKY_SFC_SW_DWN` da NASA)
- **T** = temperatura média (`T2M`)
- **u2** = velocidade do vento a 2m (`WS2M`)
- **es** = pressão de vapor de saturação (f(T_max, T_min))
- **ea** = pressão de vapor real (f(es, RH2M))
- **Δ** = slope da curva de pressão de vapor
- **γ** = constante psicrométrica (~0.0665 kPa/°C para altitude 0)
- **G** = fluxo de calor no solo (≈ 0 para cálculo diário)

### Recomendação de irrigação

```
Irrigação (mm) = ETo × Kc × (1 - eficiência_irrigação)
```

- **Kc** = coeficiente da cultura (ver `constants/irrigation/crops.ts`)
- **Eficiência** = 0.85 para gotejamento, 0.70 para aspersão

---

## NASA POWER — Chamada Real

Em `services/nasa/power.service.ts`:

```typescript
const NASA_POWER_BASE = "https://power.larc.nasa.gov/api/temporal/daily/point";

const params = {
  parameters: "T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,ALLSKY_SFC_SW_DWN",
  community: "AG",
  longitude: farm.longitude,
  latitude: farm.latitude,
  start: formatDate(startDate), // YYYYMMDD
  end: formatDate(endDate),     // YYYYMMDD
  format: "JSON",
};
```

- Cachear resultado no AsyncStorage por 6 horas
- Tratar erros de rede gracefully (mostrar último dado cacheado)
- Rate limit: máximo 1 request por minuto

---

## Dados Mock

### Credenciais de Login

| Email | Senha | Resultado |
|---|---|---|
| `produtor@sunharvest.com` | `123456` | Sucesso (João Silva) |
| `maria@fazenda.com` | `123456` | Sucesso (Maria Oliveira) |
| Qualquer outro | `123456` | Sucesso (gera user novo) |
| Qualquer | senha ≠ `123456` | Erro 401 |

### Fazendas Mockadas

1. **Fazenda Boa Vista** — Brasília (-15.78, -47.93), feijão, 12.5ha, 3000Wp
2. **Sítio Esperança** — Maceió (-9.66, -35.74), milho, 8ha, 2000Wp

### Culturas Disponíveis (Kc)

| Cultura | Kc (médio) |
|---|---|
| Feijão | 1.05 |
| Milho | 1.20 |
| Tomate | 1.15 |
| Cana-de-açúcar | 1.25 |
| Soja | 1.15 |
| Alface | 1.00 |
| Café | 0.95 |

### Tipos de Solo

| Solo | Capacidade campo (%) | Ponto murcha (%) |
|---|---|---|
| Latossolo Vermelho | 38 | 20 |
| Argissolo | 35 | 17 |
| Cambissolo | 32 | 15 |
| Neossolo | 28 | 12 |
| Vertissolo | 42 | 24 |

---

## Regras de Negócio

### Classificações de Alerta

| Classificação | Condição | Severidade |
|---|---|---|
| `PAINEL_SUJO` | PR < 0.6 por ≥ 4h e irradiância alta | critical |
| `BOMBA_FALHA` | Potência = 0 enquanto NASA indica sol | critical |
| `SOLO_SECO` | Umidade < ponto mínimo da cultura | warning |
| `PREVISAO_NUBLADO` | ≥ 3 dias com nebulosidade > 70% | info |
| `SOMBREAMENTO` | Underperformance apenas 10:00–14:00 | warning |
| `DEGRADACAO` | PR média 7 dias cai > 5% | warning |

### Status da Bomba

| Status | Condição |
|---|---|
| `operando` | PR ≥ 0.75 |
| `degradada` | 0.50 ≤ PR < 0.75 |
| `falha` | PR < 0.50 ou sem leitura |
| `offline` | Sem dados há > 2 horas |

---

## Navegação (Expo Router)

- **Não autenticado** → `app/login.tsx` (stack)
- **Autenticado** → `app/(tabs)/` com 4 abas:
  - 🏠 Painel (Dashboard)
  - 🔔 Alertas
  - 🌱 Fazenda
  - ⚙️ Ajustes

### Ícones das Tabs (Lucide)

| Tab | Ícone ativo | Ícone inativo |
|---|---|---|
| Painel | `LayoutDashboard` (filled) | `LayoutDashboard` (outline) |
| Alertas | `Bell` (filled) | `Bell` (outline) |
| Fazenda | `Leaf` (filled) | `Leaf` (outline) |
| Ajustes | `Settings` (filled) | `Settings` (outline) |

---

## AsyncStorage (uso obrigatório)

| Chave | Dado | Quando salvar |
|---|---|---|
| `@sunharvest/auth_token` | Token JWT mock | Login/registro |
| `@sunharvest/user` | JSON do usuário | Login/registro |
| `@sunharvest/selected_farm` | ID da fazenda ativa | Seleção de fazenda |
| `@sunharvest/onboarding_done` | boolean | Primeiro acesso |
| `@sunharvest/nasa_cache` | Último response NASA | Após fetch POWER |
| `@sunharvest/settings` | Preferências do usuário | Alteração em settings |

---

## Textos PT-BR (todas as strings do app)

- "Entrar" / "Criar conta" / "Sair"
- "Painel" / "Alertas" / "Fazenda" / "Ajustes"
- "Irrigue X mm hoje"
- "Bomba operando a X%"
- "Sua bomba entregou apenas X% da vazão esperada"
- "Previsão: X dias nublados — antecipe irrigação"
- "Umidade do solo: X% (abaixo do ideal)"
- "Temperatura" / "Umidade" / "Vento" / "Radiação"
- "Reconhecer alerta" / "Alerta reconhecido"
- "Salvar" / "Cancelar" / "Editar" / "Excluir"
- "Carregando..." / "Erro ao carregar dados" / "Tentar novamente"
- Disclaimer: "Estimativas baseadas em dados NASA POWER (~50km resolução). Não substitui consultoria técnica."

---

## Ordem de Implementação Sugerida

1. **Setup**: Uniwind, global.css, fontes, tema
2. **Componentes UI base**: Button, Card, Badge, Input, ProgressBar
3. **Auth**: AuthProvider, login/register, AsyncStorage token
4. **Navegação**: Tab layout com 4 tabs, proteção de rota
5. **Mock services**: Todos os serviços em `services/mock/`
6. **NASA service**: `power.service.ts` com chamada real + cache
7. **Utils**: `eto.ts` (Penman-Monteith), `date.ts`, `format.ts`
8. **Dashboard**: WeatherHeader + IrrigationRecommendation + PumpStatusWidget + MetricCards
9. **Alertas**: Lista + detalhe + acknowledge
10. **Fazendas**: Lista + criar + detalhe
11. **Bomba**: Status + gráfico + diagnósticos
12. **Irrigação**: Histórico + gráfico
13. **Configurações**: Conta + notificações + sobre + logout
14. **Polish**: Animações, haptics, pull-to-refresh, loading states, error states

---

## Critérios de Aceitação

- [ ] App inicia e mostra tela de login em PT-BR
- [ ] Login com credenciais mock funciona e persiste sessão
- [ ] Dashboard mostra dados reais da NASA POWER (temperatura, radiação)
- [ ] ETo é calculado via Penman-Monteith e exibido corretamente
- [ ] Recomendação de irrigação aparece em mm/dia
- [ ] Status da bomba mostra eficiência com progress ring
- [ ] Lista de alertas com 3 severidades e acknowledge funcional
- [ ] CRUD de fazendas funciona (criar, listar, ver detalhe)
- [ ] Gráfico de bomba (esperado vs real) renderiza
- [ ] Histórico de irrigação mostra 7 dias
- [ ] Configurações permitem logout (limpa AsyncStorage)
- [ ] App funciona offline com último cache NASA
- [ ] Nenhum `any` no código TypeScript
- [ ] Todos os componentes usam `tv()` para variantes
- [ ] Design segue DESIGN.md (cores solarpunk, border-radius, tipografia)
