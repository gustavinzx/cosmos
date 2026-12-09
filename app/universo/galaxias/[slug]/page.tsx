import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuickObjectQuiz } from "@/components/quiz/QuickObjectQuiz";
import { FocusRevealImage } from "@/components/signature/MicroInteractions";
import { AstronautGuide } from "@/components/travel/AstronautGuide";
import { ButtonLink, Container } from "@/components/ui";
import { GalaxyDistanceDiagram } from "@/components/universe/GalaxyDistanceDiagram";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { getQuickQuizForObject } from "@/lib/quiz/generator";
import {
  getRelatedUniverseObjects,
  getUniverseObjectBySlug,
  getUniverseObjectsByType,
  type FactDifficulty,
} from "@/lib/universe";

const DIFFICULTY_LABEL: Record<FactDifficulty, string> = {
  1: "Nível 1 · Iniciante",
  2: "Nível 2 · Explorador",
  3: "Nível 3 · Astrônomo",
};

export function generateStaticParams() {
  return getUniverseObjectsByType("galaxy").map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const galaxy = getUniverseObjectBySlug(slug);
  if (!galaxy || galaxy.type !== "galaxy") {
    return { title: "Galáxia não encontrada" };
  }
  return {
    title: `${galaxy.namePt} — Galáxia`,
    description: galaxy.summary,
  };
}

export default async function GalaxyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const galaxy = getUniverseObjectBySlug(slug);

  if (!galaxy || galaxy.type !== "galaxy" || !galaxy.galaxyMeta) {
    notFound();
  }

  const allGalaxies = getUniverseObjectsByType("galaxy");
  const related = getRelatedUniverseObjects(galaxy);
  const primaryMedia = galaxy.media[0] ?? null;
  const isMilkyWay = galaxy.slug === "via-lactea";

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="py-8 sm:py-12">
        <ScaleNavigation current={isMilkyWay ? "via-lactea" : "galaxias"} />

        <div className="mt-6">
          <Link
            href="/universo/galaxias"
            className="inline-flex items-center font-mono text-xs text-cosmos-text-subtle transition-colors hover:text-cosmos-text"
          >
            ← Voltar ao catálogo de galáxias
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Coluna esquerda: imagem real / conceito artístico (Via Láctea) + fatos + seção E os planetas? */}
          <div className="flex flex-col gap-8 lg:col-span-7">
            <div>
              <p className="font-mono text-xs text-cosmos-text-subtle">
                {galaxy.galaxyMeta.isLocalGroup
                  ? "Grupo Local"
                  : "Além do Grupo Local"}{" "}
                · {galaxy.galaxyMeta.morphologicalType}
              </p>
              <h1 className="mt-2 text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-cosmos-text sm:text-5xl">
                {galaxy.namePt}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-cosmos-text-muted">
                {galaxy.summary}
              </p>
            </div>

            {primaryMedia && (
              <figure className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between gap-2 font-mono text-[11px] text-cosmos-text-subtle">
                  <span>
                    {primaryMedia.type === "illustration"
                      ? "Ilustração · Conceito artístico oficial"
                      : "Imagem real de observatório espacial"}
                  </span>
                  <span>Crédito verificado</span>
                </div>
                <FocusRevealImage className="rounded-control border border-cosmos-border bg-cosmos-bg">
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src={primaryMedia.url}
                      alt={primaryMedia.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-contain"
                    />
                  </div>
                </FocusRevealImage>
                <figcaption className="flex flex-col gap-1.5 text-xs leading-relaxed text-cosmos-text-muted">
                  {primaryMedia.caption && <p>{primaryMedia.caption}</p>}
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-cosmos-border pt-2 font-mono text-[11px] text-cosmos-text-subtle">
                    <span>Crédito: {primaryMedia.credit}</span>
                    <a
                      href={primaryMedia.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                    >
                      Fonte oficial (NASA)
                    </a>
                  </div>
                  <p className="font-mono text-[10px] text-cosmos-text-subtle">
                    Licença: {primaryMedia.license}
                  </p>
                </figcaption>
              </figure>
            )}

            {/* Seção obrigatória: E os planetas? */}
            <section
              aria-labelledby="galaxy-planets-heading"
              className="border-l-2 border-cosmos-accent py-1.5 pl-4"
            >
              <p className="font-mono text-[11px] text-cosmos-accent">
                E OS PLANETAS?
              </p>
              <h2
                id="galaxy-planets-heading"
                className="mt-1 text-lg font-semibold text-cosmos-text"
              >
                {isMilkyWay
                  ? "Todos os exoplanetas confirmados ficam aqui"
                  : "Limites de detecção extragaláctica"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                {galaxy.galaxyMeta.exoplanetNote}
              </p>
              {isMilkyWay && (
                <div className="mt-4 flex flex-wrap gap-3">
                  <ButtonLink
                    href="/universo/vizinhanca"
                    variant="primary"
                    size="sm"
                  >
                    Abrir mapa estelar 3D da vizinhança
                  </ButtonLink>
                  <ButtonLink href="/exoplanetas" variant="secondary" size="sm">
                    Explorar catálogo de exoplanetas
                  </ButtonLink>
                </div>
              )}
            </section>

            {/* Fatos verificados */}
            <section
              aria-labelledby="galaxy-facts-heading"
              className="border-t border-cosmos-border pt-8"
            >
              <p className="font-mono text-[11px] text-cosmos-text-subtle">
                FATOS VERIFICADOS ({galaxy.facts.length})
              </p>
              <h2
                id="galaxy-facts-heading"
                className="mt-1 text-xl font-semibold text-cosmos-text"
              >
                Observações e contexto científico
              </h2>
              <ol className="mt-4 divide-y divide-cosmos-border/75">
                {galaxy.facts.map((fact, idx) => (
                  <li key={fact.id} className="py-4 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] text-cosmos-text-subtle">
                      <span>
                        {String(idx + 1).padStart(2, "0")} ·{" "}
                        {DIFFICULTY_LABEL[fact.difficulty]}
                      </span>
                      <span>{fact.topic}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-cosmos-text sm:text-base">
                      {fact.text}
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-cosmos-text-subtle">
                      Fonte:{" "}
                      <a
                        href={fact.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                      >
                        {fact.source.name}
                      </a>
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Coluna direita: dados-chave, posição no diagrama e galáxias relacionadas */}
          <div className="flex flex-col gap-8 lg:col-span-5 lg:pt-12">
            <div>
              <p className="font-mono text-[11px] text-cosmos-text-subtle">
                DADOS-CHAVE DA GALÁXIA
              </p>
              <table className="mt-3 w-full border-collapse text-left text-sm">
                <tbody className="divide-y divide-cosmos-border/75">
                  {galaxy.keyData.map((datum) => (
                    <tr key={datum.key}>
                      <td className="py-3 pr-3 align-top">
                        <span className="text-cosmos-text-muted">
                          {datum.label}
                        </span>
                        <a
                          href={datum.source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 block font-mono text-[10px] text-cosmos-text-subtle underline decoration-cosmos-border underline-offset-2 hover:text-cosmos-accent"
                        >
                          {datum.source.name}
                        </a>
                      </td>
                      <td className="py-3 text-right align-top font-mono text-xs text-cosmos-text">
                        {datum.value}
                        {datum.unit ? ` ${datum.unit}` : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-cosmos-border pt-6">
              <p className="mb-3 font-mono text-[11px] text-cosmos-text-subtle">
                POSIÇÃO NA ESCALA DE DISTÂNCIAS
              </p>
              <GalaxyDistanceDiagram
                galaxies={allGalaxies}
                activeSlug={galaxy.slug}
              />
            </div>

            <AstronautGuide objectName={galaxy.namePt} facts={galaxy.facts} />

            <QuickObjectQuiz
              objectName={galaxy.namePt}
              questions={getQuickQuizForObject(galaxy.slug, 3)}
            />

            {related.length > 0 && (
              <div className="border-t border-cosmos-border pt-6">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  OBJETOS RELACIONADOS
                </p>
                <ul className="mt-3 divide-y divide-cosmos-border/75">
                  {related.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={
                          item.type === "galaxy"
                            ? `/universo/galaxias/${item.slug}`
                            : `/universo/${item.slug}`
                        }
                        className="group flex items-baseline justify-between gap-3 py-2.5 text-sm"
                      >
                        <span className="font-medium text-cosmos-text group-hover:text-cosmos-accent">
                          {item.namePt}
                        </span>
                        <span className="font-mono text-[11px] text-cosmos-text-subtle">
                          {item.classificationLabel} →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
