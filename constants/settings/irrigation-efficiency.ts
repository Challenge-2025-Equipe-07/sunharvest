import type { ComponentProps } from "react";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

export type IrrigationMethod = {
  label: string;
  rangeLabel: string;
  icon: ComponentProps<typeof MaterialIcons>["name"];
};

export const IRRIGATION_METHODS: IrrigationMethod[] = [
  {
    label: "Gota a gota (drip)",
    rangeLabel: "85–95%",
    icon: "water-drop",
  },
  {
    label: "Aspersão central/pivô",
    rangeLabel: "75–85%",
    icon: "water",
  },
  {
    label: "Aspersão fixa",
    rangeLabel: "65–75%",
    icon: "shower",
  },
  {
    label: "Sulco ou superfície",
    rangeLabel: "50–65%",
    icon: "waves",
  },
];

export const EFFICIENCY_GUIDE_TITLE =
  "Como descobrir a eficiência do seu sistema?";

export const EFFICIENCY_GUIDE_CATCH_CAN_TITLE = "Teste prático: catch-can";

export const EFFICIENCY_GUIDE_CATCH_CAN_DESCRIPTION =
  "Para sistemas por aspersão, distribua copos ou latas em vários pontos do talhão durante uma irrigação. Meça o volume coletado em cada um. A eficiência é a relação entre o volume médio dos copos mais cheios e o volume médio geral.";

export const EFFICIENCY_GUIDE_TIP =
  "Consulte o laudo técnico do seu projeto de irrigação (valor 'Ea' ou 'DU').";
