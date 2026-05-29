---
name: SunHarvest Solarpunk
colors:
  primary: "#2d6a4f"
  secondary: "#95d5b2"
  tertiary: "#c7f464"
  surface: "#f8faf5"
  surface-variant: "#eef2e6"
  on-surface: "#1b2e20"
  on-surface-variant: "#4a5d4f"
  error: "#d64545"
  warning: "#e6a817"
  success: "#40916c"
  outline: "#d4ddd6"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
rounded:
  sm: 8px
  md: 14px
  lg: 20px
  xl: 28px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
---

# SunHarvest Design System

## Overview

A solarpunk-inspired IoT management interface for agricultural solar irrigation. The design emphasizes clarity of data, organic warmth through green tones, and a modern card-based layout optimized for outdoor readability on mobile devices. The aesthetic blends nature (lush greens, soft gradients) with technology (clean metrics, real-time data).

## Design Principles

1. **Glanceable** — Key metrics (ETo, pump status, soil moisture) must be readable in under 2 seconds in bright sunlight
2. **Organic + Technical** — Soft rounded shapes and nature-greens paired with precise data typography
3. **Progressive disclosure** — Dashboard shows status; tap to reveal detail
4. **Mobile-first** — Thumb-friendly tap targets (min 44px), bottom navigation, pull-to-refresh patterns

## Colors

- **Primary** (#2d6a4f): Deep forest green — navigation headers, active tab icons, key interactive elements, section titles
- **Secondary** (#95d5b2): Soft mint — card accents, progress bar fills, secondary badges, chart area fills
- **Tertiary** (#c7f464): Electric lime — primary CTA buttons, highlights on critical actions, active state glow
- **Surface** (#f8faf5): Off-white with warm green tint — page backgrounds, screen base
- **Surface-variant** (#eef2e6): Light sage — card backgrounds, input fields, grouped sections
- **On-surface** (#1b2e20): Near-black forest — primary text, headlines, key values
- **On-surface-variant** (#4a5d4f): Muted green-gray — secondary text, labels, descriptions
- **Error** (#d64545): Warm red — destructive actions, critical pump alerts, fault indicators
- **Warning** (#e6a817): Amber — low battery, approaching thresholds, "clean panel" notices
- **Success** (#40916c): Mid green — healthy status, "irrigating", pump operational
- **Outline** (#d4ddd6): Light border — card edges, dividers, input borders

## Typography

- **Display Large** (32px, bold): Hero metrics on dashboard — temperature, ETo value, large pump wattage
- **Headline Medium** (22px, semibold): Screen titles ("Your Farms"), section headers
- **Title Medium** (16px, semibold): Card titles, farm names, alert titles
- **Body Medium** (14px, regular): Descriptions, alert messages, recommendations
- **Body Small** (12px, regular): Timestamps, secondary metrics, disclaimers
- **Label Medium** (12px, medium): Badges, status pills, chip text, axis labels on charts

## Spacing & Layout

- **Page padding**: 16px horizontal
- **Card padding**: 16px internal
- **Card gap**: 12px between cards in a list
- **Section gap**: 24px between major sections
- **Tab bar height**: 64px (with safe area)
- **Bottom safe area**: respected on all screens

## Radius

- **sm (8px)**: Badges, status pills, small chips
- **md (14px)**: Input fields, small cards, buttons
- **lg (20px)**: Main content cards, modals
- **xl (28px)**: Hero cards, image containers, dashboard header card
- **full (9999px)**: Avatar, circular icons, FAB

## Components

### MetricCard
Large numerical display for key IoT readings. Used on dashboard for ETo, soil moisture percentage, pump wattage.
- Background: `surface-variant`
- Border-radius: `lg`
- Layout: icon top-left, large number center, label bottom
- Variants: `default`, `highlighted` (tertiary border-left accent), `alert` (error background tint)

### StatusBadge
Pill-shaped indicator for real-time states.
- Border-radius: `full`
- Variants: `success` (pump OK, irrigating), `warning` (panel dirty, low flow), `error` (fault, offline), `neutral` (idle, not-started)
- Text: `label-md`, uppercase

### FarmCard
Summary card for a farm/site in the list view. Shows name, location, key metrics, and status.
- Background: `surface-variant`
- Border-radius: `xl`
- Contains: farm image/icon, title, coordinate subtitle, 2-3 inline metrics, StatusBadge
- Tap navigates to farm detail (URL param `[id]`)

### AlertCard
Notification card for irrigation or pump alerts.
- Background: white with colored left-border (4px) based on severity
- Border-radius: `lg`
- Contains: icon, title, timestamp, description, acknowledge button
- Variants by severity: `critical` (error border), `warning` (warning border), `info` (secondary border)

### IrrigationRecommendation
Hero card on dashboard showing today's irrigation action.
- Background: gradient from `primary` to `secondary`
- Border-radius: `xl`
- White text: headline value ("Irrigue 22mm"), body explanation
- CTA button with `tertiary` background

### PumpStatusWidget
Compact live-status widget showing solar pump performance.
- Background: `surface-variant`
- Border-radius: `lg`
- Shows: current wattage (display-lg), expected vs actual bar, percentage badge
- Animated progress ring for pump efficiency ratio

### WeatherHeader
Dashboard top section showing current conditions from NASA data.
- Full-width, no border-radius (bleeds to edges)
- Background: subtle gradient `primary` → transparent
- White text over dark overlay: temperature, humidity, wind, solar radiation
- Location pin with farm name

### ChartCard
Container for time-series charts (irrigation history, pump performance, ETo trends).
- Background: white
- Border-radius: `lg`
- Contains: title, period selector chips, chart area, legend
- Chart colors: `primary` for expected, `tertiary` for actual, `secondary` for fill area

### BottomTabBar
4-tab navigation bar.
- Background: white with top border `outline`
- Active tab: `primary` icon + label
- Inactive tab: `on-surface-variant` icon, no label
- Icons: filled when active, outlined when inactive
- Tabs: Dashboard, Alerts, Farm, Settings

### Button
Primary action trigger.
- Border-radius: `md`
- Variants:
  - `primary`: `tertiary` background, `on-surface` text, bold — main CTAs
  - `secondary`: `surface-variant` background, `primary` text — secondary actions
  - `outline`: transparent background, `outline` border, `on-surface` text
  - `ghost`: no background, `primary` text — tertiary actions
  - `destructive`: `error` background, white text
- Sizes: `sm` (36px height), `md` (44px), `lg` (52px)

### InputField
Text/number input for farm configuration and settings.
- Background: `surface-variant`
- Border: 1px `outline`, focus: 2px `primary`
- Border-radius: `md`
- Label above (label-md), helper text below (body-sm)

### ProgressBar
Horizontal bar for thresholds and comparisons (expected vs actual, soil moisture level).
- Background track: `outline`
- Fill: `secondary` (normal), `tertiary` (exceeding), `error` (critical low)
- Border-radius: `full`
- Height: 8px

### SensorDataRow
Horizontal row displaying a sensor reading with icon, label, and value.
- Icon: 24px, tinted `primary`
- Label: `body-md`, `on-surface-variant`
- Value: `title-md`, `on-surface`, aligned right
- Divider below: 1px `outline`

## Iconography

- Style: Outlined, 24px default, 2px stroke
- Active/selected: Filled variant
- Color: inherits from context (`primary` for interactive, `on-surface-variant` for passive)
- Icon set: Lucide (consistent with React Native ecosystem)
- Key icons: Droplet (irrigation), Sun (solar/radiation), Gauge (pump), Leaf (farm/crop), Bell (alerts), Settings (gear)

## Elevation & Shadows

- **Level 0**: Cards on surface — no shadow, rely on background contrast
- **Level 1**: Floating elements (FAB, bottom sheet) — `0 2px 8px rgba(27,46,32,0.08)`
- **Level 2**: Modals, popovers — `0 4px 16px rgba(27,46,32,0.12)`

## Motion

- **Page transitions**: Shared element transitions for farm cards → detail
- **Data updates**: Fade-in (200ms ease-out) for new metric values
- **Pull-to-refresh**: Custom sun animation rotating
- **Tab switch**: Cross-fade (150ms)
- **Alerts**: Slide-in from right (250ms spring)

## Dark Mode (future consideration)

- Surface: #0f1f15
- Surface-variant: #1a2e22
- On-surface: #e8f0ea
- Primary remains: #2d6a4f (sufficient contrast on dark)
- Tertiary: #c7f464 (high visibility accent on dark)

## Do's and Don'ts

- Do use `tertiary` (lime) sparingly — only for the single most important CTA per screen
- Do use large display text for hero metrics — farmers glance at phones in bright sunlight
- Do maintain minimum 4.5:1 contrast ratio for all body text
- Do use status badges with both color AND icon — never color alone (outdoor visibility + accessibility)
- Don't mix sharp and rounded corners within the same card
- Don't use more than 2 font weights per screen (regular + semibold, or regular + bold)
- Don't place critical actions behind swipe gestures — always provide visible buttons
- Don't use pure white (#fff) as page background — use `surface` (#f8faf5) for reduced glare
- Don't show raw NASA data values — always translate to actionable recommendations
