import type { ViewStyle } from "react-native";
import type { SharedValue } from "react-native-reanimated";

type Tab = {
  id: string;
  title: string;
  icon: React.ReactNode;
  badge?: number;
};

type AnimationConfig = {
  readonly damping: number;
  readonly stiffness: number;
  readonly mass?: number;
};

type ShadowStyle = Pick<
  ViewStyle,
  | "shadowColor"
  | "shadowOffset"
  | "shadowOpacity"
  | "shadowRadius"
  | "elevation"
>;

type CurvedBottomTabsProps = {
  tabs: Tab[];
  currentIndex: number;
  onPress: (index: number, tab: Tab) => void;

  readonly gradient?: string[];
  readonly barHeight?: number;
  readonly buttonScale?: number;
  readonly labelColor?: string;
  readonly textSize?: number;
  readonly hideWhenKeyboardShown?: boolean;
  readonly animation?: AnimationConfig;
};

type FloatingButtonComponentProps = {
  icon: React.ReactNode;
  readonly gradient: readonly [string, string];
  scale: number;
  badge?: number;
};

type BackgroundCurveProps = {
  position: SharedValue<number>;
  gradient: readonly [string, string];
  height: number;
};

type GradientTuple = readonly [string, string];

type CurvedTabBarNavigationProps = {
  gradients?: string[];
  labelColor?: string;
};

export type {
  AnimationConfig,
  BackgroundCurveProps,
  CurvedBottomTabsProps,
  CurvedTabBarNavigationProps,
  FloatingButtonComponentProps,
  GradientTuple,
  ShadowStyle,
  Tab,
};
