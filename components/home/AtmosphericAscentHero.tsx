"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LineRevealTitle } from "@/components/signature/LiveTypography";
import { MagneticAction } from "@/components/signature/MicroInteractions";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { ButtonLink, Container, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { EARTH_ATMOSPHERE_LAYERS } from "@/lib/solar/atmosphere-layers";

const AtmosphericAscentScene = dynamic(
  () =>
    import("@/components/home/AtmosphericAscentScene").then(
      (m) => m.AtmosphericAscentScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-end pr-16">
        <Skeleton variant="circle" className="h-72 w-72 opacity-30" />
      </div>
    ),
  }
);

function formatUtcClock(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `UTC ${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

const DISCOVER_CARDS = [
  {
    href: "/explorar",
    title: "Explorar 3D",
    description:
      "Navegue pelo Sistema Solar, camadas planetárias, constelações e astronauta em 3D.",
    tag: "4 modos 3D",
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
    alt: "Sonda Parker Solar Probe em 3D da NASA",
  },
  {
    href: "/hoje",
    title: "Hoje no Espaço",
    description:
      "As fotografias astronômicas, asteroides próximos e atividade solar da NASA em tempo real.",
    tag: "NASA & NOAA",
    image:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
    alt: "Galáxia espiral M51 fotografada pelo Hubble (NASA/ESA)",
  },
  {
    href: "/universo",
    title: "Universo",
    description:
      "Enciclopédia espacial por escalas, Orrery em data real, vizinhança estelar e missões.",
    tag: "46 objetos",
    image: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
    alt: "Galáxia de Andrômeda (M31) registrada pela NASA",
  },
  {
    href: "/exoplanetas",
    title: "Exoplanetas",
    description:
      "Conheça mundos confirmados fora do nosso Sistema Solar com visualização 3D procedural.",
    tag: "Exoplanet Archive",
    image: "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    alt: "Conceito artístico oficial do sistema TRAPPIST-1 (NASA/JPL-Caltech)",
  },
] as const;

export function AtmosphericAscentHero() {
  const { liteMode, toggleLiteMode, reducedMotion } = useObservatory();

  const heroRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0.52, y: 0.55 });

  const [selectedLayerIdx, setSelectedLayerIdx] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [inView, setInView] = useState(true);
  const [utcClock, setUtcClock] = useState("UTC ----");

  useEffect(() => {
    const tick = () => setUtcClock(formatUtcClock(new Date()));
    const t = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX / Math.max(1, window.innerWidth);
      pointerRef.current.y = 1 - e.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const node = heroRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.02 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  const activeLayer =
    EARTH_ATMOSPHERE_LAYERS[selectedLayerIdx] ?? EARTH_ATMOSPHERE_LAYERS[0];

  return (
    <div className="flex flex-col">
      {/* ==================================================================
          1. HERO CINEMATOGRÁFICA (TERRA GIGANTE À DIREITA + TIPOGRAFIA EXPRESSIVA)
         ================================================================== */}
      <section
        ref={heroRef}
        aria-label="Abertura do observatório Cosmos"
        className="relative -mt-20 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-cosmos-bg pt-20 sm:-mt-24 sm:pt-24"
      >
        {/* Palco 3D em tela cheia */}
        <div className="absolute inset-0 z-0">
          {!webglFailed ? (
            <AtmosphericAscentScene
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
              liteMode={liteMode}
              paused={!tabVisible || !inView}
              onWebglError={() => setWebglFailed(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-end pr-16 opacity-60">
              <div className="h-[28rem] w-[28rem] rounded-full bg-gradient-to-tr from-[#071936] via-[#142C50] to-[#73BFFF]/50" />
            </div>
          )}

          {/* Gradientes atmosféricos de contraste (mobile vertical + desktop esquerda, topo e base) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,9,18,0.88)_0%,rgba(5,9,18,0.72)_48%,rgba(5,9,18,0.92)_100%)] lg:bg-[linear-gradient(90deg,rgba(5,9,18,0.96)_0%,rgba(5,9,18,0.82)_34%,rgba(5,9,18,0.22)_56%,transparent_75%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-cosmos-bg/90 via-cosmos-bg/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-cosmos-bg via-cosmos-bg/65 to-transparent"
          />
        </div>

        {/* Conteúdo principal da Hero */}
        <Container className="pointer-events-none relative z-10 flex flex-1 items-center py-10">
          <div className="pointer-events-auto max-w-xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cosmos-border bg-cosmos-surface/70 px-3.5 py-1 font-mono text-[11px] text-cosmos-sky backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-cosmos-cyan"
              />
              <span>Observatório Espacial · Terra · 0 a 12 km</span>
            </div>

            <div className="space-y-1">
              <LineRevealTitle
                as="h1"
                lines={["Da atmosfera da Terra"]}
                className="font-display text-[clamp(2.5rem,5vw,4.35rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-cosmos-text"
              />
              <p
                aria-hidden="true"
                className="cosmos-heading-accent font-display text-[clamp(2.5rem,5vw,4.35rem)] leading-[1.06] font-semibold tracking-[-0.035em]"
              >
                ao espaço profundo.
              </p>
            </div>

            <p className="max-w-md text-base leading-relaxed text-cosmos-text-muted sm:text-[17px]">
              Descubra os mistérios do espaço, explore planetas em 3D,
              exoplanetas confirmados e dados reais da NASA em uma jornada
              interativa pelo cosmos.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <MagneticAction>
                <ButtonLink href="/explorar" variant="primary" size="lg">
                  Explorar o Espaço em 3D →
                </ButtonLink>
              </MagneticAction>
              <ButtonLink href="/universo" variant="secondary" size="lg">
                Conhecer o Universo
              </ButtonLink>
            </div>

            <p className="pt-2 font-mono text-[11px] text-cosmos-text-subtle">
              {utcClock} ·{" "}
              <button
                type="button"
                aria-pressed={liteMode}
                onClick={toggleLiteMode}
                className="underline decoration-cosmos-border underline-offset-4 transition-colors hover:text-cosmos-sky"
              >
                Modo leve: {liteMode ? "ligado" : "desligado"}
              </button>
            </p>
          </div>
        </Container>

        {/* Faixa inferior da Hero: "Descubra o Cosmos" (4 cards fotográficos como na referência) */}
        <div className="relative z-10 pb-10 pt-2">
          <Container className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-cosmos-text sm:text-xl">
                Descubra o <span className="text-cosmos-sky">Cosmos</span>
              </h2>
              <Link
                href="/universo"
                className="font-mono text-xs text-cosmos-text-muted transition-colors hover:text-cosmos-sky"
              >
                Ver todas as seções →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DISCOVER_CARDS.map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="cosmos-glass group flex flex-col overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:border-cosmos-sky/45"
                >
                  <div className="relative h-32 w-full overflow-hidden bg-cosmos-bg-alt">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.image}
                      alt={card.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-cosmos-surface via-cosmos-surface/20 to-transparent"
                    />
                    <span className="absolute top-2.5 right-2.5 rounded-full border border-cosmos-border bg-cosmos-bg/80 px-2.5 py-0.5 font-mono text-[10px] text-cosmos-cyan backdrop-blur-md">
                      {card.tag}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-base font-medium text-cosmos-text transition-colors group-hover:text-cosmos-sky">
                        {card.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-cosmos-text-muted">
                        {card.description}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </div>
      </section>

      {/* ==================================================================
          2. NAVEGAÇÃO PELAS CAMADAS ATMOSFÉRICAS DA TERRA (ABAIIXO DA HERO)
         ================================================================== */}
      <section
        aria-labelledby="atmosphere-heading"
        className="relative z-10 border-t border-cosmos-border bg-cosmos-bg-alt/80 py-16 sm:py-24"
      >
        <Container className="space-y-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs text-cosmos-cyan">
                Perfil vertical · Terra ao espaço
              </p>
              <h2
                id="atmosphere-heading"
                className="font-display text-2xl font-semibold tracking-[-0.03em] text-cosmos-text sm:text-4xl"
              >
                Camadas da atmosfera terrestre
              </h2>
              <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
                Selecione uma faixa de altitude para inspecionar temperatura,
                fenômenos físicos e limites orbitais verificados pela NASA.
              </p>
            </div>
            <Link
              href="/explorar"
              className="font-mono text-xs text-cosmos-sky transition-colors hover:text-cosmos-cyan"
            >
              Abrir corte 3D completo →
            </Link>
          </div>

          {/* Seletor elegante em pílulas das 6 camadas */}
          <div
            role="tablist"
            aria-label="Camadas atmosféricas da Terra"
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
          >
            {EARTH_ATMOSPHERE_LAYERS.map((layer, idx) => {
              const active = idx === selectedLayerIdx;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedLayerIdx(idx)}
                  className={cn(
                    "flex flex-col items-start rounded-card border p-3.5 text-left transition-all duration-200",
                    active
                      ? "border-cosmos-sky/60 bg-cosmos-deep/75 text-white shadow-[0_8px_28px_-12px_rgba(66,217,232,0.45)]"
                      : "border-cosmos-border bg-cosmos-surface/70 text-cosmos-text-muted hover:border-cosmos-border-strong hover:bg-cosmos-elevated/70 hover:text-cosmos-text"
                  )}
                >
                  <span className="font-mono text-[10px] text-cosmos-cyan">
                    {layer.altitudeRange.replace("Acima de ", "> ")}
                  </span>
                  <span className="mt-1 font-display text-sm font-medium">
                    {layer.name.split(" &")[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Painel científico detalhado da camada ativa */}
          <div className="cosmos-glass grid grid-cols-1 gap-8 rounded-card p-6 sm:p-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-cosmos-cyan/35 bg-cosmos-cyan/10 px-3 py-0.5 font-mono text-[11px] text-cosmos-cyan">
                  {activeLayer.altitudeRange}
                </span>
                <span className="font-mono text-xs text-cosmos-accent">
                  {activeLayer.temperature}
                </span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-cosmos-text sm:text-3xl">
                {activeLayer.name}
              </h3>
              <p className="text-sm font-medium text-cosmos-sky">
                {activeLayer.subtitle}
              </p>
              <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
                {activeLayer.description}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-cosmos-border pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-cosmos-text-subtle">
                  Fenômenos observados
                </p>
                <ul className="space-y-2.5 text-sm text-cosmos-text-muted">
                  {activeLayer.keyPhenomena.map((item) => (
                    <li
                      key={item}
                      className="border-l-2 border-cosmos-sky/50 pl-3 leading-relaxed"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cosmos-border pt-4 font-mono text-[11px] text-cosmos-text-subtle">
                <span>Destaque: {activeLayer.highlightBadge}</span>
                <a
                  href={activeLayer.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cosmos-sky underline decoration-cosmos-border underline-offset-4 hover:text-cosmos-cyan"
                >
                  Fonte: {activeLayer.sourceName} ↗
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ==================================================================
          3. DESCOBERTAS & ACESSO RÁPIDO AO QUIZ 3D
         ================================================================== */}
      <section
        aria-labelledby="quiz-banner-heading"
        className="relative z-10 border-t border-cosmos-border bg-cosmos-bg py-16 sm:py-20"
      >
        <Container>
          <div className="cosmos-glass flex flex-col items-start justify-between gap-8 rounded-card p-7 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs text-cosmos-cyan">
                Desafio interativo · Dados reais do NASA Exoplanet Archive
              </p>
              <h2
                id="quiz-banner-heading"
                className="font-display text-2xl font-semibold tracking-[-0.03em] text-cosmos-text sm:text-3xl"
              >
                Pronto para testar seus conhecimentos no Quiz Espacial 3D?
              </h2>
              <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
                Analise exoplanetas em 3D em tempo real, compare temperatura de
                equilíbrio e raio planetário ou desafie-se nos modos Sistema
                Solar, Galáxias e Misto.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="/quiz" variant="primary" size="lg">
                Iniciar Quiz 3D →
              </ButtonLink>
              <ButtonLink href="/universo/orrery" variant="secondary" size="lg">
                Abrir Orrery em Data Real
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
