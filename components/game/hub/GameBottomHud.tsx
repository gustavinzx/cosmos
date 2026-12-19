"use client";

import { ArrowDownToLine, Gamepad2, Info, Rocket, X } from "lucide-react";
import type { RefObject } from "react";
import type { GameViewMode } from "@/components/game/CosmosGameScene";
import {
  ObservatoryRadarMinimap,
  VirtualTouchJoystick,
} from "@/components/game/hub/ObservatoryRadarMinimap";
import { cosmosSound } from "@/lib/game/sound-fx";
import type { CosmicDestinationSpec } from "@/lib/game/universe-destinations";

export interface ActiveDiscoveryState {
  title: string;
  category: string;
  reading?: string;
  fact: string;
  source: string;
}

interface GameBottomHudProps {
  viewMode: GameViewMode;
  fps: number;
  rocketFlightMode: boolean;
  guidedTourStep: number | null;
  terminalOpen: boolean;
  mapOpen: boolean;
  simpleModeOpen: boolean;
  promptLabel: string | null;
  nearbyDestination: CosmicDestinationSpec | null;
  focusedDestination: CosmicDestinationSpec | null;
  surfaceDestination: CosmicDestinationSpec | null;
  sectorDestinations: readonly CosmicDestinationSpec[];
  selectedDestinationId: string | null;
  activeDiscovery: ActiveDiscoveryState | null;
  collectedStars: ReadonlySet<string>;
  radarArrowRef: RefObject<SVGGElement | null>;
  speedTextRef: RefObject<HTMLElement | null>;
  onJoystickChange: (x: number, y: number) => void;
  onJumpChange: (pressed: boolean) => void;
  onCloseDiscovery: () => void;
  onOpenMap: () => void;
  onRequestWarp: () => void;
  onInteract: () => void;
  onLand: (id: string) => void;
  onSelectDestination: (id: string | null) => void;
  onOpenSurfaceDetails: () => void;
}

export function GameBottomHud({
  viewMode,
  fps,
  rocketFlightMode,
  guidedTourStep,
  terminalOpen,
  mapOpen,
  simpleModeOpen,
  promptLabel,
  nearbyDestination,
  focusedDestination,
  surfaceDestination,
  sectorDestinations,
  selectedDestinationId,
  activeDiscovery,
  collectedStars,
  radarArrowRef,
  speedTextRef,
  onJoystickChange,
  onJumpChange,
  onCloseDiscovery,
  onOpenMap,
  onRequestWarp,
  onInteract,
  onLand,
  onSelectDestination,
  onOpenSurfaceDetails,
}: GameBottomHudProps) {
  return (
    <>
      {activeDiscovery && !terminalOpen && !mapOpen && !simpleModeOpen && (
        <aside
          aria-label="Descoberta científica"
          className="cosmos-toon-panel fixed bottom-36 right-3 z-30 w-[calc(100%-1.5rem)] max-w-[380px] p-4 sm:bottom-20 sm:right-5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="cosmos-toon-chip bg-cosmos-gold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
              {activeDiscovery.category}
            </span>
            <button
              type="button"
              onClick={onCloseDiscovery}
              aria-label="Fechar card de descoberta"
              className="cosmos-toon-btn inline-flex h-6 w-6 items-center justify-center bg-cosmos-elevated text-cosmos-text"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <h3 className="mt-2 font-display text-lg font-bold text-cosmos-text">
            {activeDiscovery.title}
          </h3>
          {activeDiscovery.reading && (
            <p className="cosmos-toon-chip mt-2 bg-cosmos-elevated px-2.5 py-1.5 font-mono text-[11px] font-bold text-cosmos-cold">
              {activeDiscovery.reading}
            </p>
          )}
          <p className="mt-2.5 text-xs leading-relaxed text-cosmos-text-muted">
            {activeDiscovery.fact}
          </p>
          <p className="mt-2 font-mono text-[10px] font-bold text-cosmos-gold">
            Fonte: {activeDiscovery.source}
          </p>
        </aside>
      )}

      {promptLabel && !terminalOpen && !mapOpen && !simpleModeOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-44 z-30 flex flex-wrap items-center justify-center gap-2.5 px-4 sm:bottom-24">
          {viewMode === "solar" && nearbyDestination?.canLandOnSurface && (
            <button
              type="button"
              onClick={() => onLand(nearbyDestination.id)}
              className="cosmos-btn-glow pointer-events-auto inline-flex items-center gap-2 px-5 py-2.5 text-sm sm:text-base"
            >
              <span className="rounded-tag border-2 border-cosmos-ink bg-cosmos-cream px-2 py-0.5 font-mono text-xs font-bold text-cosmos-ink">
                P
              </span>
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              <span>Pousar em {nearbyDestination.namePt}!</span>
            </button>
          )}
          <button
            type="button"
            onClick={onInteract}
            className="cosmos-toon-btn pointer-events-auto inline-flex items-center gap-2.5 bg-cosmos-gold px-5 py-2.5 font-display text-sm font-bold text-cosmos-ink sm:text-base"
          >
            <span className="rounded-tag border-2 border-cosmos-ink bg-cosmos-cream px-2 py-0.5 font-mono text-xs font-bold text-cosmos-ink">
              E
            </span>
            <span>{promptLabel}</span>
          </button>
        </div>
      )}

      {guidedTourStep === null && (
        <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 px-3 py-3 sm:px-5">
          {viewMode === "hall" ? (
            <>
              <div className="pointer-events-auto flex items-end gap-3">
                <ObservatoryRadarMinimap
                  arrowRef={radarArrowRef}
                  collectedStars={collectedStars}
                  onOpenMap={onOpenMap}
                />
                <VirtualTouchJoystick onChange={onJoystickChange} />
                <div className="cosmos-toon-chip hidden items-center gap-2.5 bg-cosmos-surface/95 px-3.5 py-2 font-mono text-[11px] font-bold text-cosmos-text-muted lg:flex">
                  <Gamepad2
                    className="h-4 w-4 text-cosmos-gold"
                    aria-hidden="true"
                  />
                  <span>
                    WASD mover · Shift correr · Espaço pular/jetpack · Arrastar
                    girar câmera · E interagir
                  </span>
                </div>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={() => onJumpChange(true)}
                  onPointerUp={() => onJumpChange(false)}
                  onPointerLeave={() => onJumpChange(false)}
                  className="cosmos-toon-btn bg-cosmos-cold px-3.5 py-2.5 font-display text-xs font-bold text-cosmos-ink sm:hidden"
                >
                  Jetpack
                </button>
                <button
                  type="button"
                  onClick={onRequestWarp}
                  className="cosmos-btn-glow inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs sm:px-4 sm:text-sm"
                >
                  <Rocket className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">Voar 3D →</span>
                  <span className="hidden sm:inline">
                    Voar no Universo 3D →
                  </span>
                </button>
                <span className="cosmos-toon-chip hidden whitespace-nowrap bg-cosmos-surface/95 px-2.5 py-2 font-mono text-[11px] font-bold text-cosmos-cold sm:inline-block">
                  {fps} FPS
                </span>
              </div>
            </>
          ) : viewMode === "surface" && surfaceDestination ? (
            <>
              <div className="pointer-events-auto flex items-end gap-3">
                <VirtualTouchJoystick onChange={onJoystickChange} />
                <div className="cosmos-toon-chip hidden items-center gap-2.5 bg-cosmos-surface/95 px-3.5 py-2 font-mono text-[11px] font-bold text-cosmos-text lg:flex">
                  <Gamepad2
                    className="h-4 w-4 text-cosmos-gold"
                    aria-hidden="true"
                  />
                  <span>
                    WASD caminhar · Espaço pular (
                    {surfaceDestination.gravityRatio
                      .toFixed(2)
                      .replace(".", ",")}
                    g) · E detalhes · L decolar
                  </span>
                </div>
              </div>
              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={() => onJumpChange(true)}
                  onPointerUp={() => onJumpChange(false)}
                  onPointerLeave={() => onJumpChange(false)}
                  className="cosmos-toon-btn bg-cosmos-cold px-3.5 py-2.5 font-display text-xs font-bold text-cosmos-ink sm:hidden"
                >
                  Pular
                </button>
                <button
                  type="button"
                  onClick={onOpenSurfaceDetails}
                  className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-gold px-3.5 py-2 font-display text-xs font-bold text-cosmos-ink sm:text-sm"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                  <span>Ver Detalhes</span>
                </button>
                <span className="cosmos-toon-chip hidden whitespace-nowrap bg-cosmos-surface/95 px-2.5 py-2 font-mono text-[11px] font-bold text-cosmos-cold sm:inline-block">
                  {fps} FPS
                </span>
              </div>
            </>
          ) : (
            <div className="pointer-events-auto flex w-full flex-wrap items-center justify-between gap-2">
              <div className="cosmos-toon-panel flex max-w-full items-center gap-1 overflow-x-auto px-2 py-1.5">
                {sectorDestinations.map((dest) => {
                  const active = selectedDestinationId === dest.id;
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => {
                        cosmosSound.playUiClick();
                        onSelectDestination(active ? null : dest.id);
                      }}
                      className={`whitespace-nowrap rounded-tag px-2.5 py-1 font-display text-xs font-bold transition-colors ${
                        active
                          ? "border-2 border-cosmos-ink bg-cosmos-ignition text-cosmos-ink"
                          : "text-cosmos-text hover:bg-cosmos-elevated"
                      }`}
                    >
                      {dest.namePt}
                    </button>
                  );
                })}
              </div>

              <div className="cosmos-toon-chip flex items-center gap-2.5 bg-cosmos-surface/95 px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-text">
                {rocketFlightMode && !selectedDestinationId ? (
                  <span>
                    WASD voar · Shift acelerar · Espaço/C subir/descer · P
                    pousar ·{" "}
                    <strong ref={speedTextRef} className="text-cosmos-gold">
                      0 km/s
                    </strong>
                  </span>
                ) : focusedDestination?.canLandOnSurface ? (
                  <span>Arraste para girar · P pousar · Esc volta</span>
                ) : (
                  <span>Arraste para girar · Scroll zoom · Esc volta</span>
                )}
                <span className="text-cosmos-cold">{fps} FPS</span>
              </div>
            </div>
          )}
        </footer>
      )}
    </>
  );
}
