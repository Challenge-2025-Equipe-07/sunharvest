import { SunSpinner } from "@/components/spinners/sun-spinner";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { zodResolver } from "@hookform/resolvers/zod";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { z } from "zod";
import { Button } from "../components/buttons/button";
import { InputText } from "../components/inputs/input-text";
import { useAsyncStorage } from "../hooks/storage/use-async-storage";

const loginSchema = z.object({
  email: z.string().min(1, "E-mail é obrigatório").email("E-mail inválido"),
  password: z
    .string()
    .min(1, "Senha é obrigatória")
    .min(8, "A senha deve ter pelo menos 8 caracteres"),
});

type LoginFormData = z.infer<typeof loginSchema>;

type RememberedUser = {
  email: string;
};

const REMEMBER_KEY = "@sunharvest:rememberedUser";

export default function LoginScreen() {
  const router = useRouter();
  const {
    value: rememberedUser,
    loaded,
    setValue: setRememberedUser,
  } = useAsyncStorage<RememberedUser>(REMEMBER_KEY);
  const [rememberMe, setRememberMe] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (loaded && rememberedUser) {
      router.replace("/(tabs)");
    }
  }, [loaded, rememberedUser, router]);

  const onSubmit = async (data: LoginFormData) => {
    if (rememberMe) {
      await setRememberedUser({ email: data.email });
    }
    router.replace("/(tabs)");
  };

  if (!loaded) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <Text className="text-body-md text-on-surface-variant">
          Carregando...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <View className="absolute inset-0 overflow-hidden">
        <Image
          source={require("../assets/login-bg.jpg")}
          resizeMode="cover"
          className="absolute -top-18 left-0 w-full h-[110%]"
        />
      </View>
      <LinearGradient
        colors={["transparent", "white"]}
        locations={[0.4, 0.6]}
        style={StyleSheet.absoluteFillObject}
      />
      <View className="absolute top-16 w-full items-center">
        <SunSpinner color="#2d6a4f" />
        <Text className="text-display-sm text-primary font-display text-center">
          SunHarvest
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "flex-end",
            paddingHorizontal: 24,
            paddingBottom: 40,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-y-6">
            <View className="gap-y-4">
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <InputText
                    label="E-mail"
                    placeholder="seu@email.com"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="email-address"
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <InputText
                    label="Senha"
                    placeholder="••••••••"
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    error={errors.password?.message}
                  />
                )}
              />
            </View>

            <Pressable
              onPress={() => setRememberMe((prev) => !prev)}
              className="flex-row items-center gap-x-2"
            >
              <View
                className={`h-5 w-5 rounded-sm items-center justify-center border ${
                  rememberMe
                    ? "bg-primary border-primary"
                    : "bg-transparent border-outline"
                }`}
              >
                {rememberMe && (
                  <MaterialIcons name="check" size={14} color="white" />
                )}
              </View>
              <Text className="text-body-md text-on-surface-variant font-sans">
                Lembrar de mim
              </Text>
            </Pressable>

            <Button
              label="Entrar"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              onPress={handleSubmit(onSubmit)}
            />

            <View className="flex-row items-center justify-center gap-x-1">
              <Text className="text-body-md text-on-surface-variant font-sans">
                Não tem conta?
              </Text>
              <Link href="/register" asChild>
                <Pressable>
                  <Text className="text-body-md text-primary font-sans-bold">
                    Cadastre-se
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
