import { Text, TextInput, View } from "react-native";

type InputTextProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address";
  error?: string;
};

export default function InputText({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  error,
}: InputTextProps) {
  return (
    <View className="gap-y-1">
      <Text className="text-label-lg text-on-surface-variant">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#4a5d4f"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        className={`h-11 px-4 rounded-md bg-surface-variant text-body-md text-on-surface font-sans ${
          error ? "border-2 border-error" : "border border-outline"
        }`}
        style={{
          borderWidth: error ? 2 : 1,
          borderColor: error ? "#d64545" : "#d4ddd6",
        }}
      />
      {error ? (
        <Text className="text-body-sm text-error">{error}</Text>
      ) : null}
    </View>
  );
}
