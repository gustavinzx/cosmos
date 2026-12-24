import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { SizeComparator } from "@/components/universe/SizeComparator";

export const metadata: Metadata = {
  title: "Comparador de Tamanhos Cósmicos",
  description:
    "Compare diâmetro, volume aproximado e tempo-luz entre objetos de 12 metros (ônibus escolar) até ~1,98 bilhão de km (VY Canis Majoris) com fontes NASA e ESA.",
};

export default function SizeComparatorPage() {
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
            Escala física · Diâmetro real · Tempo de travessia da luz
          </p>
          <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
            Comparador de Tamanhos
          </h1>
          <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
            Coloque lado a lado referências humanas, planetas e estrelas
            hipergigantes usando valores medidos e estimados com fonte oficial.
            Quando o menor astro cai abaixo de 1 pixel real, o painel sinaliza o
            ajuste.
          </p>
        </header>

        <SizeComparator />
      </Container>
    </div>
  );
}
