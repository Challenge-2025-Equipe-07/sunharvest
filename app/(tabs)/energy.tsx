import {
  EnergyDetailForecast,
  EnergyDetailHeader,
  EnergyDetailLastUpdated,
  EnergyDetailMainValue,
  EnergyDetailPerformance,
  EnergyDetailSettingsLink,
  EnergyDetailSolarGauge,
  EnergyDetailSufficiency,
  EnergyDetailView,
} from "@/components/energy/energy-detail-view";
import { SunSpinner } from "@/components/spinners/sun-spinner";
import { useDayNight } from "@/hooks/time/use-day-night";
import {
  EnergyDetailProvider,
  useEnergyDetail,
} from "@/providers/energy/energy-detail-provider";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import MaskedView from "@react-native-masked-view/masked-view";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function EnergyScreen() {
  return (
    <EnergyDetailProvider>
      <EnergyScreenContent />
    </EnergyDetailProvider>
  );
}

function EnergyScreenContent() {
  const { isNight } = useDayNight();
  const { weather, loading, error, refresh } = useEnergyDetail();

  return (
    <View className="flex-1 bg-background">
      <View className="h-100 rounded-b-xl overflow-hidden">
        <MaskedView
          className="flex-1"
          maskElement={
            <BlurView intensity={20} style={StyleSheet.absoluteFillObject} />
          }
        >
          <Image
            source={
              isNight
                ? require("../../assets/power-bg-night.png")
                : require("../../assets/power-bg-day.jpg")
            }
            className="w-full h-full"
            resizeMode="cover"
          />
          <LinearGradient
            colors={["rgba(0,0,0,0.5)", "rgba(0,0,0,0.1)"]}
            style={StyleSheet.absoluteFillObject}
          />
        </MaskedView>
        <View className="absolute top-0 left-0 right-0 pt-14 px-5 h-full">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-heading-lg text-white font-sans-bold">
                Energia Solar
              </Text>
              <Text className="text-body-sm text-white/70 font-sans-light">
                Irrigação e painéis fotovoltaicos
              </Text>
            </View>
            <Link href="/settings" asChild>
              <Pressable className="w-10 h-10 rounded-full items-center justify-center bg-white/25">
                <MaterialIcons name="settings" size={20} color="white" />
              </Pressable>
            </Link>
          </View>
          {weather && (
            <>
              <View className="mt-8">
                <EnergyDetailHeader />
              </View>
              <View className="mt-4">
                <EnergyDetailLastUpdated />
                <EnergyDetailMainValue />
              </View>
            </>
          )}
        </View>
      </View>

      <ScrollView
        className="flex-1 pt-8"
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor="#2d6a4f"
          />
        }
      >
        <View className="px-5 pb-22 gap-y-4 ">
          {loading && !weather ? (
            <View className="flex-1 items-center justify-center py-20">
              <SunSpinner />
              <Text className="text-on-surface-variant text-body-md font-sans-light mt-4">
                Carregando dados climáticos...
              </Text>
            </View>
          ) : error ? (
            <View className="flex-1 items-center justify-center py-20 px-8 gap-y-4">
              <MaterialIcons name="cloud-off" size={48} color="#a0a0a0" />
              <Text className="text-on-surface text-body-md text-center font-sans-medium">
                {error}
              </Text>
              <Text className="text-on-surface-variant text-body-sm text-center font-sans-light">
                Puxe para baixo para tentar novamente
              </Text>
            </View>
          ) : weather ? (
            <EnergyDetailView>
              <EnergyDetailSolarGauge />
              <EnergyDetailPerformance />
              <EnergyDetailSufficiency />
              <EnergyDetailForecast />
              <EnergyDetailSettingsLink />
            </EnergyDetailView>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
