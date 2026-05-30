import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React, { memo, useCallback, useEffect, useState } from "react";
import {
  Keyboard,
  Platform,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Path,
  Stop,
  LinearGradient as SvgGradient,
} from "react-native-svg";
import {
  calculateTabPosition,
  processGradient,
  VIEWPORT_HEIGHT,
  VIEWPORT_WIDTH,
} from "./helper";
import type {
  BackgroundCurveProps,
  CurvedBottomTabsProps,
  CurvedTabBarNavigationProps,
  FloatingButtonComponentProps,
  Tab,
} from "./types";

function FloatingButtonComponent({
  icon,
  gradient,
  scale,
  badge,
}: FloatingButtonComponentProps) {
  const buttonSize = Math.round(VIEWPORT_HEIGHT * scale);

  return (
    <View className="items-center justify-center relative">
      <Svg width={buttonSize} height={buttonSize}>
        <Defs>
          <SvgGradient
            id="floatingButtonGradient"
            x1="0%"
            y1="25%"
            x2="80%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={gradient[0]} />
            <Stop offset="100%" stopColor={gradient[1]} />
          </SvgGradient>
        </Defs>
        <Circle
          cx={buttonSize / 2}
          cy={buttonSize / 2}
          r={buttonSize / 2.2}
          fill="url(#floatingButtonGradient)"
        />
      </Svg>
      <View
        className="absolute items-center justify-center"
        style={{ width: buttonSize, height: buttonSize }}
      >
        {icon}
      </View>
      {badge !== undefined && badge > 0 && (
        <View className="absolute -top-1.25 -right-2.5 bg-[#ff4444] rounded-[10px] min-w-5 h-5 items-center justify-center px-1">
          <Text className="text-white text-[10px] font-bold">
            {badge > 99 ? "99+" : badge.toString()}
          </Text>
        </View>
      )}
    </View>
  );
}

function BackgroundCurve({ position, gradient, height }: BackgroundCurveProps) {
  const screenWidth = Math.ceil(VIEWPORT_WIDTH * 100);
  const totalWidth = screenWidth * 3;
  const centerOffset = screenWidth;
  const origWidth = 394;
  const origHeight = 86;

  const curveWidth = screenWidth;
  const leftEdge = (133 / origWidth) * curveWidth;
  const rightEdge = (258 / origWidth) * curveWidth;
  const center = (197 / origWidth) * curveWidth;
  const notchHeight = (43.5 / origHeight) * height;
  const leftControl1 = (159.724 / origWidth) * curveWidth;
  const leftControl2 = (172.684 / origWidth) * curveWidth;
  const rightControl1 = (220.932 / origWidth) * curveWidth;
  const rightControl2 = (235.992 / origWidth) * curveWidth;

  const path = `
    M0 0
    L${centerOffset} 0
    C${centerOffset} 0 ${centerOffset + leftEdge * 0.8} 0 ${
      centerOffset + leftEdge
    } 0
    C${centerOffset + leftControl1} 0 ${
      centerOffset + leftControl2
    } ${notchHeight} ${centerOffset + center} ${notchHeight}
    C${centerOffset + rightControl1} ${notchHeight * 0.99} ${
      centerOffset + rightControl2
    } 0 ${centerOffset + rightEdge} 0
    C${centerOffset + rightEdge + (curveWidth - rightEdge) * 0.1} 0 ${
      centerOffset + curveWidth
    } 0 ${centerOffset + curveWidth} 0
    L${totalWidth} 0
    V${height}
    H0
    V0
    Z
  `;

  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateX: position.value }],
  }));

  return (
    <View className="overflow-hidden w-full">
      <Animated.View style={animatedStyle}>
        <Svg
          width={totalWidth}
          height={height}
          preserveAspectRatio="none"
          viewBox={`0 0 ${totalWidth} ${height}`}
          fill="none"
        >
          <Path d={path} fill="url(#curveGradient)" />
          <Defs>
            <SvgGradient
              id="curveGradient"
              x1={0}
              y1={height * 0.8}
              x2={totalWidth}
              y2={height * 0.8}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset={0.0576923} stopColor={gradient[0]} />
              <Stop offset={0.903846} stopColor={gradient[1]} />
            </SvgGradient>
          </Defs>
        </Svg>
      </Animated.View>
    </View>
  );
}

type TabItemProps = {
  tab: Tab;
  index: number;
  currentIndex: number;
  floatingAnimation: SharedValue<number>;
  buttonScale: number;
  processedGradient: readonly [string, string];
  labelColor: string;
  textSize: number;
  onPress: (index: number, tab: Tab) => void;
};

function TabItem({
  tab,
  index,
  currentIndex,
  floatingAnimation,
  buttonScale,
  processedGradient,
  labelColor,
  textSize,
  onPress,
}: TabItemProps) {
  const isActive = currentIndex === index;

  const handlePress = (): void => {
    onPress(index, tab);
  };

  const animatedTabStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateY: floatingAnimation.value }],
  }));

  const iosPadding = Platform.OS === "ios" ? "pb-1" : "";

  return (
    <Animated.View
      key={tab.id}
      className="flex-1 z-30"
      style={animatedTabStyle}
    >
      <TouchableOpacity
        onPress={handlePress}
        className={`items-center justify-center flex-1 ${iosPadding}`}
        activeOpacity={0.9}
      >
        {isActive ? (
          <FloatingButtonComponent
            icon={tab.icon}
            gradient={processedGradient}
            scale={buttonScale}
            badge={tab.badge}
          />
        ) : (
          <>
            <View className="relative">
              {tab.icon}
              {tab.badge !== undefined && tab.badge > 0 && (
                <View className="absolute -top-1.25 -right-2.5 bg-[#ff4444] rounded-[10px] min-w-5 h-5 items-center justify-center px-1">
                  <Text className="text-white text-[10px] font-bold">
                    {tab.badge > 99 ? "99+" : tab.badge.toString()}
                  </Text>
                </View>
              )}
            </View>
            <Text className="text-center mt-2.5 text-xs text-white">
              {tab.title}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

function CurvedBottomTabsCore({
  tabs,
  currentIndex,
  onPress,
  gradient,
  barHeight = 8,
  buttonScale = 6,
  labelColor = "#ffffff",
  textSize = 12,
  hideWhenKeyboardShown = false,
  animation = { damping: 12, stiffness: 120, mass: 0.5 },
}: CurvedBottomTabsProps) {
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const curvePosition = useSharedValue(0);
  const anim0 = useSharedValue(0);
  const anim1 = useSharedValue(0);
  const anim2 = useSharedValue(0);
  const anim3 = useSharedValue(0);
  const floatingAnimations = [anim0, anim1, anim2, anim3].slice(0, tabs.length);

  const processedGradient = processGradient(gradient);

  useEffect(() => {
    if (!hideWhenKeyboardShown) return;

    const showListener = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
    });
    const hideListener = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, [hideWhenKeyboardShown]);

  const animateToIndex = useCallback(
    (targetIndex: number): void => {
      const targetPosition = calculateTabPosition(targetIndex, tabs.length);

      curvePosition.value = withSpring(targetPosition, {
        damping: animation.damping,
        stiffness: animation.stiffness,
        mass: animation.mass,
      });

      floatingAnimations.forEach((anim, index) => {
        anim.value = withSpring(
          index === targetIndex ? -VIEWPORT_HEIGHT * 5.5 : 0,
          {
            damping: 10,
            stiffness: 100,
            mass: 0.5,
          },
        );
      });
    },
    [
      tabs.length,
      curvePosition,
      floatingAnimations,
      animation.damping,
      animation.stiffness,
      animation.mass,
    ],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      animateToIndex(currentIndex);
    }, 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    animateToIndex(currentIndex);
  }, [animateToIndex, currentIndex]);

  const computedHeight = Math.ceil(VIEWPORT_HEIGHT * barHeight);

  if (hideWhenKeyboardShown && keyboardVisible) {
    return null;
  }

  return (
    <View
      className="absolute bottom-0 self-center bg-transparent justify-between flex-row w-full"
      style={{ height: computedHeight }}
    >
      <View className="absolute bottom-0 z-20 w-full">
        <BackgroundCurve
          position={curvePosition}
          gradient={processedGradient}
          height={computedHeight}
        />
      </View>

      {tabs.map((tab, index) => (
        <TabItem
          key={tab.id}
          tab={tab}
          index={index}
          currentIndex={currentIndex}
          floatingAnimation={floatingAnimations[index]}
          buttonScale={buttonScale}
          processedGradient={processedGradient}
          labelColor={labelColor}
          textSize={textSize}
          onPress={onPress}
        />
      ))}
    </View>
  );
}

const CurvedBottomTabsComponent = (
  props: BottomTabBarProps & CurvedTabBarNavigationProps,
) => {
  const {
    state,
    descriptors,
    navigation,
    gradients = ["#121212", "#1A1A1A"],
    labelColor,
  } = props;

  const tabs: Tab[] = state.routes.map((route, index) => {
    const { options } = descriptors[route.key];
    const isActive = state.index === index;

    const rawLabel =
      typeof options.tabBarLabel === "string"
        ? options.tabBarLabel
        : options.title !== undefined
          ? options.title
          : route.name;

    const cleanLabel = rawLabel.replace(/\/index$/, "");

    return {
      id: route.key,
      title: cleanLabel,
      icon: options?.tabBarIcon
        ? options.tabBarIcon({
            focused: isActive,
            color: "#ffffff",
            size: 24,
          })
        : null,
      badge:
        typeof options.tabBarBadge === "number"
          ? options.tabBarBadge
          : undefined,
    };
  });

  const handlePress = (index: number, tab: Tab): void => {
    const route = state.routes[index];

    const event = navigation.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    });

    if (state.index !== index && !event.defaultPrevented) {
      navigation.navigate(route.name, route.params);
    }
  };

  return (
    <CurvedBottomTabsCore
      tabs={tabs}
      currentIndex={state.index}
      onPress={handlePress}
      gradient={gradients}
      labelColor={labelColor}
    />
  );
};

CurvedBottomTabsComponent.displayName = "CurvedBottomTabs";

export const CurvedBottomTabs = memo(CurvedBottomTabsComponent);
