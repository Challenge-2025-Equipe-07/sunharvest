import type { PlotConfig } from "@/types/irrigation/plot.types";

export type PlotListProps = {
  plots: PlotConfig[];
  onChange: (plots: PlotConfig[]) => void;
};
