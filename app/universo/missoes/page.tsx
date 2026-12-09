import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { MissionsExplorer } from "@/components/missions/MissionsExplorer";
import { getUniverseObjectsByType } from "@/lib/universe";

export const metadata: Metadata = {
  title: "Missões espaciais em 3D | Cosmos",
  description:
    "Inspecione modelos 3D oficiais (GLB) de missões históricas e ativas da NASA, com carregamento sob demanda, fatos verificados e atribuição completa.",
};

export default function MissoesPage() {
  const missions = getUniverseObjectsByType("mission");

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="py-10 sm:py-14 space-y-10">
        <ScaleNavigation current="sistema-solar" />

        <header className="flex flex-col gap-6 border-b border-cosmos-border pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-xs text-cosmos-text-subtle">
              01 · Exploração robótica e tripulada · Modelos 3D NASA Science
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-cosmos-text sm:text-5xl">
              Missões em 3D
            </h1>
            <p className="text-base leading-relaxed text-cosmos-text-muted">
              Acervo curado de espaçonaves e observatórios com modelos GLB leves
              (até 2 MB) publicados pela NASA. Cada ficha reúne objetivo, datas,
              fatos com fontes oficiais e visualização interativa sob demanda —
              sem uso de insígnias da agência nem sugestão de endosso.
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
              href="/universo/orrery"
              className="border border-cosmos-border px-3 py-1.5 text-cosmos-text-muted transition-colors hover:border-cosmos-text/40 hover:text-cosmos-text"
            >
              Orrery em data real
            </Link>
          </nav>
        </header>

        <MissionsExplorer missions={missions} />
      </Container>
    </div>
  );
}
