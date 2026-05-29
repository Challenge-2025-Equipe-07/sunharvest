# SunHarvest

**Irrigação solar inteligente baseada em dados NASA e IoT**

SunHarvest calcula **quanto de água sua lavoura precisa** (evapotranspiração via satélite) e monitora **se sua bomba solar está entregando essa água** (sensores IoT). Produtores rurais recebem recomendações de irrigação e diagnósticos de falha no celular — sem depender de achismo ou visitas técnicas caras.

---

## Table of contents

- [Problem statement](#problem-statement)
- [Solution overview](#solution-overview)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [External data sources](#external-data-sources)
- [IoT layer (ESP32 + Wokwi)](#iot-layer-esp32--wokwi)
- [Data model](#data-model)
- [Backend API](#backend-api)
- [Mobile application](#mobile-application)
- [Core algorithms](#core-algorithms)
- [Features](#features)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Wokwi simulation guide](#wokwi-simulation-guide)
- [Azure deployment](#azure-deployment)
- [Testing](#testing)
- [Assessment alignment](#assessment-alignment)
- [Limitations and disclaimers](#limitations-and-disclaimers)
- [References](#references)
- [License](#license)

---

## Problem statement

Produtores rurais que dependem de irrigação solar enfrentam dois problemas simultâneos:

### 1. Irrigação sem dados (desperdício ou estresse)

- Sem estação meteorológica local, o produtor irriga por calendário fixo ou intuição
- Desperdício de **30-40% da água** quando irriga demais (FAO/Embrapa)
- Estresse hídrico e perda de produtividade quando irriga de menos
- Mudanças climáticas tornam padrões históricos cada vez menos confiáveis

### 2. Bomba solar sem monitoramento

- Painéis solares sujam, degradam ou são sombreados sem que o produtor perceba
- Bombas em áreas remotas falham silenciosamente — detecção pode levar **até 45 dias** (IRENA)
- Sem "conta de luz" como referência, não há como saber se a bomba está subperformando
- Tubulação obstruída ou bomba degradada se confundem com "falta de sol"

SunHarvest resolve ambos com uma única infraestrutura: **dados NASA dizem quanto sol há e quanta água a planta precisa; sensores IoT confirmam se a bomba está entregando.**

---

## Solution overview

| Input                                          | Role                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| **[NASA POWER](https://power.larc.nasa.gov/)** | Radiação solar, temperatura, vento, umidade relativa por coordenada |
| **Configuração da fazenda**                    | Cultura, tipo de solo, área irrigada, capacidade da bomba (Wp)      |
| **ESP32 + sensores**                           | Umidade do solo, vazão da bomba, tensão/corrente do painel solar    |
| **Java API**                                   | Calcula ETo, compara com telemetria, executa regras de alerta       |
| **React Native app**                           | Recomendação de irrigação, saúde da bomba, alertas, histórico       |

**Value proposition:** _NASA diz quanto sol há e quanta água a planta precisa — seus sensores confirmam se a bomba está entregando. Fechamos o ciclo._

---

## Architecture

```mermaid
flowchart TB
  subgraph clients [Clients]
    RN[React Native App]
  end

  subgraph azure [Azure Cloud]
    ACA[Container Apps / App Service]
    API[Spring Boot API - Docker]
    PG[(PostgreSQL)]
    IOTHUB[Azure IoT Hub]
    EH[Event Hub / Routing]
  end

  subgraph external [External Services]
    POWER[NASA POWER API - Agroclimatology]
  end

  subgraph edge [Edge - Simulated or Physical]
    ESP[ESP32 Firmware]
    WOKWI[Wokwi Simulator]
    INA[INA219 - Painel Solar]
    SOIL[Sensor Umidade Solo]
    FLOW[Sensor Vazão - YF-S201]
  end

  RN -->|HTTPS REST| API
  API --> PG
  API --> POWER
  ESP -->|MQTT TLS| IOTHUB
  WOKWI -.-> ESP
  INA --> ESP
  SOIL --> ESP
  FLOW --> ESP
  IOTHUB --> EH
  EH --> API
```

### Data flow (telemetry)

1. ESP32 amostra sensores a cada 1–5 s: potência do painel (INA219), umidade do solo (capacitivo), vazão da bomba (pulsos YF-S201).
2. Agrega dados por intervalo (15 min produção, 30 s em modo demo Wokwi) e publica JSON no **Azure IoT Hub**.
3. Java service consome mensagens (IoT Hub SDK, Event Hub processor, ou HTTP bridge em desenvolvimento).
4. Leituras armazenadas em `soil_reading` e `pump_reading`; scheduler compara contra `climate_forecast` (ETo calculado via NASA POWER).
5. Rules engine cria `irrigation_alert` quando solo está seco e bomba deveria estar operando, ou quando bomba subperforma.
6. Mobile app lê apenas a **SunHarvest API** — nunca NASA ou device keys diretamente.

### Security principles

- IoT Hub device keys vivem **apenas no servidor** e nos secrets do firmware (nunca no app mobile).
- Autenticação por dispositivo via IoT Hub SAS tokens ou X.509.
- Endpoint de telemetria valida `deviceId` ↔ `Farm` registrada.
- Inserts idempotentes em `(deviceId, recordedAt)`.

---

## Technology stack

| Layer          | Technology                                                   | Notes                                                       |
| -------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| Mobile         | React Native, TypeScript                                     | iOS/Android; charts via `react-native-chart-kit` ou Victory |
| API            | Java 21, Spring Boot 3                                       | Web, Data JPA, Validation, WebClient                        |
| Database       | PostgreSQL 16                                                | Azure Database for PostgreSQL em produção                   |
| Cache / jobs   | Spring `@Scheduled`                                          | Sync NASA POWER, cálculo ETo, avaliação de anomalias        |
| IoT firmware   | ESP32 (Arduino framework)                                    | INA219 + sensor umidade + sensor vazão, WiFi, MQTT ou HTTP  |
| IoT simulation | [Wokwi](https://wokwi.com/)                                  | ESP32 + INA219 + potenciômetros simulando sensores          |
| Cloud IoT      | Azure IoT Hub                                                | MQTT over TLS                                               |
| Hosting        | Docker → Azure Container Registry → **Azure Container Apps** | Mesma imagem local e cloud                                  |
| Docs           | OpenAPI 3 (springdoc-openapi)                                | Entregável da avaliação                                     |

---

## External data sources

### NASA POWER (primary)

The [Prediction Of Worldwide Energy Resources (POWER)](https://power.larc.nasa.gov/docs/services/api/) project provides global meteorology and solar parameters.

**Use the Renewable Energy (`RE`) or Agroclimatology (`AG`) community** depending on parameter set; for SunHarvest, start with **hourly** irradiance:

| Parameter           | Description                                                               |
| ------------------- | ------------------------------------------------------------------------- |
| `ALLSKY_SFC_SW_DWN` | All-sky surface shortwave downward irradiance (solar energy applications) |
| `T2M`               | Temperature at 2 m (context / optional)                                   |
| `WS10M`             | Wind speed at 10 m (optional narrative)                                   |

**Example request (hourly, point):**

```http
GET https://power.larc.nasa.gov/api/temporal/hourly/point
  ?parameters=ALLSKY_SFC_SW_DWN,T2M
  &community=RE
  &longitude=-9.1393
  &latitude=38.7223
  &start=20260101
  &end=20260107
  &format=JSON
```

**Important:** Spatial resolution is ~0.5° × 0.625° for meteorology; do not treat as roof-level precision. Document this in the UI.

- Docs: [POWER API tutorial](https://power.larc.nasa.gov/docs/tutorials/service-data-request/api/)
- Parameters: [POWER parameter dictionary](https://power.larc.nasa.gov/parameters/)

### NASA EPIC (optional)

[DSCOVR EPIC](https://epic.gsfc.nasa.gov/about/api) provides full-disc Earth imagery and cloud metadata. Use for **“why was yesterday low?”** explanations (continental cloud context), not roof-level forecasts.

Mirror via `https://api.nasa.gov/EPIC/...` with `api_key` if CORS or keys are centralized on the backend.

### No API key required for POWER

POWER is open; rate-limit responsibly and cache responses in PostgreSQL.

---

## IoT layer (ESP32 + Wokwi)

### Purpose

Satellites estimate **potential** sunlight at a grid cell. Only a **local meter** measures what the PV system **actually exported** after clouds, soiling, shading, and inverter behavior.

### Hardware (production target)

| Component              | Function                                    |
| ---------------------- | ------------------------------------------- |
| ESP32-DevKit           | MCU, WiFi, TLS MQTT                         |
| Adafruit INA219        | High-side V, I, P over I2C (SDA 21, SCL 22) |
| Optional potentiometer | Demo: manual “sun / cloud” control in Wokwi |

**Wiring (conceptual):**

```text
[DC source / solar channel] ──► INA219 VIN+
INA219 VIN- ──► [Load]
Common GND ──► ESP32 GND
```

For a real install, document whether you measure **inverter AC output**, **DC string**, or a **representative load** in simulation.

### Telemetry payload (JSON)

```json
{
  "deviceId": "sunharvest-sim-01",
  "siteId": "550e8400-e29b-41d4-a716-446655440000",
  "recordedAt": "2026-05-28T14:15:00Z",
  "powerW": 1240.5,
  "energyWhInterval": 310.2,
  "busVoltageV": 18.2,
  "currentMa": 68100,
  "simulated": true
}
```

| Field              | Description                       |
| ------------------ | --------------------------------- |
| `powerW`           | Instantaneous power at sample end |
| `energyWhInterval` | Wh accumulated since last publish |
| `simulated`        | `true` when running in Wokwi      |

### Publish intervals

| Environment | Interval      | Notes                                               |
| ----------- | ------------- | --------------------------------------------------- |
| Production  | 15 minutes    | Aligns with hourly POWER aggregation                |
| Wokwi demo  | 10–30 seconds | Faster charts for presentations; document in report |

### Connectivity paths

| Path                              | When to use                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------- |
| **A. Azure IoT Hub MQTT**         | Final assessment architecture; SAS token + NTP                                              |
| **B. Local Mosquitto**            | Week 1 firmware debug via [Wokwi Private Gateway](https://docs.wokwi.com/guides/esp32-wifi) |
| **C. HTTP `POST /api/telemetry`** | Simplest Wokwi ↔ Spring integration; migrate to A later                                     |

Reference Wokwi templates: [ESP32 Azure IoT Hub](https://wokwi.com/projects/399259944277644289), [Solar + INA219 monitoring](https://wokwi.com/projects/452602189015182337).

### Simulated scenarios (Wokwi)

| Scenario        | Simulation method            | Expected app behavior                     |
| --------------- | ---------------------------- | ----------------------------------------- |
| Normal day      | Sine curve vs time of day    | Actual ≈ 85–100% of expected              |
| Cloudy midday   | Reduce peak 40% for 2 h      | Dip vs smooth NASA curve → weather likely |
| Inverter fault  | `powerW = 0` while NASA high | Critical anomaly                          |
| Partial shading | Zero output 11:00–13:00 only | Midday notch pattern                      |
| Soiling         | Decrease peak 2% per day     | Gradual underperformance trend            |

**Serial commands (recommended for demos):**

```text
cloud 80     → cloud factor 80%
fault on     → force zero output
fault off    → restore simulation
interval 30  → telemetry every 30 s
```

---

## Data model

Minimum **four entities** for assessment requirements (five shown with optional `ServiceRequest`).

```mermaid
erDiagram
  USER ||--o{ SITE : owns
  SITE ||--o{ IRRADIANCE_FORECAST : has
  SITE ||--o{ GENERATION_READING : receives
  SITE ||--o{ ANOMALY_ALERT : triggers
  USER ||--o{ ANOMALY_ALERT : notified

  USER {
    uuid id PK
    string email
    string display_name
    timestamp created_at
  }

  SITE {
    uuid id PK
    uuid user_id FK
    string name
    double latitude
    double longitude
    double capacity_kwp
    double tilt_degrees
    double azimuth_degrees
    double performance_ratio
    string iot_device_id UK
    timestamp created_at
  }

  IRRADIANCE_FORECAST {
    uuid id PK
    uuid site_id FK
    timestamp period_start
    timestamp period_end
    double irradiance_wh_m2
    double expected_kwh
    string source
  }

  GENERATION_READING {
    uuid id PK
    uuid site_id FK
    string device_id
    timestamp recorded_at
    double power_w
    double energy_wh_interval
    boolean simulated
  }

  ANOMALY_ALERT {
    uuid id PK
    uuid site_id FK
    uuid user_id FK
    timestamp detected_at
    string severity
    string classification
    double performance_ratio
    boolean acknowledged
  }
```

### Entity summaries

| Entity               | Description                                            |
| -------------------- | ------------------------------------------------------ |
| `User`               | Account owner                                          |
| `Site`               | One PV installation (lat/lon, kWp, device binding)     |
| `IrradianceForecast` | Cached NASA POWER-derived expected energy per interval |
| `GenerationReading`  | IoT telemetry snapshot                                 |
| `AnomalyAlert`       | Rule engine output when actual ≪ expected              |

---

## Backend API

Base URL: `https://{your-host}/api/v1`

### Sites

| Method  | Path          | Description                                  |
| ------- | ------------- | -------------------------------------------- |
| `POST`  | `/sites`      | Register site (lat, lon, kWp, tilt, azimuth) |
| `GET`   | `/sites`      | List current user’s sites                    |
| `GET`   | `/sites/{id}` | Site detail + last telemetry time            |
| `PATCH` | `/sites/{id}` | Update configuration                         |

### Forecasts and readings

| Method | Path                             | Description                            |
| ------ | -------------------------------- | -------------------------------------- |
| `GET`  | `/sites/{id}/forecast?from=&to=` | Expected kWh series (from cache)       |
| `GET`  | `/sites/{id}/readings?from=&to=` | Actual Wh series                       |
| `GET`  | `/sites/{id}/dashboard?date=`    | Combined expected vs actual for charts |

### Telemetry (IoT ingest)

| Method | Path             | Description                                   |
| ------ | ---------------- | --------------------------------------------- |
| `POST` | `/telemetry`     | Ingest payload (HTTP path for Wokwi / bridge) |
| —      | IoT Hub consumer | Production path for MQTT devices              |

**Auth:** Device API key header `X-Device-Key` or mTLS; user endpoints use JWT/session.

### Alerts and health

| Method  | Path                       | Description                              |
| ------- | -------------------------- | ---------------------------------------- |
| `GET`   | `/sites/{id}/alerts`       | Anomaly history                          |
| `PATCH` | `/alerts/{id}/acknowledge` | Mark alert read                          |
| `GET`   | `/sites/{id}/health`       | Online/offline, last seen, stale warning |

### Admin / jobs (internal)

| Job                    | Schedule     | Action                                      |
| ---------------------- | ------------ | ------------------------------------------- |
| `PowerSyncJob`         | Hourly       | Fetch POWER for all sites; upsert forecasts |
| `AnomalyEvaluationJob` | Every 15 min | Compare readings vs forecast; create alerts |

OpenAPI UI: `/swagger-ui.html` when springdoc is enabled.

---

## Mobile application

### Screens (MVP)

1. **Onboarding** — Login, add site (map pin or lat/lon), enter kWp.
2. **Today** — Dual-line chart: expected vs actual kWh; performance ratio badge.
3. **Alerts** — List anomalies with classification and acknowledge.
4. **Site settings** — Edit capacity, tariff (€/kWh), device status.

### Extended screens (recommended)

- **Week summary** — Bar chart + estimated € loss vs model.
- **Alert detail** — Explanation: weather vs fault suspicion.
- **History** — 30-day replay (backfilled POWER + stored readings).

### UX rules

- Show disclaimer: _“Estimates use NASA satellite data (~50 km resolution). Not a warranty or installer certification.”_
- Color-blind safe status (icons + labels, not color alone).
- Pull-to-refresh triggers backend cache read, not live NASA calls.

---

## Core algorithms

### Expected energy (simplified)

For each hour \(h\) at a site:

\[
E*{\text{expected},h} \approx \text{irradiance}\_h \times A*{\text{eff}} \times PR \times \eta\_{\text{orient}}
\]

Where:

- `irradiance_h` — from POWER `ALLSKY_SFC_SW_DWN` integrated over the hour
- \(A\_{\text{eff}}\) — effective area derived from `capacity_kwp` and nominal irradiance (1000 W/m²)
- \(PR\) — `performance_ratio` on site (default ~0.75–0.85)
- \(\eta\_{\text{orient}}\) — optional factor from tilt/azimuth lookup table

Store results in `irradiance_forecast.expected_kwh`.

### Performance ratio

\[
PR*{\text{perf}} = \frac{E*{\text{actual}}}{E\_{\text{expected}}}
\]

Aggregated over rolling windows (e.g. 4 hours).

### Anomaly rules (starter)

| Rule            | Condition                                                 | Classification      |
| --------------- | --------------------------------------------------------- | ------------------- |
| Critical        | \(PR\_{\text{perf}} < 0.6\) for ≥ 4 h and irradiance high | `INVERTER_OR_FAULT` |
| Weather likely  | \(PR\_{\text{perf}} < 0.75\) and regional cloud signal    | `WEATHER`           |
| Shading pattern | Underperformance only 10:00–14:00                         | `PARTIAL_SHADING`   |
| Soiling trend   | 7-day rolling average \(PR\_{\text{perf}}\) drops > 5%    | `SOILING_SUSPECT`   |

Tune thresholds per viva; document in configuration table.

---

## Features

### MVP (assessment minimum)

- [ ] User registration and site setup
- [ ] NASA POWER hourly sync per site
- [ ] IoT telemetry ingest (HTTP or IoT Hub)
- [ ] Expected vs actual chart (mobile)
- [ ] One anomaly type with push or in-app notification
- [ ] Dockerized API + PostgreSQL
- [ ] Deploy API to Azure Container Apps

### Recommended additions

- [ ] Anomaly explanations (rules engine classifications)
- [ ] Financial impact (€/kWh user setting)
- [ ] 30-day historical backfill
- [ ] Panel tilt/azimuth wizard
- [ ] CSV/PDF export for installer
- [ ] Wokwi demo modes (`cloud`, `fault`)

### Future / report-only

- GIBS cloud map overlay
- ML anomaly detection
- Installer multi-tenant dashboard
- OpenADR load shifting

---

## Repository structure

Monorepo layout (suggested):

```text
sunharvest/
├── README.md                 # This file
├── docs/
│   ├── architecture.md
│   ├── er-diagram.png
│   └── assessment-report-outline.md
├── backend/                  # Spring Boot
│   ├── Dockerfile
│   ├── docker-compose.yml    # API + Postgres (+ Mosquitto optional)
│   └── src/main/java/...
├── mobile/                   # React Native
│   └── ...
├── firmware/                 # ESP32 / Wokwi
│   ├── diagram.json
│   ├── wokwi.toml
│   ├── src/main.cpp
│   └── secrets.h.example
└── infra/                    # Azure Bicep/Terraform (optional)
    └── ...
```

---

## Getting started

### Prerequisites

- Java 21+, Maven or Gradle
- Node 20+ (React Native)
- Docker & Docker Compose
- Azure subscription (IoT Hub + Container Apps + PostgreSQL)
- [Wokwi](https://wokwi.com/) account (free)
- NASA POWER: no key required; optional [api.nasa.gov](https://api.nasa.gov/) key for EPIC

### 1. Database and API (local)

```bash
cd backend
cp .env.example .env
docker compose up -d postgres
./mvnw spring-boot:run
```

Configure in `.env`:

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/sunharvest
POWER_API_BASE=https://power.larc.nasa.gov/api
IOT_HUB_CONNECTION_STRING=...   # optional until MQTT path
```

### 2. React Native (local)

```bash
cd mobile
npm install
cp .env.example .env
# EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api/v1  (Android emulator)
npm start
```

### 3. Firmware (Wokwi)

1. Open `firmware/` in Wokwi (import `diagram.json`).
2. Copy `secrets.h.example` → `secrets.h` (gitignored) with WiFi and device key.
3. Start simulation; enable **IoT Gateway** if using MQTT/HTTP to localhost.
4. Verify Serial output: voltage, current, power, published JSON.

### 4. End-to-end smoke test

1. `POST /api/v1/sites` with test coordinates.
2. Run Wokwi; confirm `POST /api/v1/telemetry` returns `201`.
3. Trigger `PowerSyncJob` or wait for scheduler.
4. `GET /api/v1/sites/{id}/dashboard?date=today` — non-empty series.
5. Simulate `fault on` in Serial → anomaly within evaluation window.

---

## Wokwi simulation guide

### diagram.json components

| Part              | Wokwi id (typical)               |
| ----------------- | -------------------------------- |
| MCU               | `esp32-devkit-v1`                |
| Energy monitor    | `wokwi-ina219`                   |
| Optional sun dial | `wokwi-potentiometer` on GPIO 34 |
| Status LED        | `wokwi-led` on GPIO 2            |

### Libraries

- `Adafruit INA219`
- `WiFi` (built-in)
- `PubSubClient` or Azure IoT SDK sample
- `ArduinoJson`

### Gateway

| Mode                                                        | Use                                      |
| ----------------------------------------------------------- | ---------------------------------------- |
| [Public Gateway](https://docs.wokwi.com/guides/esp32-wifi)  | Quick internet access                    |
| [Private Gateway](https://docs.wokwi.com/guides/esp32-wifi) | MQTT/HTTP to machine running Spring Boot |

### Firmware loop (pseudocode)

```cpp
void loop() {
  float powerW = readIna219OrSynthetic();
  accumulateWh(powerW, deltaT);
  if (dueForPublish()) {
    publishTelemetry(powerW, intervalWh);
    intervalWh = 0;
  }
  delay(1000);
}
```

---

## Azure deployment

| Resource                          | Purpose                                         |
| --------------------------------- | ----------------------------------------------- |
| **Azure Container Registry**      | Store API Docker image                          |
| **Azure Container Apps**          | Run Spring Boot (scale to zero optional)        |
| **Azure Database for PostgreSQL** | Production DB                                   |
| **Azure IoT Hub**                 | Device registry, MQTT, routing                  |
| **Azure Key Vault**               | Secrets (connection strings, optional NASA key) |

### Deployment steps (summary)

1. Build image: `docker build -t sunharvest-api ./backend`
2. Push to ACR: `az acr login` → `docker push`
3. Deploy Container App with env vars for DB and IoT Hub.
4. Register IoT device; paste connection string into `firmware/secrets.h`.
5. Configure message route: IoT Hub → Event Hub → Spring consumer **or** Azure Function → HTTP to API.

### docker-compose (local parity)

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: sunharvest
      POSTGRES_USER: sunharvest
      POSTGRES_PASSWORD: sunharvest
    ports:
      - "5432:5432"
  api:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/sunharvest
    depends_on:
      - postgres
```

---

## Testing

| Layer       | Approach                                                          |
| ----------- | ----------------------------------------------------------------- |
| Unit        | Expected kWh calculator, performance ratio, rule classifications  |
| Integration | Testcontainers PostgreSQL; mock WebClient for POWER JSON fixtures |
| IoT         | Wokwi Serial + HTTP telemetry; assert DB rows                     |
| Mobile      | React Native Testing Library — chart renders with mock API        |
| E2E         | Register site → publish telemetry → dashboard shows gap           |

### Test fixtures

Store sample POWER JSON responses under `backend/src/test/resources/power/`.

### Demo script (viva)

1. Show normal sine-curve generation (~90% of expected).
2. Turn potentiometer down → weather-like dip.
3. `fault on` → critical alert and € impact (if enabled).
4. Open Azure Portal IoT Hub → device messages flowing.

---

## Assessment alignment

Typical university requirements mapped to SunHarvest:

| Requirement             | How SunHarvest satisfies it                                     |
| ----------------------- | --------------------------------------------------------------- |
| React Native mobile app | Owner dashboard, alerts, site setup                             |
| Java backend            | Spring Boot REST + scheduled NASA sync                          |
| Database ≥ 3 entities   | User, Site, IrradianceForecast, GenerationReading, AnomalyAlert |
| API on Azure + Docker   | Container Apps + ACR + Dockerfile                               |
| IoT application         | ESP32 → Azure IoT Hub; developed/tested in Wokwi                |
| Public space API        | NASA POWER (primary); EPIC optional                             |

Suggested report sections: problem statement, ER diagram, sequence diagrams (telemetry + sync), API spec, limitations, live demo script.

---

## Limitations and disclaimers

1. **Spatial resolution** — NASA POWER is gridded (~50 km); not a substitute for on-roof pyranometers.
2. **Model simplicity** — Expected kWh uses empirical PR; no full PV physics simulation.
3. **Simulation** — Wokwi proves firmware and pipelines; calibration differs from field hardware.
4. **Not professional SCADA** — No grid codes, safety interlocks, or installer certification.
5. **Regulatory** — Does not replace qualified electrical inspection for faults.
6. **EPIC / clouds** — Continental context only when used.

Display short version in the mobile app About screen.

---

## References

- [NASA POWER Documentation](https://power.larc.nasa.gov/docs/services/api/)
- [NASA POWER API Tutorial](https://power.larc.nasa.gov/docs/tutorials/service-data-request/api/)
- [NASA Open APIs (api.nasa.gov)](https://api.nasa.gov/)
- [NASA EPIC API](https://epic.gsfc.nasa.gov/about/api)
- [Azure IoT Hub MQTT protocol](https://learn.microsoft.com/en-us/azure/iot-hub/iot-hub-devguide-mqtt)
- [Wokwi ESP32 WiFi Guide](https://docs.wokwi.com/guides/esp32-wifi)
- [Wokwi — Solar monitoring with INA219](https://wokwi.com/projects/452602189015182337)
- [Wokwi — ESP32 Azure IoT Hub sample](https://wokwi.com/projects/399259944277644289)
- [INA219 energy monitoring concepts](https://www.iotwithesp.com/projects/energy-monitor/)

---

## License

This project is intended for **educational / assessment** use. NASA POWER data are subject to [NASA data policies](https://power.larc.nasa.gov/docs/tutorials/power-data-policies/). Third-party libraries retain their respective licenses.
