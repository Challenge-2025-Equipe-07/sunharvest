import { FrostedPill } from "@/components/home/FrostedPill";
import { InfoCard } from "@/components/home/InfoCard";
import SunSpinner from "@/components/spinners/sun-spinner";
import { useWeather } from "@/hooks/weather/useWeather";
import { formatDateShort } from "@/utils/date";
import { getWeatherLabel } from "@/utils/weather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { withUniwind } from "uniwind";

const StyledImage = withUniwind(Image);
const StyledLinearGradient = withUniwind(LinearGradient);

export default function HomeScreen() {
  const { weather, location, loading, error, refresh } = useWeather();

  const weatherLabel = useMemo(
    () => (weather ? getWeatherLabel(weather) : ""),
    [weather],
  );

  return (
    <View className="flex-1">
      <StyledImage
        source={require("../../assets/home-bg.jpg")}
        className="absolute inset-0"
        contentFit="cover"
      />
      <StyledLinearGradient
        colors={["rgba(0,0,0,0.30)", "rgba(0,0,0,0.4)", "rgba(0,0,0,0)"]}
        className="absolute inset-0"
      />

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor="white"
          />
        }
      >
        <View className="pb-8">
          <View className="pt-14 px-5 flex-row items-center justify-between">
            <View className="w-10 h-10 rounded-full items-center justify-center bg-white/15">
              <MaterialIcons name="settings" size={20} color="white" />
            </View>
            <View className="w-10 h-10 rounded-full items-center justify-center overflow-hidden bg-white/20">
              <MaterialIcons name="person" size={20} color="white" />
            </View>
          </View>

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
        </View>
      </ScrollView>
    </View>
  );
}
