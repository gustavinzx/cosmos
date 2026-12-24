import type { Metadata } from "next";
import { MovementSandbox } from "@/components/game/MovementSandbox";

export const metadata: Metadata = {
  title: "Sala de Testes de Movimento — QA interno",
  description:
    "Ambiente interno de regressão de física, rampas, degraus, Zero-G e resgate anti-void.",
  robots: { index: false, follow: false },
};

export default function TesteMovimentoPage() {
  return <MovementSandbox />;
}
