"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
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

gsap.registerPlugin(ScrollTrigger);

export interface ReticleLockTarget {
  /** Identificador único do objeto travado (ex.: "terra", "sol", "saturno"). */
  id: string;
  /** Rótulo principal em maiúsculas (ex.: "TERRA"). */
  label: string;
  /** Dado-chave curto (ex.: "12 756 km" ou "CLASSE M2.1"). */
  metric?: string;
  /** Centro e raio em coordenadas de viewport (px) para o lock-on. */
  x: number;
  y: number;
  radius: number;
}

interface ObservatoryContextValue {
  liteMode: boolean;
  setLiteMode: (value: boolean) => void;
  toggleLiteMode: () => void;
  reducedMotion: boolean;
  /** Verdadeiro quando efeitos pesados (pós-processamento, Lenis, distorção) devem ficar desligados. */
  effectsReduced: boolean;
  /** Alvo atual travado pela retícula de observação (atualizado sem re-renderizar a cena 3D). */
  setReticleTarget: (target: ReticleLockTarget | null) => void;
  reticleTargetRef: React.MutableRefObject<ReticleLockTarget | null>;
  /** Força rolagem programática compatível com Lenis e scroll nativo. */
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
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
    return true;
  }
  if (
    typeof nav.hardwareConcurrency === "number" &&
    nav.hardwareConcurrency <= 2
  ) {
    return true;
  }
  return false;
}

export function ObservatoryProvider({ children }: { children: ReactNode }) {
  const reducedMotion = Boolean(useReducedMotion());
  const [liteMode, setLiteModeState] = useState(false);
  const reticleTargetRef = useRef<ReticleLockTarget | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Sincroniza preferência salva ou detecção automática no cliente sem causar mismatch de hidratação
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
  }, []);

  const effectsReduced = reducedMotion || liteMode;

  // Rolagem suave com inércia (Lenis) sincronizada com GSAP ScrollTrigger — desligada em reduced-motion / Modo leve
  useEffect(() => {
    if (effectsReduced) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.15,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [effectsReduced]);

  const scrollToY = useCallback(
    (top: number) => {
      if (lenisRef.current && !effectsReduced) {
        lenisRef.current.scrollTo(top, { duration: 1.1 });
      } else {
        window.scrollTo({
          top,
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    },
    [effectsReduced, reducedMotion]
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
