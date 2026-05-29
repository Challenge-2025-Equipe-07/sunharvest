import type { BlurTint } from "expo-blur";

type FadeTextProps = {
  inputs: string[];
  readonly wordDelay?: number;
  readonly duration?: number;
  readonly blurIntensity?: [number, number, number];
  readonly blurTint?: BlurTint;
  readonly scaleRange?: [number, number];
  readonly translateYRange?: [number, number];
  readonly opacityRange?: [number, number, number];
  readonly containerClassName?: string;
  readonly className?: string;
};

type AnimatedWordProps = {
  word: string;
  index: number;
  delay: number;
  duration: number;
  blurIntensity: [number, number, number];
  blurTint: BlurTint;
  scaleRange: [number, number];
  translateYRange: [number, number];
  opacityRange: [number, number, number];
  className?: string;
};

export type { AnimatedWordProps, FadeTextProps };
