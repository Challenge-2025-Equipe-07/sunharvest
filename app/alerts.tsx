import { AlertCard } from "@/components/alerts/alert-card";
import { useAlertsContext } from "@/providers/alerts/alerts-provider";
import { type FilterKey } from "@/types/alerts/alert.types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { tv } from "tailwind-variants";

const filterChip = tv({
  base: "flex-row items-center gap-x-1 rounded-full px-2.5 py-1 h-8",
  variants: {
    filter: {
      lido: "",
      critical: "",
      warning: "",
      info: "",
    },
    active: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      filter: "lido",
      active: false,
      class: "bg-surface-variant text-on-surface-variant",
    },
    {
      filter: "lido",
      active: true,
      class: "bg-on-surface/10 text-on-surface border border-on-surface",
    },
    { filter: "critical", active: false, class: "bg-error/10 text-error" },
    {
      filter: "critical",
      active: true,
      class: "bg-error/20 text-error border border-error",
    },
    { filter: "warning", active: false, class: "bg-warning/10 text-warning" },
    {
      filter: "warning",
      active: true,
      class: "bg-warning/20 text-warning border border-warning",
    },
    { filter: "info", active: false, class: "bg-primary/10 text-primary" },
    {
      filter: "info",
      active: true,
      class: "bg-primary/20 text-primary border border-primary",
    },
  ],
});

export default function AlertsScreen() {
  const router = useRouter();
  const { alerts, loading, error, acknowledge, refresh } = useAlertsContext();
  const [activeFilter, setActiveFilter] = useState<FilterKey | null>(null);

  const filteredAlerts = useMemo(() => {
    if (!activeFilter) return alerts;
    switch (activeFilter) {
      case "lido":
        return alerts.filter((a) => a.acknowledged);
      case "critical":
        return alerts.filter((a) => a.severity === "critical");
      case "warning":
        return alerts.filter((a) => a.severity === "warning");
      case "info":
        return alerts.filter((a) => a.severity === "info");
    }
  }, [alerts, activeFilter]);

  const counts = useMemo(() => {
    return {
      lido: alerts.filter((a) => a.acknowledged).length,
      critical: alerts.filter((a) => a.severity === "critical").length,
      warning: alerts.filter((a) => a.severity === "warning").length,
      info: alerts.filter((a) => a.severity === "info").length,
    };
  }, [alerts]);

  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  const filters: { key: FilterKey; label: string }[] = [
    { key: "lido", label: "Lido" },
    { key: "critical", label: "Crítico" },
    { key: "warning", label: "Atenção" },
    { key: "info", label: "Info" },
  ];

  return (
    <View className="flex-1 bg-surface">
      <View className="pt-14 px-5 pb-2 flex-row items-center gap-x-3">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-surface-variant items-center justify-center"
        >
          <MaterialIcons name="arrow-back" size={20} color="#2d6a4f" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-heading-xl text-on-surface font-sans-medium">
            Alertas
          </Text>
          {unacknowledgedCount > 0 && (
            <Text className="text-body-sm text-on-surface-variant font-sans-light">
              {unacknowledgedCount}{" "}
              {unacknowledgedCount === 1 ? "não lido" : "não lidos"}
            </Text>
          )}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="px-5 py-4 max-h-16"
        contentContainerClassName="gap-x-2"
      >
        {filters.map((f) => {
          const isActive = activeFilter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setActiveFilter(isActive ? null : f.key)}
              className={filterChip({ filter: f.key, active: isActive })}
            >
              <Text className="text-label-lg font-sans-medium">{f.label}</Text>
              <Text className="text-label-lg font-sans-bold min-w-4 text-center">
                {counts[f.key]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        className="flex-1 px-5 pb-8"
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
      >
        <View className="gap-y-2.5">
          {error && (
            <View className="py-8 items-center gap-y-2">
              <MaterialIcons name="cloud-off" size={32} color="#a0a0a0" />
              <Text className="text-body-md text-on-surface-variant text-center font-sans-medium">
                {error}
              </Text>
            </View>
          )}

          {!loading && filteredAlerts.length === 0 && !error && (
            <View className="py-20 items-center gap-y-4">
              <MaterialIcons
                name="notifications-off"
                size={48}
                color="#a0a0a0"
              />
              <Text className="text-heading-lg text-on-surface-variant font-sans-medium">
                Nenhum alerta no momento
              </Text>
              <Text className="text-body-sm text-on-surface-variant font-sans-light text-center max-w-[70%]">
                {activeFilter
                  ? "Nenhum alerta corresponde ao filtro selecionado."
                  : "Quando houver anomalias na sua bomba ou clima, aparecerão aqui."}
              </Text>
            </View>
          )}

          {filteredAlerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onAcknowledge={acknowledge}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
