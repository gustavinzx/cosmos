import type { Metadata } from "next";
import { CosmosExplorerHub } from "@/components/explorer/CosmosExplorerHub";

export const metadata: Metadata = {
  title: "Sistema Solar em 3D — Planetas, Constelações e Navegação Orbital",
  description:
    "Simulador 3D interativo com o Sol clicável, planetas em alta resolução, constelações reais J2000 e navegação orbital entre destinos do Cosmos.",
};

export default function ExplorarPage() {
  return <CosmosExplorerHub />;
}
