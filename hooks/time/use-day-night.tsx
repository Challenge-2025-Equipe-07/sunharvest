import { useMemo } from "react";

type DayNightResult = {
  isNight: boolean;
  greeting: string;
};

export function useDayNight(): DayNightResult {
  return useMemo(() => {
    const hour = new Date().getHours();
    const isNight = hour < 6 || hour >= 18;

    let greeting: string;
    if (hour < 12) {
      greeting = "Bom Dia";
    } else if (hour < 18) {
      greeting = "Boa Tarde";
    } else {
      greeting = "Boa Noite";
    }

    return { isNight, greeting };
  }, []);
}
