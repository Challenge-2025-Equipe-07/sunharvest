import { Text, View } from "react-native";

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <View className="py-5 gap-y-4">
      <View className="gap-y-1">
        <Text className="text-heading-lg text-on-surface font-sans-medium">
          {title}
        </Text>
        {description && (
          <Text className="text-body-sm text-on-surface-variant font-sans-light">
            {description}
          </Text>
        )}
      </View>
      {children}
    </View>
  );
}
