import type { Metadata } from "next";
import { CosmosExplorerHub } from "@/components/explorer/CosmosExplorerHub";

export const metadata: Metadata = {
  title:
    "Explorar 3D — Sistema Solar, Camadas da Terra, Constelações e Astronauta",
  description:
    "Navegue pelo Sistema Solar em 3D, explore o corte das camadas internas da Terra, o mapa estelar de constelações e o Astronauta 3D em órbita.",
};

export default function ExplorarPage() {
  return <CosmosExplorerHub />;
}
