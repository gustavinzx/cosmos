import type { Metadata } from "next";
import { NaveVerticalSliceExperience } from "@/components/nave/NaveVerticalSliceExperience";

export const metadata: Metadata = {
  title: "Cosmos · Nave de Observação Espacial",
  description:
    "Explore a bordo da Nave Cosmos: caminhe pelo corredor em primeira pessoa até a estação Hoje no espaço e faça o salto de dobra para a Cúpula do Sistema Solar.",
};

export default function HomePage() {
  return (
    <NaveVerticalSliceExperience initialView="hall" initialStation="ponte" />
  );
}
