import { z } from "zod";

export const openMeteoForecastResponseSchema = z.object({
  daily: z.object({
    time: z.array(z.string()),
    shortwave_radiation_sum: z.array(z.number().nullable()),
  }),
});

export type OpenMeteoForecastResponse = z.infer<
  typeof openMeteoForecastResponseSchema
>;

export type SolarForecastDay = {
  date: string;
  irradiance: number;
};
