import type {
  BottomSheetMethods,
  BottomSheetProps,
} from "@/types/ui/bottom-sheet.types";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import { Pressable, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const SPRING_CONFIG = {
  damping: 50,
  stiffness: 120,
};

const CLOSE_VELOCITY_THRESHOLD = 500;
const CLOSE_DRAG_THRESHOLD = 0.25;

function parseSnapPoint(point: string, screenHeight: number): number {
  "worklet";
  if (point.endsWith("%")) {
    const pct = Number(point.replace("%", "")) / 100;
    return screenHeight * pct;
  }
  return Number(point);
}

export const BottomSheet = forwardRef<BottomSheetMethods, BottomSheetProps>(
  function BottomSheet({ children, snapPoints = ["50%"], onClose }, ref) {
    const { height: screenHeight } = useWindowDimensions();

    const snapHeights = useMemo(
      () => snapPoints.map((p) => parseSnapPoint(p, screenHeight)),
      [snapPoints, screenHeight],
    );

    const maxSnap = Math.max(...snapHeights);
    const maxSnapHeight = screenHeight;

    const [open, setOpen] = useState(false);
    const translateY = useSharedValue(screenHeight);

    const expand = useCallback(() => {
      runOnJS(setOpen)(true);
      const target = maxSnapHeight - maxSnap;
      translateY.value = withSpring(target, SPRING_CONFIG);
    }, [translateY, maxSnapHeight, maxSnap]);

    const close = useCallback(() => {
      translateY.value = withSpring(maxSnapHeight, SPRING_CONFIG, () => {
        runOnJS(setOpen)(false);
        if (onClose) {
          runOnJS(onClose)();
        }
      });
    }, [translateY, maxSnapHeight, onClose]);

    useImperativeHandle(ref, () => ({ expand, close }), [expand, close]);

    const panGesture = useMemo(
      () =>
        Gesture.Pan()
          .onBegin(() => {})
          .onUpdate((event) => {
            if (!open) return;
            const target = maxSnapHeight - maxSnap + event.translationY;
            translateY.value = Math.max(target, maxSnapHeight - maxSnap);
          })
          .onEnd((event) => {
            if (!open) return;
            const currentSnapY = maxSnapHeight - maxSnap;
            const draggedDistance = event.translationY;
            const shouldClose =
              draggedDistance > CLOSE_DRAG_THRESHOLD * maxSnap ||
              event.velocityY > CLOSE_VELOCITY_THRESHOLD;

            if (shouldClose) {
              translateY.value = withSpring(
                maxSnapHeight,
                SPRING_CONFIG,
                () => {
                  runOnJS(setOpen)(false);
                  if (onClose) {
                    runOnJS(onClose)();
                  }
                },
              );
            } else {
              translateY.value = withSpring(currentSnapY, SPRING_CONFIG);
            }
          }),
      [open, translateY, maxSnapHeight, maxSnap, onClose],
    );

    const sheetStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
    }));

    const backdropStyle = useAnimatedStyle(() => {
      const opacity = interpolate(
        translateY.value,
        [maxSnapHeight - maxSnap, maxSnapHeight],
        [0.5, 0],
        Extrapolation.CLAMP,
      );
      return { opacity };
    });

    return (
      <Animated.View
        className="absolute inset-0"
        pointerEvents={open ? "box-none" : "none"}
      >
        <Pressable
          onPress={close}
          className="absolute inset-0"
          pointerEvents={open ? "auto" : "none"}
        >
          <Animated.View
            className="absolute inset-0 bg-black"
            style={backdropStyle}
          />
        </Pressable>
        <GestureDetector gesture={panGesture}>
          <Animated.View
            className="absolute left-0 right-0 bottom-0 bg-surface rounded-t-3xl overflow-hidden"
            style={[{ height: maxSnap }, sheetStyle]}
            pointerEvents="auto"
          >
            <View className="items-center pt-3 pb-1">
              <View className="w-10 h-1 bg-outline rounded-full" />
            </View>
            <View className="flex-1">{children}</View>
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    );
  },
);
