"use client";

import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Flame,
  FlaskConical,
  Globe2,
  GraduationCap,
  HelpCircle,
  Info,
  Map as MapIcon,
  Rocket,
  Ruler,
  Sparkles,
  Star,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import type { GameViewMode } from "@/components/game/CosmosGameScene";
import type { SquadStatus } from "@/components/game/hub/useCosmosSquad";
import { CosmosLogo } from "@/components/ui/CosmosLogo";
import type { PerformanceProfile } from "@/lib/game/performance-profile";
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
import {
  COSMIC_STARS,
  OBSERVATORY_TOYS,
  type GameCameraMode,
} from "@/lib/game/world-layout";
import type {
  CosmosAcademyProgress,
  PlanetFieldChallenge,
} from "@/lib/study/cosmos-academy";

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
  cameraMode: GameCameraMode;
  zeroG: boolean;
  soundOn: boolean;
  realScaleMode: boolean;
  squadStatus: SquadStatus;
  squadPeerCount: number;
  academyOpen: boolean;
  cultureOpen: boolean;
  academyProgress: CosmosAcademyProgress;
  alienActive: boolean;
  liteMode: boolean;
  autoLiteTriggered: boolean;
  performanceProfile: PerformanceProfile;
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
  onCycleCamera: () => void;
  onToggleZeroG: () => void;
  onToggleSurfaceDetails: () => void;
  onSelectSolarMode: (mode: UnifiedSolarMode) => void;
  onChangeOrreryDate: (iso: string) => void;
  onToggleSound: () => void;
  onStartTour: () => void;
  onToggleRealScale: () => void;
  onToggleSquad: () => void;
  onToggleAcademy: () => void;
  onSummonAlien: () => void;
  onToggleCulture: () => void;
  onToggleLite: () => void;
  onToggleSimpleMode: () => void;
  onJumpToSector: (sec: CosmicSectorId) => void;
  onOpenPlanetChallenge: () => void;
}

export function GameTopHud(p: GameTopHudProps) {
  const camLabel =
    p.cameraMode === "third-person"
      ? "3ª Pessoa"
      : p.cameraMode === "first-person"
        ? "1ª Pessoa"
        : "Aérea";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 px-3 py-3 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={p.onGoHome}
            className="cosmos-toon-btn bg-cosmos-surface/95 px-2.5 py-1.5"
            aria-label="Voltar à Praça Central"
          >
            <CosmosLogo size={24} showSubtitle={false} />
          </button>

          {p.viewMode === "solar" && (
            <button
              type="button"
              onClick={p.onReturnToShip}
              className="cosmos-toon-btn bg-cosmos-cream px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink hover:bg-cosmos-gold"
            >
              ← Voltar à Nave
            </button>
          )}

          {p.viewMode === "surface" && (
            <button
              type="button"
              onClick={p.onTakeOff}
              className="cosmos-btn-glow inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Decolar ao Espaço [L]</span>
            </button>
          )}

          <div className="cosmos-toon-chip hidden items-center gap-2 bg-cosmos-surface/95 px-3 py-1.5 md:flex">
            <span className="h-2.5 w-2.5 rounded-full border border-cosmos-ink bg-cosmos-success" />
            <span className="font-display text-xs font-bold text-cosmos-text">
              {p.viewMode === "surface" && p.surfaceDestination
                ? `Superfície · ${p.surfaceDestination.namePt} · ${p.surfaceDestination.gravityRatio.toFixed(2).replace(".", ",")}g`
                : p.viewMode === "solar"
                  ? p.focusedDestination
                    ? `Inspecionando · ${p.focusedDestination.namePt}`
                    : `${SECTOR_JUMP_POINTS[p.currentSpaceSector].label} · ${SOLAR_MODE_META[p.solarMode].shortLabel}`
                  : p.currentWingName}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              cosmosSound.playUiClick();
              p.onOpenMap();
            }}
            className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-gold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink"
            title="Ver progresso das Estrelas Cósmicas"
          >
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>
              {p.collectedStarsSize}/{COSMIC_STARS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              cosmosSound.playUiClick();
              p.onOpenMap();
            }}
            className="cosmos-toon-btn hidden items-center gap-1.5 bg-cosmos-cold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink sm:inline-flex"
            title="Experimentos e segredos descobertos na Nave"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {p.discoveredToysSize}/{OBSERVATORY_TOYS.length}
            </span>
          </button>
        </div>

        <nav
          aria-label="Controles do jogo"
          className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {p.viewMode === "hall" ? (
            <>
              <button
                type="button"
                onClick={p.onCycleCamera}
                title="Trocar câmera [V]"
                className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-surface/95 px-2.5 py-1.5 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">{camLabel}</span>
              </button>
              <button
                type="button"
                onClick={p.onToggleZeroG}
                title="Alternar Gravidade Zero [G]"
                className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold ${
                  p.zeroG
                    ? "bg-cosmos-cold text-cosmos-ink"
                    : "bg-cosmos-surface/95 text-cosmos-text hover:bg-cosmos-elevated"
                }`}
              >
                <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Zero-G</span>
              </button>
            </>
          ) : p.viewMode === "surface" ? (
            <>
              <button
                type="button"
                onClick={p.onCycleCamera}
                title="Trocar câmera [V]"
                className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-surface/95 px-2.5 py-1.5 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">{camLabel}</span>
              </button>
              <button
                type="button"
                onClick={p.onToggleSurfaceDetails}
                title="Abrir ou fechar ficha científica [E]"
                className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-gold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Detalhes [E]</span>
              </button>
            </>
          ) : (
            !p.selectedDestinationId && (
              <div
                role="tablist"
                aria-label="Modo do motor do Sistema Solar"
                className="cosmos-toon-panel inline-flex items-center gap-0.5 px-1 py-0.5"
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
                      className={`rounded-tag px-2.5 py-1 font-display text-xs font-bold transition-colors ${
                        p.solarMode === m
                          ? "border-2 border-cosmos-ink bg-cosmos-ignition text-cosmos-ink"
                          : "text-cosmos-text hover:bg-cosmos-elevated"
                      }`}
                    >
                      {SOLAR_MODE_META[m].shortLabel}
                    </button>
                  )
                )}
              </div>
            )
          )}

          <button
            type="button"
            onClick={p.onToggleSound}
            title="Som arcade [M]"
            aria-label={p.soundOn ? "Silenciar som" : "Ativar som"}
            className={`cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center ${
              p.soundOn
                ? "bg-cosmos-success text-cosmos-ink"
                : "bg-cosmos-surface/95 text-cosmos-text"
            }`}
          >
            {p.soundOn ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={p.onToggleMap}
            className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-surface/95 px-3 py-1.5 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mapa</span>
          </button>

          <button
            type="button"
            onClick={p.onStartTour}
            title="Iniciar tour 3D guiado pelo Comandante Astro"
            className="cosmos-toon-btn hidden items-center gap-1.5 bg-cosmos-surface/95 px-2.5 py-1.5 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink xl:inline-flex"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tour 3D</span>
          </button>

          {p.viewMode === "solar" && (
            <button
              type="button"
              onClick={p.onToggleRealScale}
              aria-pressed={p.realScaleMode}
              className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold ${
                p.realScaleMode
                  ? "bg-cosmos-gold text-cosmos-ink"
                  : "bg-cosmos-surface/95 text-cosmos-text"
              }`}
              title="Alternar distâncias orbitais: ilustrativa x escala real em UA"
            >
              <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{p.realScaleMode ? "Escala Real" : "Escala Visual"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={p.onToggleSquad}
            className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold ${
              p.squadStatus !== "off"
                ? "bg-cosmos-success text-cosmos-ink"
                : "bg-cosmos-surface/95 text-cosmos-text"
            }`}
            title="Esquadrão: voe e explore com amigos em tempo real"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Esquadrão
              {p.squadPeerCount > 0 ? ` (${p.squadPeerCount + 1})` : ""}
            </span>
          </button>

          <button
            type="button"
            onClick={p.onToggleAcademy}
            className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold ${
              p.academyOpen
                ? "bg-cosmos-gold text-cosmos-ink"
                : "bg-cosmos-success text-cosmos-ink hover:bg-cosmos-gold"
            }`}
            title="Abrir Academia Cosmos"
          >
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Academia & Kahoot</span>
            <span className="hidden items-center gap-0.5 rounded-full border border-cosmos-ink bg-cosmos-cream px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-cosmos-ink md:inline-flex">
              <Flame className="h-2.5 w-2.5 text-cosmos-ignition" />
              {p.academyProgress.streakDays} · {p.academyProgress.xp} XP
            </span>
          </button>

          {p.alienActive && p.viewMode === "hall" && (
            <button
              type="button"
              onClick={p.onSummonAlien}
              className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-cream px-2.5 py-1.5 font-mono text-[11px] font-extrabold text-cosmos-ink hover:bg-cosmos-success"
            >
              <Sparkles className="h-3.5 w-3.5 text-cosmos-success" />
              <span className="hidden xl:inline">Sinal Zorg!</span>
            </button>
          )}

          <button
            type="button"
            onClick={p.onToggleCulture}
            className={`cosmos-toon-btn hidden items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold lg:inline-flex ${
              p.cultureOpen
                ? "bg-cosmos-gold text-cosmos-ink"
                : "bg-cosmos-cold text-cosmos-ink hover:bg-cosmos-gold"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cultura & Enigmas</span>
          </button>

          <button
            type="button"
            onClick={p.onToggleLite}
            className={`cosmos-toon-btn hidden px-2.5 py-1.5 font-display text-xs font-bold sm:inline-flex ${
              p.liteMode || p.autoLiteTriggered
                ? "bg-cosmos-gold text-cosmos-ink"
                : "bg-cosmos-surface/95 text-cosmos-text"
            }`}
            title={`Perfil atual: ${p.performanceProfile.label}`}
          >
            Leve
          </button>

          <button
            type="button"
            onClick={p.onToggleSimpleMode}
            className="cosmos-btn-glow px-3 py-1.5 text-xs"
          >
            Páginas
          </button>
        </nav>
      </div>

      {p.softwareWebglRenderer && !p.braveTipDismissed && (
        <div className="pointer-events-auto mx-auto flex max-w-[780px] items-start gap-2.5 rounded-2xl border-2 border-cosmos-ink bg-cosmos-gold px-3.5 py-2 text-xs font-bold text-cosmos-ink shadow-ink-sm">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p className="leading-snug">
            Renderização por CPU detectada ({p.softwareWebglRenderer}). No{" "}
            <strong>Brave</strong>, ative{" "}
            <code className="rounded bg-cosmos-cream px-1 py-0.5 font-mono text-[10px]">
              brave://settings/system
            </code>{" "}
            → <strong>Usar aceleração gráfica</strong> para desempenho máximo.
          </p>
          <button
            type="button"
            onClick={p.onDismissBraveTip}
            aria-label="Dispensar aviso de desempenho"
            className="rounded-lg border border-cosmos-ink bg-cosmos-cream p-1"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {p.viewMode === "surface" &&
        p.surfaceDestination &&
        p.activePlanetChallenge && (
          <div className="pointer-events-auto flex justify-start">
            <div className="cosmos-toon-panel flex flex-col gap-2 bg-cosmos-surface/95 p-3 sm:max-w-[340px]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-success">
                  <FlaskConical className="h-3.5 w-3.5" />
                  Missão em {p.surfaceDestination.namePt} (
                  {p.collectedSurfaceSamples.size}/3)
                </span>
                {p.academyProgress.conqueredPlanets.includes(
                  p.surfaceDestination.id
                ) && (
                  <span className="rounded-full border border-cosmos-ink bg-cosmos-gold px-2 py-0.5 font-mono text-[9px] font-extrabold text-cosmos-ink">
                    CONQUISTADO
                  </span>
                )}
              </div>
              <div className="space-y-1">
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
                      />
                      <span className="truncate">{lbl}</span>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={p.onOpenPlanetChallenge}
                className={`cosmos-toon-btn mt-0.5 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-extrabold ${
                  p.collectedSurfaceSamples.size >= 3
                    ? "bg-cosmos-success text-cosmos-ink"
                    : "bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
                }`}
              >
                <Trophy className="h-3.5 w-3.5" />
                {p.collectedSurfaceSamples.size >= 3
                  ? "Conquistar Planeta (+100 XP)!"
                  : "Abrir Desafio Científico Local"}
              </button>
            </div>
          </div>
        )}

      {p.viewMode === "solar" && !p.mapOpen && !p.simpleModeOpen && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div
            role="tablist"
            aria-label="Setores do Universo 3D"
            className="cosmos-toon-panel pointer-events-auto flex flex-wrap items-center justify-center gap-1 px-1.5 py-1"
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
                  className={`inline-flex items-center gap-1.5 rounded-tag px-3 py-1 font-display text-xs font-bold transition-colors ${
                    active
                      ? "border-2 border-cosmos-ink bg-cosmos-gold text-cosmos-ink"
                      : "text-cosmos-text hover:bg-cosmos-elevated"
                  }`}
                >
                  <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{meta.label}</span>
                  <span className="hidden font-mono text-[10px] opacity-80 sm:inline">
                    · {meta.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {p.solarMode === "orrery" && (
            <label className="cosmos-toon-panel pointer-events-auto inline-flex items-center gap-2 px-3 py-1 font-mono text-[11px] font-bold text-cosmos-text">
              <Calendar className="h-3.5 w-3.5 text-cosmos-gold" />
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
                className="rounded-lg border border-cosmos-ink bg-cosmos-surface px-2 py-0.5 font-mono text-[11px] text-cosmos-text"
              />
            </label>
          )}
        </div>
      )}
    </header>
  );
}
