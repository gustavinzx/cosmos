import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getUniverseObjectsByType, getUniverseStats } from "@/lib/universe";
import { JPL_EPHEMERIS_SOURCE } from "@/lib/solar/ephemeris";

export const metadata: Metadata = {
  title: "Sobre o Cosmos — Fontes, licenças e metodologia",
  description:
    "Conheça a proposta educativa do Cosmos, todas as fontes de dados científicas utilizadas (NASA, JPL, ESA, NOAA), créditos de texturas e modelos 3D.",
};

const PILLARS = [
  "Dados da NASA, JPL, ESA e NOAA com fontes públicas verificáveis",
  "Experiência 3D imersiva de Sistema Solar, camadas e exoplanetas",
  "Aprendizado interativo com validação científica e transparência",
] as const;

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
] as const;

export default function SobrePage() {
  const stats = getUniverseStats();
  const missions = getUniverseObjectsByType("mission");

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="space-y-12 py-10 sm:py-14">
        {/* Hero institucional editorial fiel ao painel 10 da referência */}
        <header className="cosmos-glass overflow-hidden rounded-card">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 p-6 sm:p-10 lg:col-span-7">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-cosmos-cyan">
                Observatório educacional independente
              </p>
              <div className="space-y-2.5">
                <h1 className="font-display text-4xl font-normal tracking-[0.02em] text-white sm:text-5xl">
                  Sobre o Cosmos
                </h1>
                <div
                  aria-hidden="true"
                  className="h-[2px] w-11 bg-cosmos-cyan"
                />
                <p className="pt-1 text-lg font-normal text-cosmos-sky sm:text-xl">
                  Conheça nosso projeto
                </p>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
                O Cosmos é uma plataforma educacional em português do Brasil que
                combina ciência pública, visualização 3D interativa e
                transparência editorial. Cada número, fato, imagem e modelo
                tridimensional expõe sua fonte oficial e seus limites
                científicos.
              </p>

              {/* 3 checkmarks de destaque fiel ao painel 10 */}
              <ul className="space-y-2.5 pt-1">
                {PILLARS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-cosmos-text"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cosmos-sky/45 bg-cosmos-primary/20 text-cosmos-sky"
                    >
                      <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                        <path
                          d="M3.5 8.5L6.5 11.5L12.5 4.5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/explorar"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-white px-7 text-xs font-semibold uppercase tracking-[0.14em] text-[#071020] shadow-[0_0_26px_rgba(255,255,255,0.28)] transition-all hover:bg-[#f0f7ff] hover:shadow-[0_0_34px_rgba(255,255,255,0.44)]"
                >
                  Explorar em 3D
                </Link>
                <a
                  href="#sobre-fontes"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:border-cosmos-cyan/60 hover:bg-white/[0.08]"
                >
                  Ver fontes e APIs
                </a>
              </div>
            </div>

            {/* Lado direito: composição espacial + telemetria verificada */}
            <div className="relative h-full min-h-[280px] overflow-hidden border-t border-cosmos-border bg-cosmos-bg lg:col-span-5 lg:min-h-[420px] lg:border-t-0 lg:border-l">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg"
                alt="Região de formação estelar fotografada pelo Telescópio Espacial Hubble (NASA/ESA)"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050912]/95 via-[#050912]/35 to-transparent"
              />
              <div className="absolute right-5 bottom-5 left-5 space-y-2 rounded-control border border-cosmos-border bg-cosmos-bg/80 p-4 backdrop-blur-md">
                <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-cosmos-cyan">
                  Auditoria da base verificada
                </p>
                <div className="grid grid-cols-3 gap-2 font-mono">
                  <div>
                    <p className="text-lg font-semibold text-cosmos-text">
                      {stats.totalObjects}
                    </p>
                    <p className="text-[10px] text-cosmos-text-subtle">
                      Objetos
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-cosmos-sky">
                      {stats.totalFacts}
                    </p>
                    <p className="text-[10px] text-cosmos-text-subtle">
                      Fatos HTTPS
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-cosmos-accent">
                      7
                    </p>
                    <p className="text-[10px] text-cosmos-text-subtle">
                      APIs / Bases
                    </p>
                  </div>
                </div>
                <p className="font-mono text-[10px] text-cosmos-text-subtle">
                  Imagem: NASA / ESA Hubble (domínio público)
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Princípios editoriais */}
        <section
          aria-labelledby="sobre-principios"
          className="cosmos-glass space-y-5 rounded-card p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-sky">
              Metodologia
            </p>
            <h2
              id="sobre-principios"
              className="text-xl font-semibold tracking-tight text-cosmos-text sm:text-2xl"
            >
              Princípios científicos e educativos
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 pt-2 md:grid-cols-3">
            <div className="space-y-2 rounded-control border border-cosmos-border bg-cosmos-bg/50 p-5">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-cosmos-cyan">
                Fontes verificadas
              </p>
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                Todos os fatos da enciclopédia e dos quizzes gerados passam por
                validação de schema (Zod) exigindo URL oficial HTTPS. Quando não
                há dado confiável, o item é omitido e documentado.
              </p>
            </div>
            <div className="space-y-2 rounded-control border border-cosmos-border bg-cosmos-bg/50 p-5">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-cosmos-sky">
                Honestidade visual
              </p>
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                Esferas procedurais de exoplanetas e conceitos artísticos da
                NASA são sempre rotulados como representações ilustrativas —
                nunca como fotografias reais. O critério de habitabilidade do
                quiz é explicitamente didático.
              </p>
            </div>
            <div className="space-y-2 rounded-control border border-cosmos-border bg-cosmos-bg/50 p-5">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-cosmos-accent">
                Integridade técnica
              </p>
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
          aria-labelledby="sobre-fontes"
          className="cosmos-glass space-y-5 rounded-card p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-cyan">
              Transparência de dados
            </p>
            <h2
              id="sobre-fontes"
              className="text-xl font-semibold tracking-tight text-cosmos-text sm:text-2xl"
            >
              Fontes de dados e APIs públicas
            </h2>
          </div>
          <div className="divide-y divide-cosmos-border border-t border-cosmos-border">
            {DATA_APIS.map((api) => (
              <div
                key={api.code}
                className="grid grid-cols-1 gap-3 py-4 md:grid-cols-12 md:items-start"
              >
                <div className="md:col-span-3">
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-cosmos-cyan">{api.code}</span>
                    <span className="text-cosmos-border-strong">·</span>
                    <span className="text-cosmos-success">API pública</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-cosmos-text">
                    {api.title}
                  </p>
                  <a
                    href={api.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-cosmos-sky underline decoration-cosmos-sky/40 underline-offset-4 transition-colors hover:text-cosmos-cyan hover:decoration-cosmos-cyan"
                  >
                    Documentação oficial ↗
                  </a>
                </div>
                <p className="text-sm leading-relaxed text-cosmos-text-muted md:col-span-5">
                  {api.use}
                </p>
                <p className="font-mono text-xs leading-relaxed text-cosmos-text-subtle md:col-span-4">
                  {api.license}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Texturas planetárias & Modelos 3D */}
        <section
          aria-labelledby="sobre-creditos-3d"
          className="cosmos-glass space-y-6 rounded-card p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-sky">
              Atribuições &amp; licenças
            </p>
            <h2
              id="sobre-creditos-3d"
              className="text-xl font-semibold tracking-tight text-cosmos-text sm:text-2xl"
            >
              Créditos de texturas e modelos 3D
            </h2>
          </div>

          <div className="space-y-3 rounded-control border border-cosmos-border bg-cosmos-bg/50 p-5">
            <h3 className="text-sm font-medium text-cosmos-text">
              Texturas planetárias do Sistema Solar e do Orrery
            </h3>
            <p className="text-sm leading-relaxed text-cosmos-text-muted">
              Mapas de superfície do Sol, Mercúrio, Vênus, Terra, nuvens
              terrestres, Marte, Júpiter, Saturno (incluindo alfa dos anéis),
              Urano e Netuno fornecidos por{" "}
              <a
                href="https://www.solarsystemscope.com/textures/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-sky underline decoration-cosmos-sky/40 underline-offset-4 hover:text-cosmos-cyan"
              >
                Solar System Scope
              </a>{" "}
              sob licença{" "}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-sky underline decoration-cosmos-sky/40 underline-offset-4 hover:text-cosmos-cyan"
              >
                Creative Commons Attribution 4.0 International (CC BY 4.0)
              </a>
              , baseados em levantamentos de elevação e imagem da NASA.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-cosmos-text">
              Modelos 3D de missões (GLB sob demanda — NASA Science 3D
              Resources)
            </h3>
            <div className="overflow-x-auto rounded-control border border-cosmos-border bg-cosmos-bg/40">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-cosmos-border font-mono text-[11px] uppercase tracking-wider text-cosmos-text-subtle">
                    <th className="px-4 py-3 font-normal">Missão</th>
                    <th className="px-4 py-3 font-normal">Crédito oficial</th>
                    <th className="px-4 py-3 font-normal">Tamanho</th>
                    <th className="px-4 py-3 font-normal">Página oficial</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cosmos-border/70 font-mono text-xs">
                  <tr className="hover:bg-cosmos-surface/40">
                    <td className="px-4 py-3 font-sans text-sm text-cosmos-text">
                      Astronauta (EVA)
                    </td>
                    <td className="px-4 py-3 text-cosmos-text-muted">
                      DigitalSpace Corporation / NASA Science 3D Resources
                    </td>
                    <td className="px-4 py-3 text-cosmos-text-subtle">
                      745 KB
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href="https://science.nasa.gov/3d-resources/astronaut/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cosmos-sky underline-offset-4 hover:text-cosmos-cyan hover:underline"
                      >
                        NASA 3D Resources ↗
                      </a>
                    </td>
                  </tr>
                  <tr className="hover:bg-cosmos-surface/40">
                    <td className="px-4 py-3 font-sans text-sm text-cosmos-text">
                      Saturn V (Veículo Lançador)
                    </td>
                    <td className="px-4 py-3 text-cosmos-text-muted">
                      NASA/Michael D. Carbajal
                    </td>
                    <td className="px-4 py-3 text-cosmos-text-subtle">
                      905 KB
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href="https://science.nasa.gov/3d-resources/saturn-v/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cosmos-sky underline-offset-4 hover:text-cosmos-cyan hover:underline"
                      >
                        NASA 3D Resources ↗
                      </a>
                    </td>
                  </tr>
                  <tr className="hover:bg-cosmos-surface/40">
                    <td className="px-4 py-3 font-sans text-sm text-cosmos-text">
                      Estação Espacial Internacional (ISS)
                    </td>
                    <td className="px-4 py-3 text-cosmos-text-muted">
                      NASA/Michael D. Carbajal
                    </td>
                    <td className="px-4 py-3 text-cosmos-text-subtle">
                      466 KB
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href="https://science.nasa.gov/3d-resources/international-space-station-iss-b/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cosmos-sky underline-offset-4 hover:text-cosmos-cyan hover:underline"
                      >
                        NASA 3D Resources ↗
                      </a>
                    </td>
                  </tr>
                  {missions.map((mission) => (
                    <tr key={mission.id} className="hover:bg-cosmos-surface/40">
                      <td className="px-4 py-3 font-sans text-sm text-cosmos-text">
                        {mission.namePt}
                      </td>
                      <td className="px-4 py-3 text-cosmos-text-muted">
                        {mission.missionMeta?.modelCredit}
                      </td>
                      <td className="px-4 py-3 text-cosmos-text-subtle">
                        {mission.missionMeta?.modelSizeKb} KB
                      </td>
                      <td className="px-4 py-3">
                        {mission.missionMeta ? (
                          <a
                            href={mission.missionMeta.modelPageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cosmos-sky underline-offset-4 hover:text-cosmos-cyan hover:underline"
                          >
                            NASA 3D Resources ↗
                          </a>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Aviso legal / não afiliação */}
        <section className="cosmos-glass rounded-card p-6 text-sm leading-relaxed text-cosmos-text-muted">
          <p>
            <strong className="font-medium text-cosmos-text">
              Aviso de independência:
            </strong>{" "}
            O Cosmos é um projeto educacional independente e não possui
            afiliação, patrocínio ou endosso da NASA, ESA, JPL/Caltech ou NOAA.
            Voltar para{" "}
            <Link
              href="/"
              className="text-cosmos-sky underline decoration-cosmos-sky/40 underline-offset-4 hover:text-cosmos-cyan"
            >
              a página inicial
            </Link>{" "}
            ou explorar o{" "}
            <Link
              href="/universo"
              className="text-cosmos-sky underline decoration-cosmos-sky/40 underline-offset-4 hover:text-cosmos-cyan"
            >
              catálogo do universo
            </Link>
            .
          </p>
        </section>
      </Container>
    </div>
  );
}
