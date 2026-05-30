import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { tv } from "tailwind-variants";
import { Text, View } from "react-native";

type CalloutIntent = "info" | "success" | "danger" | "alert";

type CalloutProps = {
  intent?: CalloutIntent;
  title: string;
  description?: string;
  children?: React.ReactNode;
};

const callout = tv({
  base: "rounded-xl p-4 gap-y-2 border",
  variants: {
    intent: {
      info: "bg-[#e3f2fd]/60 border-[#90caf9]",
      success: "bg-[#e8f5e9]/60 border-[#81c784]",
      danger: "bg-[#ffebee]/60 border-[#ef9a9a]",
      alert: "bg-[#fff8e1]/60 border-[#ffe082]",
    },
  },
  defaultVariants: {
    intent: "info",
  },
});

const iconConfig: Record<
  CalloutIntent,
  { name: React.ComponentProps<typeof MaterialIcons>["name"]; color: string }
> = {
  info: { name: "info", color: "#1976d2" },
  success: { name: "check-circle", color: "#2d6a4f" },
  danger: { name: "error", color: "#c62828" },
  alert: { name: "warning", color: "#f9a825" },
};

const titleColor: Record<CalloutIntent, string> = {
  info: "text-[#1565c0]",
  success: "text-[#1b5e20]",
  danger: "text-[#c62828]",
  alert: "text-[#f57f17]",
};

export function Callout({
  intent = "info",
  title,
  description,
  children,
}: CalloutProps) {
  const icon = iconConfig[intent];

  return (
    <View className={callout({ intent })}>
      <View className="flex-row items-center gap-x-2">
        <MaterialIcons name={icon.name} size={20} color={icon.color} />
        <Text className={`text-heading-md font-sans-medium ${titleColor[intent]}`}>
          {title}
        </Text>
      </View>
      {description && (
        <Text className="text-body-sm text-on-surface-variant font-sans-light pl-7">
          {description}
        </Text>
      )}
      {children && (
        <View className="pl-7 gap-y-1">
          {children}
        </View>
      )}
    </View>
  );
}
