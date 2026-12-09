"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { AstronautGuide } from "@/components/travel/AstronautGuide";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { COSMOS_EASE } from "@/lib/motion";
import { PLANETS, type PlanetData, type PlanetId } from "@/lib/solar/planets";
import { getUniverseObjectById } from "@/lib/universe";

interface PlanetDetailPanelProps {
  planet: PlanetData | null;
  onClose: () => void;
  onSelectPlanet: (id: PlanetId) => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function PlanetDetailPanel({
  planet,
  onClose,
  onSelectPlanet,
}: PlanetDetailPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!planet) {
      if (wasOpenRef.current) {
        previousFocusRef.current?.focus();
      }
      wasOpenRef.current = false;
      return;
    }

    if (!wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      wasOpenRef.current = true;
    }

    // Move foco inicial para o botão de fechar/voltar no painel
    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      // Focus trap dentro do diálogo
      if (event.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [planet, onClose]);

  const currentIndex = planet
    ? PLANETS.findIndex((item) => item.id === planet.id)
    : -1;
  const prevPlanet =
    currentIndex > 0 ? PLANETS[currentIndex - 1] : PLANETS[PLANETS.length - 1];
  const nextPlanet =
    currentIndex >= 0 && currentIndex < PLANETS.length - 1
      ? PLANETS[currentIndex + 1]
      : PLANETS[0];

  return (
    <AnimatePresence>
      {planet && (
        <motion.aside
          ref={panelRef}
          key="planet-detail-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="planet-detail-title"
          initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: 20 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.26, ease: COSMOS_EASE }
          }
          className="fixed inset-x-4 bottom-4 z-40 max-h-[78dvh] overflow-y-auto rounded-card border border-cosmos-border-strong bg-cosmos-surface/95 p-5 shadow-cosmos-nav backdrop-blur-md sm:inset-x-auto sm:top-24 sm:right-6 sm:bottom-auto sm:max-h-[calc(100dvh-7.5rem)] sm:w-[24rem] sm:p-6"
        >
          {/* Cabeçalho */}
          <div className="flex items-start justify-between gap-4 border-b border-cosmos-border pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs text-cosmos-accent">
                  {planet.order}
                </span>
                <Badge variant="neutral">{planet.classification}</Badge>
              </div>
              <h2
                id="planet-detail-title"
                className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-cosmos-text"
              >
                {planet.name}
              </h2>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Fechar painel e voltar ao sistema solar"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-bg text-cosmos-text-muted transition-colors hover:border-cosmos-border-strong hover:text-cosmos-text"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
                aria-hidden="true"
              >
                <path d="M6 6l12 12" />
                <path d="M18 6l-12 12" />
              </svg>
            </button>
          </div>

          {/* Dados-chave (NASA Planetary Fact Sheet) */}
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-b border-cosmos-border pb-4">
            <div>
              <dt className="font-mono text-[11px] text-cosmos-text-subtle">
                DIÂMETRO
              </dt>
              <dd className="mt-0.5 font-mono text-sm font-medium text-cosmos-text">
                {planet.facts.diameter}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-cosmos-text-subtle">
                DISTÂNCIA AO SOL
              </dt>
              <dd className="mt-0.5 font-mono text-sm font-medium text-cosmos-text">
                {planet.facts.distanceFromSun}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-cosmos-text-subtle">
                DURAÇÃO DO DIA
              </dt>
              <dd className="mt-0.5 font-mono text-xs leading-snug text-cosmos-text-muted">
                {planet.facts.dayLength}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-cosmos-text-subtle">
                DURAÇÃO DO ANO
              </dt>
              <dd className="mt-0.5 font-mono text-xs leading-snug text-cosmos-text-muted">
                {planet.facts.yearLength}
              </dd>
            </div>
          </dl>

          {/* Curiosidades verificadas */}
          <div className="mt-4">
            <p className="font-mono text-[11px] text-cosmos-text-subtle">
              FATOS OBSERVADOS
            </p>
            <ul className="mt-2.5 flex flex-col gap-2.5">
              {planet.curiosities.map((fact) => (
                <li
                  key={fact}
                  className="border-l border-cosmos-border-strong pl-3 text-sm leading-relaxed text-cosmos-text-muted"
                >
                  {fact}
                </li>
              ))}
            </ul>
          </div>

          {/* Astronauta guia — curiosidade do dia lida da base de conhecimento */}
          {(() => {
            const universeEntry = getUniverseObjectById(planet.id);
            return universeEntry ? (
              <div className="mt-4">
                <AstronautGuide
                  objectName={universeEntry.namePt}
                  facts={universeEntry.facts}
                  compact
                />
              </div>
            ) : null;
          })()}

          {/* Navegação e retorno */}
          <div className="mt-5 flex flex-col gap-3 border-t border-cosmos-border pt-4">
            <ButtonLink
              href={`/universo/${planet.universeSlug}`}
              variant="primary"
              size="md"
              className="w-full"
            >
              Ver ficha completa
            </ButtonLink>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onSelectPlanet(prevPlanet.id)}
              >
                Anterior: {prevPlanet.name}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onSelectPlanet(nextPlanet.id)}
              >
                Próximo: {nextPlanet.name}
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="w-full"
            >
              Voltar ao sistema solar
            </Button>

            <p className="font-mono text-[11px] text-cosmos-text-subtle">
              Fonte: NASA Solar System Exploration · Esc para fechar
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
