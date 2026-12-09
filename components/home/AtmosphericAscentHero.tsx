"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MagneticAction } from "@/components/signature/MicroInteractions";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { ButtonLink, Container, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { EARTH_ATMOSPHERE_LAYERS } from "@/lib/solar/atmosphere-layers";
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
  { eyebrow: string; description: string }
> = {
  mercurio: {
    eyebrow: "O MENOR PLANETA",
    description:
      "Mercúrio é o planeta mais próximo do Sol e o menor do Sistema Solar. Sem uma atmosfera densa para reter calor, sua superfície crivada de crateras alterna entre extremos térmicos de -180 °C à noite e +430 °C ao meio-dia.",
  },
  venus: {
    eyebrow: "O MUNDO MAIS QUENTE",
    description:
      "Segundo planeta a partir do Sol, Vênus gira em sentido retrógrado sob uma atmosfera espessa de dióxido de carbono. Seu efeito estufa extremo mantém a superfície acima de 460 °C — mais quente que Mercúrio.",
  },
  terra: {
    eyebrow: "O PLANETA AZUL",
    description:
      "A Terra é o terceiro planeta a partir do Sol. A inclinação de seu eixo de rotação produz as estações do ano, enquanto a interação gravitacional com a Lua gera as marés, estabiliza sua orientação e protege oceanos líquidos estáveis.",
  },
  marte: {
    eyebrow: "O PLANETA VERMELHO",
    description:
      "Marte é um mundo desértico e frio marcado por óxido de ferro em sua poeira superficial. Abriga o maior vulcão do Sistema Solar, Olympus Mons, e evidências geológicas claras de antigos rios e lagos.",
  },
  jupiter: {
    eyebrow: "O GIGANTE GASOSO",
    description:
      "Quinto e maior planeta do Sistema Solar, Júpiter reúne mais do dobro da massa de todos os outros planetas somados. Suas faixas de nuvens dinâmicas e a Grande Mancha Vermelha giram em menos de dez horas.",
  },
  saturno: {
    eyebrow: "O SENHOR DOS ANÉIS",
    description:
      "Sexto planeta a partir do Sol, Saturno destaca-se por seu vasto sistema de anéis compostos por bilhões de fragmentos de gelo e rocha, além de luas notáveis como Titã e Encélado.",
  },
  urano: {
    eyebrow: "O GIGANTE INCLINADO",
    description:
      "Urano é um gigante de gelo que gira praticamente deitado sobre o plano de sua órbita, com inclinação axial de 97,8°. O metano em sua atmosfera superior absorve luz vermelha e lhe confere o tom azul-ciano.",
  },
  netuno: {
    eyebrow: "O MUNDO DOS VENTOS",
    description:
      "Oitavo e mais distante planeta do Sistema Solar, Netuno é um gigante de gelo escuro e varrido pelos ventos mais velozes já registrados entre os planetas, superando 2 000 km/h.",
  },
};

const DISCOVER_CARDS = [
  {
    href: "/explorar",
    title: "Explorar 3D",
    description:
      "Navegue pelo Sistema Solar, camadas planetárias, constelações e astronauta oficial da NASA.",
    tag: "4 modos 3D",
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
    alt: "Modelo 3D oficial da sonda Parker Solar Probe (NASA)",
  },
  {
    href: "/hoje",
    title: "Hoje no Espaço",
    description:
      "Imagem astronômica do dia, asteroides próximos e monitoramento de atividade solar em tempo real.",
    tag: "NASA & NOAA",
    image:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
    alt: "Região de formação estelar capturada pelo Telescópio Espacial Hubble (NASA/ESA)",
  },
  {
    href: "/universo",
    title: "Universo",
    description:
      "Enciclopédia espacial por escalas, Orrery em data real, vizinhança estelar e missões 3D.",
    tag: "46 objetos",
    image: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
    alt: "Campo estelar profundo observado pela NASA",
  },
  {
    href: "/exoplanetas",
    title: "Exoplanetas",
    description:
      "Mundos confirmados fora do Sistema Solar com filtros científicos e visualização 3D procedural.",
    tag: "Exoplanet Archive",
    image: "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    alt: "Conceito artístico oficial do sistema TRAPPIST-1 (NASA/JPL-Caltech)",
  },
] as const;

export function AtmosphericAscentHero() {
  const { liteMode, toggleLiteMode, reducedMotion } = useObservatory();

  const heroRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });

  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetId>("terra");
  const [selectedLayerIdx, setSelectedLayerIdx] = useState(0);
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
  const activeLayer =
    EARTH_ATMOSPHERE_LAYERS[selectedLayerIdx] ?? EARTH_ATMOSPHERE_LAYERS[0];

  return (
    <div className="flex flex-col">
      {/* ==================================================================
          1. HERO EDITORIAL CINEMATOGRÁFICA (SERIFA MONUMENTAL + PLANETA INTEIRO)
         ================================================================== */}
      <section
        ref={heroRef}
        aria-label="Abertura do observatório Cosmos"
        className="relative -mt-20 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden pt-20 sm:-mt-24 sm:pt-24"
      >
        {/* Palco 3D em tela cheia com planeta inteiro flutuante à direita */}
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
            <div className="flex h-full w-full items-center justify-end pr-20 opacity-70">
              <div className="h-[24rem] w-[24rem] rounded-full bg-gradient-to-br from-[#38D9F5]/60 via-[#162E56] to-[#040914] shadow-[-16px_-16px_60px_rgba(56,217,245,0.28)]" />
            </div>
          )}

          {/* Contraste limpo para mobile sem ofuscar o planeta no desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,16,32,0.82)_0%,rgba(7,16,32,0.58)_45%,rgba(4,9,20,0.92)_100%)] lg:bg-[linear-gradient(90deg,rgba(7,16,32,0.84)_0%,rgba(7,16,32,0.45)_38%,transparent_64%)]"
          />
        </div>

        {/* Coluna editorial principal à esquerda */}
        <Container className="pointer-events-none relative z-10 flex flex-1 items-center py-12 lg:py-0">
          <div className="pointer-events-auto max-w-lg">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-cosmos-text/85 sm:text-xs">
              {heroCopy.eyebrow}
            </p>

            <h1 className="mt-3 font-display text-[3.5rem] leading-[1.02] font-normal uppercase tracking-[0.07em] text-white sm:text-[4.75rem] lg:text-[5.6rem]">
              {activePlanet.name}
            </h1>

            {/* Linha horizontal ciano característica da referência */}
            <div
              aria-hidden="true"
              className="mt-7 h-[2px] w-12 bg-cosmos-cyan"
            />

            <p className="mt-6 max-w-[430px] text-sm leading-[1.78] text-cosmos-text-muted sm:text-[15px]">
              {heroCopy.description}
            </p>

            {/* Dupla de ações luminosas: botão pill branco + botão circular branco play */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <MagneticAction>
                <ButtonLink
                  href={`/universo/${activePlanet.id}`}
                  variant="primary"
                  size="lg"
                >
                  Saiba mais
                </ButtonLink>
              </MagneticAction>

              <Link
                href="/explorar"
                aria-label="Abrir explorador 3D interativo do Sistema Solar"
                title="Abrir explorador 3D interativo"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#071020] shadow-[0_0_28px_rgba(255,255,255,0.3)] transition-all duration-200 hover:scale-105 hover:bg-[#f0f7ff] hover:shadow-[0_0_38px_rgba(255,255,255,0.48)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-cyan"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="ml-0.5 h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path d="M4.25 2.75a.75.75 0 0 1 1.14-.64l7.75 4.75a.75.75 0 0 1 0 1.28l-7.75 4.75A.75.75 0 0 1 4.25 12.25v-9.5Z" />
                </svg>
              </Link>
            </div>
          </div>
        </Container>

        {/* Barra inferior ultra-minimalista para alternar o planeta em destaque */}
        <div className="relative z-10 border-t border-white/10 bg-[#050c19]/50 backdrop-blur-md">
          <Container className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div
              role="tablist"
              aria-label="Selecionar planeta em destaque"
              className="flex items-center gap-5 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:gap-7 [&::-webkit-scrollbar]:hidden"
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
                      "relative shrink-0 pb-1 font-sans text-xs tracking-[0.06em] transition-colors",
                      active
                        ? "font-medium text-white"
                        : "text-cosmos-text-subtle hover:text-cosmos-text-muted"
                    )}
                  >
                    <span className="mr-1.5 font-mono text-[10px] opacity-65">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {planet.name}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-cosmos-cyan"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden items-center gap-4 font-mono text-[11px] text-cosmos-text-subtle lg:flex">
              <span>{activePlanet.facts.diameter}</span>
              <span aria-hidden="true">·</span>
              <span>{activePlanet.facts.distanceFromSun}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                aria-pressed={liteMode}
                onClick={toggleLiteMode}
                className="transition-colors hover:text-cosmos-cyan"
              >
                Modo leve: {liteMode ? "ON" : "OFF"}
              </button>
            </div>
          </Container>
        </div>
      </section>

      {/* ==================================================================
          2. DESCUBRA O COSMOS (MÓDULOS EDITORIAIS COM FOTOGRAFIA NASA)
         ================================================================== */}
      <section
        aria-labelledby="discover-heading"
        className="relative z-10 border-t border-white/10 bg-[#060e1d]/80 py-16 sm:py-24"
      >
        <Container className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2.5">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-cosmos-cyan">
                Observatório interativo
              </p>
              <h2
                id="discover-heading"
                className="font-display text-3xl font-normal tracking-[0.01em] text-white sm:text-4xl"
              >
                Descubra o Cosmos
              </h2>
              <div aria-hidden="true" className="h-[2px] w-10 bg-cosmos-cyan" />
            </div>
            <Link
              href="/universo"
              className="font-mono text-xs text-cosmos-text-muted transition-colors hover:text-cosmos-cyan"
            >
              Ver todas as escalas →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DISCOVER_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="cosmos-glass group flex flex-col overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:border-cosmos-cyan/45"
              >
                <div className="relative h-36 w-full overflow-hidden bg-cosmos-bg-alt">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#091427] via-[#091427]/20 to-transparent"
                  />
                  <span className="absolute top-3 right-3 rounded-full border border-white/15 bg-[#071020]/80 px-2.5 py-0.5 font-mono text-[10px] text-cosmos-cyan backdrop-blur-md">
                    {card.tag}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-xl font-normal text-white transition-colors group-hover:text-cosmos-cyan">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-cosmos-text-muted">
                      {card.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ==================================================================
          3. PERFIL VERTICAL DA ATMOSFERA TERRESTRE
         ================================================================== */}
      <section
        aria-labelledby="atmosphere-heading"
        className="relative z-10 border-t border-white/10 bg-[#050b18]/90 py-16 sm:py-24"
      >
        <Container className="space-y-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2.5">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-cosmos-cyan">
                Perfil vertical · Terra ao espaço
              </p>
              <h2
                id="atmosphere-heading"
                className="font-display text-3xl font-normal text-white sm:text-4xl"
              >
                Camadas da atmosfera terrestre
              </h2>
              <div aria-hidden="true" className="h-[2px] w-10 bg-cosmos-cyan" />
              <p className="pt-1 text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
                Selecione uma faixa de altitude para inspecionar temperatura,
                fenômenos físicos e limites orbitais verificados pela NASA.
              </p>
            </div>
            <Link
              href="/explorar"
              className="font-mono text-xs text-cosmos-cyan transition-colors hover:text-white"
            >
              Abrir corte 3D completo →
            </Link>
          </div>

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
                    "flex flex-col items-start rounded-control border p-3.5 text-left transition-all duration-200",
                    active
                      ? "border-cosmos-cyan/65 bg-cosmos-deep/75 text-white"
                      : "border-cosmos-border bg-cosmos-surface/60 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-white"
                  )}
                >
                  <span className="font-mono text-[10px] text-cosmos-cyan">
                    {layer.altitudeRange.replace("Acima de ", "> ")}
                  </span>
                  <span className="mt-1 font-sans text-sm font-medium">
                    {layer.name.split(" &")[0]}
                  </span>
                </button>
              );
            })}
          </div>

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
              <h3 className="font-display text-2xl font-normal text-white sm:text-3xl">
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
                      className="border-l-2 border-cosmos-cyan/50 pl-3 leading-relaxed"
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
                  className="text-cosmos-cyan underline decoration-cosmos-border underline-offset-4 hover:text-white"
                >
                  Fonte: {activeLayer.sourceName} ↗
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ==================================================================
          4. CHAMADA EDITORIAL PARA O QUIZ 3D & ORRERY
         ================================================================== */}
      <section
        aria-labelledby="quiz-banner-heading"
        className="relative z-10 border-t border-white/10 bg-[#040914] py-16 sm:py-20"
      >
        <Container>
          <div className="cosmos-glass flex flex-col items-start justify-between gap-8 rounded-card p-7 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-cosmos-cyan">
                Desafio interativo · NASA Exoplanet Archive
              </p>
              <h2
                id="quiz-banner-heading"
                className="font-display text-2xl font-normal text-white sm:text-4xl"
              >
                Pronto para o Quiz Espacial 3D?
              </h2>
              <div aria-hidden="true" className="h-[2px] w-10 bg-cosmos-cyan" />
              <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
                Analise exoplanetas em 3D em tempo real, compare temperatura de
                equilíbrio e raio planetário ou desafie-se nos modos Sistema
                Solar, Galáxias e Misto.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5">
              <ButtonLink href="/quiz" variant="primary" size="lg">
                Iniciar Quiz 3D
              </ButtonLink>
              <ButtonLink href="/universo/orrery" variant="secondary" size="lg">
                Orrery em Data Real
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
