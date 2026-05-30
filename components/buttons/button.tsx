import { Pressable, Text } from "react-native";
import { tv } from "tailwind-variants";

type ButtonVariant = "primary" | "secondary" | "tertiary";
type ButtonSize = "sm" | "md" | "lg";

const buttonVariants = tv({
  base: "flex items-center justify-center rounded-md font-medium",
  variants: {
    intent: {
      primary: "bg-tertiary text-on-surface",
      secondary: "bg-surface-variant text-primary",
      tertiary: "bg-transparent text-primary",
    },
    size: {
      sm: "h-9 px-3 text-body-sm",
      md: "h-11 px-4 text-body-md",
      lg: "h-[52px] px-6 text-heading-md",
    },
    disabled: {
      true: "opacity-50",
    },
  },
  defaultVariants: {
    intent: "primary",
    size: "md",
  },
});

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  className?: string;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  className,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={buttonVariants({ intent: variant, size, disabled, className })}
    >
      <Text
        className={`font-sans-bold ${
          variant === "tertiary"
            ? "text-primary"
            : variant === "secondary"
              ? "text-primary"
              : "text-on-surface"
        } ${size === "sm" ? "text-body-sm" : size === "lg" ? "text-heading-md" : "text-body-md"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
