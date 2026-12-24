import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuickObjectQuiz } from "@/components/quiz/QuickObjectQuiz";
import { AstronautGuide } from "@/components/travel/AstronautGuide";
import { Container } from "@/components/ui";
import { WorldProfilePanel } from "@/components/universe/WorldProfilePanel";
import { getQuickQuizForObject } from "@/lib/quiz/generator";
import { EARTH_ATMOSPHERE_LAYERS } from "@/lib/solar/atmosphere-layers";
import {
  getAllUniverseObjects,
  getChildUniverseObjects,
  getRelatedUniverseObjects,
  getUniverseObjectById,
  getUniverseObjectBySlug,
  UNIVERSE_TYPE_SINGULAR,
  type FactDifficulty,
} from "@/lib/universe";
import { getWorldProfileById } from "@/lib/worlds";

const DIFFICULTY_LABEL: Record<FactDifficulty, string> = {
  1: "Nível 1 · Iniciante",
  2: "Nível 2 · Explorador",
  3: "Nível 3 · Astrônomo",
};

const MEDIA_TYPE_LABEL = {
  image: "Fotografia de missão espacial",
  texture: "Textura planetária (3D)",
  illustration: "Ilustração / conceito artístico oficial",
} as const;

export function generateStaticParams() {
  return getAllUniverseObjects()
    .filter(
      (obj) =>
        obj.type !== "galaxy" &&
        obj.type !== "exoplanet-system" &&
        obj.type !== "mission"
    )
    .map((obj) => ({ slug: obj.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const obj = getUniverseObjectBySlug(slug);

  if (!obj) {
    return {
      title: "Objeto não encontrado",
    };
  }

  return {
    title: `${obj.namePt} — Universo`,
    description: obj.summary,
  };
}

export default async function UniverseObjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const obj = getUniverseObjectBySlug(slug);

  if (!obj) {
    notFound();
  }

  const parent = obj.parentId ? getUniverseObjectById(obj.parentId) : null;
  const children = getChildUniverseObjects(obj.id);
  const related = getRelatedUniverseObjects(obj);
  const primaryMedia = obj.media[0] ?? null;
  const worldProfile = getWorldProfileById(obj.slug);

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="py-8 sm:py-12">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-cosmos-text-subtle">
          <Link
            href="/universo"
            className="transition-colors hover:text-cosmos-text"
          >
            ← Voltar ao índice do universo
          </Link>
          {parent && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={`/universo/${parent.slug}`}
                className="transition-colors hover:text-cosmos-text"
              >
                {obj.type === "moon"
                  ? `Orbita ${parent.namePt}`
                  : parent.namePt}
              </Link>
            </>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Coluna esquerda: cabeçalho, mídia verificada e lista de fatos com fontes */}
          <div className="flex flex-col gap-8 lg:col-span-7">
            <div>
              <p className="font-mono text-xs text-cosmos-text-subtle">
                {UNIVERSE_TYPE_SINGULAR[obj.type]} · {obj.classificationLabel} ·{" "}
                {obj.nameEn}
              </p>
              <h1 className="mt-2 text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-cosmos-text sm:text-5xl">
                {obj.namePt}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-cosmos-text-muted">
                {obj.summary}
              </p>
            </div>

            {/* Mídia verificada ou aviso honesto de ausência de imagem */}
            {primaryMedia ? (
              <figure className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between gap-2 font-mono text-[11px] text-cosmos-text-subtle">
                  <span>{MEDIA_TYPE_LABEL[primaryMedia.type]}</span>
                  <span>Mídia verificada</span>
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-control border border-cosmos-border bg-cosmos-surface">
                  <Image
                    src={primaryMedia.url}
                    alt={primaryMedia.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className={
                      primaryMedia.type === "texture"
                        ? "object-cover"
                        : "object-contain bg-cosmos-bg"
                    }
                  />
                </div>
                <figcaption className="flex flex-col gap-1.5 text-xs leading-relaxed text-cosmos-text-muted">
                  {primaryMedia.caption && <p>{primaryMedia.caption}</p>}
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-cosmos-border pt-2 font-mono text-[11px] text-cosmos-text-subtle">
                    <span>Crédito: {primaryMedia.credit}</span>
                    <a
                      href={primaryMedia.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
                    >
                      Origem oficial
                    </a>
                  </div>
                  <p className="font-mono text-[10px] text-cosmos-text-subtle">
                    Licença: {primaryMedia.license}
                  </p>
                </figcaption>
              </figure>
            ) : (
              <div className="border-l-2 border-cosmos-border-strong py-2 pl-4">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  MÍDIA INDISPONÍVEL COM VERIFICAÇÃO
                </p>
                <p className="mt-1 text-sm leading-relaxed text-cosmos-text-muted">
                  {obj.mediaOmissionNote ??
                    "Nenhuma imagem oficial verificada está registrada para este objeto."}
                </p>
              </div>
            )}

            {/* Fatos verificados com fonte e nível */}
            <section
              aria-labelledby="facts-heading"
              className="cosmos-glass rounded-card p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    FATOS VERIFICADOS ({obj.facts.length})
                  </p>
                  <h2
                    id="facts-heading"
                    className="mt-1 text-xl font-semibold tracking-[-0.02em] text-cosmos-text sm:text-2xl"
                  >
                    O que as observações mostram
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-cosmos-text-subtle">
                  Níveis 1 a 3
                </span>
              </div>

              <ol className="mt-5 divide-y divide-cosmos-border/75">
                {obj.facts.map((fact) => (
                  <li key={fact.id} className="py-4 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] text-cosmos-text-subtle">
                      <span>{DIFFICULTY_LABEL[fact.difficulty]}</span>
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
                        className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
                      >
                        {fact.source.name}
                      </a>
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Perfil único do mundo, perigo, missões, colecionável, easter egg e linha do tempo real (Estágio S4) */}
            {worldProfile && <WorldProfilePanel worldId={worldProfile.id} />}

            {/* Conteúdo verificado migrado da antiga seção "Camadas da atmosfera terrestre" */}
            {obj.slug === "terra" && (
              <section
                aria-labelledby="earth-atmosphere-heading"
                className="rounded-panel border border-cosmos-border bg-cosmos-surface p-6"
              >
                <div className="space-y-1">
                  <p className="font-mono text-xs text-cosmos-text-muted">
                    Perfil vertical · 0 km ao espaço profundo
                  </p>
                  <h2
                    id="earth-atmosphere-heading"
                    className="font-display text-xl font-semibold text-cosmos-text sm:text-2xl"
                  >
                    Camadas da atmosfera terrestre
                  </h2>
                </div>

                <ol className="mt-5 divide-y divide-cosmos-border">
                  {EARTH_ATMOSPHERE_LAYERS.filter(
                    (layer) => layer.id !== "espaco-profundo"
                  ).map((layer) => (
                    <li key={layer.id} className="space-y-2 py-4 first:pt-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-sans text-base font-semibold text-cosmos-text">
                          {layer.name}
                        </h3>
                        <span className="font-mono text-xs text-cosmos-cold">
                          {layer.altitudeRange} · {layer.temperature}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-cosmos-text-muted">
                        {layer.description}
                      </p>
                      <ul className="space-y-1 pl-4 text-xs leading-relaxed text-cosmos-text-muted list-disc">
                        {layer.keyPhenomena.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p className="font-mono text-[11px] text-cosmos-text-muted">
                        Fonte:{" "}
                        <a
                          href={layer.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
                        >
                          {layer.sourceName}
                        </a>
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          {/* Coluna direita: tabela de dados-chave, satélites/relacionados e espaço do quiz rápido */}
          <div className="flex flex-col gap-6 lg:col-span-5 lg:pt-12">
            {/* Tabela de dados-chave em mono */}
            <div className="cosmos-glass rounded-card p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-accent">
                  Dados-chave
                </p>
                <span className="font-mono text-[11px] text-cosmos-text-subtle">
                  Referência NASA / JPL
                </span>
              </div>

              <table className="mt-3 w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Parâmetros físicos e orbitais verificados de {obj.namePt}.
                </caption>
                <thead>
                  <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                    <th scope="col" className="py-2 pr-3 font-normal">
                      PARÂMETRO
                    </th>
                    <th scope="col" className="py-2 text-right font-normal">
                      VALOR
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cosmos-border/75">
                  {obj.keyData.map((datum) => (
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
                      <td className="py-3 text-right align-top font-mono text-xs whitespace-nowrap text-cosmos-text">
                        {datum.value}
                        {datum.unit ? ` ${datum.unit}` : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Satélites naturais ou corpos vinculados diretamente a este objeto */}
            {children.length > 0 && (
              <div className="border-t border-cosmos-border pt-6">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  {obj.type === "star"
                    ? "CORPOS EM ÓRBITA NO CATÁLOGO"
                    : `LUAS CATALOGADAS DE ${obj.namePt.toUpperCase()}`}
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {children.map((child) => (
                    <li key={child.id}>
                      <Link
                        href={`/universo/${child.slug}`}
                        className="inline-flex items-baseline gap-2 rounded-control border border-cosmos-border bg-cosmos-surface px-2.5 py-1.5 font-mono text-xs text-cosmos-text-muted transition-colors hover:border-cosmos-accent hover:text-cosmos-text"
                      >
                        <span>{child.namePt}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Objetos relacionados */}
            {related.length > 0 && (
              <div className="border-t border-cosmos-border pt-6">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  OBJETOS RELACIONADOS
                </p>
                <ul className="mt-3 divide-y divide-cosmos-border/75">
                  {related.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/universo/${item.slug}`}
                        className="group flex items-baseline justify-between gap-3 py-2.5 text-sm"
                      >
                        <span className="font-medium text-cosmos-text transition-colors group-hover:text-cosmos-accent">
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

            <AstronautGuide objectName={obj.namePt} facts={obj.facts} />

            {/* Quiz rápido de 3 perguntas gerado da base verificada (Etapa 2.5) */}
            <QuickObjectQuiz
              objectName={obj.namePt}
              questions={getQuickQuizForObject(obj.slug, 3)}
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
