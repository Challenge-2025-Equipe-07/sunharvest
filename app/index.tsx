import { FadeText } from "@/components/animated/fade-text";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaskedView from "@react-native-masked-view/masked-view";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const WORDS = [
  "Sun",
  "Harvest",
  "Sol",
  "e",
  "chuva",
  "na",
  "palma",
  "da",
  "sua",
  "mão",
  "🌱",
];

export default function SplashScreen() {
  const router = useRouter();

  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 5000, easing: Easing.linear }),
      -1,
      false,
    );
  }, []);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View className="flex-1">
      <MaskedView
        className="flex-1"
        maskElement={
          <BlurView intensity={20} style={StyleSheet.absoluteFillObject} />
        }
      >
        <Image
          source={require("../assets/main-bg.jpg")}
          className="size-full"
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "#1a1a1a"]}
          style={StyleSheet.absoluteFillObject}
        />
      </MaskedView>
      <View className="absolute top-16 w-full items-center">
        <Animated.View style={spinStyle}>
          <AntDesign name="sun" size={32} color="white" />
        </Animated.View>
      </View>
      <View className="absolute bottom-0 left-0 -translate-y-18 translate-x-6 max-w-[85%] overflow-hidden items-start gap-y-6">
        <Text className="text-white text-display-sm text-center">
          SunHarvest
        </Text>
        <FadeText
          inputs={WORDS}
          duration={3500}
          wordDelay={300}
          blurTint="extraLight"
          className="text-white text-display-xl text-left leading-13 font-sans-bold"
        />
        {/* <Text className="text-white text-display-xl text-left leading-13 font-sans-bold">
          Sol e chuva na palma da sua mão 🌱
        </Text> */}
      </View>
    </View>
  );
}
