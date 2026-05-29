import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { tv } from "tailwind-variants";

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

const ctaButton = tv({
  base: "mt-2 w-fit",
});

type CtaButtonProps = {
  label: string;
  onPress: () => void;
  className?: string;
};

export default function CtaButton({
  label,
  onPress,
  className,
}: CtaButtonProps) {
  const neonProgress = useSharedValue(0);

  useEffect(() => {
    neonProgress.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, []);

  const gradient1Style = useAnimatedStyle(() => ({
    opacity: 1 - neonProgress.value,
  }));

  const gradient2Style = useAnimatedStyle(() => ({
    opacity: neonProgress.value,
  }));

  return (
    <Pressable onPress={onPress} className={ctaButton({ className })}>
      <View className="relative h-14 rounded-2xl overflow-hidden">
        <AnimatedLinearGradient
          colors={["#d4f774", "#b8e060"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[StyleSheet.absoluteFillObject, gradient1Style]}
        />
        <AnimatedLinearGradient
          colors={["#b8e060", "#d4f774"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[StyleSheet.absoluteFillObject, gradient2Style]}
        />
        <LinearGradient
          colors={[
            "rgba(255,255,255,0.5)",
            "rgba(255,255,255,0)",
            "rgba(255,255,255,0)",
          ]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View
          className="absolute inset-1 rounded-xl"
          style={{
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.4)",
          }}
        />
        <View className="absolute inset-0 items-center justify-center">
          <Text className="text-black text-heading-lg font-sans-bold tracking-wide">
            {label}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
