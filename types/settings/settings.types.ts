import type { Control, FieldValues } from "react-hook-form";

export type FormField = {
  label: string;
  placeholder: string;
  description?: string;
  suffix?: string;
  keyboard?: "default" | "numeric";
};

export type NumberFieldGroupProps<T extends FieldValues> = {
  fields: Record<string, FormField>;
  control: Control<T>;
};
