import { CtaButton } from "@/components/buttons/cta-button";
import { SunSpinner } from "@/components/spinners/sun-spinner";
import MaskedView from "@react-native-masked-view/masked-view";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";

export default function SplashScreen() {
  const router = useRouter();

  return (
    <View className="flex-1">
      <MaskedView
        className="flex-1"
        maskElement={
          <BlurView intensity={20} style={StyleSheet.absoluteFillObject} />
        }
      >
        <Image
          source={require("@/assets/main-bg.jpg")}
          className="size-full"
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "#1a1a1a"]}
          style={StyleSheet.absoluteFillObject}
        />
      </MaskedView>
      <View className="absolute top-16 w-full items-center">
        <SunSpinner />
      </View>
      <View className="absolute bottom-0 left-0 -translate-y-18 translate-x-6 max-w-[90%] overflow-hidden items-center gap-y-6">
        <Text className="text-white text-display-sm text-center">
          SunHarvest
        </Text>

        <Text className="text-white text-display-xl text-pretty text-center leading-13 font-sans-bold">
          Sol e chuva na palma da sua mão 🌱
        </Text>

        <CtaButton
          className="w-full"
          label="Começar"
          onPress={() => router.push("/login")}
        />
      </View>
    </View>
  );
}
