import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { UniverseIndex } from "@/components/universe/UniverseIndex";
import { getAllUniverseObjects, getUniverseStats } from "@/lib/universe";

export const metadata: Metadata = {
  title: "Universo — Base de conhecimento, escalas e exploração",
  description:
    "Índice organizado do Sistema Solar, simulador 3D com camadas e constelações, mapa estelar 3D, galáxias, Orrery com data real e missões espaciais da NASA.",
};

const UNIVERSE_MODULES = [
  {
    href: "/explorar",
    tag: "Destaque · 4 modos 3D",
    title: "Explorador 3D Completo",
    description:
      "Sistema Solar com Sol clicável, corte de camadas internas 3D dos planetas, constelações reais e astronauta 3D.",
  },
  {
    href: "/universo/orrery",
    tag: "Efemérides NASA/JPL",
    title: "Orrery em Data Real",
    description:
      "Posições planetárias de 1800 a 2050, modo distâncias e tamanhos reais e régua de tempo-luz.",
  },
  {
    href: "/universo/missoes",
    tag: "Modelos GLB NASA",
    title: "Missões Espaciais em 3D",
    description:
      "7 naves e observatórios oficiais da NASA carregados sob demanda com fichas verificadas.",
  },
  {
    href: "/universo/vizinhanca",
    tag: "10 a 2 000 anos-luz",
    title: "Vizinhança Estelar 3D",
    description:
      "Estrelas hospedeiras de exoplanetas em coordenadas ICRS reais com anéis de distância.",
  },
  {
    href: "/universo/galaxias",
    tag: "0,16 a 61 M anos-luz",
    title: "Galáxias & Grupo Local",
    description:
      "Via Láctea, Andrômeda, M51 e mais 9 galáxias com imagens reais NASA/Hubble e diagrama de distâncias.",
  },
] as const;

export default function UniversePage() {
  const allObjects = getAllUniverseObjects();
  const solarObjects = allObjects.filter(
    (o) =>
      o.type !== "galaxy" &&
      o.type !== "exoplanet-system" &&
      o.type !== "mission"
  );
  const stats = getUniverseStats();

  const parentNames: Record<string, string> = {};
  for (const obj of allObjects) {
    parentNames[obj.id] = obj.namePt;
  }

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="space-y-12 py-10 sm:py-14">
        <ScaleNavigation current="sistema-solar" />

        {/* Cabeçalho limpo e organizado */}
        <header className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2.5 rounded-control border border-cosmos-cyan/35 bg-cosmos-surface/75 px-3 py-1 font-mono text-[11px] text-cosmos-cyan">
            <span>BASE VERIFICADA DO UNIVERSO</span>
            <span className="text-cosmos-border-strong">·</span>
            <span>
              {stats.totalObjects} objetos · {stats.totalFacts} fatos com fonte
            </span>
          </div>
          <h1 className="font-display text-3xl leading-[1.06] font-bold tracking-[-0.03em] text-cosmos-text sm:text-5xl">
            Universo & Enciclopédia Espacial
          </h1>
          <p className="text-base leading-relaxed text-cosmos-text-muted">
            Escolha um laboratório 3D interativo abaixo ou pesquise diretamente
            nas fichas científicas verificadas do Sistema Solar (NASA, ESA e
            JPL).
          </p>
        </header>

        {/* Grade organizada dos laboratórios 3D */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {UNIVERSE_MODULES.map((mod, idx) => (
            <Link
              key={mod.href}
              href={mod.href}
              className={`group flex flex-col justify-between rounded-card border p-5 transition-all duration-200 hover:-translate-y-0.5 ${
                idx === 0
                  ? "border-cosmos-cyan/50 bg-cosmos-elevated/85 hover:border-cosmos-cyan sm:col-span-2 lg:col-span-1"
                  : "border-cosmos-border bg-cosmos-surface/75 hover:border-cosmos-cyan/50 hover:bg-cosmos-elevated/75"
              }`}
            >
              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                  {mod.tag}
                </p>
                <h2 className="font-display text-lg font-semibold text-cosmos-text transition-colors group-hover:text-cosmos-cyan">
                  {mod.title}
                </h2>
                <p className="text-xs leading-relaxed text-cosmos-text-muted">
                  {mod.description}
                </p>
              </div>
              <span className="mt-4 font-mono text-[11px] text-cosmos-accent">
                Explorar →
              </span>
            </Link>
          ))}
        </div>

        {/* Enciclopédia pesquisável do Sistema Solar */}
        <div className="border-t border-cosmos-border pt-10">
          <div className="mb-6">
            <p className="font-mono text-xs text-cosmos-text-subtle">
              CATÁLOGO COMPLETO DO SISTEMA SOLAR
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-cosmos-text">
              Sol, planetas, luas e regiões
            </h2>
          </div>
          <UniverseIndex objects={solarObjects} parentNames={parentNames} />
        </div>
      </Container>
    </div>
  );
}
