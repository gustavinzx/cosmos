import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container } from "@/components/ui";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { UniverseIndex } from "@/components/universe/UniverseIndex";
import { getAllUniverseObjects, getUniverseStats } from "@/lib/universe";

export const metadata: Metadata = {
  title: "Universo — Base de conhecimento, exoplanetas, galáxias e missões",
  description:
    "Índice do Sistema Solar, catálogo de exoplanetas confirmados, mapa estelar 3D, galáxias, Orrery com data real e missões espaciais da NASA.",
};

const UNIVERSE_MODULES = [
  {
    href: "/exoplanetas",
    tag: "Conceito artístico",
    title: "Exoplanetas confirmados",
    description:
      "Mais de cinco mil mundos fora do Sistema Solar com filtros científicos e esferas 3D procedurais.",
    image: "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    alt: "Conceito artístico oficial do sistema TRAPPIST-1 (NASA/JPL-Caltech)",
    credit: "NASA / JPL-Caltech",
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
    credit: "NASA / ESA Hubble",
  },
  {
    href: "/universo/orrery",
    tag: "NASA / JPL",
    title: "Orrery em data real",
    description:
      "Posições planetárias de 1800 a 2050, modo distâncias e tamanhos reais e régua de tempo-luz.",
    image: "https://images-assets.nasa.gov/image/PIA19824/PIA19824~medium.jpg",
    alt: "Conceito planetário iluminado por sua estrela hospedeira (NASA/JPL)",
    credit: "NASA / JPL",
  },
  {
    href: "/universo/missoes",
    tag: "7 modelos GLB",
    title: "Missões espaciais em 3D",
    description:
      "Naves e observatórios oficiais da NASA carregados sob demanda com fichas científicas verificadas.",
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
    alt: "Modelo 3D da Parker Solar Probe (NASA)",
    credit: "NASA 3D Resources",
  },
  {
    href: "/universo/vizinhanca",
    tag: "10 a 2 000 al",
    title: "Vizinhança estelar 3D",
    description:
      "Estrelas hospedeiras de exoplanetas em coordenadas ICRS reais com anéis de distância.",
    image: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
    alt: "Campo estelar profundo registrado pela NASA",
    credit: "NASA / JPL",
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
        <header className="max-w-reading space-y-3">
          <p className="font-mono text-xs text-cosmos-text-muted">
            {stats.totalObjects} objetos catalogados · {stats.totalFacts} fatos
            com fonte oficial
          </p>
          <h1 className="font-display text-3xl leading-[1.08] font-semibold text-cosmos-text sm:text-5xl">
            Universo
          </h1>
          <p className="text-base leading-relaxed text-cosmos-text-muted">
            Navegue pelas escalas cósmicas: do Sistema Solar aos exoplanetas
            confirmados, estrelas vizinhas, galáxias e missões espaciais.
          </p>
        </header>

        <ScaleNavigation current="sistema-solar" />

        {/* Vitrine de áreas dentro de Universo */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {UNIVERSE_MODULES.map((mod, idx) => (
            <Link
              key={mod.href}
              href={mod.href}
              className={`group flex flex-col overflow-hidden rounded-panel border border-cosmos-border bg-cosmos-surface transition-colors hover:border-cosmos-border-strong hover:bg-cosmos-elevated ${
                idx < 2 ? "lg:col-span-3" : "lg:col-span-2"
              }`}
            >
              <div
                className={`cosmos-image-veil w-full ${
                  idx < 2 ? "aspect-[16/9]" : "aspect-[4/3]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mod.image}
                  alt={mod.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 left-3 z-10">
                  <Badge variant="neutral" className="bg-cosmos-bg/90">
                    {mod.tag}
                  </Badge>
                </span>
                <span className="absolute right-3 bottom-2 z-10 font-mono text-[10px] text-cosmos-text/85">
                  {mod.credit}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="font-sans text-lg font-semibold text-cosmos-text transition-colors group-hover:text-cosmos-accent">
                    {mod.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-cosmos-text-muted">
                    {mod.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center font-mono text-xs text-cosmos-accent">
                  Abrir →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Catálogo do Sistema Solar */}
        <div className="rounded-panel border border-cosmos-border bg-cosmos-surface p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-cosmos-border pb-4">
            <div>
              <p className="font-mono text-xs text-cosmos-text-muted">
                Índice científico verificado
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-cosmos-text sm:text-2xl">
                Corpos do Sistema Solar ({solarObjects.length})
              </h2>
            </div>
            <Link
              href="/explorar"
              className="font-mono text-xs text-cosmos-accent underline-offset-4 hover:underline"
            >
              Ver em 3D no Sistema Solar →
            </Link>
          </div>
          <UniverseIndex objects={solarObjects} parentNames={parentNames} />
        </div>
      </Container>
    </div>
  );
}
