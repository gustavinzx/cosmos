"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { TravelWarpCanvas } from "@/components/signature/TravelWarpCanvas";
import { RocketLineArt } from "@/components/travel/TravelLineArt";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import { COSMOS_DURATION, COSMOS_EASE } from "@/lib/motion";
import { getUniverseObjectBySlug } from "@/lib/universe";

export interface TravelTelemetry {
  destination: string;
  telemetry: string;
}

interface TravelContextValue {
  triggerTravel: (info: TravelTelemetry) => void;
  skipTravel: () => void;
  isTraveling: boolean;
}

const TravelContext = createContext<TravelContextValue>({
  triggerTravel: () => {},
  skipTravel: () => {},
  isTraveling: false,
});

export function useTravel() {
  return useContext(TravelContext);
}

/**
 * Resolve telemetria editorial apenas para rotas de destino astronômico / troca de escala.
 * Retorna null em rotas que não representam mudança de destino (evita disparo indevido).
 */
function resolveDestinationFromPath(pathname: string): TravelTelemetry | null {
  if (pathname === "/explorar") {
    return {
      destination: "Explorador 3D do Cosmos",
      telemetry: "Sistema Solar · Camadas 3D · Constelações · Astronauta",
    };
  }
  if (pathname === "/universo/vizinhanca") {
    return {
      destination: "Vizinhança estelar",
      telemetry: "escala: 10 a 2 000 anos-luz",
    };
  }
  if (pathname === "/universo/galaxias") {
    return {
      destination: "Grupo Local e galáxias",
      telemetry: "escala: 0,16 a 61 milhões de anos-luz",
    };
  }
  if (pathname === "/universo/orrery") {
    return {
      destination: "Orrery do Sistema Solar",
      telemetry: "efemérides keplerianas JPL",
    };
  }
  if (pathname === "/universo/missoes") {
    return {
      destination: "Missões espaciais",
      telemetry: "acervo 3D oficial da NASA",
    };
  }

  const galaxyMatch = pathname.match(/^\/universo\/galaxias\/([^/]+)$/);
  if (galaxyMatch) {
    const obj = getUniverseObjectBySlug(galaxyMatch[1]);
    if (obj) {
      const dist = obj.keyData.find((d) => d.key === "distance");
      return {
        destination: obj.namePt,
        telemetry: dist
          ? `distância: ${dist.value}${dist.unit ? ` ${dist.unit}` : ""}`
          : obj.classificationLabel,
      };
    }
  }

  const universeMatch = pathname.match(/^\/universo\/([^/]+)$/);
  if (universeMatch) {
    const obj = getUniverseObjectBySlug(universeMatch[1]);
    if (obj) {
      const dist = obj.keyData.find(
        (d) => d.key === "distanceFromSun" || d.key === "distanceParent"
      );
      return {
        destination: obj.namePt,
        telemetry: dist
          ? `distância: ${dist.value}${dist.unit ? ` ${dist.unit}` : ""}`
          : obj.classificationLabel,
      };
    }
  }

  const exoMatch = pathname.match(/^\/exoplanetas\/([^/]+)$/);
  if (exoMatch) {
    const label = decodeURIComponent(exoMatch[1]).replace(/-/g, " ");
    return {
      destination: label.toUpperCase(),
      telemetry: "sistema extrassolar · NASA Exoplanet Archive",
    };
  }

  return null;
}

export function TravelProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { effectsReduced } = useObservatory();

  const [activeTravel, setActiveTravel] = useState<TravelTelemetry | null>(
    null
  );
  const previousPathRef = useRef<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const skipTravel = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setActiveTravel(null);
  }, []);

  const triggerTravel = useCallback(
    (info: TravelTelemetry) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setActiveTravel(info);
      const durationMs = prefersReducedMotion
        ? 380
        : Math.round(COSMOS_DURATION.travel * 1000);
      timerRef.current = window.setTimeout(() => {
        setActiveTravel(null);
        timerRef.current = null;
      }, durationMs);
    },
    [prefersReducedMotion]
  );

  // Dispara apenas quando o usuário navega para um novo destino astronômico (nunca na carga inicial)
  useEffect(() => {
    const prev = previousPathRef.current;
    previousPathRef.current = pathname;

    if (prev === null || prev === pathname) {
      return;
    }

    const nextInfo = resolveDestinationFromPath(pathname);
    if (!nextInfo) return;

    const startId = window.setTimeout(() => {
      triggerTravel(nextInfo);
    }, 0);

    return () => {
      window.clearTimeout(startId);
    };
  }, [pathname, triggerTravel]);

  // Tecla Esc interrompe imediatamente a transição
  useEffect(() => {
    if (!activeTravel) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        skipTravel();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTravel, skipTravel]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <TravelContext.Provider
      value={{
        triggerTravel,
        skipTravel,
        isTraveling: activeTravel !== null,
      }}
    >
      {children}

      {/* Anúncio acessível para leitores de tela */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {activeTravel
          ? `Viajando para ${activeTravel.destination}, ${activeTravel.telemetry}.`
          : ""}
      </div>

      <AnimatePresence>
        {activeTravel && (
          <motion.div
            key={`${activeTravel.destination}-${activeTravel.telemetry}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.22,
              ease: COSMOS_EASE,
            }}
            onClick={skipTravel}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-cosmos-bg/88 px-6 backdrop-blur-xs"
            role="status"
            aria-label={`Destino: ${activeTravel.destination}`}
          >
            {/* Distorção radial e aberração cromática de curta duração (desligada em Modo leve e reduced-motion) */}
            {!effectsReduced && (
              <TravelWarpCanvas
                durationMs={Math.round(COSMOS_DURATION.travel * 1000)}
              />
            )}

            {/* Trajetória curva com foguete line-art (substituída por marca estática sob reduced-motion) */}
            <div className="relative z-10 h-28 w-full max-w-md overflow-hidden">
              <svg
                viewBox="0 0 420 112"
                className="h-full w-full"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M24 92 Q 210 12 396 34"
                  stroke={COSMOS_COLORS.line}
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <circle cx="396" cy="34" r="3" fill={COSMOS_COLORS.ignition} />
              </svg>

              {prefersReducedMotion ? (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <RocketLineArt size={40} />
                </div>
              ) : (
                <motion.div
                  initial={{ x: "6%", y: 66, opacity: 0.4, scale: 0.9 }}
                  animate={{
                    x: ["6%", "48%", "86%"],
                    y: [66, 16, 12],
                    opacity: [0.4, 1, 0.95],
                    scale: [0.9, 1, 0.96],
                  }}
                  transition={{
                    duration: COSMOS_DURATION.travel * 0.88,
                    ease: COSMOS_EASE,
                  }}
                  className="pointer-events-none absolute top-0 left-0"
                >
                  <RocketLineArt size={42} />
                </motion.div>
              )}
            </div>

            <div className="mt-2 text-center font-mono">
              <p className="text-xs text-cosmos-accent">
                Destino: {activeTravel.destination}
              </p>
              <p className="mt-1 text-[11px] text-cosmos-text-muted">
                {activeTravel.telemetry}
              </p>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                skipTravel();
              }}
              className="mt-6 rounded-control border border-cosmos-border-strong bg-cosmos-surface px-3 py-1.5 font-mono text-[11px] text-cosmos-text-muted transition-colors hover:border-cosmos-accent hover:text-cosmos-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
            >
              Pular (Esc)
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </TravelContext.Provider>
  );
}
