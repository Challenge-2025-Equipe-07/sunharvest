import type { NumberFieldGroupProps } from "@/types/settings/settings.types";
import { Controller } from "react-hook-form";
import type { FieldValues, Path } from "react-hook-form";
import { Text, TextInput, View } from "react-native";
import { Label } from "./label";

export function NumberFieldGroup<T extends FieldValues>({
  fields,
  control,
}: NumberFieldGroupProps<T>) {
  return (
    <>
      {Object.entries(fields).map(([key, field]) => (
        <Controller
          key={key}
          control={control}
          name={key as Path<T>}
          render={({ field: { onChange, value } }) => (
            <View className="gap-y-1.5">
              <Label>{field.label}</Label>
              <View className="flex-row items-center bg-white rounded-xl border border-outline px-4">
                <TextInput
                  value={value ?? ""}
                  onChangeText={onChange}
                  placeholder={field.placeholder}
                  keyboardType={
                    field.keyboard === "numeric" ? "numeric" : "default"
                  }
                  className="flex-1 h-12 text-body-lg text-on-surface font-sans"
                  placeholderTextColor="#a0a0a0"
                />
                {field.suffix && (
                  <Text className="text-body-md text-on-surface-variant font-sans-light ml-2">
                    {field.suffix}
                  </Text>
                )}
              </View>
            </View>
          )}
        />
      ))}
    </>
  );
}
