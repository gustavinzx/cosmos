import type { Metadata } from "next";
import { UniverseMap2DConsole } from "@/components/universe/UniverseMap2DConsole";

export const metadata: Metadata = {
  title: "Mapa Galáctico 2D — Do Sistema Solar ao Universo Observável",
  description:
    "Mapa 2D interativo com zoom semântico em 7 escalas, régua em anos-luz, viagem simulada, imagens reais da NASA/Hubble/Webb e lista acessível.",
};

export default function MapaUniversoPage() {
  return <UniverseMap2DConsole />;
}
