"use client";

import {
  ArrowDownToLine,
  Camera,
  Compass,
  Gamepad2,
  Images,
  Info,
  Rocket,
  X,
} from "lucide-react";
import type { RefObject } from "react";
import type { GameViewMode } from "@/components/game/CosmosGameScene";
import {
  ObservatoryRadarMinimap,
  VirtualTouchJoystick,
} from "@/components/game/hub/ObservatoryRadarMinimap";
import { ROCKET_THROTTLE_TIERS } from "@/lib/game/rocket-telemetry";
import { cosmosSound } from "@/lib/game/sound-fx";
import type { CosmicDestinationSpec } from "@/lib/game/universe-destinations";
import type { NaveStationId } from "@/lib/nave/ship-graph";
import type { StationPreviewSpec } from "@/lib/nave/station-previews";

const QUICK_DOCK_STATIONS: ReadonlyArray<{
  id: NaveStationId;
  label: string;
}> = [
  { id: "ponte", label: "Ponte" },
  { id: "missoes", label: "Hangar NASA" },
  { id: "hoje", label: "Hoje" },
  { id: "universo", label: "Universo" },
  { id: "exoplanetas", label: "Exoplanetas" },
  { id: "quiz", label: "Quiz" },
];

export interface ActiveDiscoveryState {
  title: string;
  category: string;
  reading?: string;
  fact: string;
  source: string;
}

interface GameBottomHudProps {
  viewMode: GameViewMode;
  rocketFlightMode: boolean;
  guidedTourStep: number | null;
  terminalOpen: boolean;
  externalPanelOpen?: boolean;
  expeditionOpen?: boolean;
  mapOpen: boolean;
  simpleModeOpen: boolean;
  settingsOpen: boolean;
  showControlsHint: boolean;
  promptLabel: string | null;
  nearbyStationPreview?: StationPreviewSpec | null;
  onOpenQuickTerminal?: () => void;
  nearbyDestination: CosmicDestinationSpec | null;
  focusedDestination: CosmicDestinationSpec | null;
  surfaceDestination: CosmicDestinationSpec | null;
  sectorDestinations: readonly CosmicDestinationSpec[];
  selectedDestinationId: string | null;
  activeDiscovery: ActiveDiscoveryState | null;
  collectedStars: ReadonlySet<string>;
  radarArrowRef: RefObject<SVGGElement | null>;
  speedTextRef: RefObject<HTMLElement | null>;
  throttleTier: number;
  galaxyTourActive: boolean;
  albumCount: number;
  onChangeThrottle: (tier: number) => void;
  onOpenDeepSpaceMap?: (nodeId?: string, autoJump?: boolean) => void;
  onCapturePhoto: () => void;
  onOpenAlbum: () => void;
  onJoystickChange: (x: number, y: number) => void;
  onJumpChange: (pressed: boolean) => void;
  onDismissControlsHint: () => void;
  onCloseDiscovery: () => void;
  onOpenMap: () => void;
  onRequestWarp: () => void;
  onInteract: () => void;
  onLand: (id: string) => void;
  onSelectDestination: (id: string | null) => void;
  onOpenSurfaceDetails: () => void;
  onQuickTeleportStation?: (id: NaveStationId) => void;
}

export function GameBottomHud({
  viewMode,
  rocketFlightMode,
  guidedTourStep,
  terminalOpen,
  externalPanelOpen = false,
  expeditionOpen = false,
  mapOpen,
  simpleModeOpen,
  settingsOpen,
  showControlsHint,
  promptLabel,
  nearbyStationPreview = null,
  onOpenQuickTerminal,
  nearbyDestination,
  focusedDestination,
  surfaceDestination,
  sectorDestinations,
  selectedDestinationId,
  activeDiscovery,
  collectedStars,
  radarArrowRef,
  speedTextRef,
  throttleTier,
  albumCount,
  onChangeThrottle,
  onOpenDeepSpaceMap,
  onCapturePhoto,
  onOpenAlbum,
  onJoystickChange,
  onJumpChange,
  onDismissControlsHint,
  onCloseDiscovery,
  onOpenMap,
  onRequestWarp,
  onInteract,
  onLand,
  onSelectDestination,
  onOpenSurfaceDetails,
  onQuickTeleportStation,
}: GameBottomHudProps) {
  const anyOverlayOpen =
    terminalOpen ||
    externalPanelOpen ||
    expeditionOpen ||
    mapOpen ||
    simpleModeOpen ||
    settingsOpen;

  return (
    <>
      {activeDiscovery && !anyOverlayOpen && (
        <aside
          aria-label="Descoberta científica"
          className="cosmos-toon-panel fixed bottom-28 right-3 z-30 w-[calc(100%-1.5rem)] max-w-[360px] p-4 sm:bottom-20 sm:right-5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="cosmos-toon-chip bg-cosmos-gold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
              {activeDiscovery.category}
            </span>
            <button
              type="button"
              onClick={onCloseDiscovery}
              aria-label="Fechar card de descoberta"
              className="cosmos-toon-btn inline-flex h-7 w-7 items-center justify-center bg-cosmos-elevated text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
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

      {/* Prévia contextual da estação no mundo 3D antes de abrir o painel sobreposto */}
      {viewMode === "hall" && nearbyStationPreview && !anyOverlayOpen && (
        <aside
          data-testid="station-preview-card"
          aria-label={`Prévia da estação ${nearbyStationPreview.title}`}
          className="cosmos-toon-panel fixed bottom-36 right-3 z-30 w-[calc(100%-1.5rem)] max-w-[350px] p-3.5 sm:bottom-24 sm:right-5"
        >
          <span className="cosmos-toon-chip bg-cosmos-cold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
            Estação próxima
          </span>
          <h3 className="mt-1.5 font-display text-base font-bold text-cosmos-text">
            {nearbyStationPreview.title}
          </h3>
          <p className="mt-1 text-[11px] leading-relaxed text-cosmos-text-muted">
            {nearbyStationPreview.fact}
          </p>
          <p className="mt-1 font-mono text-[10px] text-cosmos-gold">
            Fonte: {nearbyStationPreview.sourceLabel}
          </p>
          <p className="mt-2 border-t border-cosmos-ink/50 pt-1.5 text-[11px] text-cosmos-text">
            <strong className="font-mono text-[10px] uppercase text-cosmos-cold">
              Aqui você pode:{" "}
            </strong>
            {nearbyStationPreview.activity}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={onInteract}
              className="cosmos-toon-btn flex-1 bg-cosmos-gold px-2.5 py-1.5 font-mono text-[11px] font-bold text-cosmos-ink"
            >
              [E] {nearbyStationPreview.actionLabel}
            </button>
            {onOpenQuickTerminal &&
              nearbyStationPreview.id !== "ponte" &&
              nearbyStationPreview.id !== "orrery" && (
                <button
                  type="button"
                  onClick={onOpenQuickTerminal}
                  className="cosmos-toon-btn bg-cosmos-elevated px-2.5 py-1.5 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-surface"
                >
                  Resumo
                </button>
              )}
          </div>
        </aside>
      )}

      {/* Prompt contextual [E] / [P] em zona segura acima do joystick/ações */}
      {promptLabel && !anyOverlayOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-28 z-30 flex flex-wrap items-center justify-center gap-2 px-3 sm:bottom-20 [@media(max-height:480px)]:bottom-16">
          {viewMode === "solar" && nearbyDestination?.canLandOnSurface && (
            <button
              type="button"
              onClick={() => onLand(nearbyDestination.id)}
              className="cosmos-btn-glow pointer-events-auto inline-flex min-h-[42px] items-center gap-2 px-4 py-2 text-xs sm:text-sm"
            >
              <span className="rounded-tag border border-cosmos-ink/40 bg-cosmos-cream px-1.5 py-0.5 font-mono text-[11px] font-bold text-cosmos-ink">
                P
              </span>
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              <span>Pousar em {nearbyDestination.namePt}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onInteract}
            className="cosmos-toon-btn pointer-events-auto inline-flex min-h-[40px] items-center gap-2 bg-cosmos-ignition px-4 py-2 font-display text-xs font-semibold text-cosmos-ink shadow-lg sm:text-sm"
          >
            <span className="rounded-tag bg-cosmos-night/90 px-1.5 py-0.5 font-mono text-[11px] font-bold text-cosmos-cold">
              E
            </span>
            <span>{promptLabel}</span>
          </button>
        </div>
      )}

      {guidedTourStep === null && !(viewMode === "solar" && expeditionOpen) && (
        <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 px-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2 sm:gap-3 sm:px-4 sm:pb-4">
          {viewMode === "hall" ? (
            <>
              <div className="pointer-events-auto flex items-end gap-2.5">
                <ObservatoryRadarMinimap
                  arrowRef={radarArrowRef}
                  collectedStars={collectedStars}
                  onOpenMap={onOpenMap}
                />
                <VirtualTouchJoystick onChange={onJoystickChange} />
                {showControlsHint && (
                  <button
                    type="button"
                    onClick={onDismissControlsHint}
                    title="Clique para ocultar (tecla H mostra novamente)"
                    aria-label="Dicas de controle: WASD mover, Shift correr, Espaço pular ou jetpack, arrastar girar câmera, E interagir. Clique para ocultar."
                    className="cosmos-toon-chip hidden items-center gap-2 bg-cosmos-surface/80 px-3 py-1.5 text-left font-mono text-[10px] font-medium text-cosmos-text-muted transition-colors hover:text-cosmos-text xl:flex"
                  >
                    <Gamepad2
                      className="h-3.5 w-3.5 shrink-0 text-cosmos-cold"
                      aria-hidden="true"
                    />
                    <span>
                      WASD mover · Espaço jetpack · E abrir
                    </span>
                  </button>
                )}
              </div>

              {/* Dock central de teleporte rápido em 1 clique entre as alas da Nave */}
              {onQuickTeleportStation && !anyOverlayOpen && (
                <nav
                  aria-label="Acesso rápido às estações da Nave"
                  className="cosmos-toon-panel pointer-events-auto hidden items-center gap-1 bg-cosmos-night/85 px-1.5 py-1 backdrop-blur-xl md:flex"
                >
                  {QUICK_DOCK_STATIONS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onQuickTeleportStation(st.id)}
                      className="rounded-control px-2.5 py-1 font-sans text-xs font-medium text-cosmos-text-muted transition-colors hover:bg-cosmos-elevated hover:text-cosmos-cold"
                    >
                      {st.label}
                    </button>
                  ))}
                </nav>
              )}

              <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onJumpChange(true);
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    onJumpChange(false);
                  }}
                  onPointerLeave={() => onJumpChange(false)}
                  onPointerCancel={() => onJumpChange(false)}
                  className="cosmos-toon-btn min-h-[40px] touch-none bg-cosmos-cold px-3 py-2 font-display text-xs font-bold text-cosmos-ink sm:hidden [@media(max-height:480px)]:inline-flex [@media(max-height:480px)]:items-center"
                >
                  Jetpack
                </button>
                {onOpenDeepSpaceMap && (
                  <button
                    type="button"
                    onClick={() => onOpenDeepSpaceMap()}
                    className="cosmos-toon-btn inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap bg-cosmos-surface/85 px-3 py-2 font-sans text-xs font-semibold text-cosmos-cold hover:bg-cosmos-elevated md:hidden"
                  >
                    <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Atlas 2D</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onRequestWarp}
                  className="cosmos-btn-glow inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap px-3.5 py-2 text-xs font-semibold sm:px-4"
                >
                  <Rocket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">Voar 3D</span>
                  <span className="hidden sm:inline">Sistema Solar 3D →</span>
                </button>
              </div>
            </>
          ) : viewMode === "surface" && surfaceDestination ? (
            <>
              <div className="pointer-events-auto flex items-end gap-2.5">
                <VirtualTouchJoystick onChange={onJoystickChange} />
                {showControlsHint && (
                  <button
                    type="button"
                    onClick={onDismissControlsHint}
                    aria-label="Dicas de controle na superfície. Clique para ocultar."
                    className="cosmos-toon-chip hidden items-center gap-2 bg-cosmos-surface/95 px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-text lg:flex"
                  >
                    <Gamepad2
                      className="h-3.5 w-3.5 shrink-0 text-cosmos-gold"
                      aria-hidden="true"
                    />
                    <span>
                      WASD caminhar · Espaço pular (
                      {surfaceDestination.gravityRatio
                        .toFixed(2)
                        .replace(".", ",")}
                      g) · L decolar · H ocultar
                    </span>
                  </button>
                )}
              </div>
              <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onJumpChange(true);
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    onJumpChange(false);
                  }}
                  onPointerLeave={() => onJumpChange(false)}
                  onPointerCancel={() => onJumpChange(false)}
                  className="cosmos-toon-btn min-h-[40px] touch-none bg-cosmos-cold px-3 py-2 font-display text-xs font-bold text-cosmos-ink sm:hidden [@media(max-height:480px)]:inline-flex [@media(max-height:480px)]:items-center"
                >
                  Pular
                </button>
                <button
                  type="button"
                  onClick={onOpenSurfaceDetails}
                  className="cosmos-toon-btn inline-flex min-h-[40px] items-center gap-1.5 bg-cosmos-gold px-3 py-2 font-display text-xs font-bold text-cosmos-ink sm:px-3.5 sm:text-sm"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                  <span className="sm:hidden">Ficha</span>
                  <span className="hidden sm:inline">Ver Detalhes</span>
                </button>
              </div>
            </>
          ) : (
            <div className="pointer-events-auto flex w-full flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
              <div className="flex max-w-full items-center gap-1.5 overflow-x-auto">
                <div className="cosmos-toon-panel flex items-center gap-1 px-1.5 py-1">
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
                        className={`min-h-[30px] whitespace-nowrap rounded-tag px-2.5 py-1 font-display text-[11px] font-semibold transition-colors sm:text-xs ${
                          active
                            ? "bg-cosmos-ignition text-cosmos-ink"
                            : "text-cosmos-text-muted hover:bg-cosmos-elevated hover:text-cosmos-text"
                        }`}
                      >
                        {dest.namePt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 sm:justify-end">
                {/* Além do Sistema Solar usa Mapa 2D (viagem simulada) */}
                {onOpenDeepSpaceMap && (
                  <button
                    type="button"
                    onClick={() => onOpenDeepSpaceMap("andromeda", true)}
                    className="cosmos-toon-btn inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap bg-cosmos-cold px-2.5 py-1 font-display text-[11px] font-bold text-cosmos-ink hover:bg-cosmos-gold sm:text-xs"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mapa 2D · Galáxias (Simulado)</span>
                  </button>
                )}

                {/* Câmera & Álbum do Telescópio de Bordo */}
                <button
                  type="button"
                  onClick={onCapturePhoto}
                  title="Fotografar cena no Álbum do Telescópio"
                  aria-label="Fotografar cena espacial"
                  className="cosmos-toon-btn inline-flex min-h-[34px] min-w-[34px] items-center justify-center bg-cosmos-surface/95 px-2 py-1 text-cosmos-cold hover:bg-cosmos-elevated"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenAlbum}
                  title="Abrir Álbum de Viagem"
                  aria-label={`Abrir álbum com ${albumCount} fotos`}
                  className="cosmos-toon-btn inline-flex min-h-[34px] items-center gap-1 bg-cosmos-surface/95 px-2 py-1 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
                >
                  <Images
                    className="h-3.5 w-3.5 text-cosmos-gold"
                    aria-hidden="true"
                  />
                  <span>{albumCount}</span>
                </button>

                {/* Manete discreta de velocidade (1× .. Warp) substituindo boost rings */}
                {rocketFlightMode && !selectedDestinationId ? (
                  <div className="cosmos-toon-panel flex items-center gap-1 px-1.5 py-1">
                    <div
                      role="group"
                      aria-label="Manete de velocidade"
                      className="flex items-center gap-0.5"
                    >
                      {ROCKET_THROTTLE_TIERS.map((tier) => (
                        <button
                          key={tier.index}
                          type="button"
                          aria-pressed={throttleTier === tier.index}
                          title={`${tier.label} — ${tier.description} [tecla ${tier.index + 1}]`}
                          onClick={() => onChangeThrottle(tier.index)}
                          className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                            throttleTier === tier.index
                              ? "border border-cosmos-ink bg-cosmos-gold text-cosmos-ink"
                              : "text-cosmos-text-muted hover:text-cosmos-text"
                          }`}
                        >
                          {tier.shortLabel}
                        </button>
                      ))}
                    </div>
                    <span
                      className="h-3.5 w-px bg-cosmos-line-strong"
                      aria-hidden="true"
                    />
                    <strong
                      ref={speedTextRef}
                      className="whitespace-nowrap px-1 font-mono text-[10px] font-bold text-cosmos-gold sm:text-[11px]"
                    >
                      0 km/s
                    </strong>
                  </div>
                ) : (
                  showControlsHint && (
                    <button
                      type="button"
                      onClick={onDismissControlsHint}
                      className="cosmos-toon-chip hidden bg-cosmos-surface/95 px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-text md:inline-flex"
                    >
                      {focusedDestination?.canLandOnSurface
                        ? "Arraste para girar · P pousar · Esc volta"
                        : "Arraste para girar · Scroll zoom · Esc volta"}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </footer>
      )}
    </>
  );
}
