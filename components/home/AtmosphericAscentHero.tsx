"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LineRevealTitle } from "@/components/signature/LiveTypography";
import { MagneticAction } from "@/components/signature/MicroInteractions";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { ButtonLink, Container, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { EARTH_ATMOSPHERE_LAYERS } from "@/lib/solar/atmosphere-layers";

gsap.registerPlugin(ScrollTrigger);

const AtmosphericAscentScene = dynamic(
  () =>
    import("@/components/home/AtmosphericAscentScene").then(
      (m) => m.AtmosphericAscentScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-end pr-12">
        <Skeleton variant="circle" className="h-56 w-56 opacity-40" />
      </div>
    ),
  }
);

function formatUtcClock(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `UTC ${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

const PORTAL_DESTINATIONS = [
  {
    href: "/explorar",
    tag: "Simulador 3D",
    title: "Explorar o Espaço em 3D",
    description:
      "Sistema Solar interativo com Sol clicável, corte de camadas dos planetas, constelações reais e modo astronauta 3D.",
    accent: "text-cosmos-cyan border-cosmos-cyan/40",
  },
  {
    href: "/hoje",
    tag: "Ao vivo · NASA & NOAA",
    title: "Hoje no Espaço",
    description:
      "Imagem astronômica do dia, asteroides próximos da Terra e clima espacial com Sol em shader reagindo a tempestades reais.",
    accent: "text-cosmos-accent border-cosmos-accent/40",
  },
  {
    href: "/exoplanetas",
    tag: "NASA Exoplanet Archive",
    title: "Exoplanetas & Sistemas",
    description:
      "Mundos fora do Sistema Solar com esferas 3D procedurais, diagrama de órbita e conceitos artísticos oficiais da NASA.",
    accent: "text-cosmos-cyan border-cosmos-cyan/40",
  },
  {
    href: "/quiz",
    tag: "Desafio 3D + Ranking",
    title: "Quiz Espacial em 3D",
    description:
      "Inspecione planetas em 3D ao vivo, teste seus conhecimentos sobre habitabilidade, Sistema Solar e galáxias.",
    accent: "text-cosmos-accent border-cosmos-accent/40",
  },
] as const;

export function AtmosphericAscentHero() {
  const { liteMode, toggleLiteMode, reducedMotion, scrollToY } =
    useObservatory();

  const trackRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0.62, y: 0.62 });

  const [activeLayerIndex, setActiveLayerIndex] = useState(0);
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
    const node = trackRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.02 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  // Sincroniza rolagem com as 6 camadas atmosféricas (0 -> 1)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || reducedMotion) return;

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;
        const maxIdx = EARTH_ATMOSPHERE_LAYERS.length - 1;
        const nextIdx = Math.min(maxIdx, Math.floor(p * (maxIdx + 0.999)));
        setActiveLayerIndex((prev) => (prev === nextIdx ? prev : nextIdx));
      },
    });

    return () => trigger.kill();
  }, [reducedMotion]);

  const jumpToLayer = useCallback(
    (index: number) => {
      const maxIdx = EARTH_ATMOSPHERE_LAYERS.length - 1;
      const ratio = index / maxIdx;
      setActiveLayerIndex(index);
      progressRef.current = ratio;

      if (reducedMotion) return;
      const track = trackRef.current;
      if (!track) return;
      const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
      scrollToY(Math.round(scrollable * ratio));
    },
    [reducedMotion, scrollToY]
  );

  const currentLayer =
    EARTH_ATMOSPHERE_LAYERS[activeLayerIndex] ?? EARTH_ATMOSPHERE_LAYERS[0];
  const isInDeepSpace = activeLayerIndex === EARTH_ATMOSPHERE_LAYERS.length - 1;

  return (
    <div className="flex flex-col">
      {/* JORNADA VERTICAL DE SUBIDA: TROPOSFERA -> OZÔNIO -> MESOSFERA -> TERMOSFERA -> EXOSFERA -> ESPAÇO */}
      <section
        ref={trackRef}
        aria-label="Jornada vertical pelas camadas atmosféricas da Terra até o espaço"
        className={cn(
          "relative -mt-20 sm:-mt-24",
          reducedMotion ? "min-h-[100dvh]" : "h-[360vh]"
        )}
      >
        <div
          className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden pt-20 transition-colors duration-700 sm:pt-24"
          style={{
            background: `radial-gradient(ellipse 90% 80% at 72% 55%, ${currentLayer.skyColorHex} 0%, #060A14 78%)`,
          }}
        >
          {/* Palco 3D persistente com Terra GLSL + Foguete 3D + Astronauta 3D */}
          <div className="absolute inset-0 z-0">
            {!webglFailed ? (
              <AtmosphericAscentScene
                progressRef={progressRef}
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
                liteMode={liteMode}
                paused={!tabVisible || !inView}
                onWebglError={() => setWebglFailed(true)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-end pr-12 opacity-60">
                <div className="h-72 w-72 rounded-full border border-cosmos-cyan/40 bg-gradient-to-tr from-[#0B2247] via-[#1C5594] to-[#5CE1E6]/40" />
              </div>
            )}

            {/* Proteção suave de leitura à esquerda */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,10,20,0.92)_0%,rgba(6,10,20,0.72)_42%,rgba(6,10,20,0.16)_68%,transparent_88%)]"
            />
          </div>

          {/* Conteúdo principal da camada ativa */}
          <Container className="relative z-10 flex flex-1 items-center py-6">
            <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                {activeLayerIndex === 0 ? (
                  <>
                    <div className="inline-flex items-center gap-2.5 rounded-control border border-cosmos-cyan/35 bg-cosmos-surface/75 px-3 py-1 font-mono text-[11px] text-cosmos-cyan backdrop-blur-xs">
                      <span>DECOLAGEM DA TERRA</span>
                      <span className="text-cosmos-border-strong">·</span>
                      <span>{currentLayer.altitudeRange}</span>
                    </div>

                    <LineRevealTitle
                      as="h1"
                      lines={["Suba da Terra", "até o espaço profundo."]}
                      className="font-display text-[clamp(2.15rem,4.6vw,4.1rem)] leading-[1.04] font-bold tracking-[-0.03em] text-cosmos-text"
                    />

                    <p className="max-w-xl text-base leading-relaxed text-cosmos-text-muted sm:text-lg">
                      Role a página ou clique nas camadas ao lado para
                      atravessar a atmosfera terrestre — da Troposfera e Camada
                      de Ozônio até soltar o astronauta 3D no Sistema Solar.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="inline-flex items-center gap-2.5 rounded-control border border-cosmos-border-strong bg-cosmos-surface/80 px-3 py-1 font-mono text-[11px] backdrop-blur-xs">
                      <span className="text-cosmos-accent">
                        CAMADA {currentLayer.order} / 06
                      </span>
                      <span className="text-cosmos-border-strong">·</span>
                      <span className="text-cosmos-cyan">
                        {currentLayer.altitudeRange}
                      </span>
                    </div>

                    <h2 className="font-display text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.06] font-bold tracking-[-0.025em] text-cosmos-text">
                      {currentLayer.name}
                    </h2>

                    <p className="font-display text-base font-medium text-cosmos-cyan sm:text-lg">
                      {currentLayer.subtitle}
                    </p>

                    <p className="max-w-xl text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
                      {currentLayer.description}
                    </p>
                  </>
                )}

                {/* Fenômenos e telemetria da camada */}
                <div className="grid max-w-xl grid-cols-1 gap-3 border-t border-cosmos-border/80 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                      Destaque da camada
                    </p>
                    <p className="mt-1 font-mono text-xs text-cosmos-accent">
                      {currentLayer.highlightBadge}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                      Temperatura típica
                    </p>
                    <p className="mt-1 font-mono text-xs text-cosmos-text">
                      {currentLayer.temperature}
                    </p>
                  </div>
                </div>

                <ul className="max-w-xl space-y-1.5 text-xs text-cosmos-text-muted sm:text-sm">
                  {currentLayer.keyPhenomena.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cosmos-cyan"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* CTAs principais */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <MagneticAction>
                    <ButtonLink href="/explorar" variant="primary" size="lg">
                      {isInDeepSpace
                        ? "Entrar no Explorador 3D →"
                        : "Ir direto ao Explorador 3D →"}
                    </ButtonLink>
                  </MagneticAction>
                  {!isInDeepSpace ? (
                    <button
                      type="button"
                      onClick={() => jumpToLayer(activeLayerIndex + 1)}
                      className="inline-flex h-12 items-center gap-2 rounded-control border border-cosmos-border-strong bg-cosmos-surface/80 px-5 font-mono text-xs text-cosmos-text transition-colors hover:border-cosmos-cyan hover:text-cosmos-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-cyan"
                    >
                      Subir para{" "}
                      {
                        EARTH_ATMOSPHERE_LAYERS[
                          activeLayerIndex + 1
                        ]?.name.split(" &")[0]
                      }{" "}
                      ↑
                    </button>
                  ) : (
                    <ButtonLink href="/quiz" variant="secondary" size="lg">
                      Jogar Quiz 3D
                    </ButtonLink>
                  )}
                </div>
              </div>

              {/* Altímetro vertical interativo (à direita no desktop) */}
              <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
                <nav
                  aria-label="Altímetro interativo das camadas da atmosfera"
                  className="w-72 rounded-card border border-cosmos-border bg-cosmos-surface/75 p-4 backdrop-blur-md"
                >
                  <p className="border-b border-cosmos-border pb-2 font-mono text-[10px] uppercase tracking-widest text-cosmos-text-subtle">
                    Altímetro · Terra → Espaço
                  </p>
                  <ol className="mt-3 flex flex-col-reverse gap-1.5">
                    {EARTH_ATMOSPHERE_LAYERS.map((layer, idx) => {
                      const active = idx === activeLayerIndex;
                      return (
                        <li key={layer.id}>
                          <button
                            type="button"
                            aria-current={active ? "step" : undefined}
                            onClick={() => jumpToLayer(idx)}
                            className={cn(
                              "flex w-full items-center justify-between rounded-control px-2.5 py-2 text-left font-mono text-[11px] transition-all",
                              active
                                ? "border border-cosmos-cyan/60 bg-cosmos-cyan/12 text-cosmos-text"
                                : "border border-transparent text-cosmos-text-muted hover:bg-white/[0.04] hover:text-cosmos-text"
                            )}
                          >
                            <span className="truncate">
                              <span
                                className={cn(
                                  "mr-2 text-[10px]",
                                  active
                                    ? "text-cosmos-cyan"
                                    : "text-cosmos-text-subtle"
                                )}
                              >
                                {layer.order}
                              </span>
                              {layer.name.split(" &")[0]}
                            </span>
                            <span className="ml-2 shrink-0 text-[10px] text-cosmos-text-subtle">
                              {layer.altitudeRange.split(" ")[0]} km
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              </div>
            </div>
          </Container>

          {/* Barra inferior limpa: camadas clicáveis (mobile/tablet) + relógio UTC + Modo leve */}
          <div className="relative z-10 border-t border-cosmos-border/90 bg-cosmos-bg/88 backdrop-blur-md">
            <Container className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Seletor rápido horizontal para mobile/tablet */}
                <div className="flex flex-wrap items-center gap-1.5 lg:hidden">
                  {EARTH_ATMOSPHERE_LAYERS.map((layer, idx) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => jumpToLayer(idx)}
                      className={cn(
                        "rounded-control border px-2 py-1 font-mono text-[10px] transition-colors",
                        idx === activeLayerIndex
                          ? "border-cosmos-cyan bg-cosmos-cyan/15 text-cosmos-text"
                          : "border-cosmos-border bg-cosmos-surface/80 text-cosmos-text-muted"
                      )}
                    >
                      {layer.order} {layer.name.split(" ")[0]}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] text-cosmos-text-subtle">
                  <span className="text-cosmos-text-muted">{utcClock}</span>
                  <span>
                    ALTITUDE:{" "}
                    <span className="text-cosmos-cyan">
                      {currentLayer.altitudeRange}
                    </span>
                  </span>
                  <a
                    href={currentLayer.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden underline decoration-cosmos-border-strong underline-offset-4 hover:text-cosmos-accent sm:inline"
                  >
                    Fonte: {currentLayer.sourceName}
                  </a>
                </div>

                <button
                  type="button"
                  aria-pressed={liteMode}
                  onClick={toggleLiteMode}
                  className={cn(
                    "rounded-control border px-2.5 py-1 font-mono text-[11px] transition-colors",
                    liteMode
                      ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-accent"
                      : "border-cosmos-border text-cosmos-text-muted hover:border-cosmos-cyan hover:text-cosmos-cyan"
                  )}
                >
                  Modo leve: {liteMode ? "ligado" : "desligado"}
                </button>
              </div>
            </Container>
          </div>
        </div>
      </section>

      {/* PORTAL DE DESTINOS NO ESPAÇO (abaixo da subida atmosférica) */}
      <section
        aria-labelledby="portal-heading"
        className="relative z-10 border-t border-cosmos-border bg-cosmos-bg py-16 sm:py-24"
      >
        <Container className="space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs text-cosmos-cyan">
              ESTAÇÃO ORBITAL · ESCOLHA SEU DESTINO
            </p>
            <h2
              id="portal-heading"
              className="font-display text-3xl font-bold tracking-[-0.025em] text-cosmos-text sm:text-4xl"
            >
              Para onde vamos explorar agora?
            </h2>
            <p className="text-base leading-relaxed text-cosmos-text-muted">
              Todos os módulos do Cosmos reunidos de forma clara e direta — do
              simulador 3D completo com camadas planetárias e constelações até
              os dados diários da NASA.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {PORTAL_DESTINATIONS.map((dest) => (
              <Link
                key={dest.href}
                href={dest.href}
                className="group flex flex-col justify-between rounded-card border border-cosmos-border bg-cosmos-surface/75 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-cosmos-cyan/60 hover:bg-cosmos-elevated/80"
              >
                <div className="space-y-3">
                  <span
                    className={cn(
                      "inline-block rounded-tag border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                      dest.accent
                    )}
                  >
                    {dest.tag}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-cosmos-text transition-colors group-hover:text-cosmos-cyan">
                    {dest.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-cosmos-text-muted">
                    {dest.description}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-cosmos-accent">
                  Abrir módulo →
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
