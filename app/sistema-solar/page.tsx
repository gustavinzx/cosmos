import type { Metadata } from "next";
import { CosmosGameHub } from "@/components/game/CosmosGameHub";

export const metadata: Metadata = {
  title: "Cúpula · Sistema Solar Pilotável | Cosmos",
  description:
    "Pilote o foguete Cosmos ou inspecione o Sol, os 8 planetas, a Lua, o cinturão de asteroides e cometas com dados verificados da NASA.",
};

export default function SistemaSolarCupolaPage() {
  return <CosmosGameHub initialView="solar" />;
}
