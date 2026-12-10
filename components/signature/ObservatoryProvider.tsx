"use client";

import { useReducedMotion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface ReticleLockTarget {
  id: string;
  label: string;
  metric?: string;
  x: number;
  y: number;
  radius: number;
}

interface ObservatoryContextValue {
  liteMode: boolean;
  setLiteMode: (value: boolean) => void;
  toggleLiteMode: () => void;
  reducedMotion: boolean;
  effectsReduced: boolean;
  setReticleTarget: (target: ReticleLockTarget | null) => void;
  reticleTargetRef: React.MutableRefObject<ReticleLockTarget | null>;
  scrollToY: (top: number) => void;
}

const LITE_STORAGE_KEY = "cosmos:lite-mode";

const ObservatoryContext = createContext<ObservatoryContextValue | null>(null);

export function useObservatory(): ObservatoryContextValue {
  const ctx = useContext(ObservatoryContext);
  if (!ctx) {
    throw new Error(
      "useObservatory deve ser usado dentro de <ObservatoryProvider>."
    );
  }
  return ctx;
}

function detectSuggestedLiteMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem(LITE_STORAGE_KEY);
    if (saved === "1") return true;
    if (saved === "0") return false;
  } catch {
    // Ignora storage bloqueado
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  if (nav.connection?.saveData) return true;
  if (
    nav.connection?.effectiveType === "slow-2g" ||
    nav.connection?.effectiveType === "2g"
  ) {
    return true;
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) {
    return true;
  }
  if (
    typeof nav.hardwareConcurrency === "number" &&
    nav.hardwareConcurrency <= 4
  ) {
    return true;
  }
  return false;
}

/**
 * Provedor leve do Cosmos:
 * - Sem Lenis nem ticker GSAP global (elimina conflito de roda do mouse com OrbitControls 3D
 *   e zera uso de CPU em repouso, usando rolagem nativa acelerada por GPU).
 */
export function ObservatoryProvider({ children }: { children: ReactNode }) {
  const reducedMotion = Boolean(useReducedMotion());
  const [liteMode, setLiteModeState] = useState(false);
  const reticleTargetRef = useRef<ReticleLockTarget | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLiteModeState(detectSuggestedLiteMode());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setLiteMode = useCallback((next: boolean) => {
    setLiteModeState(next);
    try {
      window.localStorage.setItem(LITE_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Ignora storage bloqueado
    }
  }, []);

  const toggleLiteMode = useCallback(() => {
    setLiteModeState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(LITE_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignora storage bloqueado
      }
      return next;
    });
  }, []);

  const setReticleTarget = useCallback((target: ReticleLockTarget | null) => {
    reticleTargetRef.current = target;
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("cosmos:reticle-change"));
    }
  }, []);

  const effectsReduced = reducedMotion || liteMode;

  const scrollToY = useCallback(
    (top: number) => {
      window.scrollTo({
        top,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [reducedMotion]
  );

  const value = useMemo<ObservatoryContextValue>(
    () => ({
      liteMode,
      setLiteMode,
      toggleLiteMode,
      reducedMotion,
      effectsReduced,
      setReticleTarget,
      reticleTargetRef,
      scrollToY,
    }),
    [
      liteMode,
      setLiteMode,
      toggleLiteMode,
      reducedMotion,
      effectsReduced,
      setReticleTarget,
      scrollToY,
    ]
  );

  return (
    <ObservatoryContext.Provider value={value}>
      {children}
    </ObservatoryContext.Provider>
  );
}
