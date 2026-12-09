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
    eyebrow: "Simulador interativo",
    title: "Explorar o Espaço em 3D",
    description:
      "Sistema Solar com Sol clicável e atmosferas planetárias, corte 3D de camadas internas, constelações reais e voo livre com o astronauta.",
  },
  {
    href: "/hoje",
    eyebrow: "Dados diários NASA & NOAA",
    title: "Hoje no Espaço",
    description:
      "Imagem astronômica do dia, passagens de asteroides próximos da Terra e atividade solar ao vivo com erupções registradas.",
  },
  {
    href: "/exoplanetas",
    eyebrow: "NASA Exoplanet Archive",
    title: "Exoplanetas e Sistemas",
    description:
      "Mundos confirmados fora do Sistema Solar com visualização 3D procedural, diagrama de órbitas e conceitos artísticos oficiais.",
  },
  {
    href: "/quiz",
    eyebrow: "Desafio interativo",
    title: "Quiz Espacial em 3D",
    description:
      "Analise planetas em 3D em tempo real e responda perguntas sobre habitabilidade, Sistema Solar e galáxias com ranking.",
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

  // Sincroniza rolagem com as camadas atmosféricas (0 -> 1)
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
      const clamped = Math.max(0, Math.min(maxIdx, index));
      const ratio = clamped / maxIdx;
      setActiveLayerIndex(clamped);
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
      {/* JORNADA INTERATIVA PELAS CAMADAS DA TERRA ATÉ O ESPAÇO PROFUNDO */}
      <section
        ref={trackRef}
        aria-label="Jornada pelas camadas atmosféricas da Terra até o espaço"
        className={cn(
          "relative -mt-20 sm:-mt-24",
          reducedMotion ? "min-h-[100dvh]" : "h-[360vh]"
        )}
      >
        <div
          className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden pt-20 transition-colors duration-700 sm:pt-24"
          style={{
            background: `radial-gradient(ellipse 85% 75% at 68% 52%, ${currentLayer.skyColorHex} 0%, #060A14 76%)`,
          }}
        >
          {/* Palco 3D interativo com Terra fotorealista, 5 camadas clicáveis e foguete com astronauta na cabine */}
          <div className="absolute inset-0 z-0">
            {!webglFailed ? (
              <AtmosphericAscentScene
                progressRef={progressRef}
                pointerRef={pointerRef}
                activeLayerIndex={activeLayerIndex}
                onSelectLayer={jumpToLayer}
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

            {/* Gradiente suave de contraste à esquerda — preserva cliques na Terra 3D à direita */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,10,20,0.92)_0%,rgba(6,10,20,0.72)_34%,rgba(6,10,20,0.08)_56%,transparent_75%)]"
            />
          </div>

          {/* Conteúdo editorial da camada ativa (pointer-events-none no container para não bloquear cliques no 3D) */}
          <Container className="pointer-events-none relative z-10 flex flex-1 items-center py-6">
            <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="pointer-events-auto space-y-5 lg:col-span-5">
                {activeLayerIndex === 0 ? (
                  <>
                    <p className="font-mono text-xs text-cosmos-cyan">
                      {currentLayer.name} — {currentLayer.altitudeRange}
                    </p>

                    <LineRevealTitle
                      as="h1"
                      lines={["Da atmosfera da Terra", "ao espaço profundo."]}
                      className="font-display text-[clamp(2.05rem,4.1vw,3.65rem)] leading-[1.06] font-semibold tracking-[-0.028em] text-cosmos-text"
                    />

                    <p className="max-w-lg text-[15px] leading-relaxed text-cosmos-text-muted sm:text-base">
                      {currentLayer.description} Clique diretamente nos anéis ao
                      redor da Terra em 3D ou role a página para acompanhar o
                      astronauta dentro do foguete por cada camada.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-mono text-xs text-cosmos-cyan">
                      Altitude · {currentLayer.altitudeRange}
                    </p>

                    <h2 className="font-display text-[clamp(1.85rem,3.6vw,3.15rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-cosmos-text">
                      {currentLayer.name}
                    </h2>

                    <p className="text-sm font-medium text-cosmos-accent sm:text-base">
                      {currentLayer.subtitle}
                    </p>

                    <p className="max-w-lg text-sm leading-relaxed text-cosmos-text-muted sm:text-[15px]">
                      {currentLayer.description}
                    </p>
                  </>
                )}

                {/* Leitura limpa de altitude, temperatura e destaque sem tópicos de bolinha */}
                <dl className="grid max-w-lg grid-cols-2 gap-x-6 gap-y-3 border-t border-cosmos-border/80 pt-4">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                      Temperatura típica
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-cosmos-text">
                      {currentLayer.temperature}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                      O que acontece aqui
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-cosmos-text-muted">
                      {currentLayer.highlightBadge}
                    </dd>
                  </div>
                </dl>

                <p className="max-w-lg text-xs leading-relaxed text-cosmos-text-subtle">
                  {currentLayer.keyPhenomena.join(" · ")}
                </p>

                {/* Ações diretas */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <MagneticAction>
                    <ButtonLink href="/explorar" variant="primary" size="lg">
                      {isInDeepSpace
                        ? "Entrar no Explorador 3D →"
                        : "Explorar o Espaço em 3D →"}
                    </ButtonLink>
                  </MagneticAction>
                  {!isInDeepSpace ? (
                    <button
                      type="button"
                      onClick={() => jumpToLayer(activeLayerIndex + 1)}
                      className="inline-flex h-12 items-center gap-2 rounded-control border border-cosmos-border-strong bg-cosmos-surface/75 px-4 font-mono text-xs text-cosmos-text transition-colors hover:border-cosmos-cyan hover:text-cosmos-cyan"
                    >
                      Próxima camada:{" "}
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

              {/* Espaço central livre para interação direta com a Terra 3D e o foguete */}
              <div className="hidden lg:col-span-4 lg:block" />

              {/* Régua de altitude limpa em vidro escuro legível à direita, sem colidir com a Terra */}
              <div className="pointer-events-auto hidden lg:col-span-3 lg:flex lg:justify-end">
                <nav
                  aria-label="Camadas da atmosfera da Terra"
                  className="w-56 rounded-card border border-cosmos-border/80 bg-cosmos-bg/82 p-4 backdrop-blur-md"
                >
                  <p className="mb-2.5 font-mono text-[10px] uppercase tracking-widest text-cosmos-text-subtle">
                    Camadas da Terra
                  </p>
                  <ul className="flex flex-col-reverse gap-1 border-l border-cosmos-border/90 pl-3.5">
                    {EARTH_ATMOSPHERE_LAYERS.map((layer, idx) => {
                      const active = idx === activeLayerIndex;
                      return (
                        <li key={layer.id}>
                          <button
                            type="button"
                            aria-current={active ? "step" : undefined}
                            onClick={() => jumpToLayer(idx)}
                            className={cn(
                              "group relative flex w-full items-baseline justify-between py-1.5 text-left transition-colors",
                              active
                                ? "text-cosmos-text"
                                : "text-cosmos-text-subtle hover:text-cosmos-text-muted"
                            )}
                          >
                            {active && (
                              <span
                                aria-hidden="true"
                                className="absolute top-1/2 -left-[17px] h-4 w-[2px] -translate-y-1/2 bg-cosmos-cyan"
                              />
                            )}
                            <span
                              className={cn(
                                "truncate text-xs",
                                active ? "font-semibold" : "font-normal"
                              )}
                            >
                              {layer.name.split(" &")[0]}
                            </span>
                            <span className="ml-2 shrink-0 font-mono text-[10px] text-cosmos-text-subtle">
                              {layer.altitudeRange.split(" ")[0]} km
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            </div>
          </Container>

          {/* Barra inferior discreta: seletor mobile + relógio UTC + fonte + Modo leve */}
          <div className="relative z-10 border-t border-cosmos-border/80 bg-cosmos-bg/85 backdrop-blur-md">
            <Container className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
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
                          : "border-cosmos-border bg-cosmos-surface/75 text-cosmos-text-muted"
                      )}
                    >
                      {layer.name.split(" ")[0]}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] text-cosmos-text-subtle">
                  <span className="text-cosmos-text-muted">{utcClock}</span>
                  <span>
                    Altitude:{" "}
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

      {/* PORTAL EDITORIAL DE DESTINOS (sem tags de pílula nem numeração de slide) */}
      <section
        aria-labelledby="portal-heading"
        className="relative z-10 border-t border-cosmos-border bg-cosmos-bg py-16 sm:py-24"
      >
        <Container className="space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2
              id="portal-heading"
              className="font-display text-3xl font-semibold tracking-[-0.025em] text-cosmos-text sm:text-4xl"
            >
              Continue a exploração
            </h2>
            <p className="text-base leading-relaxed text-cosmos-text-muted">
              Escolha o simulador 3D, acompanhe os dados diários da NASA ou
              teste o que você sabe sobre planetas e galáxias.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-8 border-t border-cosmos-border pt-8 md:grid-cols-2">
            {PORTAL_DESTINATIONS.map((dest) => (
              <Link
                key={dest.href}
                href={dest.href}
                className="group flex flex-col justify-between border-b border-cosmos-border/70 pb-7 transition-colors hover:border-cosmos-cyan/60"
              >
                <div className="space-y-2.5">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    {dest.eyebrow}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-cosmos-text transition-colors group-hover:text-cosmos-cyan">
                    {dest.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-cosmos-text-muted">
                    {dest.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-cosmos-accent transition-transform group-hover:translate-x-1">
                  Acessar →
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
