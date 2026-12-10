"use client";

import { ArrowRight, Play } from "lucide-react";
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
      <div className="flex h-full w-full items-center justify-end pr-24">
        <Skeleton variant="circle" className="h-72 w-72 opacity-20" />
      </div>
    ),
  }
);

const HERO_PLANET_COPY: Record<
  PlanetId,
  { meta: string; description: string }
> = {
  mercurio: {
    meta: "01 · Planeta rochoso",
    description:
      "Mercúrio é o planeta mais próximo do Sol e o menor do Sistema Solar. Sem atmosfera densa para reter calor, alterna entre -180 °C à noite e +430 °C ao meio-dia.",
  },
  venus: {
    meta: "02 · Planeta rochoso",
    description:
      "Segundo planeta a partir do Sol, Vênus gira em sentido retrógrado sob uma atmosfera espessa de dióxido de carbono que mantém a superfície acima de 460 °C.",
  },
  terra: {
    meta: "03 · Planeta rochoso",
    description:
      "A Terra é o terceiro planeta a partir do Sol. A inclinação de seu eixo produz as estações do ano, enquanto a Lua estabiliza sua rotação e impulsiona as marés oceânicas.",
  },
  marte: {
    meta: "04 · Planeta rochoso",
    description:
      "Marte é um mundo desértico e frio marcado por óxido de ferro na superfície. Abriga o maior vulcão do Sistema Solar, Olympus Mons, e registros de antigos rios.",
  },
  jupiter: {
    meta: "05 · Gigante gasoso",
    description:
      "Quinto e maior planeta do Sistema Solar, Júpiter reúne mais do dobro da massa de todos os outros planetas somados e completa uma rotação em menos de dez horas.",
  },
  saturno: {
    meta: "06 · Gigante gasoso",
    description:
      "Sexto planeta a partir do Sol, Saturno destaca-se por seu vasto sistema de anéis de gelo e rocha e por luas notáveis como Titã e Encélado.",
  },
  urano: {
    meta: "07 · Gigante de gelo",
    description:
      "Urano gira praticamente deitado sobre o plano de sua órbita, com inclinação axial de 97,8°, e apresenta atmosfera rica em hidrogênio, hélio e metano.",
  },
  netuno: {
    meta: "08 · Gigante de gelo",
    description:
      "Oitavo e mais distante planeta do Sistema Solar, Netuno é varrido pelos ventos mais velozes registrados entre os planetas, superando 2 000 km/h.",
  },
};

const DESTINATIONS = [
  {
    href: "/explorar",
    title: "Sistema Solar",
    description:
      "Explore o Sol, os oito planetas em 3D e as constelações em coordenadas reais.",
    tag: "3D interativo",
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
    alt: "Modelo 3D oficial da sonda Parker Solar Probe (NASA)",
    credit: "NASA 3D Resources",
  },
  {
    href: "/hoje",
    title: "Hoje no espaço",
    description:
      "Imagem astronômica do dia, asteroides próximos e monitoramento solar em tempo real.",
    tag: "NASA & NOAA",
    image:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
    alt: "Região de formação estelar capturada pelo Telescópio Espacial Hubble (NASA/ESA)",
    credit: "NASA / ESA Hubble",
  },
  {
    href: "/universo",
    title: "Universo",
    description:
      "Enciclopédia por escalas, Orrery em data real, vizinhança estelar, galáxias e missões.",
    tag: "46 objetos",
    image: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
    alt: "Campo estelar profundo observado pela NASA",
    credit: "NASA / JPL",
  },
  {
    href: "/exoplanetas",
    title: "Exoplanetas",
    description:
      "Mundos confirmados fora do Sistema Solar com filtros científicos e esferas 3D procedurais.",
    tag: "Conceito artístico",
    image: "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    alt: "Conceito artístico oficial do sistema TRAPPIST-1 (NASA/JPL-Caltech)",
    credit: "NASA / JPL-Caltech",
  },
] as const;

export function AtmosphericAscentHero() {
  const { liteMode, toggleLiteMode, reducedMotion } = useObservatory();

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

  const activePlanet =
    PLANETS.find((p) => p.id === selectedPlanetId) ?? PLANETS[2];
  const heroCopy = HERO_PLANET_COPY[selectedPlanetId];

  return (
    <div className="flex flex-col">
      {/* 1. Abertura principal (cena de abertura completa será construída no Estágio H2) */}
      <section
        ref={heroRef}
        aria-label="Abertura do observatório Cosmos"
        className="relative -mt-16 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-cosmos-bg pt-16"
      >
        <div className="absolute inset-0 z-0">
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
            <div className="flex h-full w-full items-center justify-end pr-20 opacity-75">
              <div className="h-80 w-80 rounded-full border border-cosmos-border bg-cosmos-surface" />
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cosmos-bg/40 lg:hidden"
          />
        </div>

        <Container className="pointer-events-none relative z-10 flex flex-1 items-center py-12 lg:py-0">
          <div className="pointer-events-auto max-w-lg space-y-6">
            <p className="font-mono text-xs text-cosmos-text-muted">
              {heroCopy.meta}
            </p>

            <h1 className="font-display text-4xl leading-[1.06] font-semibold tracking-[-0.03em] text-cosmos-text sm:text-6xl lg:text-7xl">
              {activePlanet.name}
            </h1>

            <p className="max-w-md text-base leading-relaxed text-cosmos-text-muted">
              {heroCopy.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ButtonLink href="/explorar" variant="primary" size="lg">
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Explorar Sistema Solar</span>
              </ButtonLink>
              <ButtonLink
                href={`/universo/${activePlanet.id}`}
                variant="secondary"
                size="lg"
              >
                <span>Ver ficha de {activePlanet.name}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </Container>

        {/* Seletor discreto de planetas */}
        <div className="relative z-10 border-t border-cosmos-border bg-cosmos-surface/90 backdrop-blur-md">
          <Container className="flex flex-wrap items-center justify-between gap-4 py-3">
            <div
              role="tablist"
              aria-label="Selecionar planeta em destaque"
              className="no-scrollbar flex items-center gap-5 overflow-x-auto pb-0.5 sm:gap-6"
            >
              {PLANETS.map((planet, index) => {
                const active = planet.id === selectedPlanetId;
                return (
                  <button
                    key={planet.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedPlanetId(planet.id)}
                    className={cn(
                      "relative shrink-0 pb-1 text-xs font-medium transition-colors",
                      active
                        ? "text-cosmos-text"
                        : "text-cosmos-text-muted hover:text-cosmos-text"
                    )}
                  >
                    <span className="mr-1.5 font-mono text-[11px] opacity-70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {planet.name}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-cosmos-accent"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden items-center gap-4 font-mono text-xs text-cosmos-text-muted lg:flex">
              <span>{activePlanet.facts.diameter}</span>
              <span aria-hidden="true">·</span>
              <span className="text-cosmos-cold">
                {activePlanet.facts.distanceFromSun}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                aria-pressed={liteMode}
                onClick={toggleLiteMode}
                className="transition-colors hover:text-cosmos-accent"
              >
                Modo leve: {liteMode ? "ON" : "OFF"}
              </button>
            </div>
          </Container>
        </div>
      </section>

      {/* 2. Destinos do observatório */}
      <section
        aria-labelledby="discover-heading"
        className="relative z-10 border-t border-cosmos-border bg-cosmos-bg py-16 sm:py-20"
      >
        <Container className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="font-mono text-xs text-cosmos-text-muted">
                Destinos do observatório
              </p>
              <h2
                id="discover-heading"
                className="font-display text-2xl font-semibold text-cosmos-text sm:text-3xl"
              >
                Por onde continuar a viagem
              </h2>
            </div>
            <Link
              href="/universo"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
            >
              <span>Ver todas as escalas</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DESTINATIONS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group flex flex-col overflow-hidden rounded-panel border border-cosmos-border bg-cosmos-surface transition-colors hover:border-cosmos-border-strong hover:bg-cosmos-elevated"
              >
                <div className="cosmos-image-veil aspect-[4/3] w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 z-10 rounded-tag border border-cosmos-border bg-cosmos-bg/90 px-2 py-0.5 font-mono text-[11px] text-cosmos-text-muted">
                    {card.tag}
                  </span>
                  <span className="absolute right-3 bottom-2 z-10 font-mono text-[10px] text-cosmos-text/85">
                    {card.credit}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-sans text-base font-semibold text-cosmos-text transition-colors group-hover:text-cosmos-accent">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                      {card.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* 3. Chamada para o Quiz */}
      <section
        aria-labelledby="quiz-banner-heading"
        className="relative z-10 border-t border-cosmos-border bg-cosmos-bg py-16 sm:py-20"
      >
        <Container>
          <div className="flex flex-col items-start justify-between gap-8 rounded-panel border border-cosmos-border bg-cosmos-surface p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-reading space-y-3">
              <p className="font-mono text-xs text-cosmos-text-muted">
                Desafio científico · NASA Exoplanet Archive
              </p>
              <h2
                id="quiz-banner-heading"
                className="font-display text-2xl font-semibold text-cosmos-text sm:text-3xl"
              >
                Teste seus conhecimentos no Quiz
              </h2>
              <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
                Avalie exoplanetas com dados reais, compare temperatura de
                equilíbrio e raio planetário ou desafie-se nos modos Sistema
                Solar, Galáxias e Misto.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="/quiz" variant="primary" size="lg">
                Iniciar Quiz
              </ButtonLink>
              <ButtonLink href="/universo/orrery" variant="secondary" size="lg">
                Abrir Orrery
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
