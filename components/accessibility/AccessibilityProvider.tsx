"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  A11Y_STORAGE_KEY,
  countActiveA11yModes,
  DEFAULT_A11Y_PREFERENCES,
  parseAccessibilityPreferences,
  type AccessibilityPreferences,
  type ColorVisionMode,
} from "@/lib/accessibility/preferences";

interface AccessibilityContextValue {
  prefs: AccessibilityPreferences;
  activeCount: number;
  toggleDyslexia: () => void;
  toggleHighContrast: () => void;
  toggleReduceMotion: () => void;
  setColorVision: (mode: ColorVisionMode) => void;
  resetPreferences: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(
  null
);

function applyPreferencesToDocument(prefs: AccessibilityPreferences) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.a11yDyslexia = prefs.dyslexiaFriendly ? "true" : "false";
  root.dataset.a11yContrast = prefs.highContrast ? "high" : "default";
  root.dataset.a11yMotion = prefs.reduceMotion ? "reduce" : "default";
  root.dataset.a11yVision = prefs.colorVision;
}

function persistPreferences(prefs: AccessibilityPreferences) {
  try {
    window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Storage indisponível ou modo privado restritivo.
  }
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<AccessibilityPreferences>(
    DEFAULT_A11Y_PREFERENCES
  );

  // Hidrata do localStorage fora do render síncrono (compatível com React Compiler / SSR).
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const stored = parseAccessibilityPreferences(
          window.localStorage.getItem(A11Y_STORAGE_KEY)
        );
        setPrefs(stored);
        applyPreferencesToDocument(stored);
      } catch {
        applyPreferencesToDocument(DEFAULT_A11Y_PREFERENCES);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    applyPreferencesToDocument(prefs);
  }, [prefs]);

  const update = useCallback(
    (updater: (prev: AccessibilityPreferences) => AccessibilityPreferences) => {
      setPrefs((prev) => {
        const next = updater(prev);
        applyPreferencesToDocument(next);
        persistPreferences(next);
        return next;
      });
    },
    []
  );

  const toggleDyslexia = useCallback(
    () =>
      update((p) => ({
        ...p,
        dyslexiaFriendly: !p.dyslexiaFriendly,
      })),
    [update]
  );

  const toggleHighContrast = useCallback(
    () =>
      update((p) => ({
        ...p,
        highContrast: !p.highContrast,
      })),
    [update]
  );

  const toggleReduceMotion = useCallback(
    () =>
      update((p) => ({
        ...p,
        reduceMotion: !p.reduceMotion,
      })),
    [update]
  );

  const setColorVision = useCallback(
    (colorVision: ColorVisionMode) => update((p) => ({ ...p, colorVision })),
    [update]
  );

  const resetPreferences = useCallback(() => {
    setPrefs(DEFAULT_A11Y_PREFERENCES);
    applyPreferencesToDocument(DEFAULT_A11Y_PREFERENCES);
    persistPreferences(DEFAULT_A11Y_PREFERENCES);
  }, []);

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      prefs,
      activeCount: countActiveA11yModes(prefs),
      toggleDyslexia,
      toggleHighContrast,
      toggleReduceMotion,
      setColorVision,
      resetPreferences,
    }),
    [
      prefs,
      toggleDyslexia,
      toggleHighContrast,
      toggleReduceMotion,
      setColorVision,
      resetPreferences,
    ]
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {/* Filtros SVG de compensação/simulação cromática para daltonismo (0×0 fora do fluxo) */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none fixed h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter id="cosmos-a11y-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cosmos-a11y-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cosmos-a11y-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error(
      "useAccessibility deve ser usado dentro de <AccessibilityProvider>."
    );
  }
  return ctx;
}
