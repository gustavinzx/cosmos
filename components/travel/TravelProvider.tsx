"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { RocketLineArt } from "@/components/travel/TravelLineArt";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import { COSMOS_EASE } from "@/lib/motion";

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
 * Navegação leve e instantânea:
 * - Não bloqueia cliques nem abre um segundo contexto WebGL (TravelWarpCanvas) nas trocas de rota,
 *   permitindo que as cenas 3D carreguem imediatamente sem travamento de GPU.
 * - Mantém `triggerTravel` disponível apenas caso acionado explicitamente, sem WebGL extra.
 */
export function TravelProvider({ children }: { children: ReactNode }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeTravel, setActiveTravel] = useState<TravelTelemetry | null>(
    null
  );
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
      const durationMs = prefersReducedMotion ? 320 : 520;
      timerRef.current = window.setTimeout(() => {
        setActiveTravel(null);
        timerRef.current = null;
      }, durationMs);
    },
    [prefersReducedMotion]
  );

  useEffect(() => {
    if (!activeTravel) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") skipTravel();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTravel, skipTravel]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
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

      <AnimatePresence>
        {activeTravel && (
          <motion.div
            key={`${activeTravel.destination}-${activeTravel.telemetry}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: COSMOS_EASE }}
            onClick={skipTravel}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-cosmos-bg/85 px-6"
            role="status"
            aria-label={`Destino: ${activeTravel.destination}`}
          >
            <div className="flex items-center gap-3">
              <RocketLineArt size={36} />
              <div className="font-mono">
                <p
                  className="text-xs font-semibold"
                  style={{ color: COSMOS_COLORS.ignition }}
                >
                  {activeTravel.destination}
                </p>
                <p className="text-[11px] text-cosmos-text-muted">
                  {activeTravel.telemetry}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </TravelContext.Provider>
  );
}
