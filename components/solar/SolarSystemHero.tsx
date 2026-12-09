"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { LineRevealTitle } from "@/components/signature/LiveTypography";
import { MagneticAction } from "@/components/signature/MicroInteractions";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { PlanetDetailPanel } from "@/components/solar/PlanetDetailPanel";
import { SolarSystemFallback } from "@/components/solar/SolarSystemFallback";
import { ButtonLink, Container, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { COSMOS_EASE } from "@/lib/motion";
import { getClientSolarDeviceProfile } from "@/lib/solar/device";
import { getPlanetById, PLANETS, type PlanetId } from "@/lib/solar/planets";

gsap.registerPlugin(ScrollTrigger);

const SolarSystemCanvas = dynamic(
  () => import("@/components/solar/SolarSystemCanvas"),
  {
    ssr: false,
  }
);

const subscribeNoop = () => () => {};
const getServerDeviceProfile = () => null;

function formatUtcClock(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `UTC ${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function SolarSystemHero() {
  const { liteMode, toggleLiteMode, reducedMotion, scrollToY } =
    useObservatory();

  const trackRef = useRef<HTMLElement>(null);
  const act1Ref = useRef<HTMLDivElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const act3Ref = useRef<HTMLDivElement>(null);
  const rulerMarkRef = useRef<HTMLDivElement>(null);

  // Refs lidos em 60fps pela cena 3D persistente (sem re-renders durante a rolagem)
  const scrollProgressRef = useRef(0);
  const pointerNormRef = useRef({ x: 0.62, y: 0.62 });

  const deviceProfile = useSyncExternalStore(
    subscribeNoop,
    getClientSolarDeviceProfile,
    getServerDeviceProfile
  );

  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetId | null>(
    null
  );
  const [highlightedPlanetId, setHighlightedPlanetId] =
    useState<PlanetId | null>(null);
  const [reducedViewMode, setReducedViewMode] = useState<"earth" | "solar">(
    "earth"
  );
  const [sceneReady, setSceneReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [heroInView, setHeroInView] = useState(true);
  const [utcClock, setUtcClock] = useState("UTC ----");

  // Relógio UTC ao vivo na barra de telemetria
  useEffect(() => {
    const updateClock = () => setUtcClock(formatUtcClock(new Date()));
    const initTimer = window.setTimeout(updateClock, 0);
    const interval = window.setInterval(updateClock, 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  // Ponteiro normalizado para mover a iluminação solar sobre a Terra GLSL
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerNormRef.current.x = e.clientX / Math.max(1, window.innerWidth);
      pointerNormRef.current.y =
        1 - e.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Pausa renderização quando a aba fica oculta
  useEffect(() => {
    const handleVisibilityChange = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Pausa renderização quando a trilha do hero sai do viewport
  useEffect(() => {
    const node = trackRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setHeroInView(entries[0].isIntersecting);
      },
      { threshold: 0.02 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Jornada de rolagem guiada por GSAP ScrollTrigger (desligada sob prefers-reduced-motion)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    if (reducedMotion) {
      scrollProgressRef.current = reducedViewMode === "solar" ? 1 : 0;
      return;
    }

    const applyVisualProgress = (p: number) => {
      scrollProgressRef.current = p;

      const op1 = 1 - smoothstep(0.06, 0.34, p);
      const op2 = smoothstep(0.32, 0.46, p) * (1 - smoothstep(0.58, 0.72, p));
      const op3 = smoothstep(0.72, 0.9, p);

      if (act1Ref.current) {
        act1Ref.current.style.opacity = String(op1);
        act1Ref.current.style.pointerEvents = op1 > 0.2 ? "auto" : "none";
      }
      if (act2Ref.current) {
        act2Ref.current.style.opacity = String(op2);
        act2Ref.current.style.pointerEvents = op2 > 0.2 ? "auto" : "none";
      }
      if (act3Ref.current) {
        act3Ref.current.style.opacity = String(op3);
        act3Ref.current.style.pointerEvents = op3 > 0.2 ? "auto" : "none";
      }
      if (rulerMarkRef.current) {
        rulerMarkRef.current.style.top = `${(18 + p * 64).toFixed(2)}%`;
      }
    };

    applyVisualProgress(0);

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        applyVisualProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [reducedMotion, reducedViewMode]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleContextError = useCallback(() => {
    setWebglFailed(true);
    setSceneReady(true);
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedPlanetId(null);
  }, []);

  const handleJumpToSolarSystem = useCallback(() => {
    if (reducedMotion) {
      setReducedViewMode("solar");
      scrollProgressRef.current = 1;
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const targetTop = Math.max(0, track.offsetHeight - window.innerHeight);
    scrollToY(targetTop);
  }, [reducedMotion, scrollToY]);

  const selectedPlanet = getPlanetById(selectedPlanetId);
  const activeTelemetryPlanet =
    getPlanetById(highlightedPlanetId) ??
    selectedPlanet ??
    getPlanetById("terra");

  const useFallback =
    webglFailed ||
    (deviceProfile !== null && deviceProfile.tier === "fallback");
  const isPaused = !tabVisible || !heroInView;

  return (
    <section
      ref={trackRef}
      aria-label="Observatório interativo — Terra em shader GLSL e Sistema Solar em 3D"
      className={cn(
        "relative -mt-20 sm:-mt-24",
        reducedMotion ? "min-h-[100dvh]" : "h-[260vh]"
      )}
    >
      {/* Palco fixo em tela cheia: UM único canvas WebGL persistente */}
      <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden pt-20 sm:pt-24">
        {/* Camada 3D persistente */}
        <div className="absolute inset-0 z-0">
          {!sceneReady && !useFallback && (
            <div
              className="absolute inset-0 flex items-center justify-end pr-8 lg:pr-24"
              aria-hidden="true"
            >
              <div className="flex flex-col items-center gap-3">
                <Skeleton
                  variant="circle"
                  className="h-40 w-40 opacity-50 sm:h-56 sm:w-56"
                />
                <span className="font-mono text-[11px] text-cosmos-text-subtle">
                  Inicializando observatório WebGL...
                </span>
              </div>
            </div>
          )}

          {useFallback ? (
            <div className="h-full w-full pt-16 lg:pl-[26%]">
              <SolarSystemFallback
                selectedPlanetId={selectedPlanetId}
                onSelectPlanet={setSelectedPlanetId}
                reason={
                  webglFailed
                    ? "Visualização 2D — contexto WebGL indisponível"
                    : "Visualização 2D — modo de economia de dados"
                }
              />
            </div>
          ) : (
            deviceProfile && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: sceneReady ? 1 : 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.6, ease: COSMOS_EASE }
                }
                className="h-full w-full"
              >
                <SolarSystemCanvas
                  selectedPlanetId={selectedPlanetId}
                  externalHighlightedPlanetId={highlightedPlanetId}
                  onSelectPlanet={setSelectedPlanetId}
                  reducedMotion={reducedMotion}
                  liteMode={liteMode}
                  paused={isPaused}
                  deviceProfile={deviceProfile}
                  scrollProgressRef={scrollProgressRef}
                  pointerNormRef={pointerNormRef}
                  onReady={handleSceneReady}
                  onContextError={handleContextError}
                />
              </motion.div>
            )
          )}

          {/* Gradiente escuro sutil de proteção para contraste AA */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 transition-opacity duration-300",
              selectedPlanet
                ? "bg-gradient-to-t from-cosmos-bg/85 via-transparent to-transparent opacity-60"
                : "bg-[radial-gradient(ellipse_96%_68%_at_26%_36%,rgba(5,7,10,0.92)_0%,rgba(5,7,10,0.68)_52%,rgba(5,7,10,0.18)_84%)] lg:bg-[linear-gradient(90deg,rgba(5,7,10,0.9)_0%,rgba(5,7,10,0.66)_36%,rgba(5,7,10,0.14)_60%,transparent_82%)]"
            )}
          />
        </div>

        {/* Régua lateral de rolagem (inspirada no protótipo vivo) */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-4 bottom-0 z-10 hidden w-3 md:block"
          >
            <div
              className="absolute top-[18%] bottom-[18%] right-0 w-3"
              style={{
                background:
                  "repeating-linear-gradient(to bottom, #2c3643 0 1px, transparent 1px 12px)",
              }}
            />
            <div
              ref={rulerMarkRef}
              className="absolute right-0 h-[2px] w-3 bg-cosmos-accent"
              style={{ top: "18%" }}
            />
          </div>
        )}

        {/* Camada narrativa sobreposta ao palco (Atos 1, 2 e 3) */}
        <Container className="pointer-events-none relative z-10 flex flex-1 flex-col justify-center py-6">
          <div
            className={cn(
              "relative min-h-[300px] transition-opacity duration-200",
              selectedPlanet ? "opacity-0" : "opacity-100"
            )}
            aria-hidden={selectedPlanet ? true : undefined}
          >
            {/* ATO 1 — Terra em close-up + título revelado por linha */}
            <div
              ref={act1Ref}
              className={cn(
                "max-w-xl",
                reducedMotion && reducedViewMode === "solar" && "hidden"
              )}
              style={{
                opacity: 1,
                pointerEvents: selectedPlanet ? "none" : "auto",
              }}
            >
              <p className="font-mono text-xs text-cosmos-text-subtle">
                Observatório digital · Dados abertos da NASA
              </p>

              <LineRevealTitle
                as="h1"
                lines={["O universo, a partir", "de medições reais."]}
                className="mt-4 font-display text-[clamp(2rem,4.4vw,3.95rem)] leading-[1.06] font-semibold tracking-[-0.025em] text-cosmos-text"
              />

              <p className="mt-5 max-w-lg font-serif text-lg leading-[1.45] italic text-cosmos-text-muted sm:text-[1.35rem]">
                Um observatório educativo com dados abertos da NASA. Mova o
                cursor sobre a Terra e role a página para viajar ao Sistema
                Solar.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <MagneticAction>
                  <ButtonLink href="/hoje" variant="primary" size="lg">
                    Explorar hoje no espaço →
                  </ButtonLink>
                </MagneticAction>
                <button
                  type="button"
                  onClick={handleJumpToSolarSystem}
                  className="border-b border-cosmos-text-subtle pb-1 font-mono text-xs text-cosmos-text transition-colors hover:border-cosmos-accent hover:text-cosmos-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cosmos-accent"
                >
                  Ver o Sistema Solar
                </button>
              </div>
            </div>

            {/* ATO 2 — Terra centralizada, luzes noturnas e nuvens em shader */}
            {!reducedMotion && (
              <div
                ref={act2Ref}
                className="pointer-events-none absolute top-0 left-0 max-w-xl"
                style={{ opacity: 0 }}
              >
                <p className="font-mono text-xs text-cosmos-accent">
                  Fig. 1 — Terra em shader GLSL · dia, noite e atmosfera
                </p>
                <h2 className="mt-3 font-display text-[clamp(1.8rem,3.8vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-cosmos-text">
                  Cada ponto de luz é um mundo medido.
                </h2>
                <p className="mt-4 max-w-md font-serif text-lg leading-[1.45] italic text-cosmos-text-muted sm:text-xl">
                  Continentes, nuvens em movimento, espalhamento atmosférico e
                  luzes noturnas calculados na GPU em tempo real. Continue
                  rolando para abrir a órbita do Sistema Solar.
                </p>
              </div>
            )}

            {/* ATO 3 — Sistema Solar completo em órbita */}
            <div
              ref={act3Ref}
              className={cn(
                "max-w-lg",
                reducedMotion
                  ? reducedViewMode === "solar"
                    ? "block"
                    : "hidden"
                  : "pointer-events-none absolute top-0 left-0"
              )}
              style={reducedMotion ? undefined : { opacity: 0 }}
            >
              <p className="font-mono text-xs text-cosmos-accent">
                Fig. 2 — Sistema Solar · Sol em shader GLSL e 8 planetas
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.6rem,3.1vw,2.65rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-cosmos-text">
                Clique em qualquer planeta para inspecionar sua ficha.
              </h2>
              <p className="mt-4 font-serif text-base leading-relaxed italic text-cosmos-text-muted sm:text-lg">
                As escalas orbitais são comprimidas para legibilidade. Para
                posições reais por data e distâncias em escala física, abra o{" "}
                <ButtonLink
                  href="/universo/orrery"
                  variant="ghost"
                  size="sm"
                  className="inline-flex h-auto px-1 py-0 font-mono text-xs not-italic text-cosmos-accent underline underline-offset-4"
                >
                  Orrery JPL
                </ButtonLink>
                .
              </p>
              {reducedMotion && (
                <button
                  type="button"
                  onClick={() => {
                    setReducedViewMode("earth");
                    scrollProgressRef.current = 0;
                  }}
                  className="mt-4 border-b border-cosmos-border-strong pb-1 font-mono text-xs text-cosmos-text-muted hover:text-cosmos-text"
                >
                  ← Voltar à vista da Terra
                </button>
              )}
            </div>
          </div>
        </Container>

        {/* Barra inferior de telemetria viva + seleção de planetas + Modo leve */}
        <Container className="relative z-10 border-t border-cosmos-border/90 bg-cosmos-bg/88 py-3 backdrop-blur-xs">
          <div className="flex flex-col gap-2.5">
            {/* Linha 1: Telemetria viva (UTC + objeto ativo + fonte + Modo leve) */}
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 font-mono text-[11px] text-cosmos-text-subtle">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <span className="text-cosmos-text-muted">{utcClock}</span>
                {activeTelemetryPlanet && (
                  <span>
                    {activeTelemetryPlanet.name.toUpperCase()}{" "}
                    {activeTelemetryPlanet.facts.diameter} ·{" "}
                    {activeTelemetryPlanet.facts.distanceFromSun}
                  </span>
                )}
                <span className="hidden sm:inline">FONTE NASA · JPL</span>
              </div>

              <button
                type="button"
                aria-pressed={liteMode}
                onClick={toggleLiteMode}
                className={cn(
                  "border-b pb-0.5 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
                  liteMode
                    ? "border-cosmos-accent text-cosmos-accent"
                    : "border-cosmos-border-strong text-cosmos-text-muted hover:border-cosmos-accent hover:text-cosmos-accent"
                )}
              >
                Modo leve: {liteMode ? "ligado" : "desligado"}
              </button>
            </div>

            {/* Linha 2: Barra acessível de planetas (sincronizada com 3D + retícula lock-on) */}
            <div className="flex flex-col gap-2 border-t border-cosmos-border/60 pt-2.5 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-baseline gap-2.5">
                <span
                  id="solar-planets-label"
                  className="font-mono text-[11px] font-medium text-cosmos-text"
                >
                  Planetas
                </span>
                <span className="font-mono text-[10px] text-cosmos-text-subtle">
                  Passe o cursor ou selecione via teclado
                </span>
              </div>

              <div
                role="group"
                aria-labelledby="solar-planets-label"
                className="flex flex-wrap gap-1.5"
              >
                {PLANETS.map((planet) => {
                  const active = selectedPlanetId === planet.id;
                  const hovered = highlightedPlanetId === planet.id;
                  return (
                    <button
                      key={planet.id}
                      type="button"
                      aria-pressed={active}
                      onMouseEnter={() => setHighlightedPlanetId(planet.id)}
                      onMouseLeave={() => setHighlightedPlanetId(null)}
                      onFocus={() => setHighlightedPlanetId(planet.id)}
                      onBlur={() => setHighlightedPlanetId(null)}
                      onClick={() =>
                        setSelectedPlanetId((prev) =>
                          prev === planet.id ? null : planet.id
                        )
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-control border px-2 py-1 font-mono text-[10.5px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
                        active || hovered
                          ? "border-cosmos-accent bg-cosmos-accent/15 text-cosmos-text"
                          : "border-cosmos-border bg-cosmos-surface/85 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                      )}
                    >
                      <span className="text-[10px] text-cosmos-text-subtle">
                        {planet.order}
                      </span>
                      <span>{planet.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Container>

        {/* Painel lateral acessível com dados do planeta selecionado */}
        <PlanetDetailPanel
          planet={selectedPlanet}
          onClose={handleClosePanel}
          onSelectPlanet={setSelectedPlanetId}
        />
      </div>
    </section>
  );
}
