"use client";

import { ArrowLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useShipPanel } from "@/components/nave/ShipPanelProvider";
import { Skeleton } from "@/components/ui/Skeleton";
import { buildPanelBreadcrumbs } from "@/lib/nave/panel-routes";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

const DISMISS_DRAG_PX = 110;

export function InWorldPanelSkeleton() {
  return (
    <div className="space-y-4 p-5 sm:p-6" aria-busy="true">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-full max-w-xl" />
      <Skeleton className="h-56 w-full rounded-panel" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-28 w-full rounded-panel" />
        <Skeleton className="h-28 w-full rounded-panel" />
      </div>
    </div>
  );
}

/**
 * Painel sobreposto da Nave Cosmos (Estágio S1):
 * - Desktop (`md+`): gaveta lateral direita mantendo a nave visível e pausada atrás.
 * - Mobile (`< md`): folha inferior arrastável para baixo (> 110 px fecha).
 * - Foco preso, `Esc` fecha, leitor de tela anuncia o título, migalhas clicáveis
 *   e link nativo "Abrir em tela cheia" para recarregar a página canônica completa.
 */
function InWorldPanelShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const reducedMotion = Boolean(useReducedMotion());
  const {
    isPanelOpen,
    panelPathname,
    canStepBackInPanel,
    stepBackInPanel,
    closePanelToShip,
  } = useShipPanel();
  const isActivePanel =
    isPanelOpen && pathname !== "/" && pathname === panelPathname;

  const meta = useMemo(() => buildPanelBreadcrumbs(pathname), [pathname]);

  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(closePanelToShip);
  const dragStartYRef = useRef<number | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  useEffect(() => {
    closeRef.current = closePanelToShip;
  }, [closePanelToShip]);

  // Foco inicial, focus trap (Tab/Shift+Tab), Escape e restauração de foco
  useEffect(() => {
    if (!isActivePanel) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const panel = panelRef.current;

    const getFocusable = () => {
      if (!panel) return [] as HTMLElement[];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter(
        (el) =>
          !el.hasAttribute("disabled") &&
          el.getAttribute("aria-hidden") !== "true" &&
          el.offsetParent !== null
      );
    };

    const rafId = window.requestAnimationFrame(() => {
      if (closeBtnRef.current) {
        closeBtnRef.current.focus();
      } else {
        panel?.focus();
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeRef.current();
        return;
      }

      if (e.key !== "Tab" || !panel) return;
      const focusables = getFocusable();
      if (focusables.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (
        active === last ||
        active === panel ||
        !panel.contains(active)
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", onKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [isActivePanel]);

  const handleSheetPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragStartYRef.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSheetPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const dy = Math.max(0, e.clientY - dragStartYRef.current);
    setDragOffsetY(dy);
  };

  const handleSheetPointerUp = () => {
    if (dragStartYRef.current === null) return;
    const finalDy = dragOffsetY;
    dragStartYRef.current = null;
    if (finalDy >= DISMISS_DRAG_PX) {
      setDragOffsetY(0);
      closePanelToShip();
      return;
    }
    setDragOffsetY(0);
  };

  if (!isActivePanel) {
    return null;
  }

  return (
    <div
      data-testid="inworld-panel-backdrop"
      className="fixed inset-0 z-40 bg-cosmos-ink/70 backdrop-blur-[3px]"
      onClick={() => closePanelToShip()}
    >
      <div role="status" aria-live="polite" className="sr-only">
        Painel aberto: {meta.title}
      </div>

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inworld-panel-title"
        data-testid="inworld-panel-dialog"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={
          dragOffsetY > 0
            ? { transform: `translateY(${dragOffsetY}px)` }
            : undefined
        }
        className={`fixed inset-x-0 bottom-0 flex h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t-2 border-cosmos-line-strong bg-cosmos-bg text-cosmos-text shadow-2xl focus:outline-none md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-w-[min(92vw,980px)] md:rounded-none md:border-l-2 md:border-t-0 ${
          reducedMotion || dragOffsetY > 0
            ? ""
            : "transition-transform duration-200 ease-out"
        }`}
      >
        {/* Alça de arrasto para folha inferior no mobile */}
        <div
          onPointerDown={handleSheetPointerDown}
          onPointerMove={handleSheetPointerMove}
          onPointerUp={handleSheetPointerUp}
          onPointerCancel={handleSheetPointerUp}
          aria-hidden="true"
          className="flex shrink-0 touch-none items-center justify-center py-2.5 md:hidden"
        >
          <span className="h-1.5 w-12 rounded-full bg-cosmos-line-strong" />
        </div>

        {/* Barra fixa superior com Voltar, Migalhas, Tela Cheia e Fechar */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-cosmos-ink bg-cosmos-surface/95 px-3.5 py-2.5 sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={stepBackInPanel}
              className="cosmos-toon-btn inline-flex min-h-[34px] shrink-0 items-center gap-1 bg-cosmos-elevated px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{canStepBackInPanel ? "Voltar" : "Nave"}</span>
            </button>

            <nav
              aria-label="Caminho no painel"
              className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto whitespace-nowrap font-mono text-[11px]"
            >
              {meta.breadcrumbs.map((crumb, idx) => {
                const isLast = idx === meta.breadcrumbs.length - 1;
                return (
                  <span
                    key={`${crumb.href}-${idx}`}
                    className="inline-flex shrink-0 items-center gap-1"
                  >
                    {idx > 0 && (
                      <ChevronRight
                        className="h-3 w-3 text-cosmos-text-muted"
                        aria-hidden="true"
                      />
                    )}
                    {isLast ? (
                      <span
                        id="inworld-panel-title"
                        className="font-bold text-cosmos-gold"
                      >
                        {crumb.label}
                      </span>
                    ) : crumb.href === "/" ? (
                      <button
                        type="button"
                        onClick={closePanelToShip}
                        className="text-cosmos-text-muted hover:text-cosmos-text"
                      >
                        {crumb.label}
                      </button>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="text-cosmos-cold hover:text-cosmos-text hover:underline"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={pathname}
              aria-label="Abrir em tela cheia"
              title="Abrir página completa em tela cheia"
              className="cosmos-toon-btn inline-flex min-h-[34px] items-center gap-1.5 bg-cosmos-elevated px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Abrir em tela cheia</span>
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closePanelToShip}
              aria-label="Fechar painel e voltar para a Nave"
              className="cosmos-toon-btn inline-flex min-h-[34px] items-center gap-1 bg-cosmos-elevated px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Esc</span>
            </button>
          </div>
        </header>

        {/* Corpo rolável com o conteúdo real da rota */}
        <div
          data-testid="inworld-panel-body"
          className="flex-1 overflow-y-auto overflow-x-hidden pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function InWorldPanelShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<InWorldPanelSkeleton />}>
      <InWorldPanelShellInner>{children}</InWorldPanelShellInner>
    </Suspense>
  );
}
