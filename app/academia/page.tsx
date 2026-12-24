import type { Metadata } from "next";
import { CosmosAcademyStandalone } from "@/components/study/CosmosAcademyStandalone";

export const metadata: Metadata = {
  title: "Academia Cosmos — Trilhas, Kahoot e Mini-Jogos",
  description:
    "Trilhas de estudo espacial, desafio diário com sequência, mini-jogos científicos, códice de descobertas e sala com amigos no Cosmos.",
};

export default function AcademiaPage() {
  return <CosmosAcademyStandalone />;
}
