"use client";

import { ArrowRight, Mouse, Play, Rocket, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { ButtonLink, Container, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { PLANETS, type PlanetId } from "@/lib/solar/planets";

const AtmosphericAscentScene = dynamic(
  () =>
    import("@/components/home/AtmosphericAscentScene").then(
      (m) => m.AtmosphericAscentScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-end pr-20">
        <Skeleton variant="circle" className="h-80 w-80 opacity-25" />
      </div>
    ),
  }
);

const DISCOVER_SECTIONS = [
  {
    href: "/explorar",
    title: "Explorar 3D",
    description: "Navegue pelo Sistema Solar em modelos tridimensionais.",
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
    alt: "Sonda espacial Parker Solar Probe em modelo 3D oficial da NASA",
    credit: "NASA 3D",
  },
  {
    href: "/hoje",
    title: "Hoje no Espaço",
    description: "As imagens mais impressionantes da NASA em tempo real.",
    image:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
    alt: "Região de formação estelar capturada pelo Telescópio Espacial Hubble (NASA/ESA)",
    credit: "NASA / Hubble",
  },
  {
    href: "/universo",
    title: "Universo",
    description: "Uma jornada pelas escalas do cosmos.",
    image: "https://images-assets.nasa.gov/image/PIA15416/PIA15416~medium.jpg",
    alt: "Galáxia espiral de Andrômeda (M31) observada pela NASA/JPL",
    credit: "NASA / JPL",
  },
  {
    href: "/exoplanetas",
    title: "Exoplanetas",
    description: "Conheça mundos além do nosso sistema.",
    image: "https://images-assets.nasa.gov/image/PIA19825/PIA19825~medium.jpg",
    alt: "Conceito artístico oficial de exoplaneta confirmado pela NASA",
    credit: "NASA / Ames",
  },
] as const;

export function AtmosphericAscentHero() {
  const { liteMode, reducedMotion } = useObservatory();

  const heroRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });

  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetId>("terra");
  const [webglFailed, setWebglFailed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [inView, setInView] = useState(true);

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

  return (
    <div className="relative flex flex-col">
      {/* 1. Hero Cinematográfico + Terra 3D Gigante à direita (idêntico à Tela 1 da referência) */}
      <section
        ref={heroRef}
        aria-label="Abertura Explore o Universo"
        className="relative -mt-[68px] flex min-h-[640px] w-full flex-col justify-center overflow-hidden pt-[84px] pb-8 lg:min-h-[660px]"
      >
        {/* Brilho radial atmosférico azul atrás da Terra 3D */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[2%] z-0 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-cosmos-cta/20 blur-[95px] lg:h-[680px] lg:w-[680px]"
        />

        {/* Palco WebGL da Terra 3D */}
        <div className="absolute inset-0 z-[1]">
          {!webglFailed ? (
            <AtmosphericAscentScene
              planetId={selectedPlanetId}
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
              liteMode={liteMode}
              paused={!tabVisible || !inView}
              onWebglError={() => setWebglFailed(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-end pr-20 opacity-80">
              <div className="h-80 w-80 rounded-full border border-cosmos-accent/40 bg-cosmos-surface shadow-[0_0_80px_rgba(37,132,255,0.3)]" />
            </div>
          )}

          {/* Gradiente de proteção de leitura sutil à esquerda (sobretudo no mobile) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-cosmos-bg via-cosmos-bg/75 to-transparent lg:via-cosmos-bg/35"
          />
        </div>

        <Container className="pointer-events-none relative z-10 flex flex-1 flex-col justify-center">
          <div className="pointer-events-auto max-w-xl space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-cosmos-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Observatório Espacial Interativo</span>
            </div>

            <h1 className="font-display text-5xl leading-[1.04] font-extrabold tracking-[-0.03em] text-cosmos-text sm:text-6xl lg:text-[4.25rem]">
              Explore o
              <span className="cosmos-text-gradient block">Universo</span>
            </h1>

            <p className="max-w-md text-base leading-relaxed text-cosmos-text-muted sm:text-[17px]">
              Descubra os mistérios do espaço, explore planetas, galáxias e
              muito mais em uma jornada interativa pelo cosmos.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <ButtonLink href="/explorar" variant="primary" size="lg">
                <Rocket className="h-4 w-4" aria-hidden="true" />
                <span>Começar Exploração</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>

              <ButtonLink
                href="/explorar?modo=astronauta"
                variant="secondary"
                size="lg"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Assistir Demo 3D</span>
              </ButtonLink>
            </div>

            {/* Seletor rápido de planetas + indicador "Role para explorar" */}
            <div className="flex flex-wrap items-center gap-5 pt-4">
              <a
                href="#descubra"
                className="inline-flex items-center gap-2 text-xs font-medium text-cosmos-text-muted transition-colors hover:text-cosmos-text"
              >
                <Mouse
                  className="h-4 w-4 text-cosmos-accent"
                  aria-hidden="true"
                />
                <span>Role para explorar</span>
              </a>

              <div
                role="tablist"
                aria-label="Trocar planeta 3D na abertura"
                className="no-scrollbar hidden items-center gap-1.5 overflow-x-auto rounded-full border border-cosmos-border/75 bg-cosmos-surface/70 px-2 py-1 backdrop-blur-md sm:inline-flex"
              >
                {PLANETS.slice(0, 6).map((planet) => {
                  const active = planet.id === selectedPlanetId;
                  return (
                    <button
                      key={planet.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedPlanetId(planet.id)}
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                        active
                          ? "bg-cosmos-cta text-cosmos-text"
                          : "text-cosmos-text-muted hover:text-cosmos-text"
                      )}
                    >
                      {planet.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Seção "Descubra o Cosmos" (4 cards visuais idênticos à faixa inferior da Tela 1) */}
      <section
        id="descubra"
        aria-labelledby="discover-heading"
        className="relative z-10 pb-16 pt-4 sm:pb-24"
      >
        <Container className="space-y-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] tracking-wider uppercase text-cosmos-text-muted">
                Experiências Principais
              </p>
              <h2
                id="discover-heading"
                className="mt-1 font-display text-2xl font-bold text-cosmos-text sm:text-3xl"
              >
                Descubra o <span className="cosmos-text-gradient">Cosmos</span>
              </h2>
            </div>

            <Link
              href="/universo"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
            >
              <span>Ver todas as seções</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DISCOVER_SECTIONS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="cosmos-glass group flex flex-col overflow-hidden rounded-panel transition-all duration-200 hover:-translate-y-1 hover:border-cosmos-accent/50"
              >
                <div className="cosmos-image-veil relative aspect-[16/10] w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-2.5 bottom-2 z-10 font-mono text-[10px] text-cosmos-text/80">
                    {card.credit}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <h3 className="font-display text-base font-bold text-cosmos-text transition-colors group-hover:text-cosmos-accent">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-cosmos-text-muted">
                      {card.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Atalhos rápidos adicionais para Camadas da Terra e Quiz Espacial 3D */}
          <div className="grid grid-cols-1 gap-5 pt-4 md:grid-cols-2">
            <Link
              href="/explorar?modo=camadas"
              className="cosmos-glass group flex items-center justify-between gap-4 rounded-panel p-5 transition-all hover:border-cosmos-accent/50"
            >
              <div>
                <span className="font-mono text-[11px] text-cosmos-accent">
                  Estrutura Planetária em 3D
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-cosmos-text">
                  Camadas da Terra
                </h3>
                <p className="mt-1 text-xs text-cosmos-text-muted">
                  Inspecione Crosta, Manto, Núcleo Externo e Núcleo Interno em
                  corte transversal 3D interativo.
                </p>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface text-cosmos-accent transition-transform group-hover:translate-x-1">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/quiz"
              className="cosmos-glass group flex items-center justify-between gap-4 rounded-panel p-5 transition-all hover:border-cosmos-accent/50"
            >
              <div>
                <span className="font-mono text-[11px] text-cosmos-accent">
                  Desafio Interativo · Ranking Global
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-cosmos-text">
                  Quiz Espacial 3D
                </h3>
                <p className="mt-1 text-xs text-cosmos-text-muted">
                  Responda desafios sobre habitabilidade de exoplanetas, Sistema
                  Solar e galáxias com pontuação validada.
                </p>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface text-cosmos-accent transition-transform group-hover:translate-x-1">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
