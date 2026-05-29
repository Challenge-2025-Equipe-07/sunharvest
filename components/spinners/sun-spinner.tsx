import AntDesign from "@expo/vector-icons/AntDesign";
import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

type SunSpinnerProps = {
  className?: string;
  color?: string;
};

export default function SunSpinner({
  className,
  color = "white",
}: SunSpinnerProps) {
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
    <Animated.View style={spinStyle} className={className}>
      <AntDesign name="sun" size={32} color={color} />
    </Animated.View>
  );
}
