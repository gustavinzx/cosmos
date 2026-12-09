import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { OrreryExplorer } from "@/components/orrery/OrreryExplorer";

export const metadata: Metadata = {
  title: "Orrery com data real e escala real | Cosmos",
  description:
    "Explore as posições heliocêntricas aproximadas dos planetas do Sistema Solar em qualquer data de 1800 a 2050, com efemérides NASA/JPL e modo de escala real.",
};

export default function OrreryPage() {
  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="py-10 sm:py-14 space-y-10">
        <ScaleNavigation current="sistema-solar" />

        <header className="flex flex-col gap-6 border-b border-cosmos-border pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-xs text-cosmos-text-subtle">
              01 · Sistema Solar · Efemérides keplerianas (NASA/JPL)
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-cosmos-text sm:text-5xl">
              Orrery em data real
            </h1>
            <p className="text-base leading-relaxed text-cosmos-text-muted">
              Posições planetárias calculadas para a data selecionada usando os
              elementos orbitais publicados pelo Jet Propulsion Laboratory (1800
              a 2050). Alterne entre escala didática, distâncias reais e
              tamanhos reais para observar o quanto o espaço interplanetário é
              vazio.
            </p>
          </div>

          <nav
            aria-label="Subseções do Sistema Solar"
            className="flex flex-wrap gap-2 font-mono text-xs"
          >
            <Link
              href="/universo"
              className="border border-cosmos-border px-3 py-1.5 text-cosmos-text-muted transition-colors hover:border-cosmos-text/40 hover:text-cosmos-text"
            >
              Catálogo do Sistema Solar
            </Link>
            <Link
              href="/universo/missoes"
              className="border border-cosmos-border px-3 py-1.5 text-cosmos-text-muted transition-colors hover:border-cosmos-text/40 hover:text-cosmos-text"
            >
              Missões em 3D
            </Link>
          </nav>
        </header>

        <OrreryExplorer initialIsoDate="2026-01-01" />
      </Container>
    </div>
  );
}
