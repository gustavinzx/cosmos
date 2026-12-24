import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { RocketBuilderStudio } from "@/components/rocket/RocketBuilderStudio";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Construa seu Foguete (Δv)",
  description:
    "Simulador didático de estágios, motores e orçamento de delta-v usando a equação de foguete de Tsiolkovsky com lançamento de teste e telemetria.",
};

export default function RocketBuilderPage() {
  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="space-y-8 py-8 sm:py-12">
        <div className="font-mono text-xs text-cosmos-text-muted">
          <Link
            href="/universo"
            className="inline-flex items-center gap-1 transition-colors hover:text-cosmos-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voltar ao Universo</span>
          </Link>
        </div>

        <header className="max-w-reading space-y-2">
          <p className="font-mono text-xs font-bold uppercase text-cosmos-cold">
            Equação de Tsiolkovsky · 1 a 3 estágios · Física 1D didática
          </p>
          <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
            Construa seu Foguete
          </h1>
          <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
            Combine motores, propelente, massa estrutural e carga útil para
            alcançar o orçamento de Δv de cada missão. Perdas típicas de
            gravidade e arrasto atmosférico já estão embutidas na meta didática.
          </p>
        </header>

        <RocketBuilderStudio />
      </Container>
    </div>
  );
}
