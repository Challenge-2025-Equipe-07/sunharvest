import { z } from "zod";

export const nasaPowerDailyResponseSchema = z.object({
  properties: z.object({
    parameter: z.object({
      T2M: z.record(z.string(), z.coerce.number()),
      T2M_MAX: z.record(z.string(), z.coerce.number()),
      T2M_MIN: z.record(z.string(), z.coerce.number()),
      RH2M: z.record(z.string(), z.coerce.number()),
      WS2M: z.record(z.string(), z.coerce.number()),
      ALLSKY_SFC_SW_DWN: z.record(z.string(), z.coerce.number()),
    }),
  }),
  header: z
    .object({
      fill_value: z.number().optional(),
    })
    .optional(),
});

export type NasaPowerDailyResponse = z.infer<
  typeof nasaPowerDailyResponseSchema
>;

export type WeatherDayData = {
  date: string;
  temperature: number;
  tMax: number;
  tMin: number;
  solarIrradiance: number;
  windSpeed: number;
  humidity: number;
};

export type NasaCacheEntry = {
  data: NasaPowerDailyResponse;
  cachedAt: number;
  latitude: number;
  longitude: number;
};
