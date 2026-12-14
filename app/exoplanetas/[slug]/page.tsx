import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExoplanetArtistConcept } from "@/components/exoplanets/ExoplanetArtistConcept";
import { ExoplanetSizeComparison } from "@/components/exoplanets/ExoplanetSizeComparison";
import { ExoplanetSystemPanel } from "@/components/exoplanets/ExoplanetSystemPanel";
import { ExoplanetViewport } from "@/components/exoplanets/ExoplanetViewport";
import { Badge, Container } from "@/components/ui";
import { formatNumberPtBr } from "@/lib/dashboard/format";
import { getArtistConceptBySlug } from "@/lib/exoplanets/artist-concepts";
import { classifyPlanet } from "@/lib/exoplanets/classify-planet";
import { classifyExoplanetHabitability } from "@/lib/exoplanets/habitability";
import { getExoplanetBySlug, getSystemExoplanets } from "@/lib/nasa/services";

const FEATURED_SLUGS = [
  "trappist-1-e",
  "trappist-1-f",
  "trappist-1-h",
  "kepler-442-b",
  "kepler-452-b",
  "kepler-186-f",
  "proxima-cen-b",
  "kepler-22-b",
  "kepler-16-b",
  "55-cnc-e",
  "hd-189733-b",
  "wasp-12-b",
  "k2-18-b",
  "gj-1214-b",
  "hd-192310-c",
  "gj-436-b",
] as const;

export function generateStaticParams() {
  return FEATURED_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const planet = await getExoplanetBySlug(slug);

  if (!planet) {
    return {
      title: "Exoplaneta não encontrado",
    };
  }

  return {
    title: `${planet.name} — Exoplaneta`,
    description: `Ficha técnica e ilustração 3D de ${planet.name} (estrela ${planet.hostStar}): raio de ${planet.radiusEarth} R⊕ e temperatura de equilíbrio de ${planet.equilibriumTempK} K.`,
  };
}

export default async function ExoplanetDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const planet = await getExoplanetBySlug(slug);

  if (!planet) {
    notFound();
  }

  const systemPlanets = await getSystemExoplanets(planet.hostStar);
  const classification = classifyPlanet(planet);
  const habitability = classifyExoplanetHabitability(planet);
  const artistConcept = getArtistConceptBySlug(planet.slug);

  const verdictVariant =
    habitability.verdict === "candidate"
      ? "success"
      : habitability.verdict === "unlikely"
        ? "danger"
        : "accent";

  return (
    <div className="flex flex-1 flex-col pb-20">
      {/* Navegação de retorno e cabeçalho */}
      <Container as="section" className="py-8 sm:py-12">
        <Link
          href="/exoplanetas"
          className="inline-flex items-center font-mono text-xs text-cosmos-text-subtle transition-colors hover:text-cosmos-text"
        >
          ← Voltar ao catálogo de exoplanetas
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Coluna esquerda: título, visor 3D procedural e conceito artístico oficial */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-xs text-cosmos-text-subtle">
                <span>Estrela {planet.hostStar}</span>
                <span aria-hidden="true">·</span>
                <span className="text-cosmos-text-muted">
                  {classification.label}
                </span>
              </div>
              <h1 className="mt-2 text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-cosmos-text sm:text-5xl">
                {planet.name}
              </h1>
              <p className="mt-3 text-sm text-cosmos-text-muted">
                Descoberto em{" "}
                <span className="font-mono text-cosmos-text">
                  {planet.discoveryYear ?? "ano não informado"}
                </span>
                {planet.discoveryMethod
                  ? ` pelo método ${planet.discoveryMethod}.`
                  : "."}
              </p>
            </div>

            <ExoplanetViewport planet={planet} />

            {/* Painel Sistema (estrela hospedeira + diagrama orbital clicável) */}
            <ExoplanetSystemPanel
              currentPlanet={planet}
              systemPlanets={systemPlanets}
            />

            {/* Conceito artístico oficial da NASA (exibido apenas quando verificado) */}
            {artistConcept && (
              <ExoplanetArtistConcept concept={artistConcept} />
            )}
          </div>

          {/* Coluna direita: tabela de medições, comparativo de tamanho e habitabilidade */}
          <div className="flex flex-col gap-6 lg:col-span-5 lg:pt-12">
            <div className="cosmos-glass rounded-card p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-accent">
                  Comparação com a Terra
                </p>
                <span className="font-mono text-[11px] text-cosmos-text-subtle">
                  Dados medidos
                </span>
              </div>
              <table className="mt-3 w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Comparação de raio, temperatura de equilíbrio, período
                  orbital, semieixo maior, massa e distância entre {planet.name}{" "}
                  e a Terra.
                </caption>
                <thead>
                  <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                    <th scope="col" className="py-2 pr-3 font-normal">
                      PARÂMETRO
                    </th>
                    <th
                      scope="col"
                      className="py-2 pr-3 text-right font-normal"
                    >
                      {planet.name.toUpperCase()}
                    </th>
                    <th scope="col" className="py-2 text-right font-normal">
                      TERRA
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cosmos-border/75 font-mono text-xs">
                  <tr>
                    <td className="py-3 pr-3 font-sans text-cosmos-text-muted">
                      Raio
                    </td>
                    <td className="py-3 pr-3 text-right text-cosmos-text">
                      {formatNumberPtBr(planet.radiusEarth, 2)} R⊕
                    </td>
                    <td className="py-3 text-right text-cosmos-text-subtle">
                      1,00 R⊕
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-sans text-cosmos-text-muted">
                      Temp. equilíbrio
                    </td>
                    <td className="py-3 pr-3 text-right text-cosmos-accent">
                      {formatNumberPtBr(planet.equilibriumTempC)} °C (
                      {planet.equilibriumTempK} K)
                    </td>
                    <td className="py-3 text-right text-cosmos-text-subtle">
                      -18 °C (255 K)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-sans text-cosmos-text-muted">
                      Período orbital
                    </td>
                    <td className="py-3 pr-3 text-right text-cosmos-text">
                      {planet.orbitalPeriodDays !== null
                        ? `${formatNumberPtBr(planet.orbitalPeriodDays, 1)} d`
                        : "Não medido"}
                    </td>
                    <td className="py-3 text-right text-cosmos-text-subtle">
                      365,2 d
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-sans text-cosmos-text-muted">
                      Semieixo maior
                    </td>
                    <td className="py-3 pr-3 text-right text-cosmos-text">
                      {planet.semiMajorAxisAu !== null
                        ? `${formatNumberPtBr(planet.semiMajorAxisAu, 4)} UA`
                        : "Não medido"}
                    </td>
                    <td className="py-3 text-right text-cosmos-text-subtle">
                      1,0000 UA
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-sans text-cosmos-text-muted">
                      <span>Massa</span>
                      {planet.massEarth !== null &&
                        classification.massIsEstimated && (
                          <span className="mt-0.5 block font-mono text-[10px] text-cosmos-text-subtle">
                            Dados estimados
                            {planet.massProvenance
                              ? ` (${planet.massProvenance})`
                              : ""}
                          </span>
                        )}
                    </td>
                    <td className="py-3 pr-3 text-right text-cosmos-text">
                      {planet.massEarth !== null
                        ? `${formatNumberPtBr(planet.massEarth, 2)} M⊕`
                        : "Não medida"}
                    </td>
                    <td className="py-3 text-right text-cosmos-text-subtle">
                      1,00 M⊕
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-sans text-cosmos-text-muted">
                      Distância
                    </td>
                    <td className="py-3 pr-3 text-right text-cosmos-text">
                      {planet.distanceLightYears !== null
                        ? `${formatNumberPtBr(planet.distanceLightYears, 1)} al`
                        : "Não medida"}
                    </td>
                    <td className="py-3 text-right text-cosmos-text-subtle">
                      Referência
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Comparativo visual de tamanho (Terra, Júpiter e o planeta) */}
            <ExoplanetSizeComparison planet={planet} />

            {/* Coordenadas celestes */}
            <div className="cosmos-glass rounded-card p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-cold">
                  Coordenadas celestes (ICRS)
                </p>
                <span className="font-mono text-[11px] text-cosmos-text-subtle">
                  Dados medidos
                </span>
              </div>
              <p className="mt-2 font-mono text-xs text-cosmos-text-muted">
                {planet.ra !== null && planet.dec !== null
                  ? `RA ${planet.ra.toFixed(4)}° · Dec ${planet.dec.toFixed(4)}°`
                  : "Não disponíveis"}
                {planet.distanceParsecs !== null
                  ? ` · ${formatNumberPtBr(planet.distanceParsecs, 2)} pc`
                  : ""}
              </p>
            </div>

            {/* Avaliação didática (mesmo módulo usado no quiz da Etapa 7) */}
            <div className="cosmos-glass rounded-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-accent">
                  Critério didático de habitabilidade
                </p>
                <Badge variant={verdictVariant}>{habitability.label}</Badge>
              </div>
              <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-cosmos-text-muted">
                {habitability.reasons.map((reason) => (
                  <li
                    key={reason}
                    className="border-l border-cosmos-border-strong pl-3"
                  >
                    {reason}
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-mono text-[11px] leading-relaxed text-cosmos-text-subtle">
                {habitability.didacticNotice}
              </p>
            </div>
          </div>
        </div>
      </Container>

      {/* Seção educativa: O que isso significa? */}
      <Container
        as="section"
        aria-labelledby="meaning-heading"
        className="border-t border-cosmos-border py-12 sm:py-16"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs text-cosmos-text-subtle">
              Guia de leitura
            </p>
            <h2
              id="meaning-heading"
              className="mt-2 text-2xl leading-[1.15] font-semibold tracking-[-0.025em] text-cosmos-text sm:text-3xl"
            >
              O que isso significa?
            </h2>
          </div>

          <div className="grid grid-cols-1 divide-y divide-cosmos-border sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0 lg:col-span-8">
            <div className="py-4 sm:border-b sm:border-cosmos-border sm:pb-6">
              <h3 className="font-mono text-xs text-cosmos-accent">
                TEMPERATURA DE EQUILÍBRIO ≠ SUPERFÍCIE
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                A temperatura de equilíbrio calcula o calor recebido da estrela
                como se o planeta não tivesse atmosfera. A própria Terra tem
                temperatura de equilíbrio de cerca de -18 °C (255 K), mas nosso
                efeito estufa natural eleva a média real da superfície para +15
                °C. Por isso, esse número é apenas uma referência inicial.
              </p>
            </div>

            <div className="py-4 sm:border-b sm:border-cosmos-border sm:pb-6">
              <h3 className="font-mono text-xs text-cosmos-text">
                RAIO RELATIVO À TERRA (R⊕)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                Mostra quantas vezes o planeta é maior ou menor que a Terra em
                raio. Mundos até cerca de 1,6 R⊕ costumam ser rochosos; entre
                2,15 e 3,5 R⊕ dominam sub-Netunos envoltos em névoa; acima de
                6,2 R⊕ entram na faixa dos gigantes gasosos.
              </p>
            </div>

            <div className="py-4 sm:pt-6">
              <h3 className="font-mono text-xs text-cosmos-text">
                ROTAÇÃO SÍNCRONA (TRAVAMENTO DE MARÉ)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                Planetas em órbitas muito curtas ao redor da estrela tendem a
                sincronizar sua rotação com a translação — como a Lua em relação
                à Terra — mantendo um hemisfério permanentemente iluminado e
                outro voltado para a noite, separados pelo terminador.
              </p>
            </div>

            <div className="py-4 sm:pt-6">
              <h3 className="font-mono text-xs text-cosmos-text">
                DADOS MEDIDOS VS. ESTIMADOS
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                No NASA Exoplanet Archive, parte das massas é obtida por
                velocidade radial ou variações de trânsito (<code>Mass</code>),
                enquanto outras são estimadas a partir do raio (
                <code>M-R relationship</code>) ou apenas como limite mínimo (
                <code>Msini</code>). Indicamos essa diferença na ficha.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
