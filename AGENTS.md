# SunHarvest — Agent Guidelines

## Tech Stack (Mobile)

- **Framework:** Expo (managed workflow)
- **Navigation:** Expo Router (file-based routing with tabs)
- **Styling:** [Uniwind](https://uniwind.dev/) (Tailwind CSS v4 for React Native)
- **Component variants:** `tailwind-variants` (`tv()`)
- **Storage:** AsyncStorage (pelo menos um uso obrigatório)
- **Language:** TypeScript (strict, **nunca usar `any`**)

---

## Technology Documentation

Every technology used in this project is listed below with its official documentation link. **Installations and configurations MUST ALWAYS follow the official documentation** — never guess commands, flags, or config options.

| Technology                       | Documentation                                                           |
| -------------------------------- | ----------------------------------------------------------------------- |
| Expo (SDK 54)                    | https://docs.expo.dev/                                                  |
| Expo Router v6                   | https://docs.expo.dev/router/introduction/                              |
| Uniwind (Tailwind CSS v4 for RN) | https://uniwind.dev/docs                                                |
| tailwind-variants                | https://www.tailwind-variants.org/docs/introduction                     |
| AsyncStorage                     | https://react-native-async-storage.github.io/async-storage/docs/install |
| Zod                              | https://zod.dev/                                                        |
| React Native 0.81                | https://reactnative.dev/docs/getting-started                            |
| React 19                         | https://react.dev/reference/react                                       |
| React Navigation 7               | https://reactnavigation.org/docs/getting-started                        |
| React Native Reanimated 4        | https://docs.swmansion.com/react-native-reanimated/docs/                |
| React Native Gesture Handler     | https://docs.swmansion.com/react-native-gesture-handler/docs/           |
| Expo Image                       | https://docs.expo.dev/versions/latest/sdk/image/                        |
| Expo Haptics                     | https://docs.expo.dev/versions/latest/sdk/haptics/                      |
| TypeScript 5.9                   | https://www.typescriptlang.org/docs/                                    |
| ESLint 9                         | https://eslint.org/docs/latest/                                         |

---

## Navigation Structure

Máximo **4 tabs**. Organização por módulos:

```
app/
├── (tabs)/
│   ├── _layout.tsx          # Tab layout (max 4 tabs)
│   ├── index.tsx            # Tab 1: Dashboard (irrigação + bomba)
│   ├── alerts.tsx           # Tab 2: Alertas
│   ├── farm/
│   │   ├── index.tsx        # Tab 3: Fazenda / configuração
│   │   └── [id].tsx         # Detalhe da fazenda (URL param)
│   └── settings.tsx         # Tab 4: Configurações
├── farm/
│   ├── create.tsx           # Criar fazenda
│   └── [id]/
│       ├── pump.tsx         # Detalhe da bomba (URL param)
│       └── irrigation.tsx   # Histórico irrigação (URL param)
└── _layout.tsx              # Root layout
```

---

## Project Structure

```
src/
├── app/                     # Expo Router pages (file-based)
├── components/
│   ├── ui/                  # Componentes base (Button, Card, Badge, etc.)
│   └── <module>/            # Componentes específicos do módulo
├── constants/
│   └── <module>/
│       └── <name>.ts        # Constantes por módulo
├── types/
│   └── <module>/
│       └── <name>.types.ts  # Tipos por módulo
├── hooks/
│   └── <module>/
│       └── use<Feature>.tsx # Hooks por módulo
├── providers/
│   └── <module>/
│       └── <Name>Provider.tsx
├── services/
│   └── <module>/
│       └── <name>.service.ts
├── utils/
│   └── <name>.ts
└── global.css               # Tailwind v4 theme (variáveis, @theme)
```

---

## Coding Rules

### Installations

- **SEMPRE seguir a documentação oficial** ao instalar ou configurar qualquer dependência
- Nunca adivinhar comandos, flags ou opções de configuração — consultar a tabela de documentação acima
- Usar os comandos `npx expo install` para pacotes compatíveis com Expo

### TypeScript

- **NUNCA usar `any`** — sempre tipar corretamente
- Usar `type` para tudo (objetos, unions, intersections) — **não usar `interface`**
- Generics quando aplicável
- **Zod apenas para DTOs** — validação de payloads de API (request/response). Para qualquer outro tipo, usar `type` puro
- Schemas Zod em `types/<module>/<name>.dto.ts` — exportar schema + tipo inferido (`z.infer<typeof schema>`)
- **TODOS os tipos devem estar em `types/<domain>/`**, incluindo props de componentes e de providers — nunca definir tipos inline ou localmente em arquivos de componentes/providers

### Constants

- **TODAS as constantes de domínio devem estar em `constants/<domain>/`** — incluindo storage keys, thresholds, configurações mágicas, strings repetidas
- Nunca definir `const STORAGE_KEY = "..."` ou `const THRESHOLD = 42` dentro de hooks, providers ou componentes
- **Valores mágicos** (números literais como `-15.78`, strings repetidas, etc.) devem ser extraídos para `constants/<domain>/` com nomes descritivos em UPPER_SNAKE_CASE
- Se um valor mágico é usado em múltiplos domínios, colocá-lo no `constants/` do domínio que mais naturalmente o possui (ex: coordenadas em `constants/weather/`) e importá-lo nos outros domínios

### Exports

- **SEMPRE usar named exports** (`export function ComponentName`) em componentes reutilizáveis
- **NUNCA usar `export default`** em `components/`, `hooks/`, `services/`, `types/`, `utils/`, `constants/`
- `export default` é permitido apenas em páginas do Expo Router (`app/`) por exigência do framework

### Expo Router

- **URL params** quando fizer sentido (ex: `farm/[id].tsx`, `alerts/[alertId].tsx`)
- Usar `useLocalSearchParams<>()` com tipo genérico
- Usar `Link` e `router.push()` com tipagem

### Error Handling

- **NUNCA silenciar erros com `catch { /* ignore */ }` — sempre usar `console.error`** com contexto descritivo
- Exemplo: `catch (err) { console.error("FarmScreen: falha ao carregar dados climáticos", err); }`
- Isso aplica-se a todos os blocos `try/catch`, chamadas de API, parsing de JSON, etc.

### AsyncStorage

- Usar pelo menos uma vez (ex: preferências do usuário, cache de última fazenda selecionada, onboarding flag)
- Acessar via hook dedicado em `hooks/storage/use-async-storage.tsx`

### Styling — Uniwind (Tailwind v4)

Variáveis e temas declarados com sintaxe Tailwind v4 no `global.css`:

```css
@import "uniwind";

@theme {
  --color-primary: oklch(0.55 0.15 145);
  --color-primary-foreground: oklch(0.98 0.01 145);
  --color-secondary: oklch(0.65 0.12 45);
  --color-destructive: oklch(0.55 0.2 25);
  --color-muted: oklch(0.75 0.02 250);
  --color-background: oklch(0.98 0.005 90);
  --color-foreground: oklch(0.15 0.02 250);
  --color-card: oklch(1 0 0);
  --color-border: oklch(0.85 0.01 250);

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;

  --spacing-page: 16px;
}
```

### Component Variants — `tailwind-variants`

Usar `tv()` para componentes com múltiplas variantes:

```tsx
import { tv } from "tailwind-variants";

const button = tv({
  base: "flex items-center justify-center rounded-md font-medium",
  variants: {
    intent: {
      primary: "bg-primary text-primary-foreground",
      secondary: "bg-secondary text-white",
      destructive: "bg-destructive text-white",
      ghost: "bg-transparent text-foreground",
    },
    size: {
      sm: "h-8 px-3 text-sm",
      md: "h-10 px-4 text-base",
      lg: "h-12 px-6 text-lg",
    },
  },
  defaultVariants: {
    intent: "primary",
    size: "md",
  },
});
```

---

## Modules

| Módulo       | Responsabilidade                                  |
| ------------ | ------------------------------------------------- |
| `dashboard`  | Visão geral: ETo, status bomba, próxima irrigação |
| `irrigation` | Cálculo ETo, recomendações, histórico             |
| `pump`       | Monitoramento bomba solar, diagnósticos           |
| `farm`       | CRUD de fazendas, configuração de cultura/solo    |
| `alerts`     | Listagem, detalhes, acknowledge de alertas        |
| `settings`   | Preferências do usuário, conexão dispositivo      |
| `storage`    | AsyncStorage helpers                              |

---

## File Naming

**Todos os arquivos usam kebab-case** — sem exceção:

- `components/`, `hooks/`, `services/`, `types/`, `utils/`, `constants/`, `providers/`
- Expo Router pages em `app/` também usam kebab-case
- Nunca usar PascalCase ou camelCase em nomes de arquivo

## Naming Conventions

| Item      | Padrão                           | Exemplo                                |
| --------- | -------------------------------- | -------------------------------------- |
| Hook      | `use<Feature>.tsx`               | `hooks/pump/use-pump-health.tsx`       |
| Type      | `<name>.types.ts`                | `types/irrigation/eto.types.ts`        |
| Constant  | `<name>.ts` (UPPER_SNAKE values) | `constants/irrigation/thresholds.ts`   |
| Provider  | `<name>-provider.tsx`            | `providers/farm/farm-provider.tsx`     |
| Service   | `<name>.service.ts`              | `services/pump/pump.service.ts`        |
| Component | `<name>.tsx` (kebab-case)        | `components/pump/pump-status-card.tsx` |
| Page      | kebab-case (Expo Router)         | `app/(tabs)/alerts.tsx`                |

---

## Summary

1. Expo + Expo Router (tabs, file-based, URL params)
2. Uniwind + Tailwind v4 (`@theme`, CSS variables, `oklch`)
3. `tailwind-variants` (`tv()`) para componentes
4. TypeScript strict — **zero `any`**
5. AsyncStorage obrigatório (min 1 uso)
6. Estrutura modular: `hooks/<module>/`, `types/<module>/`, `constants/<module>/`
