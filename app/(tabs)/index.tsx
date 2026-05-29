import SunSpinner from "@/components/spinners/sun-spinner";
import { useWeather } from "@/hooks/weather/useWeather";
import type { WeatherDayData } from "@/types/weather/nasa-power.dto";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

function getWeatherLabel(data: WeatherDayData): string {
  if (data.humidity > 90) return "Chuva";
  if (data.solarIrradiance > 20) return "Ensolarado";
  if (data.solarIrradiance > 10) return "Parcialmente nublado";
  return "Nublado";
}

function formatDateShort(dateStr: string): string {
  const d = new Date(
    Number(dateStr.slice(0, 4)),
    Number(dateStr.slice(4, 6)) - 1,
    Number(dateStr.slice(6, 8)),
  );
  return d.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function FrostedPill({
  icon,
  value,
  unit,
  label,
}: {
  icon: string;
  value: number;
  unit: string;
  label: string;
}) {
  return (
    <View
      className="flex-1 items-center py-3 px-1 gap-y-1"
      style={styles.frostedPill}
    >
      <MaterialIcons
        // @ts-expect-error
        name={icon}
        size={18}
        color="rgba(255,255,255,0.85)"
      />
      <Text className="text-white text-heading-md font-sans-medium">
        {value.toFixed(1)}
        {unit}
      </Text>
      <Text className="text-white/60 text-label-sm font-sans-light">
        {label}
      </Text>
    </View>
  );
}

function InfoCard({
  title,
  value,
  unit,
  icon,
}: {
  title: string;
  value: string;
  unit: string;
  icon: string;
}) {
  return (
    <View
      className="bg-white rounded-2xl p-4 gap-y-2"
      style={styles.cardShadow}
    >
      <View className="flex-row items-center gap-x-2">
        <MaterialIcons
          // @ts-expect-error
          name={icon}
          size={18}
          color="#2d6a4f"
        />
        <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase">
          {title}
        </Text>
      </View>
      <View className="flex-row items-baseline gap-x-1">
        <Text className="text-display-md text-on-surface font-display">
          {value}
        </Text>
        <Text className="text-body-md text-on-surface-variant font-sans">
          {unit}
        </Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const { weather, location, loading, error, refresh } = useWeather();

  const weatherLabel = useMemo(
    () => (weather ? getWeatherLabel(weather) : ""),
    [weather],
  );

  return (
    <View className="flex-1">
      {/* Background */}
      <Image
        source={require("../../assets/home-bg.jpg")}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
      />
      <LinearGradient
        colors={["rgba(0,0,0,0.15)", "rgba(0,0,0,0.4)", "rgba(0,0,0,0.75)"]}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor="white"
          />
        }
      >
        {/* Top Bar */}
        <View className="pt-14 px-5 flex-row items-center justify-between">
          <View
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
          >
            <MaterialIcons name="settings" size={20} color="white" />
          </View>
          <View
            className="w-10 h-10 rounded-full items-center justify-center overflow-hidden"
            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
          >
            <MaterialIcons name="person" size={20} color="white" />
          </View>
        </View>

        {/* Greeting + Location */}
        <View className="mt-4 px-5 gap-y-1">
          <Text className="text-white text-body-lg font-sans-medium">
            Olá, Bom Dia
          </Text>
          <View className="flex-row items-center gap-x-1.5">
            <MaterialIcons name="location-on" size={14} color="white" />
            <Text className="text-white/90 text-body-sm font-sans">
              {location?.city ?? "Localizando..."}
            </Text>
          </View>
        </View>

        {/* Content */}
        {loading && !weather ? (
          <View className="flex-1 items-center justify-center py-20">
            <SunSpinner />
            <Text className="text-white/70 text-body-md font-sans-light mt-4">
              Carregando dados climáticos...
            </Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center py-20 px-8 gap-y-4">
            <MaterialIcons
              name="cloud-off"
              size={48}
              color="rgba(255,255,255,0.6)"
            />
            <Text className="text-white text-body-md text-center font-sans-medium">
              {error}
            </Text>
            <Text className="text-white/50 text-body-sm text-center font-sans-light">
              Puxe para baixo para tentar novamente
            </Text>
          </View>
        ) : weather ? (
          <>
            {/* Hero: Big Temp + Side Info */}
            <View className="mt-6 px-5 flex-row items-end justify-between">
              <View className="flex-row items-start">
                <Text className="text-white text-display-2xl font-display">
                  {Math.round(weather.temperature)}
                </Text>
                <Text className="text-white text-display-lg font-display mt-2">
                  °C
                </Text>
              </View>
              <View className="items-end gap-y-1 pb-1">
                <View className="flex-row items-center gap-x-1.5">
                  <MaterialIcons name="wb-sunny" size={14} color="white" />
                  <Text className="text-white text-body-sm font-sans-medium capitalize">
                    {weatherLabel}
                  </Text>
                </View>
                <Text className="text-white/70 text-body-sm font-sans-light">
                  {formatDateShort(weather.date)}
                </Text>
              </View>
            </View>

            {/* Frosted Pill Badges */}
            <View className="mt-6 mx-5 flex-row gap-x-2">
              <FrostedPill
                icon="wb-sunny"
                value={weather.solarIrradiance}
                unit=" MJ/m²"
                label="Irradiância"
              />
              <FrostedPill
                icon="air"
                value={weather.windSpeed}
                unit=" m/s"
                label="Vento"
              />
              <FrostedPill
                icon="water-drop"
                value={weather.humidity}
                unit="%"
                label="Umidade"
              />
            </View>

            {/* White Detail Cards */}
            <View className="mt-6 mx-5 gap-y-3">
              <View className="flex-row gap-x-3">
                <View className="flex-1">
                  <InfoCard
                    title="Temp. Máx"
                    value={Math.round(weather.tMax).toString()}
                    unit="°C"
                    icon="thermostat"
                  />
                </View>
                <View className="flex-1">
                  <InfoCard
                    title="Temp. Mín"
                    value={Math.round(weather.tMin).toString()}
                    unit="°C"
                    icon="ac-unit"
                  />
                </View>
              </View>

              <View className="flex-row gap-x-3">
                <View className="flex-1">
                  <InfoCard
                    title="Umidade do Ar"
                    value={Math.round(weather.humidity).toString()}
                    unit="%"
                    icon="opacity"
                  />
                </View>
                <View className="flex-1">
                  <InfoCard
                    title="Velocidade do Vento"
                    value={weather.windSpeed.toFixed(1)}
                    unit="m/s"
                    icon="air"
                  />
                </View>
              </View>

              <InfoCard
                title="Irradiância Solar"
                value={weather.solarIrradiance.toFixed(1)}
                unit="MJ/m²/dia"
                icon="wb-sunny"
              />

              <View className="mt-2 px-1">
                <Text className="text-white/40 text-body-sm font-sans-light text-center">
                  Dados via NASA POWER (~50 km resolução)
                </Text>
              </View>
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  frostedPill: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
});
