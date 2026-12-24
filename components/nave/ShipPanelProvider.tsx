"use client";

import {
  usePathname,
  useRouter,
  useSelectedLayoutSegment,
} from "next/navigation";
import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface ShipPanelContextValue {
  isPanelOpen: boolean;
  panelDepth: number;
  canStepBackInPanel: boolean;
  panelPathname: string;
  stepBackInPanel: () => void;
  closePanelToShip: () => void;
}

const DEFAULT_VALUE: ShipPanelContextValue = {
  isPanelOpen: false,
  panelDepth: 0,
  canStepBackInPanel: false,
  panelPathname: "/",
  stepBackInPanel: () => undefined,
  closePanelToShip: () => undefined,
};

const ShipPanelContext = createContext<ShipPanelContextValue>(DEFAULT_VALUE);

export function useShipPanel(): ShipPanelContextValue {
  return useContext(ShipPanelContext);
}

/**
 * Isola `usePathname()` e `useSelectedLayoutSegment("panel")` dentro de
 * `<Suspense fallback={null}>` para nunca suspender nem duplicar o canvas 3D.
 */
function ShipPanelRouteObserver({
  onChange,
}: {
  onChange: (state: { isPanelOpen: boolean; pathname: string }) => void;
}) {
  const pathname = usePathname() || "/";
  const panelSegment = useSelectedLayoutSegment("panel");
  const isPanelOpen = panelSegment !== null;

  useEffect(() => {
    onChange({ isPanelOpen, pathname });
  }, [isPanelOpen, pathname, onChange]);

  return null;
}

/**
 * Gerencia o estado de abertura e histórico interno do painel sobreposto (`@panel`)
 * dentro da rota agrupada `(nave)`, mantendo a cena 3D montada por trás.
 */
export function ShipPanelProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [routeState, setRouteState] = useState({
    isPanelOpen: false,
    pathname: "/",
  });
  const { isPanelOpen, pathname } = routeState;

  const [panelDepth, setPanelDepth] = useState(0);
  const visitedStackRef = useRef<string[]>([]);
  const popstateRef = useRef(false);
  const closeFallbackTimerRef = useRef<number | null>(null);

  const clearCloseFallbackTimer = useCallback(() => {
    if (closeFallbackTimerRef.current !== null) {
      window.clearTimeout(closeFallbackTimerRef.current);
      closeFallbackTimerRef.current = null;
    }
  }, []);

  const handleRouteChange = useCallback(
    (next: { isPanelOpen: boolean; pathname: string }) => {
      clearCloseFallbackTimer();
      setRouteState((prev) =>
        prev.isPanelOpen === next.isPanelOpen && prev.pathname === next.pathname
          ? prev
          : next
      );
    },
    [clearCloseFallbackTimer]
  );

  useEffect(() => {
    const onPopState = () => {
      clearCloseFallbackTimer();
      popstateRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      clearCloseFallbackTimer();
    };
  }, [clearCloseFallbackTimer]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      if (!isPanelOpen) {
        visitedStackRef.current = [];
        setPanelDepth(0);
        popstateRef.current = false;
        return;
      }

      const stack = visitedStackRef.current;
      if (popstateRef.current) {
        popstateRef.current = false;
        const existingIdx = stack.lastIndexOf(pathname);
        if (existingIdx >= 0) {
          visitedStackRef.current = stack.slice(0, existingIdx + 1);
          setPanelDepth(visitedStackRef.current.length);
          return;
        }
      }

      if (stack[stack.length - 1] !== pathname) {
        stack.push(pathname);
        setPanelDepth(stack.length);
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [isPanelOpen, pathname]);

  const stepBackInPanel = useCallback(() => {
    if (visitedStackRef.current.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }, [router]);

  const closePanelToShip = useCallback(() => {
    clearCloseFallbackTimer();
    const depth = visitedStackRef.current.length;
    if (depth > 0 && typeof window !== "undefined") {
      const closingFromPath = window.location.pathname;
      visitedStackRef.current = [];
      setPanelDepth(0);
      window.history.go(-depth);
      closeFallbackTimerRef.current = window.setTimeout(() => {
        closeFallbackTimerRef.current = null;
        if (
          window.location.pathname === closingFromPath &&
          window.location.pathname !== "/"
        ) {
          router.push("/");
        }
      }, 220);
      return;
    }
    router.push("/");
  }, [clearCloseFallbackTimer, router]);

  const value = useMemo<ShipPanelContextValue>(
    () => ({
      isPanelOpen,
      panelDepth,
      canStepBackInPanel: panelDepth > 1,
      panelPathname: pathname,
      stepBackInPanel,
      closePanelToShip,
    }),
    [isPanelOpen, panelDepth, pathname, stepBackInPanel, closePanelToShip]
  );

  return (
    <ShipPanelContext.Provider value={value}>
      <Suspense fallback={null}>
        <ShipPanelRouteObserver onChange={handleRouteChange} />
      </Suspense>
      {children}
    </ShipPanelContext.Provider>
  );
}
