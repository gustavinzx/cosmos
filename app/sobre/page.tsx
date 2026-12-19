import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container, DataTable } from "@/components/ui";
import { JPL_EPHEMERIS_SOURCE } from "@/lib/solar/ephemeris";
import { getUniverseObjectsByType, getUniverseStats } from "@/lib/universe";

export const metadata: Metadata = {
  title: "Sobre o Cosmos — Conheça nosso projeto",
  description:
    "Conheça a proposta educativa do Cosmos, todas as fontes de dados científicas utilizadas (NASA, JPL, ESA, NOAA), créditos de texturas e modelos 3D.",
};

const DATA_APIS = [
  {
    code: "APOD",
    title: "NASA Astronomy Picture of the Day",
    use: "Imagem ou vídeo astronômico do dia no painel /hoje, com fallback em cache serverless (Supabase) e NASA Image and Video Library.",
    url: "https://apod.nasa.gov/",
    license:
      "Domínio público / crédito do autor indicado por imagem (NASA Media Usage Guidelines).",
  },
  {
    code: "NeoWs",
    title: "NASA Near Earth Object Web Service",
    use: "Aproximações de asteroides próximos da Terra (últimos 7 dias), com explicação rigorosa sobre a classificação PHA.",
    url: "https://cneos.jpl.nasa.gov/",
    license: "Dados públicos — Governo dos EUA / NASA JPL.",
  },
  {
    code: "DONKI",
    title: "NASA Space Weather Database (DONKI)",
    use: "Ejeções de massa coronal (CME), tempestades geomagnéticas (GST) e erupções solares (FLR).",
    url: "https://kauai.ccmc.gsfc.nasa.gov/DONKI/",
    license: "Dados públicos — NASA CCMC / GSFC.",
  },
  {
    code: "NOAA",
    title: "NOAA Space Weather Prediction Center (GOES)",
    use: "Fonte alternativa rotulada de erupções solares em raios X (GOES 7 dias) quando o endpoint /DONKI/FLR da NASA está indisponível.",
    url: "https://www.swpc.noaa.gov/",
    license: "Domínio público — Governo dos EUA / NOAA.",
  },
  {
    code: "TAP",
    title: "NASA Exoplanet Archive (Caltech/IPAC)",
    use: "Catálogo confirmado de exoplanetas, posições ICRS (RA, Dec, distância) do mapa estelar 3D e parâmetros físicos do quiz.",
    url: "https://exoplanetarchive.ipac.caltech.edu/",
    license:
      "Dados científicos públicos — NASA Exoplanet Science Institute (Caltech/IPAC).",
  },
  {
    code: "JPL SSD",
    title: "NASA/JPL Solar System Dynamics",
    use: "Parâmetros físicos planetários e Tabela 1 de elementos keplerianos (1800–2050) do Orrery em data real.",
    url: JPL_EPHEMERIS_SOURCE.url,
    license: "Dados científicos públicos — NASA/JPL Caltech.",
  },
  {
    code: "NASA IMG",
    title: "NASA Image and Video Library & ESA/Hubble",
    use: "Fotografias oficiais de corpos do Sistema Solar, galáxias e conceitos artísticos de exoplanetas, sempre rotulados.",
    url: "https://images.nasa.gov/",
    license:
      "NASA Media Usage Guidelines (domínio público com atribuição) e ESA/Hubble.",
  },
  {
    code: "ISS LIVE",
    title: "Where the ISS at? (NORAD 25544)",
    use: "Rastreamento orbital em tempo real da Estação Espacial Internacional (latitude, longitude, altitude, velocidade e iluminação) em /hoje e no modo Astronauta 3D.",
    url: "https://wheretheiss.at/w/developer",
    license:
      "API pública gratuita sem chave para projetos educativos e científicos.",
  },
  {
    code: "LL2",
    title: "The Space Devs — Launch Library 2",
    use: "Agenda global de próximos lançamentos de foguetes, veículos, plataformas e missões orbitais com cache de 30 min no servidor.",
    url: "https://thespacedevs.com/llapi",
    license: "Uso público gratuito com atribuição a The Space Devs.",
  },
  {
    code: "JPL CAD",
    title: "NASA/JPL Small-Body Database Close-Approach API",
    use: "Efemérides de aproximações rasantes de asteroides e cometas (< 0,05 UA nos próximos 60 dias) em distâncias lunares.",
    url: "https://ssd-api.jpl.nasa.gov/doc/cad.html",
    license: "Dados científicos públicos — NASA/JPL Caltech.",
  },
] as const;

export default function SobrePage() {
  const stats = getUniverseStats();
  const missions = getUniverseObjectsByType("mission");

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden pb-20">
      {/* Hero dividido idêntico à Tela 10 da referência (texto + 3 checks + planeta gigante à direita) */}
      <section className="relative overflow-hidden py-14 sm:py-20">
        {/* Esfera planetária iluminada gigante à direita */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-36 z-0 hidden h-[520px] w-[520px] -translate-y-1/2 overflow-hidden rounded-full border border-cosmos-accent/30 shadow-[0_0_110px_rgba(45,135,255,0.32)] md:block lg:-right-24 lg:h-[620px] lg:w-[620px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/textures/mercury.jpg"
            alt=""
            className="h-full w-full scale-150 object-cover brightness-110 contrast-125 hue-rotate-190 saturate-150"
          />
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cosmos-accent/25 via-transparent to-cosmos-bg/90" />
          <div className="absolute inset-0 rounded-full ring-2 ring-cosmos-accent/35 ring-inset" />
        </div>

        <Container className="relative z-10">
          <div className="max-w-xl space-y-6">
            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
                Sobre o Cosmos
              </h1>
              <p className="mt-2 text-base font-medium text-cosmos-text-muted sm:text-lg">
                Conheça nosso projeto
              </p>
            </div>

            <p className="text-base leading-relaxed text-cosmos-text-muted">
              O Cosmos é uma plataforma educacional que combina ciência,
              tecnologia e interatividade para levar você ainda mais longe — com{" "}
              {stats.totalObjects} objetos catalogados e {stats.totalFacts}{" "}
              fatos verificados em fontes oficiais.
            </p>

            <ul className="space-y-3.5 pt-1">
              {[
                "Dados da NASA e fontes confiáveis",
                "Nave 3D em tempo real com modo leve e fallback sem WebGL",
                "Aprendizado interativo",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm font-medium text-cosmos-text sm:text-base"
                >
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-cosmos-accent"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3.5 pt-3">
              <a
                href="#fontes"
                className="cosmos-btn-glow inline-flex h-11 items-center justify-center gap-2 rounded-full border border-cosmos-accent/40 px-6 text-sm font-semibold text-cosmos-text transition-all"
              >
                <span>Saiba mais</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <Link
                href="/explorar"
                className="inline-flex h-11 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface/80 px-6 text-sm font-medium text-cosmos-text backdrop-blur-md transition-colors hover:border-cosmos-accent/50 hover:bg-cosmos-elevated"
              >
                Abrir Explorar 3D
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <Container as="div" className="space-y-10 pt-4">
        {/* Princípios científicos */}
        <section
          aria-labelledby="sobre-principios"
          className="cosmos-glass space-y-6 rounded-panel p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-xs text-cosmos-accent">Metodologia</p>
            <h2
              id="sobre-principios"
              className="font-display text-xl font-bold text-cosmos-text sm:text-2xl"
            >
              Princípios científicos e educativos
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-2 border-l-2 border-cosmos-accent pl-4">
              <h3 className="font-display text-sm font-bold text-cosmos-text">
                Fontes verificadas
              </h3>
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                Todos os fatos da enciclopédia e dos quizzes passam por
                validação de schema (Zod) exigindo URL oficial HTTPS. Quando não
                há dado confiável, o item é omitido e documentado.
              </p>
            </div>
            <div className="space-y-2 border-l-2 border-cosmos-border-strong pl-4">
              <h3 className="font-display text-sm font-bold text-cosmos-text">
                Honestidade visual
              </h3>
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                Esferas procedurais de exoplanetas e conceitos artísticos da
                NASA são sempre rotulados como representações ilustrativas —
                nunca como fotografias reais.
              </p>
            </div>
            <div className="space-y-2 border-l-2 border-cosmos-border-strong pl-4">
              <h3 className="font-display text-sm font-bold text-cosmos-text">
                Integridade técnica
              </h3>
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                A pontuação dos quizzes é sempre recalculada no servidor, o
                banco utiliza Row Level Security (RLS) em todas as tabelas e
                nenhuma chave privada é exposta no navegador.
              </p>
            </div>
          </div>
        </section>

        {/* APIs e fontes de dados */}
        <section
          id="fontes"
          aria-labelledby="sobre-fontes"
          className="cosmos-glass space-y-5 rounded-panel p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-xs text-cosmos-accent">
              Transparência de dados
            </p>
            <h2
              id="sobre-fontes"
              className="font-display text-xl font-bold text-cosmos-text sm:text-2xl"
            >
              Fontes de dados e APIs públicas
            </h2>
          </div>

          <div className="divide-y divide-cosmos-border/70 border-t border-cosmos-border/70">
            {DATA_APIS.map((api) => (
              <div
                key={api.code}
                className="grid grid-cols-1 gap-3 py-4 md:grid-cols-12 md:items-start"
              >
                <div className="space-y-1.5 md:col-span-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="accent">{api.code}</Badge>
                    <Badge variant="success">API pública</Badge>
                  </div>
                  <p className="text-sm font-semibold text-cosmos-text">
                    {api.title}
                  </p>
                  <a
                    href={api.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-cosmos-accent underline-offset-4 hover:underline"
                  >
                    <span>Documentação oficial</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
                <p className="text-sm leading-relaxed text-cosmos-text-muted md:col-span-5">
                  {api.use}
                </p>
                <p className="font-mono text-xs leading-relaxed text-cosmos-text-muted md:col-span-4">
                  {api.license}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Texturas planetárias & Modelos 3D */}
        <section
          aria-labelledby="sobre-creditos-3d"
          className="cosmos-glass space-y-6 rounded-panel p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-xs text-cosmos-accent">
              Atribuições e licenças
            </p>
            <h2
              id="sobre-creditos-3d"
              className="font-display text-xl font-bold text-cosmos-text sm:text-2xl"
            >
              Créditos de texturas e modelos 3D
            </h2>
          </div>

          <div className="space-y-2 rounded-control border border-cosmos-border bg-cosmos-bg/80 p-5">
            <h3 className="text-sm font-semibold text-cosmos-text">
              Texturas planetárias da Nave, Cúpula, Sistema Solar e Orrery
            </h3>
            <p className="text-sm leading-relaxed text-cosmos-text-muted">
              Mapas de superfície do Sol, Mercúrio, Vênus, Terra, nuvens
              terrestres, Marte, Júpiter, Saturno, Urano e Netuno fornecidos por{" "}
              <a
                href="https://www.solarsystemscope.com/textures/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-accent underline-offset-4 hover:underline"
              >
                Solar System Scope
              </a>{" "}
              sob licença{" "}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-accent underline-offset-4 hover:underline"
              >
                CC BY 4.0
              </a>
              .
            </p>
          </div>

          <DataTable className="bg-cosmos-bg/80">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-cosmos-border font-mono text-xs text-cosmos-text-muted">
                  <th className="px-4 py-3 font-normal">Modelo</th>
                  <th className="px-4 py-3 font-normal">Crédito oficial</th>
                  <th className="px-4 py-3 font-normal">Tamanho</th>
                  <th className="px-4 py-3 font-normal">Página oficial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cosmos-border/70 font-mono text-xs">
                <tr className="hover:bg-cosmos-surface">
                  <td className="px-4 py-3 font-sans text-sm text-cosmos-text">
                    Astronauta (EVA)
                  </td>
                  <td className="px-4 py-3 text-cosmos-text-muted">
                    DigitalSpace Corporation / NASA Science 3D Resources
                  </td>
                  <td className="px-4 py-3 text-cosmos-text-muted">745 KB</td>
                  <td className="px-4 py-3">
                    <a
                      href="https://science.nasa.gov/3d-resources/astronaut/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cosmos-accent underline-offset-4 hover:underline"
                    >
                      NASA 3D Resources ↗
                    </a>
                  </td>
                </tr>
                <tr className="hover:bg-cosmos-surface">
                  <td className="px-4 py-3 font-sans text-sm text-cosmos-text">
                    Saturn V (Veículo Lançador)
                  </td>
                  <td className="px-4 py-3 text-cosmos-text-muted">
                    NASA/Michael D. Carbajal
                  </td>
                  <td className="px-4 py-3 text-cosmos-text-muted">905 KB</td>
                  <td className="px-4 py-3">
                    <a
                      href="https://science.nasa.gov/3d-resources/saturn-v/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cosmos-accent underline-offset-4 hover:underline"
                    >
                      NASA 3D Resources ↗
                    </a>
                  </td>
                </tr>
                <tr className="hover:bg-cosmos-surface">
                  <td className="px-4 py-3 font-sans text-sm text-cosmos-text">
                    Estação Espacial Internacional (ISS)
                  </td>
                  <td className="px-4 py-3 text-cosmos-text-muted">
                    NASA/Michael D. Carbajal
                  </td>
                  <td className="px-4 py-3 text-cosmos-text-muted">466 KB</td>
                  <td className="px-4 py-3">
                    <a
                      href="https://science.nasa.gov/3d-resources/international-space-station-iss-b/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cosmos-accent underline-offset-4 hover:underline"
                    >
                      NASA 3D Resources ↗
                    </a>
                  </td>
                </tr>
                {missions.map((mission) => (
                  <tr key={mission.id} className="hover:bg-cosmos-surface">
                    <td className="px-4 py-3 font-sans text-sm text-cosmos-text">
                      {mission.namePt}
                    </td>
                    <td className="px-4 py-3 text-cosmos-text-muted">
                      {mission.missionMeta?.modelCredit}
                    </td>
                    <td className="px-4 py-3 text-cosmos-text-muted">
                      {mission.missionMeta?.modelSizeKb} KB
                    </td>
                    <td className="px-4 py-3">
                      {mission.missionMeta ? (
                        <a
                          href={mission.missionMeta.modelPageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cosmos-accent underline-offset-4 hover:underline"
                        >
                          NASA 3D Resources ↗
                        </a>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DataTable>
        </section>
      </Container>
    </div>
  );
}
