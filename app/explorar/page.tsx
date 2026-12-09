import type { Metadata } from "next";
import { CosmosExplorerHub } from "@/components/explorer/CosmosExplorerHub";

export const metadata: Metadata = {
  title: "Explorar o Espaço em 3D — Sistema Solar, Camadas e Constelações",
  description:
    "Simulador 3D interativo com o Sol clicável, planetas em alta resolução, corte de camadas internas e atmosféricas, constelações reais J2000 e astronauta 3D.",
};

export default function ExplorarPage() {
  return <CosmosExplorerHub />;
}
