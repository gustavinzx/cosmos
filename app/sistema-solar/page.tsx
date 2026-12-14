import type { Metadata } from "next";
import { NaveVerticalSliceExperience } from "@/components/nave/NaveVerticalSliceExperience";

export const metadata: Metadata = {
  title: "Cúpula · Sistema Solar | Cosmos",
  description:
    "Visão ilustrativa do Sol, Terra, Marte e Saturno na Cúpula da Nave Cosmos com dados verificados da NASA.",
};

export default function SistemaSolarCupolaPage() {
  return <NaveVerticalSliceExperience initialView="solar" />;
}
