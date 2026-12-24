"use client";

import {
  AlertTriangle,
  BookmarkCheck,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Navigation,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RadioDeck } from "@/components/game/RadioDeck";
import {
  COSMOS_EXPEDITIONS,
  DEEP_SPACE_2D_EXPEDITIONS,
  advanceFlightState,
  buildLiveMissionEvents,
  computeOneWayLightDelaySec,
  computeOverallExpeditionProgress,
  computeRoundTripLightDelaySec,
  formatRadioDelay,
  getExpeditionById,
  interpolateExpeditionDistanceKm,
  resolveExpeditionRocketTarget,
  type LiveSpaceInput,
} from "@/lib/expeditions/engine";
import {
  clearExpeditionProgress,
  loadExpeditionProgress,
  saveExpeditionProgress,
  type ExpeditionLogEntry,
  type SavedExpeditionProgress,
} from "@/lib/expeditions/storage";
import { cosmosSound } from "@/lib/game/sound-fx";

const SPEED_OPTIONS = [1, 2, 4] as const;

export interface RocketExpeditionOverlayProps {
  initialExpeditionId: string;
  liveInput: LiveSpaceInput;
  cockpitCamera: boolean;
  reducedMotion: boolean;
  liteMode: boolean;
  onToggleCockpitCamera: () => void;
  onSyncRocketFlight: (targetBodyId: string, throttleTier: number) => void;
  onInspectBody: (bodyId: string) => void;
  onLaunch2DMapJump: (mapNodeId: string) => void;
  onClose: () => void;
}

export function RocketExpeditionOverlay({
  initialExpeditionId,
  liveInput,
  cockpitCamera,
  reducedMotion,
  liteMode,
  onToggleCockpitCamera,
  onSyncRocketFlight,
  onInspectBody,
  onLaunch2DMapJump,
  onClose,
}: RocketExpeditionOverlayProps) {
  const [activeTab, setActiveTab] = useState<"solar" | "deep">("solar");
  const [collapsed, setCollapsed] = useState(false);
  const [radioDeckOpen, setRadioDeckOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [expId, setExpId] = useState(initialExpeditionId);
  const [legIdx, setLegIdx] = useState(0);
  const [legProgress, setLegProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] =
    useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [missionComplete, setMissionComplete] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [logbook, setLogbook] = useState<ExpeditionLogEntry[]>([]);
  const [savedBanner, setSavedBanner] =
    useState<SavedExpeditionProgress | null>(null);
  const [radioState, setRadioState] = useState<"idle" | "sending" | "received">(
    "idle"
  );

  const timerRef = useRef<number | null>(null);
  const lastSaveMsRef = useRef(0);
  const flightRef = useRef({ legIdx: 0, legProgress: 0 });
  const logSeqRef = useRef(0);

  useEffect(() => {
    flightRef.current = { legIdx, legProgress };
  }, [legIdx, legProgress]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const saved = loadExpeditionProgress();
      if (saved) {
        setSavedBanner(saved);
        setCompletedIds(saved.completedIds);
        setDecisions(saved.decisions);
        setLogbook(saved.logbook);
      }
    });
    return () => {
      window.cancelAnimationFrame(raf);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const expedition = useMemo(
    () => getExpeditionById(expId) ?? COSMOS_EXPEDITIONS[0],
    [expId]
  );
  const leg = expedition.legs[legIdx] ?? expedition.legs[0];
  const rocketTarget = useMemo(
    () => resolveExpeditionRocketTarget(expedition.id, legIdx),
    [expedition.id, legIdx]
  );
  const currentDistanceKm = useMemo(
    () => interpolateExpeditionDistanceKm(expedition, legIdx, legProgress),
    [expedition, legIdx, legProgress]
  );
  const overallPercent = useMemo(
    () => computeOverallExpeditionProgress(expedition, legIdx, legProgress),
    [expedition, legIdx, legProgress]
  );
  const oneWaySec = computeOneWayLightDelaySec(currentDistanceKm);
  const roundTripSec = computeRoundTripLightDelaySec(currentDistanceKm);
  const isRealTimeRadio = roundTripSec <= 4;
  const liveEvents = useMemo(
    () => buildLiveMissionEvents(expedition.id, liveInput),
    [expedition.id, liveInput]
  );
  const optimalCount = useMemo(
    () =>
      liveEvents.filter((ev) =>
        ev.options.some((o) => o.id === decisions[ev.id] && o.isOptimal)
      ).length,
    [decisions, liveEvents]
  );
  const savedExpMeta = savedBanner
    ? getExpeditionById(savedBanner.expeditionId)
    : null;
  const savedPct =
    savedBanner && savedExpMeta
      ? computeOverallExpeditionProgress(
          savedExpMeta,
          savedBanner.legIdx,
          savedBanner.legProgress
        )
      : 0;

  const makeLogEntry = useCallback((textPt: string): ExpeditionLogEntry => {
    logSeqRef.current += 1;
    return {
      id: `rx-${Date.now()}-${logSeqRef.current}`,
      atIso: new Date().toISOString(),
      textPt,
    };
  }, []);

  const saveSnap = useCallback(
    (overrides?: Partial<SavedExpeditionProgress>) => {
      const snap: SavedExpeditionProgress = {
        version: 2,
        expeditionId: overrides?.expeditionId ?? expId,
        legIdx: overrides?.legIdx ?? flightRef.current.legIdx,
        legProgress: overrides?.legProgress ?? flightRef.current.legProgress,
        completedIds: overrides?.completedIds ?? completedIds,
        decisions: overrides?.decisions ?? decisions,
        logbook: overrides?.logbook ?? logbook,
        updatedAt: new Date().toISOString(),
      };
      saveExpeditionProgress(snap);
      setSavedBanner(snap);
    },
    [completedIds, decisions, expId, logbook]
  );

  useEffect(() => {
    if (!isPlaying) return;
    let lastTick = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const deltaSec = Math.min(0.5, (now - lastTick) / 1000);
      lastTick = now;

      const cur = flightRef.current;
      const next = advanceFlightState(
        expedition,
        cur.legIdx,
        cur.legProgress,
        deltaSec,
        speedMultiplier
      );
      flightRef.current = {
        legIdx: next.legIdx,
        legProgress: next.legProgress,
      };
      setLegIdx(next.legIdx);
      setLegProgress(next.legProgress);

      let nextLog = logbook;
      let nextCompleted = completedIds;

      if (next.checkpointReached) {
        const entry = makeLogEntry(
          `${expedition.targetNamePt} · Checkpoint: ${expedition.legs[cur.legIdx].titlePt}`
        );
        nextLog = [entry, ...nextLog].slice(0, 20);
        setLogbook(nextLog);
      }
      if (next.legChanged) {
        cosmosSound.playUiClick();
        const entry = makeLogEntry(
          `${expedition.targetNamePt} · Trecho: ${expedition.legs[next.legIdx].titlePt}`
        );
        nextLog = [entry, ...nextLog].slice(0, 20);
        setLogbook(nextLog);
      }
      if (next.completed) {
        setIsPlaying(false);
        setMissionComplete(true);
        cosmosSound.playStarCollect();
        if (!nextCompleted.includes(expedition.id)) {
          nextCompleted = [...nextCompleted, expedition.id];
          setCompletedIds(nextCompleted);
        }
        const entry = makeLogEntry(`Concluída: ${expedition.titlePt}`);
        nextLog = [entry, ...nextLog].slice(0, 20);
        setLogbook(nextLog);
      }

      if (
        next.legChanged ||
        next.checkpointReached ||
        next.completed ||
        now - lastSaveMsRef.current > 1800
      ) {
        lastSaveMsRef.current = now;
        const snap: SavedExpeditionProgress = {
          version: 2,
          expeditionId: expedition.id,
          legIdx: next.legIdx,
          legProgress: next.legProgress,
          completedIds: nextCompleted,
          decisions,
          logbook: nextLog,
          updatedAt: new Date().toISOString(),
        };
        saveExpeditionProgress(snap);
        setSavedBanner(snap);
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [
    completedIds,
    decisions,
    expedition,
    isPlaying,
    logbook,
    makeLogEntry,
    speedMultiplier,
  ]);

  function handleSelectExpedition(nextId: string) {
    const nextExp = getExpeditionById(nextId) ?? COSMOS_EXPEDITIONS[0];
    setIsPlaying(false);
    setMissionComplete(false);
    setExpId(nextExp.id);
    setLegIdx(0);
    setLegProgress(0);
    setRadioState("idle");
    const target = resolveExpeditionRocketTarget(nextExp.id, 0);
    onSyncRocketFlight(target.targetBodyId, target.throttleTier);
    const entry = makeLogEntry(`Rota: ${nextExp.titlePt}`);
    const nextLog = [entry, ...logbook].slice(0, 20);
    setLogbook(nextLog);
    saveSnap({
      expeditionId: nextExp.id,
      legIdx: 0,
      legProgress: 0,
      logbook: nextLog,
    });
  }

  function handleJumpLeg(idx: number) {
    setIsPlaying(false);
    setMissionComplete(false);
    setLegIdx(idx);
    setLegProgress(0.5);
    setRadioState("idle");
    const target = resolveExpeditionRocketTarget(expedition.id, idx);
    onSyncRocketFlight(target.targetBodyId, target.throttleTier);
    const targetLeg = expedition.legs[idx] ?? expedition.legs[0];
    const entry = makeLogEntry(
      `${expedition.targetNamePt} · ${targetLeg.titlePt}`
    );
    const nextLog = [entry, ...logbook].slice(0, 20);
    setLogbook(nextLog);
    saveSnap({ legIdx: idx, legProgress: 0.5, logbook: nextLog });
  }

  function handleTogglePlay() {
    if (isPlaying) {
      setIsPlaying(false);
      saveSnap();
      return;
    }
    cosmosSound.playUiClick();
    setMissionComplete(false);
    let nextIdx = legIdx;
    let nextProg = legProgress;
    if (legProgress >= 1 && legIdx >= expedition.legs.length - 1) {
      nextIdx = 0;
      nextProg = 0;
    } else if (legProgress >= 1) {
      nextProg = 0;
    }
    flightRef.current = { legIdx: nextIdx, legProgress: nextProg };
    setLegIdx(nextIdx);
    setLegProgress(nextProg);
    setIsPlaying(true);
    const target = resolveExpeditionRocketTarget(expedition.id, nextIdx);
    onSyncRocketFlight(target.targetBodyId, target.throttleTier);
    saveSnap({ legIdx: nextIdx, legProgress: nextProg });
  }

  function handleResumeSaved() {
    if (!savedBanner) return;
    setIsPlaying(false);
    setMissionComplete(false);
    setExpId(savedBanner.expeditionId);
    setLegIdx(savedBanner.legIdx);
    setLegProgress(savedBanner.legProgress);
    setCompletedIds(savedBanner.completedIds);
    setDecisions(savedBanner.decisions);
    setLogbook(savedBanner.logbook);
    setRadioState("idle");
    const target = resolveExpeditionRocketTarget(
      savedBanner.expeditionId,
      savedBanner.legIdx
    );
    onSyncRocketFlight(target.targetBodyId, target.throttleTier);
    cosmosSound.playUiClick();
  }

  function handleResetSaved() {
    clearExpeditionProgress();
    setSavedBanner(null);
    setIsPlaying(false);
    setMissionComplete(false);
    setCompletedIds([]);
    setDecisions({});
    setLogbook([]);
    setExpId(COSMOS_EXPEDITIONS[0].id);
    setLegIdx(0);
    setLegProgress(0);
  }

  function triggerRadioPing() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setRadioState("sending");
    cosmosSound.playScannerBeep();
    const waitMs = isRealTimeRadio ? Math.max(400, roundTripSec * 1000) : 1200;
    timerRef.current = window.setTimeout(() => {
      setRadioState("received");
      timerRef.current = null;
    }, waitMs);
  }

  function handleDecision(evId: string, optId: string, isOptimal: boolean) {
    const nextDecisions = { ...decisions, [evId]: optId };
    setDecisions(nextDecisions);
    if (isOptimal) cosmosSound.playStarCollect();
    const entry = makeLogEntry(
      `Evento em ${expedition.targetNamePt}: ${isOptimal ? "nominal" : "risco"}`
    );
    const nextLog = [entry, ...logbook].slice(0, 20);
    setLogbook(nextLog);
    saveSnap({ decisions: nextDecisions, logbook: nextLog });
  }

  const nextExp =
    COSMOS_EXPEDITIONS[
      (COSMOS_EXPEDITIONS.findIndex((e) => e.id === expedition.id) + 1) %
        COSMOS_EXPEDITIONS.length
    ];

  return (
    <>
      {/* Moldura discreta de cabine + faixa de momento cinematográfico */}
      {cockpitCamera && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
        >
          {!liteMode && !reducedMotion && (
            <>
              <div className="absolute left-3 top-28 h-12 w-12 rounded-tl-xl border-l-2 border-t-2 border-cosmos-cold/45 sm:left-6 sm:h-20 sm:w-20" />
              <div className="absolute right-3 top-28 h-12 w-12 rounded-tr-xl border-r-2 border-t-2 border-cosmos-cold/45 sm:right-[412px] sm:h-20 sm:w-20" />
              <div className="absolute bottom-14 left-3 h-12 w-12 rounded-bl-xl border-b-2 border-l-2 border-cosmos-cold/45 sm:bottom-6 sm:left-6 sm:h-20 sm:w-20" />
            </>
          )}
          <div className="hidden justify-center sm:fixed sm:bottom-5 sm:left-4 sm:right-[416px] sm:flex">
            <div
              data-testid="expedition-cinematic-banner"
              className="cosmos-toon-panel max-w-[620px] bg-cosmos-bg/90 px-4 py-2 text-center"
            >
              <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                Cabine 3D · {leg.titlePt} ·{" "}
                {currentDistanceKm.toLocaleString("pt-BR")} km · luz{" "}
                {oneWaySec > 0 && oneWaySec < 0.01
                  ? `${(oneWaySec * 1000).toFixed(1).replace(".", ",")} ms`
                  : formatRadioDelay(oneWaySec)}
              </p>
              <p className="mt-0.5 text-xs text-cosmos-text">
                {leg.cinematicMomentPt}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Banner cinematográfico compacto no mobile */}
      {cockpitCamera && (
        <div className="pointer-events-none fixed inset-x-2 bottom-[calc(56vh+0.6rem)] z-10 sm:hidden">
          {!collapsed && (
            <div className="rounded-lg border border-cosmos-cold/50 bg-cosmos-bg/90 px-2.5 py-1.5 font-mono text-[10px] text-cosmos-text">
              <span className="font-bold text-cosmos-cold">{leg.titlePt}</span>{" "}
              ·{" "}
              {oneWaySec > 0 && oneWaySec < 0.01
                ? `${(oneWaySec * 1000).toFixed(1).replace(".", ",")} ms`
                : formatRadioDelay(oneWaySec)}{" "}
              só ida
            </div>
          )}
        </div>
      )}

      {/* Painel em sobreposição: gaveta à direita no desktop, folha inferior no mobile */}
      <aside
        data-testid="rocket-expedition-overlay"
        aria-label="Expedições 2.0 no voo de foguete 3D"
        className={`cosmos-toon-panel fixed inset-x-2 bottom-3 z-30 flex flex-col overflow-hidden bg-cosmos-surface/95 sm:inset-x-auto sm:bottom-6 sm:right-3 sm:top-28 sm:w-[392px] sm:max-w-[calc(100vw-1.5rem)] ${
          collapsed
            ? "max-h-[54px] sm:max-h-[54px]"
            : "max-h-[56vh] sm:max-h-none"
        }`}
      >
        {/* Cabeçalho do painel */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-cosmos-ink bg-cosmos-elevated/90 px-3 py-2">
          <div className="min-w-0">
            <p className="truncate font-mono text-[10px] font-bold uppercase text-cosmos-cold">
              Expedições 2.0 · Cabine 3D
            </p>
            <h2 className="truncate font-display text-sm font-bold text-cosmos-text">
              {expedition.titlePt}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "Expandir painel" : "Minimizar painel"}
              className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-bg text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
            >
              {collapsed ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel de expedições"
              className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-bg text-cosmos-text hover:bg-cosmos-alert hover:text-cosmos-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Abas: Sistema Solar 3D | Além do Sistema Solar 2D */}
            <div
              role="tablist"
              aria-label="Escopo das expedições"
              className="grid grid-cols-2 gap-1 border-b border-cosmos-ink bg-cosmos-bg/80 p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "solar"}
                onClick={() => setActiveTab("solar")}
                className={`rounded-tag px-2 py-1.5 font-display text-[11px] font-bold ${
                  activeTab === "solar"
                    ? "border border-cosmos-ink bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                }`}
              >
                Sistema Solar (3D)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "deep"}
                onClick={() => setActiveTab("deep")}
                className={`rounded-tag px-2 py-1.5 font-display text-[11px] font-bold ${
                  activeTab === "deep"
                    ? "border border-cosmos-ink bg-cosmos-cold text-cosmos-ink"
                    : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                }`}
              >
                Além do Sistema Solar (Mapa 2D)
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
              {activeTab === "solar" ? (
                <>
                  {/* Salvar / Retomar */}
                  {savedBanner && savedExpMeta && (
                    <div
                      role="status"
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cosmos-success/60 bg-cosmos-bg px-2.5 py-2 font-mono text-[10px]"
                    >
                      <span className="inline-flex items-center gap-1.5 text-cosmos-text">
                        <BookmarkCheck
                          className="h-3.5 w-3.5 shrink-0 text-cosmos-success"
                          aria-hidden="true"
                        />
                        <span>
                          <strong>Progresso salvo</strong> ·{" "}
                          {savedExpMeta.targetNamePt} ({savedPct}%)
                        </span>
                      </span>
                      <span className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={handleResumeSaved}
                          className="cosmos-toon-btn bg-cosmos-cold px-2 py-0.5 text-[10px] font-bold text-cosmos-ink"
                        >
                          Retomar
                        </button>
                        <button
                          type="button"
                          onClick={handleResetSaved}
                          aria-label="Reiniciar progresso"
                          className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-elevated px-2 py-0.5 text-[10px] font-bold text-cosmos-text-muted hover:text-cosmos-text"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          <span>Reiniciar</span>
                        </button>
                      </span>
                    </div>
                  )}

                  {/* Seletor das 5 expedições */}
                  <div
                    role="group"
                    aria-label="Selecionar expedição no foguete"
                    className="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
                  >
                    {COSMOS_EXPEDITIONS.map((item) => {
                      const active = item.id === expedition.id;
                      const done = completedIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectExpedition(item.id)}
                          className={`cosmos-toon-btn flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-left font-display text-[11px] font-bold ${
                            active
                              ? "bg-cosmos-gold text-cosmos-ink"
                              : "bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
                          }`}
                        >
                          <span className="truncate">{item.targetNamePt}</span>
                          {done && (
                            <CheckCircle2
                              className="h-3 w-3 shrink-0"
                              aria-label="Concluída"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Controles de voo contínuo + velocidade + câmera */}
                  <div className="space-y-2 rounded-lg border-2 border-cosmos-ink bg-cosmos-bg/90 p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        className="cosmos-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-extrabold"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Pausar voo</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Iniciar voo</span>
                          </>
                        )}
                      </button>

                      <div
                        role="group"
                        aria-label="Velocidade do voo"
                        className="flex items-center gap-1"
                      >
                        {SPEED_OPTIONS.map((spd) => (
                          <button
                            key={spd}
                            type="button"
                            aria-pressed={speedMultiplier === spd}
                            onClick={() => setSpeedMultiplier(spd)}
                            className={`cosmos-toon-btn px-2 py-1 font-mono text-[10px] font-bold ${
                              speedMultiplier === spd
                                ? "bg-cosmos-gold text-cosmos-ink"
                                : "bg-cosmos-surface text-cosmos-text"
                            }`}
                          >
                            {spd}×
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={onToggleCockpitCamera}
                        className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-surface px-2 py-1 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
                      >
                        <Camera
                          className="h-3 w-3 text-cosmos-cold"
                          aria-hidden="true"
                        />
                        <span>
                          {cockpitCamera
                            ? "Foguete 3ª pessoa"
                            : "Cabine 1ª pessoa"}
                        </span>
                      </button>
                    </div>

                    <div className="space-y-1 font-mono text-[10px] text-cosmos-text-muted">
                      <div className="flex items-center justify-between">
                        <span>
                          Missão{" "}
                          <strong className="text-cosmos-gold">
                            {overallPercent}%
                          </strong>{" "}
                          · Trecho {Math.round(legProgress * 100)}% (
                          {leg.durationSec}s em 1×)
                        </span>
                        <span className="text-cosmos-cold">
                          {leg.cruiseSpeedKmS.toLocaleString("pt-BR")} km/s
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full border border-cosmos-ink bg-cosmos-surface">
                        <div
                          className="h-full bg-cosmos-cold transition-[width] duration-150"
                          style={{ width: `${overallPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {expedition.legs.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={idx === legIdx}
                          onClick={() => handleJumpLeg(idx)}
                          className={`cosmos-toon-btn inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] font-bold ${
                            idx === legIdx
                              ? "bg-cosmos-cold text-cosmos-ink"
                              : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                          }`}
                        >
                          <Navigation className="h-3 w-3" aria-hidden="true" />
                          <span>{item.titlePt}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Conclusão */}
                  {missionComplete && (
                    <div
                      role="status"
                      className="space-y-2 rounded-lg border-2 border-cosmos-ink bg-cosmos-success/20 p-3"
                    >
                      <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-success">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Expedição concluída · Decisões {optimalCount}/
                        {liveEvents.length}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onInspectBody(rocketTarget.targetBodyId)
                          }
                          className="cosmos-btn-primary px-2.5 py-1 text-[11px] font-bold"
                        >
                          Inspecionar {expedition.targetNamePt}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectExpedition(nextExp.id)}
                          className="cosmos-toon-btn bg-cosmos-surface px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-text"
                        >
                          Próxima: {nextExp.targetNamePt} →
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Trecho atual + checkpoint */}
                  <div className="space-y-1.5 rounded-lg border border-cosmos-line bg-cosmos-bg/85 p-3">
                    <h3 className="font-display text-sm font-bold text-cosmos-gold">
                      {leg.titlePt}
                    </h3>
                    <p className="leading-relaxed text-cosmos-text">
                      {leg.summaryPt}
                    </p>
                    <p className="border-l-2 border-cosmos-cold pl-2 font-mono text-[10px] text-cosmos-text-muted">
                      {leg.cinematicMomentPt}
                    </p>
                    {legProgress >= 0.5 && (
                      <div className="rounded border border-cosmos-gold/40 bg-cosmos-surface p-2 text-[11px] text-cosmos-text">
                        <p className="font-mono text-[9px] font-bold uppercase text-cosmos-gold">
                          Checkpoint científico alcançado
                        </p>
                        <p className="mt-0.5">{leg.checkpointFactPt}</p>
                      </div>
                    )}
                    <a
                      href={expedition.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-cosmos-cold hover:underline"
                    >
                      <span>{expedition.source.name}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>

                  {/* Handoff explícito para o Mapa 2D após a Heliopausa */}
                  {expedition.beyondSolarHandoff && (
                    <div className="space-y-1.5 rounded-lg border-2 border-cosmos-cold bg-cosmos-night p-3">
                      <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                        Fronteira do Sistema Solar · Mapa 2D
                      </p>
                      <p className="text-[11px] text-cosmos-text-muted">
                        {expedition.beyondSolarHandoff.notePt}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onLaunch2DMapJump(
                            expedition.beyondSolarHandoff!.mapNodeId
                          )
                        }
                        className="cosmos-toon-btn flex w-full items-center justify-center gap-1.5 bg-cosmos-cold px-3 py-2 font-mono text-[11px] font-bold text-cosmos-ink"
                      >
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Continuar no Mapa 2D (Viagem simulada)</span>
                      </button>
                    </div>
                  )}

                  {/* Rádio com atraso real na velocidade da luz */}
                  <div className="space-y-2 rounded-lg border border-cosmos-line bg-cosmos-bg/85 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                        <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                        Rádio (c = 299.792 km/s)
                      </span>
                      <button
                        type="button"
                        onClick={() => setRadioDeckOpen((v) => !v)}
                        className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cosmos-gold hover:underline"
                      >
                        <Volume2 className="h-3 w-3" aria-hidden="true" />
                        <span>{radioDeckOpen ? "Ocultar" : "Mixer"}</span>
                      </button>
                    </div>
                    <dl className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                      <div>
                        <dt className="text-cosmos-text-muted">Só ida</dt>
                        <dd className="font-bold text-cosmos-text">
                          {oneWaySec > 0 && oneWaySec < 0.01
                            ? `${(oneWaySec * 1000).toFixed(1).replace(".", ",")} ms`
                            : formatRadioDelay(oneWaySec)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-cosmos-text-muted">Ida e volta</dt>
                        <dd className="font-bold text-cosmos-gold">
                          {roundTripSec > 0 && roundTripSec < 0.01
                            ? `${(roundTripSec * 1000).toFixed(1).replace(".", ",")} ms`
                            : formatRadioDelay(roundTripSec)}
                        </dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      onClick={triggerRadioPing}
                      disabled={radioState === "sending"}
                      className="cosmos-btn-primary w-full py-1.5 text-[11px] font-bold disabled:opacity-60"
                    >
                      {radioState === "sending"
                        ? "Sinal viajando até a Terra..."
                        : "Enviar ping de rádio à Terra"}
                    </button>
                    {radioState === "received" && (
                      <p
                        role="status"
                        className="rounded border border-cosmos-success/60 bg-cosmos-surface px-2.5 py-1.5 font-mono text-[10px] font-bold text-cosmos-success"
                      >
                        ACK recebido! Ida e volta real:{" "}
                        {formatRadioDelay(roundTripSec)}.
                      </p>
                    )}
                    {radioDeckOpen && (
                      <div className="border-t border-cosmos-line pt-2">
                        <RadioDeck compact />
                      </div>
                    )}
                  </div>

                  {/* Eventos reais do dia (NASA/NOAA) */}
                  <div className="space-y-2 rounded-lg border border-cosmos-line bg-cosmos-bg/85 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                        Eventos Reais do Dia
                      </span>
                      <span
                        className={
                          liveInput.liveDataAvailable
                            ? "cosmos-chip-info text-[9px]"
                            : "cosmos-chip-reward text-[9px]"
                        }
                      >
                        {liveInput.liveDataAvailable
                          ? "Dados reais · NASA/NOAA"
                          : "Modo simulado"}
                      </span>
                    </div>
                    {liveEvents.map((ev) => {
                      const chosenId = decisions[ev.id];
                      const chosen = ev.options.find((o) => o.id === chosenId);
                      return (
                        <div
                          key={ev.id}
                          className="space-y-1.5 rounded border border-cosmos-line bg-cosmos-surface/80 p-2.5"
                        >
                          <p className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase text-cosmos-cold">
                            {ev.isSimulated ? (
                              <AlertTriangle
                                className="h-3 w-3 text-cosmos-gold"
                                aria-hidden="true"
                              />
                            ) : (
                              <CheckCircle2
                                className="h-3 w-3 text-cosmos-success"
                                aria-hidden="true"
                              />
                            )}
                            <span>{ev.sourceLabelPt}</span>
                          </p>
                          <p className="font-display text-xs font-bold text-cosmos-text">
                            {ev.titlePt}
                          </p>
                          <p className="font-mono text-[10px] text-cosmos-gold">
                            {ev.telemetryPt}
                          </p>
                          <div className="space-y-1">
                            {ev.options.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                aria-pressed={chosenId === opt.id}
                                onClick={() =>
                                  handleDecision(ev.id, opt.id, opt.isOptimal)
                                }
                                className={`cosmos-toon-btn w-full rounded px-2 py-1 text-left text-[10px] font-semibold ${
                                  chosenId === opt.id
                                    ? opt.isOptimal
                                      ? "bg-cosmos-success text-cosmos-ink"
                                      : "bg-cosmos-alert text-cosmos-ink"
                                    : "bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
                                }`}
                              >
                                {opt.labelPt}
                              </button>
                            ))}
                          </div>
                          {chosen && (
                            <p
                              role="status"
                              className="text-[10px] text-cosmos-text-muted"
                            >
                              {chosen.outcomePt}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Diário de bordo colapsável */}
                  {logbook.length > 0 && (
                    <div className="rounded-lg border border-cosmos-line bg-cosmos-bg/85 p-2.5">
                      <button
                        type="button"
                        onClick={() => setLogOpen((v) => !v)}
                        className="flex w-full items-center justify-between font-mono text-[10px] font-bold uppercase text-cosmos-cold"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Diário de bordo ({logbook.length})
                        </span>
                        <span>{logOpen ? "Ocultar" : "Ver"}</span>
                      </button>
                      {logOpen && (
                        <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto font-mono text-[10px] text-cosmos-text-muted">
                          {logbook.map((item) => (
                            <li
                              key={item.id}
                              className="rounded border border-cosmos-line px-2 py-1 text-cosmos-text"
                            >
                              {item.textPt}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-lg border-2 border-cosmos-cold bg-cosmos-night p-3 text-[11px] leading-relaxed text-cosmos-text">
                    <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                      Viagens interestelares e extragalácticas · Viagem simulada
                    </p>
                    <p className="mt-1 text-cosmos-text-muted">
                      Acima da Heliopausa, o voo 3D dá lugar ao{" "}
                      <strong className="text-cosmos-text">
                        Mapa do Universo 2D
                      </strong>{" "}
                      com animação 2D de salto em escala logarítmica. Não há
                      planetas inventados fora da Via Láctea.
                    </p>
                  </div>

                  {/* Voyager 1 / Heliopausa como ponte */}
                  <article className="space-y-1.5 rounded-lg border border-cosmos-line bg-cosmos-bg/85 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-cosmos-text">
                        Voyager 1 · Heliopausa (122 UA)
                      </h3>
                      <span className="cosmos-chip-reward shrink-0 whitespace-nowrap text-[9px]">
                        Viagem simulada
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-cosmos-cold">
                      18,25 bi km · Luz só ida: ~16 h 55 min
                    </p>
                    <button
                      type="button"
                      onClick={() => onLaunch2DMapJump("heliopausa-voyager-1")}
                      className="cosmos-toon-btn flex w-full items-center justify-center gap-1.5 bg-cosmos-surface px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Saltar no Mapa 2D (Simulado)</span>
                    </button>
                  </article>

                  {DEEP_SPACE_2D_EXPEDITIONS.map((dest) => (
                    <article
                      key={dest.id}
                      data-testid={`deep-exp-${dest.id}`}
                      className="space-y-1.5 rounded-lg border border-cosmos-line bg-cosmos-bg/85 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-cosmos-text">
                          {dest.titlePt}
                        </h3>
                        <span className="cosmos-chip-reward shrink-0 whitespace-nowrap text-[9px]">
                          Viagem simulada
                        </span>
                      </div>
                      <p className="text-[11px] text-cosmos-text-muted">
                        {dest.subtitlePt}
                      </p>
                      <p className="font-mono text-[10px] text-cosmos-gold">
                        Distância: {dest.distanceLy.toLocaleString("pt-BR")}{" "}
                        anos-luz · Luz: {dest.oneWayLightLabel}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <a
                          href={dest.source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[10px] text-cosmos-cold hover:underline"
                        >
                          <span>{dest.source.name}</span>
                          <ExternalLink
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        </a>
                        <button
                          type="button"
                          onClick={() => onLaunch2DMapJump(dest.mapNodeId)}
                          className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-cold px-2.5 py-1.5 font-mono text-[10px] font-bold text-cosmos-ink"
                        >
                          <Compass className="h-3 w-3" aria-hidden="true" />
                          <span>Saltar no Mapa 2D (Simulado)</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
