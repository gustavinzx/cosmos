"use client";

import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  FlaskConical,
  Globe2,
  GraduationCap,
  Map as MapIcon,
  Menu,
  Rocket,
  Settings,
  Star,
  Trophy,
  X,
} from "lucide-react";
import type { GameViewMode } from "@/components/game/CosmosGameScene";
import type { SquadStatus } from "@/components/game/hub/useCosmosSquad";
import { CosmosLogo, CosmosMark } from "@/components/ui/CosmosLogo";
import {
  clampOrreryIsoDate,
  ORRERY_MAX_ISO_DATE,
  ORRERY_MIN_ISO_DATE,
  SOLAR_MODE_META,
  type UnifiedSolarMode,
} from "@/lib/game/solar-modes";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  SECTOR_JUMP_POINTS,
  type CosmicDestinationSpec,
  type CosmicSectorId,
} from "@/lib/game/universe-destinations";
import { COSMIC_STARS, OBSERVATORY_TOYS } from "@/lib/game/world-layout";
import type {
  CosmosAcademyProgress,
  PlanetFieldChallenge,
} from "@/lib/study/cosmos-academy";
import { getWorldProfileById } from "@/lib/worlds";

interface GameTopHudProps {
  viewMode: GameViewMode;
  currentWingName: string;
  currentSpaceSector: CosmicSectorId;
  activeSpaceSector: CosmicSectorId;
  solarMode: UnifiedSolarMode;
  orreryDateIso: string;
  focusedDestination: CosmicDestinationSpec | null;
  surfaceDestination: CosmicDestinationSpec | null;
  activePlanetChallenge: PlanetFieldChallenge | null;
  collectedSurfaceSamples: ReadonlySet<number>;
  collectedStarsSize: number;
  discoveredToysSize: number;
  squadStatus: SquadStatus;
  squadPeerCount: number;
  academyOpen: boolean;
  cultureOpen: boolean;
  settingsOpen: boolean;
  expeditionOpen?: boolean;
  academyProgress: CosmosAcademyProgress;
  liteMode: boolean;
  autoLiteTriggered: boolean;
  softwareWebglRenderer: string | null;
  braveTipDismissed: boolean;
  mapOpen: boolean;
  simpleModeOpen: boolean;
  selectedDestinationId: string | null;
  onDismissBraveTip: () => void;
  onGoHome: () => void;
  onReturnToShip: () => void;
  onTakeOff: () => void;
  onOpenMap: () => void;
  onToggleMap: () => void;
  onSelectSolarMode: (mode: UnifiedSolarMode) => void;
  onChangeOrreryDate: (iso: string) => void;
  onToggleAcademy: () => void;
  onToggleCulture: () => void;
  onToggleSettings: () => void;
  onToggleSimpleMode: () => void;
  onJumpToSector: (sec: CosmicSectorId) => void;
  onOpenPlanetChallenge: () => void;
  onToggleExpeditionOverlay?: () => void;
  onOpenDeepSpaceMap?: (nodeId?: string, autoJump?: boolean) => void;
  onEnterSolarSpace?: () => void;
}

/**
 * Topo do HUD (Estágio M1): uma única fileira limpa com no máximo 5 ações
 * principais (Menu, Mapa, Academia, Cultura e Config) e um único indicador
 * consolidado de progresso (Estrelas · XP · Sequência).
 */
export function GameTopHud(p: GameTopHudProps) {
  const isLiteActive = p.liteMode || p.autoLiteTriggered;
  const hasSettingsDot = isLiteActive || p.squadStatus !== "off";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 px-2.5 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-4 sm:pt-3">
      <div className="flex w-full flex-nowrap items-center justify-between gap-1.5 sm:gap-2.5">
        {/* Esquerda: Marca/Retorno + Indicador único de progresso */}
        <div className="pointer-events-auto flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
          {p.viewMode === "solar" ? (
            <button
              type="button"
              onClick={p.onReturnToShip}
              aria-label="Voltar à Nave"
              className="cosmos-toon-btn inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center gap-1.5 bg-cosmos-surface/80 px-2.5 py-1.5 font-sans text-xs font-medium text-cosmos-text hover:text-cosmos-cold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cold"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Nave</span>
            </button>
          ) : p.viewMode === "surface" ? (
            <button
              type="button"
              onClick={p.onTakeOff}
              aria-label="Decolar ao Espaço"
              className="cosmos-btn-glow inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center gap-1.5 px-2 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold sm:px-2.5"
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Decolar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={p.onGoHome}
              aria-label="Voltar à Praça Central"
              className="cosmos-toon-btn inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center bg-cosmos-surface/80 px-2.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cold"
            >
              <span className="sm:hidden">
                <CosmosMark size={22} />
              </span>
              <span className="hidden sm:inline-flex">
                <CosmosLogo size={22} showSubtitle={false} />
              </span>
            </button>
          )}

          {/* Indicador único de progresso (Estrelas · Experimentos · XP · Sequência) */}
          <button
            type="button"
            onClick={() => {
              cosmosSound.playUiClick();
              p.onOpenMap();
            }}
            title={`Progresso: ${p.collectedStarsSize}/${COSMIC_STARS.length} estrelas, ${p.discoveredToysSize}/${OBSERVATORY_TOYS.length} experimentos, ${p.academyProgress.xp} XP, sequência de ${p.academyProgress.streakDays} dia(s)`}
            aria-label={`Progresso: ${p.collectedStarsSize} de ${COSMIC_STARS.length} estrelas, ${p.academyProgress.xp} XP, ${p.discoveredToysSize} experimentos. Clique para abrir o mapa.`}
            className="cosmos-toon-btn inline-flex min-h-[36px] shrink-0 items-center gap-2 whitespace-nowrap bg-cosmos-surface/80 px-2.5 py-1.5 font-mono text-[11px] font-medium text-cosmos-text hover:text-cosmos-cold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cold sm:px-3"
          >
            <span className="inline-flex items-center gap-1 text-cosmos-gold">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              <span>
                {p.collectedStarsSize}/{COSMIC_STARS.length}
              </span>
            </span>
            <span
              className="hidden h-3 w-px bg-cosmos-line sm:inline-block"
              aria-hidden="true"
            />
            <span className="hidden text-cosmos-text-muted sm:inline">
              {p.academyProgress.xp} XP
            </span>
            <span
              className="hidden h-3 w-px bg-cosmos-line md:inline-block"
              aria-hidden="true"
            />
            <span className="hidden items-center gap-0.5 text-cosmos-cold md:inline-flex">
              <Flame className="h-3 w-3" aria-hidden="true" />
              <span>{p.academyProgress.streakDays}d</span>
            </span>
          </button>

          {/* Localização atual apenas em telas muito largas */}
          <div className="cosmos-toon-chip hidden min-w-0 items-center gap-2 bg-cosmos-surface/80 px-3 py-1.5 2xl:flex">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-cosmos-cold"
              aria-hidden="true"
            />
            <span className="truncate font-mono text-[11px] font-medium text-cosmos-text-muted">
              {p.viewMode === "surface" && p.surfaceDestination
                ? `Superfície · ${p.surfaceDestination.namePt} · ${p.surfaceDestination.gravityRatio.toFixed(2).replace(".", ",")}g`
                : p.viewMode === "solar"
                  ? p.focusedDestination
                    ? `Inspecionando · ${p.focusedDestination.namePt}`
                    : `${SECTOR_JUMP_POINTS[p.currentSpaceSector].label} · ${SOLAR_MODE_META[p.solarMode].shortLabel}`
                  : p.currentWingName}
            </span>
          </div>
        </div>

        {/* Centro: Alternador direto em 1 clique (Nave 3D · Espaço 3D · Atlas 2D) */}
        <div
          role="group"
          aria-label="Alternar modo de exploração"
          className="cosmos-toon-panel pointer-events-auto hidden items-center gap-1 bg-cosmos-night/85 p-1 backdrop-blur-xl md:inline-flex"
        >
          <button
            type="button"
            aria-pressed={p.viewMode === "hall"}
            onClick={() => {
              if (p.viewMode === "surface") p.onTakeOff();
              else if (p.viewMode !== "hall") p.onReturnToShip();
              else p.onGoHome();
            }}
            className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-control px-3 py-1 font-sans text-xs font-semibold transition-colors ${
              p.viewMode === "hall"
                ? "bg-cosmos-ignition text-cosmos-ink shadow-sm"
                : "text-cosmos-text-muted hover:bg-cosmos-elevated/70 hover:text-cosmos-text"
            }`}
          >
            <Globe2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Nave 3D</span>
          </button>
          <button
            type="button"
            aria-pressed={p.viewMode === "solar" || p.viewMode === "surface"}
            onClick={() => {
              if (p.viewMode === "hall") {
                p.onEnterSolarSpace?.();
              } else if (p.viewMode === "surface") {
                p.onTakeOff();
              }
            }}
            className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-control px-3 py-1 font-sans text-xs font-semibold transition-colors ${
              p.viewMode === "solar" || p.viewMode === "surface"
                ? "bg-cosmos-ignition text-cosmos-ink shadow-sm"
                : "text-cosmos-text-muted hover:bg-cosmos-elevated/70 hover:text-cosmos-text"
            }`}
          >
            <Rocket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Espaço 3D</span>
          </button>
          {p.onOpenDeepSpaceMap && (
            <button
              type="button"
              onClick={() => p.onOpenDeepSpaceMap?.()}
              className="inline-flex min-h-[30px] items-center gap-1.5 rounded-control px-3 py-1 font-sans text-xs font-semibold text-cosmos-text-muted transition-colors hover:bg-cosmos-elevated/70 hover:text-cosmos-cold"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Atlas 2D</span>
            </button>
          )}
        </div>

        {/* Direita: Exatamente 5 ações principais em uma única fileira */}
        <nav
          aria-label="Ações principais"
          className="pointer-events-auto flex shrink-0 flex-nowrap items-center gap-1 sm:gap-1.5"
        >
          {/* 1. Menu / Páginas clássicas */}
          <button
            type="button"
            onClick={p.onToggleSimpleMode}
            aria-label="Menu de páginas clássicas"
            aria-pressed={p.simpleModeOpen}
            title="Menu e páginas clássicas (Modo simples)"
            className={`cosmos-toon-btn inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 px-2.5 py-1.5 font-sans text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cold ${
              p.simpleModeOpen
                ? "border-cosmos-cold/50 bg-cosmos-elevated text-cosmos-cold"
                : "bg-cosmos-surface/80 text-cosmos-text-muted hover:text-cosmos-text"
            }`}
          >
            <Menu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Menu</span>
          </button>

          {/* 2. Mapa */}
          <button
            type="button"
            onClick={p.onToggleMap}
            aria-label="Mapa da Nave e do Sistema Solar"
            aria-pressed={p.mapOpen}
            title="Mapa e teleporte rápido"
            className={`cosmos-toon-btn inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 px-2.5 py-1.5 font-sans text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cold ${
              p.mapOpen
                ? "border-cosmos-cold/50 bg-cosmos-elevated text-cosmos-cold"
                : "bg-cosmos-surface/80 text-cosmos-text-muted hover:text-cosmos-text"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Mapa</span>
          </button>

          {/* 3. Academia */}
          <button
            type="button"
            onClick={p.onToggleAcademy}
            aria-label="Academia Cosmos e Quiz"
            aria-pressed={p.academyOpen}
            title="Academia Cosmos, trilhas e sala com amigos"
            className={`cosmos-toon-btn inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 px-2.5 py-1.5 font-sans text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cold md:px-3 ${
              p.academyOpen
                ? "border-cosmos-cold/50 bg-cosmos-elevated text-cosmos-cold"
                : "bg-cosmos-surface/80 text-cosmos-text hover:text-cosmos-cold"
            }`}
          >
            <GraduationCap
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            <span className="hidden md:inline">Academia</span>
          </button>

          {/* 4. Cultura e Enigmas */}
          <button
            type="button"
            onClick={p.onToggleCulture}
            aria-label="Cultura e Enigmas"
            aria-pressed={p.cultureOpen}
            title="Cultura, filmes vs. ciência, livros e enigmas"
            className={`cosmos-toon-btn inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 px-2.5 py-1.5 font-sans text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cold ${
              p.cultureOpen
                ? "border-cosmos-cold/50 bg-cosmos-elevated text-cosmos-cold"
                : "bg-cosmos-surface/80 text-cosmos-text-muted hover:text-cosmos-text"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Cultura</span>
          </button>

          {/* 5. Configurações (agrupa Câmera, Zero-G, Som, Leve, Tour, Esquadrão, Escala) */}
          <button
            type="button"
            onClick={p.onToggleSettings}
            aria-label="Configurações da Nave"
            aria-pressed={p.settingsOpen}
            title="Configurações: câmera, som, Zero-G, Modo Leve, Esquadrão e atalhos"
            className={`cosmos-toon-btn relative inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 px-2.5 py-1.5 font-sans text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cold ${
              p.settingsOpen
                ? "border-cosmos-cold/50 bg-cosmos-elevated text-cosmos-cold"
                : "bg-cosmos-surface/80 text-cosmos-text-muted hover:text-cosmos-text"
            }`}
          >
            <Settings className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Config</span>
            {hasSettingsDot && (
              <span
                aria-hidden="true"
                className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${
                  p.squadStatus !== "off"
                    ? "bg-cosmos-success"
                    : "bg-cosmos-gold"
                }`}
              />
            )}
          </button>
        </nav>
      </div>

      {/* Aviso dispensável de renderização por CPU (Brave) */}
      {p.softwareWebglRenderer && !p.braveTipDismissed && (
        <div className="pointer-events-auto mx-auto flex max-w-[780px] items-start gap-2.5 rounded-xl border border-cosmos-gold/40 bg-cosmos-surface/95 px-3.5 py-2 text-xs font-medium text-cosmos-text shadow-lg backdrop-blur-xl">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-cosmos-gold"
            aria-hidden="true"
          />
          <p className="leading-snug text-cosmos-text-muted">
            Renderização por CPU detectada ({p.softwareWebglRenderer}). No{" "}
            <strong className="text-cosmos-text">Brave</strong>, ative{" "}
            <code className="rounded bg-cosmos-elevated px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
              brave://settings/system
            </code>{" "}
            → <strong className="text-cosmos-text">Usar aceleração gráfica</strong> para desempenho máximo.
          </p>
          <button
            type="button"
            onClick={p.onDismissBraveTip}
            aria-label="Dispensar aviso de desempenho"
            className="rounded-control border border-cosmos-line bg-cosmos-elevated p-1 text-cosmos-text-muted hover:text-cosmos-text"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Missão de campo contextual na superfície planetária */}
      {p.viewMode === "surface" &&
        p.surfaceDestination &&
        p.activePlanetChallenge && (
          <div className="pointer-events-auto flex justify-start">
            <div className="cosmos-toon-panel flex max-w-[290px] flex-col gap-1.5 bg-cosmos-surface/95 p-2.5 sm:max-w-[330px] sm:p-3">
              {(() => {
                const wp = getWorldProfileById(p.surfaceDestination.id);
                if (!wp) return null;
                return (
                  <div className="rounded-lg border border-cosmos-line bg-cosmos-bg/90 px-2 py-1 font-mono text-[9px] text-cosmos-gold">
                    <span className="block font-bold uppercase">
                      {wp.surfaceModeLabelPt}
                    </span>
                    <span className="text-cosmos-text-muted">
                      Perigo: {wp.hazard.namePt}
                    </span>
                  </div>
                );
              })()}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-success">
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  {p.surfaceDestination.namePt} (
                  {p.collectedSurfaceSamples.size}
                  /3)
                </span>
                {p.academyProgress.conqueredPlanets.includes(
                  p.surfaceDestination.id
                ) && (
                  <span className="rounded-full border border-cosmos-ink bg-cosmos-gold px-2 py-0.5 font-mono text-[9px] font-extrabold text-cosmos-ink">
                    CONQUISTADO
                  </span>
                )}
              </div>
              <div className="space-y-0.5">
                {p.activePlanetChallenge.sampleLabels.map((lbl, idx) => {
                  const got = p.collectedSurfaceSamples.has(idx);
                  return (
                    <div
                      key={lbl}
                      className={`flex items-center gap-1.5 font-mono text-[10px] ${
                        got
                          ? "font-bold text-cosmos-success line-through opacity-80"
                          : "text-cosmos-text"
                      }`}
                    >
                      <CheckCircle2
                        className={`h-3 w-3 shrink-0 ${
                          got
                            ? "text-cosmos-success"
                            : "text-cosmos-text-muted opacity-40"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{lbl}</span>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={p.onOpenPlanetChallenge}
                className={`cosmos-toon-btn mt-0.5 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-extrabold ${
                  p.collectedSurfaceSamples.size >= 3
                    ? "bg-cosmos-success text-cosmos-ink"
                    : "bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
                }`}
              >
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                {p.collectedSurfaceSamples.size >= 3
                  ? "Conquistar Planeta (+100 XP)!"
                  : "Desafio Científico Local"}
              </button>
            </div>
          </div>
        )}

      {/* Barra contextual de modos e setores (somente no Sistema Solar) */}
      {p.viewMode === "solar" &&
        !p.mapOpen &&
        !p.simpleModeOpen &&
        !p.settingsOpen && (
          <div
            className={`flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 ${
              p.expeditionOpen ? "sm:justify-start sm:pr-[412px]" : ""
            }`}
          >
            {!p.selectedDestinationId && (
              <div
                role="tablist"
                aria-label="Modo do Sistema Solar"
                className="cosmos-toon-panel pointer-events-auto inline-flex items-center gap-0.5 px-1 py-0.5"
              >
                {(["orbital", "foguete", "orrery"] as UnifiedSolarMode[]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      role="tab"
                      aria-selected={p.solarMode === m}
                      onClick={() => p.onSelectSolarMode(m)}
                      title={SOLAR_MODE_META[m].description}
                      className={`rounded-tag px-2.5 py-1 font-display text-[11px] font-semibold transition-colors sm:text-xs ${
                        p.solarMode === m
                          ? "bg-cosmos-ignition text-cosmos-ink"
                          : "text-cosmos-text-muted hover:bg-cosmos-elevated hover:text-cosmos-text"
                      }`}
                    >
                      {SOLAR_MODE_META[m].shortLabel}
                    </button>
                  )
                )}
              </div>
            )}

            <div
              role="tablist"
              aria-label="Setores do Universo 3D"
              className="cosmos-toon-panel pointer-events-auto flex flex-wrap items-center justify-center gap-0.5 px-1 py-0.5"
            >
              {(
                ["sistema-solar", "exoplanetas", "galaxias"] as CosmicSectorId[]
              ).map((sec) => {
                const meta = SECTOR_JUMP_POINTS[sec];
                const active = p.activeSpaceSector === sec;
                return (
                  <button
                    key={sec}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => p.onJumpToSector(sec)}
                    className={`inline-flex items-center gap-1 rounded-tag px-2.5 py-1 font-display text-[11px] font-semibold transition-colors sm:text-xs ${
                      active
                        ? "bg-cosmos-gold text-cosmos-ink"
                        : "text-cosmos-text-muted hover:bg-cosmos-elevated hover:text-cosmos-text"
                    }`}
                  >
                    <Globe2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>

            {p.solarMode === "orrery" && (
              <label className="cosmos-toon-panel pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-text">
                <Calendar
                  className="h-3.5 w-3.5 text-cosmos-gold"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Data JPL</span>
                <input
                  type="date"
                  min={ORRERY_MIN_ISO_DATE}
                  max={ORRERY_MAX_ISO_DATE}
                  value={p.orreryDateIso}
                  onChange={(e) =>
                    p.onChangeOrreryDate(clampOrreryIsoDate(e.target.value))
                  }
                  aria-label="Selecionar data real do Orrery (1800 a 2050)"
                  className="rounded-lg border border-cosmos-ink bg-cosmos-surface px-1.5 py-0.5 font-mono text-[11px] text-cosmos-text"
                />
              </label>
            )}

            {p.onToggleExpeditionOverlay && (
              <button
                type="button"
                aria-pressed={Boolean(p.expeditionOpen)}
                onClick={p.onToggleExpeditionOverlay}
                className={`cosmos-toon-btn pointer-events-auto inline-flex items-center gap-1 rounded-tag px-2.5 py-1 font-display text-[11px] font-bold sm:text-xs ${
                  p.expeditionOpen
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-surface/95 text-cosmos-gold hover:bg-cosmos-elevated"
                }`}
              >
                <Rocket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Expedições 2.0</span>
              </button>
            )}

            {p.onOpenDeepSpaceMap && (
              <button
                type="button"
                onClick={() =>
                  p.onOpenDeepSpaceMap?.("proxima-centauri", false)
                }
                title="Viagens além do Sistema Solar usam o Mapa do Universo 2D (simuladas)"
                className="cosmos-toon-btn pointer-events-auto inline-flex items-center gap-1 rounded-tag bg-cosmos-surface/95 px-2.5 py-1 font-display text-[11px] font-bold text-cosmos-cold hover:bg-cosmos-elevated sm:text-xs"
              >
                <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">
                  {p.expeditionOpen
                    ? "Mapa 2D · Além do Sol"
                    : "Além do Sistema Solar · Mapa 2D"}
                </span>
                <span className="md:hidden">Mapa 2D</span>
              </button>
            )}
          </div>
        )}
    </header>
  );
}
