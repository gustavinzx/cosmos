import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, ButtonLink, Container, DataTable } from "@/components/ui";
import { JPL_EPHEMERIS_SOURCE } from "@/lib/solar/ephemeris";
import { getUniverseObjectsByType, getUniverseStats } from "@/lib/universe";

export const metadata: Metadata = {
  title: "Sobre o Cosmos — Fontes, licenças e metodologia",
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
] as const;

export default function SobrePage() {
  const stats = getUniverseStats();
  const missions = getUniverseObjectsByType("mission");

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="space-y-12 py-10 sm:py-14">
        <header className="max-w-reading space-y-5">
          <p className="font-mono text-xs text-cosmos-text-muted">
            Observatório educacional independente · {stats.totalObjects} objetos
            · {stats.totalFacts} fatos com fonte HTTPS
          </p>
          <h1 className="font-display text-3xl font-semibold text-cosmos-text sm:text-5xl">
            Sobre o Cosmos
          </h1>
          <p className="text-base leading-relaxed text-cosmos-text-muted">
            O Cosmos é uma plataforma educativa independente em português do
            Brasil dedicada a tornar dados públicos de astronomia legíveis,
            verificáveis e exploráveis em 3D. Cada número, fato, imagem e modelo
            tridimensional expõe sua fonte oficial e seus limites científicos —
            sem especulação e sem endosso institucional.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ButtonLink href="/explorar" variant="primary" size="md">
              Explorar Sistema Solar
            </ButtonLink>
            <a
              href="#sobre-fontes"
              className="inline-flex h-10 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-surface px-5 text-sm font-medium text-cosmos-text transition-colors hover:border-cosmos-border-strong hover:bg-cosmos-elevated"
            >
              Ver fontes e APIs
            </a>
          </div>
        </header>

        {/* Princípios editoriais */}
        <section
          aria-labelledby="sobre-principios"
          className="space-y-6 rounded-panel border border-cosmos-border bg-cosmos-surface p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-xs text-cosmos-text-muted">
              Metodologia
            </p>
            <h2
              id="sobre-principios"
              className="font-display text-xl font-semibold text-cosmos-text sm:text-2xl"
            >
              Princípios científicos e educativos
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-2 border-l-2 border-cosmos-accent pl-4">
              <h3 className="font-sans text-sm font-semibold text-cosmos-text">
                Fontes verificadas
              </h3>
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                Todos os fatos da enciclopédia e dos quizzes passam por
                validação de schema (Zod) exigindo URL oficial HTTPS. Quando não
                há dado confiável, o item é omitido e documentado.
              </p>
            </div>
            <div className="space-y-2 border-l-2 border-cosmos-border-strong pl-4">
              <h3 className="font-sans text-sm font-semibold text-cosmos-text">
                Honestidade visual
              </h3>
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                Esferas procedurais de exoplanetas e conceitos artísticos da
                NASA são sempre rotulados como representações ilustrativas —
                nunca como fotografias reais. O critério de habitabilidade do
                quiz é explicitamente didático.
              </p>
            </div>
            <div className="space-y-2 border-l-2 border-cosmos-border-strong pl-4">
              <h3 className="font-sans text-sm font-semibold text-cosmos-text">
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
          aria-labelledby="sobre-fontes"
          className="space-y-5 rounded-panel border border-cosmos-border bg-cosmos-surface p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-xs text-cosmos-text-muted">
              Transparência de dados
            </p>
            <h2
              id="sobre-fontes"
              className="font-display text-xl font-semibold text-cosmos-text sm:text-2xl"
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
                <div className="space-y-1.5 md:col-span-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral">{api.code}</Badge>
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
          className="space-y-6 rounded-panel border border-cosmos-border bg-cosmos-surface p-6 sm:p-8"
        >
          <div className="space-y-1">
            <p className="font-mono text-xs text-cosmos-text-muted">
              Atribuições e licenças
            </p>
            <h2
              id="sobre-creditos-3d"
              className="font-display text-xl font-semibold text-cosmos-text sm:text-2xl"
            >
              Créditos de texturas e modelos 3D
            </h2>
          </div>

          <div className="space-y-2 rounded-control border border-cosmos-border bg-cosmos-bg p-5">
            <h3 className="text-sm font-semibold text-cosmos-text">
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
                Creative Commons Attribution 4.0 International (CC BY 4.0)
              </a>
              , baseados em levantamentos de elevação e imagem da NASA.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-cosmos-text">
              Modelos 3D (GLB sob demanda — NASA Science 3D Resources)
            </h3>
            <DataTable className="bg-cosmos-bg">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-cosmos-border font-mono text-xs text-cosmos-text-muted">
                    <th className="px-4 py-3 font-normal">Modelo</th>
                    <th className="px-4 py-3 font-normal">Crédito oficial</th>
                    <th className="px-4 py-3 font-normal">Tamanho</th>
                    <th className="px-4 py-3 font-normal">Página oficial</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cosmos-border font-mono text-xs">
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
          </div>
        </section>

        {/* Aviso legal / não afiliação */}
        <section className="rounded-panel border border-cosmos-border bg-cosmos-surface p-6 text-sm leading-relaxed text-cosmos-text-muted">
          <p>
            <strong className="font-semibold text-cosmos-text">
              Aviso de independência:
            </strong>{" "}
            O Cosmos é um projeto educacional independente e não possui
            afiliação, patrocínio ou endosso da NASA, ESA, JPL/Caltech ou NOAA.
            Voltar para{" "}
            <Link
              href="/"
              className="text-cosmos-accent underline-offset-4 hover:underline"
            >
              a página inicial
            </Link>{" "}
            ou explorar o{" "}
            <Link
              href="/universo"
              className="text-cosmos-accent underline-offset-4 hover:underline"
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
