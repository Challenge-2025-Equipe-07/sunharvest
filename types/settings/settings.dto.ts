import { z } from "zod";

export const settingsFormSchema = z.object({
  cropType: z.string(),
  soilType: z.string(),
  areaHectares: z.string(),
  irrigationEfficiency: z.string(),
  solarPanelCapacityW: z.string(),
  pumpPowerW: z.string(),
  altitudeMeters: z.string(),
});

export type SettingsFormData = z.infer<typeof settingsFormSchema>;
