"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LineRevealTitle } from "@/components/signature/LiveTypography";
import { MagneticAction } from "@/components/signature/MicroInteractions";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { ButtonLink, Container, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";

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

const EXPLORE_INDEX = [
  {
    href: "/explorar",
    title: "Explorar em 3D",
    summary:
      "Sistema Solar interativo, corte de camadas internas, constelações reais e voo livre.",
    meta: "4 modos 3D",
  },
  {
    href: "/hoje",
    title: "Hoje no espaço",
    summary:
      "Imagem astronômica do dia, asteroides próximos da Terra e clima solar ao vivo.",
    meta: "NASA & NOAA",
  },
  {
    href: "/exoplanetas",
    title: "Exoplanetas",
    summary:
      "Mundos confirmados fora do Sistema Solar com visualização 3D e diagramas orbitais.",
    meta: "Exoplanet Archive",
  },
  {
    href: "/universo",
    title: "Universo",
    summary:
      "Enciclopédia verificada, Orrery em data real, vizinhança estelar, galáxias e missões 3D.",
    meta: "46 objetos",
  },
  {
    href: "/quiz",
    title: "Quiz 3D",
    summary:
      "Avalie a habitabilidade de exoplanetas reais em 3D e teste conhecimentos sobre o cosmos.",
    meta: "10 rodadas",
  },
] as const;

export function AtmosphericAscentHero() {
  const { liteMode, toggleLiteMode, reducedMotion } = useObservatory();

  const heroRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0.62, y: 0.58 });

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

  return (
    <div className="flex flex-col">
      {/* HERO CINEMATOGRÁFICO EM TELA CHEIA: SOMENTE A TERRA EM ALTA DEFINIÇÃO + TIPOGRAFIA LIMPA */}
      <section
        ref={heroRef}
        aria-label="Abertura do observatório Cosmos"
        className="relative -mt-20 flex h-[100dvh] min-h-[620px] w-full flex-col justify-between overflow-hidden bg-[#060A14] pt-20 sm:-mt-24 sm:pt-24"
      >
        {/* Palco 3D em tela cheia: apenas a Terra fotorealista em grande escala */}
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
              <div className="h-[28rem] w-[28rem] rounded-full bg-gradient-to-tr from-[#071936] via-[#134785] to-[#5CE1E6]/45" />
            </div>
          )}

          {/* Véu escuro suave à esquerda, no topo (protege a navbar sobre nuvens) e na base */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,10,20,0.96)_0%,rgba(6,10,20,0.82)_32%,rgba(6,10,20,0.22)_54%,transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#060A14]/90 via-[#060A14]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060A14] to-transparent"
          />
        </div>

        {/* Bloco tipográfico enxuto e refinado (título curto + 1 frase + 1 botão principal) */}
        <Container className="pointer-events-none relative z-10 flex flex-1 items-center">
          <div className="pointer-events-auto max-w-xl space-y-6">
            <LineRevealTitle
              as="h1"
              lines={["Explore o universo", "em tempo real."]}
              className="font-display text-[clamp(2.6rem,5.2vw,4.6rem)] leading-[1.03] font-normal tracking-[-0.04em] text-cosmos-text"
            />

            <p className="max-w-md text-base leading-[1.6] font-normal text-cosmos-text-muted sm:text-[17px]">
              Observatório interativo em 3D com dados abertos da NASA — do nosso
              planeta às galáxias distantes.
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <MagneticAction>
                <ButtonLink href="/explorar" variant="primary" size="lg">
                  Explorar em 3D →
                </ButtonLink>
              </MagneticAction>
              <Link
                href="/hoje"
                className="font-mono text-xs text-cosmos-text-muted transition-colors hover:text-cosmos-text"
              >
                Ver hoje no espaço →
              </Link>
            </div>
          </div>
        </Container>

        {/* Linha de telemetria ultradiscreta na base */}
        <div className="relative z-10 border-t border-cosmos-border/50">
          <Container className="flex items-center justify-between gap-4 py-3 font-mono text-[11px] text-cosmos-text-subtle">
            <div className="flex items-center gap-5">
              <span className="text-cosmos-cyan">{utcClock}</span>
              <span className="hidden sm:inline">
                Terra · 12 756 km · NASA Blue Marble
              </span>
            </div>

            <button
              type="button"
              aria-pressed={liteMode}
              onClick={toggleLiteMode}
              className={cn(
                "transition-colors",
                liteMode
                  ? "text-cosmos-accent"
                  : "text-cosmos-text-subtle hover:text-cosmos-text"
              )}
            >
              Modo leve: {liteMode ? "ligado" : "desligado"}
            </button>
          </Container>
        </div>
      </section>

      {/* ÍNDICE EDITORIAL ARQUITETURAL (ZERO CARDS GENÉRICOS DE SAAS) */}
      <section
        aria-labelledby="index-heading"
        className="relative z-10 bg-[#060A14] py-20 sm:py-28"
      >
        <Container className="space-y-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2
              id="index-heading"
              className="font-display text-2xl font-normal tracking-[-0.03em] text-cosmos-text sm:text-3xl"
            >
              Por onde começar
            </h2>
            <p className="font-mono text-xs text-cosmos-text-subtle">
              Dados verificados · NASA · JPL · NOAA
            </p>
          </div>

          <div className="divide-y divide-cosmos-border/75 border-y border-cosmos-border/75">
            {EXPLORE_INDEX.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group grid grid-cols-1 items-baseline gap-2 py-6 transition-colors hover:bg-white/[0.018] sm:grid-cols-12 sm:gap-6 sm:px-3"
              >
                <span className="font-display text-xl font-normal tracking-[-0.025em] text-cosmos-text transition-colors group-hover:text-cosmos-accent sm:col-span-3 sm:text-2xl">
                  {item.title}
                </span>
                <span className="text-sm leading-relaxed text-cosmos-text-muted sm:col-span-6">
                  {item.summary}
                </span>
                <span className="flex items-center justify-between gap-4 font-mono text-xs sm:col-span-3 sm:justify-end">
                  <span className="text-cosmos-cyan/85">{item.meta}</span>
                  <span
                    aria-hidden="true"
                    className="text-cosmos-text-subtle transition-all duration-200 group-hover:translate-x-1 group-hover:text-cosmos-accent"
                  >
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
