import { Text, View } from "react-native";

export function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="bg-white rounded-2xl p-5 gap-y-4 shadow-sm">
      <Text className="text-heading-lg text-on-surface font-sans-medium">
        {title}
      </Text>
      {children}
    </View>
  );
}
