import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

export function useAsyncStorage<T>(key: string) {
  const [value, setValueState] = useState<T | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw: string | null) => {
        if (raw) {
          try {
            setValueState(JSON.parse(raw) as T);
          } catch {
            setValueState(null);
          }
        }
      })
      .finally(() => setLoaded(true));
  }, [key]);

  const setValue = useCallback(
    async (newValue: T | null) => {
      if (newValue === null) {
        await AsyncStorage.removeItem(key);
      } else {
        await AsyncStorage.setItem(key, JSON.stringify(newValue));
      }
      setValueState(newValue);
    },
    [key],
  );

  const removeValue = useCallback(async () => {
    await AsyncStorage.removeItem(key);
    setValueState(null);
  }, [key]);

  return { value, setValue, removeValue, loaded };
}
