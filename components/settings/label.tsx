import { Text } from "react-native";

export function Label({ children }: { children: string }) {
  return (
    <Text className="text-label-sm text-on-surface-variant font-sans-medium uppercase">
      {children}
    </Text>
  );
}
