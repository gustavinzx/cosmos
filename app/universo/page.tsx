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
    tag: "4 modos 3D",
    title: "Explorador 3D Completo",
    description:
      "Sistema Solar com Sol clicável, corte de camadas internas 3D, constelações reais e astronauta oficial da NASA.",
    image: "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    alt: "Sistemas planetários em visualização espacial (NASA/JPL)",
    featured: true,
  },
  {
    href: "/universo/galaxias",
    tag: "0,16 a 65 M al",
    title: "Galáxias e Grupo Local",
    description:
      "Via Láctea, Andrômeda, M51 e mais 9 galáxias com imagens reais NASA/Hubble e diagrama de distâncias.",
    image:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
    alt: "Região de formação estelar capturada pelo Telescópio Espacial Hubble (NASA/ESA)",
    featured: false,
  },
  {
    href: "/universo/orrery",
    tag: "NASA / JPL",
    title: "Orrery em Data Real",
    description:
      "Posições planetárias de 1800 a 2050, modo distâncias e tamanhos reais e régua de tempo-luz.",
    image: "https://images-assets.nasa.gov/image/PIA19824/PIA19824~medium.jpg",
    alt: "Conceito planetário iluminado por sua estrela hospedeira (NASA/JPL)",
    featured: false,
  },
  {
    href: "/universo/missoes",
    tag: "7 modelos GLB",
    title: "Missões Espaciais em 3D",
    description:
      "Naves e observatórios oficiais da NASA carregados sob demanda com fichas científicas verificadas.",
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
    alt: "Modelo 3D da Parker Solar Probe (NASA)",
    featured: false,
  },
  {
    href: "/universo/vizinhanca",
    tag: "10 a 2 000 al",
    title: "Vizinhança Estelar 3D",
    description:
      "Estrelas hospedeiras de exoplanetas em coordenadas ICRS reais com anéis de distância.",
    image: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
    alt: "Campo estelar profundo registrado pela NASA",
    featured: false,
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
      <Container as="section" className="space-y-10 py-10 sm:py-14">
        <header className="max-w-3xl space-y-3.5">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-cosmos-cyan">
            {stats.totalObjects} objetos catalogados · {stats.totalFacts} fatos
            com fonte oficial
          </p>
          <h1 className="font-display text-4xl leading-[1.08] font-normal tracking-[0.02em] text-white sm:text-5xl">
            Universo e Enciclopédia Espacial
          </h1>
          <div aria-hidden="true" className="h-[2px] w-11 bg-cosmos-cyan" />
          <p className="pt-1 text-base leading-relaxed text-cosmos-text-muted">
            Aprenda sobre o cosmos em detalhes: navegue pelas escalas do
            universo, abra nossos laboratórios 3D ou consulte as fichas
            científicas verificadas.
          </p>
        </header>

        <ScaleNavigation current="sistema-solar" />

        {/* Vitrine fotográfica dos laboratórios espaciais */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {UNIVERSE_MODULES.map((mod, idx) => (
            <Link
              key={mod.href}
              href={mod.href}
              className={`cosmos-glass group flex flex-col overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:border-cosmos-sky/45 ${
                idx < 2 ? "lg:col-span-3" : "lg:col-span-2"
              }`}
            >
              <div
                className={`relative w-full overflow-hidden bg-cosmos-bg-alt ${
                  idx < 2 ? "h-48" : "h-36"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mod.image}
                  alt={mod.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-cosmos-surface via-cosmos-surface/20 to-transparent"
                />
                <span className="absolute top-3 right-3 rounded-full border border-cosmos-border bg-cosmos-bg/80 px-2.5 py-0.5 font-mono text-[10px] text-cosmos-cyan backdrop-blur-md">
                  {mod.tag}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-semibold text-cosmos-text transition-colors group-hover:text-cosmos-sky">
                    {mod.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-cosmos-text-muted sm:text-sm">
                    {mod.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-cosmos-sky transition-transform group-hover:translate-x-1">
                  Explorar →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Catálogo pesquisável do Sistema Solar */}
        <section
          aria-labelledby="catalogo-solar-heading"
          className="cosmos-glass space-y-6 rounded-card p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-xs text-cosmos-cyan">
              Enciclopédia do Sistema Solar
            </p>
            <h2
              id="catalogo-solar-heading"
              className="font-display text-2xl font-semibold text-cosmos-text"
            >
              Fichas verificadas ({solarObjects.length} corpos e regiões)
            </h2>
          </div>

          <UniverseIndex objects={solarObjects} parentNames={parentNames} />
        </section>
      </Container>
    </div>
  );
}
