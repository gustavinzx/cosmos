import type { Metadata } from "next";
import { CosmosGameHub } from "@/components/game/CosmosGameHub";

export const metadata: Metadata = {
  title: "Cosmos · Observatório Espacial Interativo 3D",
  description:
    "Controle seu astronauta 3D com jetpack pelo Observatório Espacial em estilo desenho, explore 12 modelos oficiais da NASA, ative Gravidade Zero e pilote um foguete pelo Sistema Solar!",
};

export default function HomePage() {
  return <CosmosGameHub initialView="hall" initialStation="ponte" />;
}
