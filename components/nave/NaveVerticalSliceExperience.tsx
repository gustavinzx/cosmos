"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  AutoWalkCommand,
  NaveInputState,
} from "@/components/nave/NaveVerticalSliceScene";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { CosmosLogo } from "@/components/ui/CosmosLogo";
import {
  computeSolarAlertLevel,
  getCupolaBodyById,
  N1_CUPOLA_BODIES,
  N1_STATIONS,
  SIMPLE_MODE_LINKS,
  type CupolaBodyId,
  type NaveStationId,
  type NaveViewMode,
} from "@/lib/nave/vertical-slice";
import type { IssTelemetryData } from "@/lib/space/live-parsers";
import type {
  ApiResponse,
  ApodData,
  AsteroidsData,
  SpaceWeatherData,
} from "@/types/nasa";

const NaveVerticalSliceScene = dynamic(
  () =>
    import("@/components/nave/NaveVerticalSliceScene").then(
      (mod) => mod.NaveVerticalSliceScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center bg-cosmos-bg px-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cosmos-cold">
          Convés 00 · Preparando casco
        </p>
        <p className="mt-2 font-display text-xl text-cosmos-text">
          Carregando nave Cosmos…
        </p>
      </div>
    ),
  }
);

interface NaveVerticalSliceExperienceProps {
  initialView: "hall" | "solar";
  initialStation?: NaveStationId;
}

interface TodayTelemetryState {
  loading: boolean;
  apod: ApodData | null;
  asteroids: AsteroidsData | null;
  weather: SpaceWeatherData | null;
  iss: IssTelemetryData | null;
}

export function NaveVerticalSliceExperience({
  initialView,
  initialStation = "ponte",
}: NaveVerticalSliceExperienceProps) {
  const { liteMode, toggleLiteMode, effectsReduced } = useObservatory();

  const [viewMode, setViewMode] = useState<NaveViewMode>(initialView);
  const [activeStation, setActiveStation] = useState<NaveStationId | null>(
    initialView === "hall" ? initialStation : null
  );
  const [terminalOpen, setTerminalOpen] = useState(
    initialView === "hall" && initialStation === "hoje"
  );
  const [selectedBody, setSelectedBody] = useState<CupolaBodyId | null>(null);
  const [nearFinalDoor, setNearFinalDoor] = useState(false);
  const [doorNotice, setDoorNotice] = useState<string | null>(null);

  const [mapOpen, setMapOpen] = useState(false);
  const [simpleModeOpen, setSimpleModeOpen] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [fps, setFps] = useState(60);
  const [resetCounter, setResetCounter] = useState(0);
  const [autoWalkCommand, setAutoWalkCommand] =
    useState<AutoWalkCommand | null>(null);
  const walkNonceRef = useRef(0);

  const [todayData, setTodayData] = useState<TodayTelemetryState>({
    loading: true,
    apod: null,
    asteroids: null,
    weather: null,
    iss: null,
  });

  const inputRef = useRef<NaveInputState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    turnLeft: false,
    turnRight: false,
    sprint: false,
    dragYawDelta: 0,
    dragPitchDelta: 0,
  });

  const markerRefs = useRef<
    Partial<Record<CupolaBodyId, HTMLButtonElement | null>>
  >({});

  const warpCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const warpFlashRef = useRef<HTMLDivElement | null>(null);
  const dragPointerRef = useRef<{
    active: boolean;
    lastX: number;
    lastY: number;
  }>({ active: false, lastX: 0, lastY: 0 });

  // Verifica suporte WebGL no cliente sem bloquear SSR
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const testCanvas = document.createElement("canvas");
        const ctx =
          testCanvas.getContext("webgl2") ?? testCanvas.getContext("webgl");
        if (!ctx) setWebglFailed(true);
      } catch {
        setWebglFailed(true);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Busca dados reais da Estação 01 ("Hoje no espaço") + alerta solar real
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    async function loadTelemetry() {
      try {
        const [apodRes, astRes, weatherRes, issRes] = await Promise.allSettled([
          fetch("/api/apod", { signal: controller.signal }).then(
            (r) => r.json() as Promise<ApiResponse<ApodData>>
          ),
          fetch("/api/asteroids", { signal: controller.signal }).then(
            (r) => r.json() as Promise<ApiResponse<AsteroidsData>>
          ),
          fetch("/api/space-weather", { signal: controller.signal }).then(
            (r) => r.json() as Promise<ApiResponse<SpaceWeatherData>>
          ),
          fetch("/api/iss", { signal: controller.signal }).then(
            (r) => r.json() as Promise<ApiResponse<IssTelemetryData>>
          ),
        ]);

        if (cancelled) return;
        setTodayData({
          loading: false,
          apod:
            apodRes.status === "fulfilled" && apodRes.value.ok
              ? apodRes.value.data
              : null,
          asteroids:
            astRes.status === "fulfilled" && astRes.value.ok
              ? astRes.value.data
              : null,
          weather:
            weatherRes.status === "fulfilled" && weatherRes.value.ok
              ? weatherRes.value.data
              : null,
          iss:
            issRes.status === "fulfilled" && issRes.value.ok
              ? issRes.value.data
              : null,
        });
      } catch {
        if (!cancelled) {
          setTodayData((prev) => ({ ...prev, loading: false }));
        }
      }
    }
    void loadTelemetry();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const solarAlert = useMemo(
    () =>
      computeSolarAlertLevel(
        todayData.weather?.summary.strongestFlareClass,
        todayData.weather?.summary.earthDirectedCmes ?? 0
      ),
    [todayData.weather]
  );

  const hasActiveCme = (todayData.weather?.summary.earthDirectedCmes ?? 0) > 0;

  // Desenho dos riscos radiais da dobra sem causar re-render React
  const handleWarpFrame = useCallback(
    (progress: number) => {
      const canvas = warpCanvasRef.current;
      const flash = warpFlashRef.current;
      if (flash) {
        const flashAlpha =
          progress > 0.78
            ? Math.sin(((progress - 0.78) / 0.22) * Math.PI) * 0.85
            : 0;
        flash.style.opacity = flashAlpha.toFixed(3);
      }

      if (!canvas || effectsReduced) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);
      if (progress <= 0 || progress >= 1) return;

      const cx = width / 2;
      const cy = height / 2;
      const count = liteMode ? 48 : 96;
      const intensity = Math.sin(progress * Math.PI);

      ctx.lineCap = "round";
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (i % 7) * 0.13;
        const inner = 70 + ((i * 53) % 140) * (1 - progress * 0.4);
        const outer = inner + (90 + (i % 5) * 65) * (0.4 + progress * 1.4);
        ctx.strokeStyle =
          i % 4 === 0
            ? `rgba(255, 122, 77, ${(0.55 * intensity).toFixed(2)})`
            : `rgba(214, 212, 236, ${(0.45 * intensity).toFixed(2)})`;
        ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        ctx.stroke();
      }
    },
    [effectsReduced, liteMode]
  );

  const triggerWarp = useCallback(() => {
    setMapOpen(false);
    setTerminalOpen(false);
    setDoorNotice(null);
    setSelectedBody(null);
    setViewMode("warp");
  }, []);

  const handleWarpComplete = useCallback(() => {
    const canvas = warpCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (warpFlashRef.current) {
      warpFlashRef.current.style.opacity = "0";
    }
    setViewMode("solar");
    setSelectedBody(null);
    setActiveStation(null);
    setTerminalOpen(false);
  }, []);

  const handleStationProximityChange = useCallback(
    (stationId: NaveStationId | null) => {
      setActiveStation(stationId);
      if (stationId === "hoje") {
        setTerminalOpen(true);
      } else if (stationId === null) {
        setTerminalOpen(false);
      }
    },
    []
  );

  const walkToTarget = useCallback(
    (target: NaveStationId | "cupula") => {
      setMapOpen(false);
      setSimpleModeOpen(false);
      setSelectedBody(null);
      setDoorNotice(null);

      if (viewMode !== "hall") {
        setViewMode("hall");
      }

      walkNonceRef.current += 1;
      if (target === "cupula") {
        setAutoWalkCommand({
          targetZ: -14.1,
          targetYaw: 0,
          stationId: "cupula",
          nonce: walkNonceRef.current,
        });
        return;
      }

      const spec = N1_STATIONS.find((s) => s.id === target);
      if (!spec) return;
      setAutoWalkCommand({
        targetZ: spec.stopPos.z,
        targetYaw: spec.stopYaw,
        stationId: spec.id,
        nonce: walkNonceRef.current,
      });
    },
    [viewMode]
  );

  const handleBackStep = useCallback(() => {
    if (simpleModeOpen) {
      setSimpleModeOpen(false);
      return;
    }
    if (mapOpen) {
      setMapOpen(false);
      return;
    }
    if (viewMode === "solar" && selectedBody) {
      setSelectedBody(null);
      return;
    }
    if (viewMode === "solar") {
      setViewMode("hall");
      return;
    }
    if (terminalOpen) {
      setTerminalOpen(false);
    }
  }, [simpleModeOpen, mapOpen, viewMode, selectedBody, terminalOpen]);

  // Controle por teclado: WASD / Setas / Shift / E / Esc
  useEffect(() => {
    const setKey = (code: string, key: string, pressed: boolean) => {
      const inp = inputRef.current;
      const lower = key.toLowerCase();
      if (code === "KeyW" || code === "ArrowUp" || lower === "w") {
        inp.forward = pressed;
      } else if (code === "KeyS" || code === "ArrowDown" || lower === "s") {
        inp.backward = pressed;
      } else if (code === "KeyA" || lower === "a") {
        inp.left = pressed;
      } else if (code === "KeyD" || lower === "d") {
        inp.right = pressed;
      } else if (code === "ArrowLeft") {
        inp.turnLeft = pressed;
      } else if (code === "ArrowRight") {
        inp.turnRight = pressed;
      } else if (code === "ShiftLeft" || code === "ShiftRight") {
        inp.sprint = pressed;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.code === "Escape") {
        handleBackStep();
        return;
      }

      if (e.code === "KeyE" || e.key.toLowerCase() === "e") {
        if (viewMode === "hall") {
          if (nearFinalDoor) {
            triggerWarp();
          } else if (activeStation) {
            setTerminalOpen((prev) => !prev);
          } else {
            setActiveStation("hoje");
            setTerminalOpen((prev) => !prev);
          }
        }
        return;
      }

      if (
        e.code === "ArrowUp" ||
        e.code === "ArrowDown" ||
        e.code === "ArrowLeft" ||
        e.code === "ArrowRight"
      ) {
        if (viewMode === "hall") e.preventDefault();
      }
      setKey(e.code, e.key, true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      setKey(e.code, e.key, false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [viewMode, nearFinalDoor, activeStation, handleBackStep, triggerWarp]);

  const focusedBodyData = selectedBody ? getCupolaBodyById(selectedBody) : null;

  const activeStationSpec = N1_STATIONS.find((s) => s.id === activeStation);

  const locationTitle =
    viewMode === "warp"
      ? "Salto de dobra"
      : viewMode === "solar"
        ? focusedBodyData
          ? `Cúpula · ${focusedBodyData.namePt}`
          : "Cúpula · Sistema Solar"
        : activeStationSpec
          ? activeStationSpec.label
          : "Corredor principal";

  const showBackButton =
    viewMode === "solar" || terminalOpen || mapOpen || simpleModeOpen;

  const projectMarker = useCallback(
    (id: CupolaBodyId, x: number, y: number, visible: boolean) => {
      const el = markerRefs.current[id];
      if (!el) return;
      if (!visible) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      } else {
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
      }
    },
    []
  );

  const consumeDrag = useCallback(() => {
    const yaw = inputRef.current.dragYawDelta;
    const pitch = inputRef.current.dragPitchDelta;
    inputRef.current.dragYawDelta = 0;
    inputRef.current.dragPitchDelta = 0;
    return { yaw, pitch };
  }, []);

  // Fallback limpo quando WebGL falha ou está indisponível
  if (webglFailed) {
    return (
      <section className="mx-auto flex min-h-screen w-full max-w-[960px] flex-col justify-center px-6 py-12">
        <div className="mb-6 flex items-center justify-between border-b border-cosmos-border pb-4">
          <CosmosLogo />
          <span className="rounded-tag border border-cosmos-border bg-cosmos-surface px-2.5 py-1 font-mono text-[11px] text-cosmos-warning">
            WebGL indisponível · Modo simples ativo
          </span>
        </div>
        <h1 className="font-display text-3xl text-cosmos-text sm:text-4xl">
          Nave Cosmos em modo acessível
        </h1>
        <p className="mt-3 max-w-[62ch] text-base text-cosmos-text-muted">
          Seu navegador não iniciou o contexto 3D neste dispositivo. Todas as
          estações e dados científicos da NASA e do NOAA continuam disponíveis
          em páginas diretas abaixo.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {SIMPLE_MODE_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-panel border border-cosmos-border bg-cosmos-surface p-4 transition-colors hover:border-cosmos-accent"
            >
              <p className="font-display text-base text-cosmos-text">
                {item.label}
              </p>
              <p className="mt-1 text-sm text-cosmos-text-muted">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div
      className="relative h-screen w-full overflow-hidden bg-cosmos-bg text-cosmos-text"
      data-fps={fps}
      data-view-mode={viewMode}
    >
      {/* Cena 3D única e persistente (Corredor -> Dobra -> Cúpula) */}
      <div
        className="absolute inset-0"
        onPointerDown={(e) => {
          dragPointerRef.current = {
            active: true,
            lastX: e.clientX,
            lastY: e.clientY,
          };
        }}
        onPointerMove={(e) => {
          if (!dragPointerRef.current.active) return;
          const dx = e.clientX - dragPointerRef.current.lastX;
          const dy = e.clientY - dragPointerRef.current.lastY;
          dragPointerRef.current.lastX = e.clientX;
          dragPointerRef.current.lastY = e.clientY;
          inputRef.current.dragYawDelta += dx * 0.0045;
          inputRef.current.dragPitchDelta += dy * 0.0038;
        }}
        onPointerUp={() => {
          dragPointerRef.current.active = false;
        }}
        onPointerCancel={() => {
          dragPointerRef.current.active = false;
        }}
      >
        <NaveVerticalSliceScene
          viewMode={viewMode}
          selectedBody={selectedBody}
          liteMode={liteMode}
          effectsReduced={effectsReduced}
          solarAlert={solarAlert}
          hasActiveCme={hasActiveCme}
          inputRef={inputRef}
          autoWalkCommand={autoWalkCommand}
          resetCounter={resetCounter}
          onProjectMarker={projectMarker}
          onStationProximityChange={handleStationProximityChange}
          onNearFinalDoorChange={setNearFinalDoor}
          onDoorBlocked={setDoorNotice}
          onRequestWarp={triggerWarp}
          onWarpFrame={handleWarpFrame}
          onWarpComplete={handleWarpComplete}
          onConsumeDrag={consumeDrag}
          onSelectBody={(id) => setSelectedBody(id)}
          onFpsSample={setFps}
          onWebglError={() => setWebglFailed(true)}
        />
      </div>

      {/* Camada 2D da Dobra (riscos de luz + clarão) */}
      <canvas
        ref={warpCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />
      <div
        ref={warpFlashRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 bg-cosmos-text opacity-0"
      />

      {/* Moldura da janela da Cúpula + botões HTML acessíveis por Tab/Enter */}
      {viewMode === "solar" && (
        <div className="pointer-events-none fixed inset-0 z-10">
          <div className="absolute inset-3 rounded-panel border border-cosmos-border-strong/60 sm:inset-5" />
          {!selectedBody &&
            N1_CUPOLA_BODIES.map((body) => (
              <button
                key={body.id}
                ref={(el) => {
                  markerRefs.current[body.id] = el;
                }}
                type="button"
                onClick={() => setSelectedBody(body.id)}
                className="pointer-events-auto absolute left-0 top-0 rounded-control border border-cosmos-border-strong bg-cosmos-bg/85 px-2.5 py-1 font-mono text-xs text-cosmos-text backdrop-blur-md transition-colors hover:border-cosmos-accent hover:text-cosmos-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-accent"
                style={{ opacity: 0 }}
              >
                {body.namePt}
              </button>
            ))}
        </div>
      )}

      {/* HUD Superior Enxuto (máx. 4 elementos principais) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-3 sm:px-5">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedBody(null);
              setViewMode("hall");
              setResetCounter((c) => c + 1);
            }}
            className="rounded-control border border-cosmos-border bg-cosmos-bg/85 px-2.5 py-1.5 backdrop-blur-md transition-colors hover:border-cosmos-border-strong"
            aria-label="Voltar ao início da Ponte de Comando"
          >
            <CosmosLogo showSubtitle={false} size={22} />
          </button>

          {showBackButton && (
            <button
              type="button"
              onClick={handleBackStep}
              className="rounded-control border border-cosmos-border bg-cosmos-bg/85 px-3 py-1.5 font-mono text-xs text-cosmos-text backdrop-blur-md transition-colors hover:border-cosmos-accent"
            >
              ← Voltar
            </button>
          )}

          <div
            aria-live="polite"
            className="hidden items-center gap-2 rounded-control border border-cosmos-border bg-cosmos-bg/80 px-3 py-1.5 backdrop-blur-md md:flex"
          >
            <span
              className={
                solarAlert.severity === "storm"
                  ? "h-2 w-2 rounded-full bg-cosmos-alert"
                  : solarAlert.severity === "elevated"
                    ? "h-2 w-2 rounded-full bg-cosmos-warning"
                    : "h-2 w-2 rounded-full bg-cosmos-success"
              }
            />
            <span className="font-mono text-xs text-cosmos-text">
              {locationTitle}
            </span>
          </div>
        </div>

        <nav
          aria-label="Controles da nave"
          className="pointer-events-auto flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setMapOpen((prev) => !prev)}
            aria-expanded={mapOpen}
            className="rounded-control border border-cosmos-border bg-cosmos-bg/85 px-3 py-1.5 font-mono text-xs text-cosmos-text backdrop-blur-md transition-colors hover:border-cosmos-accent"
          >
            Mapa
          </button>

          <button
            type="button"
            onClick={toggleLiteMode}
            aria-pressed={liteMode}
            className="hidden rounded-control border border-cosmos-border bg-cosmos-bg/85 px-3 py-1.5 font-mono text-xs text-cosmos-text-muted backdrop-blur-md transition-colors hover:text-cosmos-text sm:inline-flex"
          >
            {liteMode ? "Modo leve: ON" : "Modo leve"}
          </button>

          <button
            type="button"
            onClick={() => setSimpleModeOpen((prev) => !prev)}
            aria-expanded={simpleModeOpen}
            className="rounded-control border border-cosmos-accent bg-cosmos-accent px-3 py-1.5 font-mono text-xs font-semibold text-cosmos-bg transition-opacity hover:opacity-90"
          >
            Modo simples
          </button>
        </nav>
      </header>

      {/* Aviso de porta fechada ou proximidade da Cúpula */}
      {viewMode === "hall" && (doorNotice || nearFinalDoor) && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-control border border-cosmos-accent/60 bg-cosmos-bg/90 px-4 py-2 font-mono text-xs text-cosmos-text backdrop-blur-md">
            {doorNotice ? (
              <span>
                Porta fechada ({doorNotice}) — aguarde a abertura completa.
              </span>
            ) : (
              <>
                <span>
                  Comporta da Cúpula aberta. Atravesse ou acione o salto.
                </span>
                <button
                  type="button"
                  onClick={triggerWarp}
                  className="rounded-tag bg-cosmos-accent px-2.5 py-1 font-semibold text-cosmos-bg"
                >
                  Entrar na Cúpula [E]
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Barra inferior de orientação e seleção na Cúpula */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 px-3 py-3 sm:px-5">
        {viewMode === "hall" ? (
          <>
            {/* D-pad mobile sempre acessível em telas pequenas */}
            <div className="pointer-events-auto grid grid-cols-3 gap-1 sm:hidden">
              <div />
              <button
                type="button"
                aria-label="Avançar no corredor"
                onPointerDown={() => {
                  inputRef.current.forward = true;
                }}
                onPointerUp={() => {
                  inputRef.current.forward = false;
                }}
                onPointerLeave={() => {
                  inputRef.current.forward = false;
                }}
                onPointerCancel={() => {
                  inputRef.current.forward = false;
                }}
                className="flex h-10 w-10 items-center justify-center rounded-control border border-cosmos-border-strong bg-cosmos-bg/85 font-mono text-sm text-cosmos-text active:bg-cosmos-accent active:text-cosmos-bg"
              >
                ▲
              </button>
              <div />
              <button
                type="button"
                aria-label="Girar para esquerda"
                onPointerDown={() => {
                  inputRef.current.turnLeft = true;
                }}
                onPointerUp={() => {
                  inputRef.current.turnLeft = false;
                }}
                onPointerLeave={() => {
                  inputRef.current.turnLeft = false;
                }}
                onPointerCancel={() => {
                  inputRef.current.turnLeft = false;
                }}
                className="flex h-10 w-10 items-center justify-center rounded-control border border-cosmos-border-strong bg-cosmos-bg/85 font-mono text-sm text-cosmos-text active:bg-cosmos-accent active:text-cosmos-bg"
              >
                ◀
              </button>
              <button
                type="button"
                aria-label="Recuar no corredor"
                onPointerDown={() => {
                  inputRef.current.backward = true;
                }}
                onPointerUp={() => {
                  inputRef.current.backward = false;
                }}
                onPointerLeave={() => {
                  inputRef.current.backward = false;
                }}
                onPointerCancel={() => {
                  inputRef.current.backward = false;
                }}
                className="flex h-10 w-10 items-center justify-center rounded-control border border-cosmos-border-strong bg-cosmos-bg/85 font-mono text-sm text-cosmos-text active:bg-cosmos-accent active:text-cosmos-bg"
              >
                ▼
              </button>
              <button
                type="button"
                aria-label="Girar para direita"
                onPointerDown={() => {
                  inputRef.current.turnRight = true;
                }}
                onPointerUp={() => {
                  inputRef.current.turnRight = false;
                }}
                onPointerLeave={() => {
                  inputRef.current.turnRight = false;
                }}
                onPointerCancel={() => {
                  inputRef.current.turnRight = false;
                }}
                className="flex h-10 w-10 items-center justify-center rounded-control border border-cosmos-border-strong bg-cosmos-bg/85 font-mono text-sm text-cosmos-text active:bg-cosmos-accent active:text-cosmos-bg"
              >
                ▶
              </button>
            </div>

            <div className="pointer-events-auto hidden rounded-control border border-cosmos-border bg-cosmos-bg/80 px-3 py-1.5 font-mono text-[11px] text-cosmos-text-muted backdrop-blur-md sm:flex sm:items-center sm:gap-3">
              <span>WASD mover</span>
              <span>·</span>
              <span>Shift correr</span>
              <span>·</span>
              <span>Arrastar olhar</span>
              <span>·</span>
              <span>E terminal</span>
              <span>·</span>
              <span>Esc voltar</span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              {activeStation === "hoje" && !terminalOpen && (
                <button
                  type="button"
                  onClick={() => setTerminalOpen(true)}
                  className="rounded-control border border-cosmos-accent bg-cosmos-surface/95 px-3 py-1.5 font-mono text-xs text-cosmos-text"
                >
                  Abrir terminal [E]
                </button>
              )}
              <button
                type="button"
                onClick={() => walkToTarget("cupula")}
                className="rounded-control border border-cosmos-border-strong bg-cosmos-surface/90 px-3 py-1.5 font-mono text-xs text-cosmos-text transition-colors hover:border-cosmos-accent"
              >
                Ir à Cúpula →
              </button>
              <span className="hidden rounded-tag border border-cosmos-border bg-cosmos-bg/80 px-2 py-1 font-mono text-[11px] text-cosmos-cold sm:inline">
                {fps} FPS
              </span>
            </div>
          </>
        ) : (
          <div className="pointer-events-auto flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-control border border-cosmos-border bg-cosmos-bg/85 p-1 backdrop-blur-md">
              {N1_CUPOLA_BODIES.map((body) => {
                const isSelected = selectedBody === body.id;
                return (
                  <button
                    key={body.id}
                    type="button"
                    onClick={() => setSelectedBody(body.id)}
                    className={
                      isSelected
                        ? "rounded-tag bg-cosmos-accent px-2.5 py-1 font-mono text-xs font-semibold text-cosmos-bg"
                        : "rounded-tag px-2.5 py-1 font-mono text-xs text-cosmos-text-muted hover:text-cosmos-text"
                    }
                  >
                    {body.namePt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 rounded-control border border-cosmos-border bg-cosmos-bg/85 px-3 py-1.5 font-mono text-[11px] text-cosmos-text-muted backdrop-blur-md">
              <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 text-cosmos-cold">
                ilustração
              </span>
              <span className="hidden sm:inline">
                {selectedBody
                  ? "Arraste o planeta para girar · Esc volta"
                  : "Distâncias comprimidas · "}
              </span>
              <Link
                href="/universo/orrery"
                className="text-cosmos-text underline decoration-cosmos-accent/60 underline-offset-4 hover:text-cosmos-accent"
              >
                Orrery escala real
              </Link>
              <span className="hidden text-cosmos-cold sm:inline">
                · {fps} FPS
              </span>
            </div>
          </div>
        )}
      </footer>

      {/* MAPA DA NAVE */}
      {mapOpen && (
        <aside
          aria-label="Mapa da nave"
          className="fixed right-3 top-14 z-40 w-[300px] rounded-panel border border-cosmos-border-strong bg-cosmos-surface/95 p-4 backdrop-blur-md sm:right-5"
        >
          <div className="flex items-center justify-between border-b border-cosmos-border pb-2.5">
            <h2 className="font-display text-sm text-cosmos-text">
              Mapa da nave · Corte N1
            </h2>
            <button
              type="button"
              onClick={() => setMapOpen(false)}
              className="font-mono text-xs text-cosmos-text-muted hover:text-cosmos-text"
            >
              Fechar
            </button>
          </div>
          <p className="mt-2 text-xs text-cosmos-text-muted">
            Clique em um ponto para caminhar automaticamente até a estação.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            {N1_STATIONS.map((station) => (
              <button
                key={station.id}
                type="button"
                onClick={() => walkToTarget(station.id)}
                className="flex items-start justify-between rounded-control border border-cosmos-border bg-cosmos-bg/75 p-2.5 text-left transition-colors hover:border-cosmos-accent"
              >
                <div>
                  <p className="font-display text-xs text-cosmos-text">
                    {station.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-cosmos-text-muted">
                    {station.subtitle}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-cosmos-accent">
                  Ir →
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => walkToTarget("cupula")}
              className="flex items-start justify-between rounded-control border border-cosmos-accent/50 bg-cosmos-bg/75 p-2.5 text-left transition-colors hover:border-cosmos-accent"
            >
              <div>
                <p className="font-display text-xs text-cosmos-text">
                  ★ Cúpula · Sistema Solar
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-cosmos-text-muted">
                  Porta final + dobra até Sol, Terra, Marte e Saturno
                </p>
              </div>
              <span className="font-mono text-[11px] text-cosmos-accent">
                Dobra →
              </span>
            </button>
          </div>
        </aside>
      )}

      {/* TERMINAL DE ESTAÇÃO (Ponte ou Hoje no espaço) */}
      {viewMode === "hall" && terminalOpen && activeStation && (
        <aside
          aria-label={`Terminal ${activeStationSpec?.label ?? activeStation}`}
          className="fixed bottom-16 right-3 top-14 z-30 flex w-[calc(100%-1.5rem)] max-w-[390px] flex-col overflow-hidden rounded-panel border border-cosmos-border-strong bg-cosmos-surface/95 backdrop-blur-md sm:bottom-16 sm:right-5"
        >
          <div className="flex items-center justify-between border-b border-cosmos-border px-4 py-3">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-cold">
                {activeStation === "hoje"
                  ? "Estação 01 · Dados ao vivo"
                  : "Convés 00 · Briefing"}
              </span>
              <h1 className="font-display text-lg text-cosmos-text">
                {activeStationSpec?.label}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setTerminalOpen(false)}
              className="rounded-tag border border-cosmos-border px-2 py-1 font-mono text-xs text-cosmos-text-muted hover:text-cosmos-text"
            >
              Esc
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            {activeStation === "ponte" ? (
              <>
                <p className="text-cosmos-text-muted">
                  Você está na Ponte de Comando da nave Cosmos. Siga pela faixa
                  âmbar atravessando a eclusa para consultar os dados de hoje da
                  NASA e da NOAA ou avance até a porta da Cúpula.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => walkToTarget("hoje")}
                    className="rounded-control bg-cosmos-accent px-3.5 py-2 font-mono text-xs font-semibold text-cosmos-bg"
                  >
                    Caminhar até Hoje no espaço
                  </button>
                  <button
                    type="button"
                    onClick={() => walkToTarget("cupula")}
                    className="rounded-control border border-cosmos-border-strong bg-cosmos-bg px-3.5 py-2 font-mono text-xs text-cosmos-text hover:border-cosmos-accent"
                  >
                    Seguir até a Cúpula
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Alerta solar real */}
                <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-cosmos-text-muted">
                      CLIMA SOLAR
                    </span>
                    <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                      medido
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-cosmos-text">
                    {solarAlert.label}
                  </p>
                  {todayData.weather && (
                    <p className="mt-1 font-mono text-[11px] text-cosmos-text-muted">
                      {todayData.weather.flares.length} erupções ·{" "}
                      {todayData.weather.cmes.length} CMEs registradas
                    </p>
                  )}
                </div>

                {/* Asteroides próximos */}
                <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-cosmos-text-muted">
                      ASTEROIDES HOJE (NEOWS)
                    </span>
                    <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                      medido
                    </span>
                  </div>
                  {todayData.loading ? (
                    <p className="mt-1 font-mono text-xs text-cosmos-text-muted">
                      Consultando NeoWs…
                    </p>
                  ) : todayData.asteroids ? (
                    <div className="mt-1.5 space-y-1 font-mono text-xs">
                      <p className="text-cosmos-text">
                        {todayData.asteroids.totalCount} objetos na janela ·{" "}
                        {todayData.asteroids.hazardousCount} PHAs
                      </p>
                      {todayData.asteroids.closestAsteroid && (
                        <p className="text-[11px] text-cosmos-text-muted">
                          Mais próximo:{" "}
                          {todayData.asteroids.closestAsteroid.name} (
                          {todayData.asteroids.closestAsteroid.missDistanceLunar.toFixed(
                            2
                          )}{" "}
                          LD)
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1 font-mono text-xs text-cosmos-warning">
                      NeoWs indisponível no momento.
                    </p>
                  )}
                </div>

                {/* ISS ao vivo */}
                {todayData.iss && (
                  <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-cosmos-text-muted">
                        ESTAÇÃO ESPACIAL INTERNACIONAL
                      </span>
                      <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                        medido
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-cosmos-text">
                      Lat {todayData.iss.latitude.toFixed(2)}° · Lon{" "}
                      {todayData.iss.longitude.toFixed(2)}° ·{" "}
                      {Math.round(todayData.iss.altitudeKm)} km alt
                    </p>
                  </div>
                )}

                {/* APOD */}
                {todayData.apod && (
                  <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-cosmos-text-muted">
                        APOD · {todayData.apod.date}
                      </span>
                      <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                        NASA
                      </span>
                    </div>
                    <p className="mt-1 font-display text-sm text-cosmos-text">
                      {todayData.apod.title}
                    </p>
                    {todayData.apod.mediaType === "image" && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={todayData.apod.url}
                        alt={todayData.apod.title}
                        className="mt-2 h-32 w-full rounded-tag object-cover"
                      />
                    )}
                  </div>
                )}

                <Link
                  href="/hoje"
                  className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-bg transition-opacity hover:opacity-90"
                >
                  Abrir relatório completo (/hoje)
                </Link>
              </>
            )}
          </div>
        </aside>
      )}

      {/* TERMINAL DA CÚPULA (FICHA DO PLANETA EM FOCO) */}
      {viewMode === "solar" && focusedBodyData && (
        <aside
          aria-label={`Ficha científica de ${focusedBodyData.namePt}`}
          className="fixed bottom-16 right-3 top-14 z-30 flex w-[calc(100%-1.5rem)] max-w-[390px] flex-col overflow-hidden rounded-panel border border-cosmos-border-strong bg-cosmos-surface/95 backdrop-blur-md sm:right-5"
        >
          <div className="flex items-center justify-between border-b border-cosmos-border px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                  medido
                </span>
                <span className="font-mono text-[11px] text-cosmos-text-muted">
                  {focusedBodyData.classificationLabel}
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-xl text-cosmos-text">
                {focusedBodyData.namePt}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedBody(null)}
              className="rounded-tag border border-cosmos-border px-2.5 py-1 font-mono text-xs text-cosmos-text-muted hover:text-cosmos-text"
            >
              Esc
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            <p className="text-cosmos-text-muted">{focusedBodyData.summary}</p>

            <div className="grid grid-cols-2 gap-2">
              {focusedBodyData.keyData.slice(0, 4).map((datum) => (
                <div
                  key={datum.key}
                  className="rounded-control border border-cosmos-border bg-cosmos-bg/75 p-2.5"
                >
                  <p className="font-mono text-[10px] uppercase text-cosmos-text-muted">
                    {datum.label}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-cosmos-text">
                    {datum.value}
                    {datum.unit ? ` ${datum.unit}` : ""}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-cosmos-border pt-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-cosmos-cold">
                Fatos verificados
              </p>
              {focusedBodyData.facts.slice(0, 3).map((fact) => (
                <div
                  key={fact.id}
                  className="rounded-control border border-cosmos-border bg-cosmos-bg/55 p-2.5"
                >
                  <p className="text-xs leading-relaxed text-cosmos-text">
                    {fact.text}
                  </p>
                  <a
                    href={fact.source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block font-mono text-[10px] text-cosmos-cold hover:underline"
                  >
                    Fonte: {fact.source.name} ↗
                  </a>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-cosmos-border pt-3 font-mono text-[11px] text-cosmos-text-muted">
              <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5">
                ilustração · {focusedBodyData.scaleNote}
              </span>
            </div>

            <Link
              href={`/universo/${focusedBodyData.slug}`}
              className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-bg transition-opacity hover:opacity-90"
            >
              Ver ficha completa em /universo
            </Link>
          </div>
        </aside>
      )}

      {/* OVERLAY MODO SIMPLES (sempre acessível em 1 clique) */}
      {simpleModeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navegação em Modo simples"
          className="fixed inset-0 z-50 overflow-y-auto bg-cosmos-bg/95 px-4 py-12 backdrop-blur-md sm:px-8"
        >
          <div className="mx-auto max-w-[920px]">
            <div className="flex items-center justify-between border-b border-cosmos-border pb-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-cosmos-cold">
                  Modo simples · Acesso direto sem 3D
                </p>
                <h2 className="mt-1 font-display text-2xl text-cosmos-text">
                  Todas as estações e páginas do Cosmos
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSimpleModeOpen(false)}
                className="rounded-control border border-cosmos-border-strong bg-cosmos-surface px-3.5 py-2 font-mono text-xs text-cosmos-text hover:border-cosmos-accent"
              >
                Voltar à Nave [Esc]
              </button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SIMPLE_MODE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSimpleModeOpen(false)}
                  className="rounded-panel border border-cosmos-border bg-cosmos-surface p-4 transition-colors hover:border-cosmos-accent"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm text-cosmos-text">
                      {item.label}
                    </p>
                    {item.inN1 && (
                      <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-accent">
                        N1 ativo
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-cosmos-text-muted">
                    {item.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
