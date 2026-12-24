"use client";

import {
  AlertTriangle,
  BookmarkCheck,
  BookOpen,
  Camera,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  Navigation,
  Pause,
  Play,
  Radio,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RadioDeck } from "@/components/game/RadioDeck";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  COSMOS_EXPEDITIONS,
  advanceFlightState,
  buildLiveMissionEvents,
  computeOneWayLightDelaySec,
  computeOverallExpeditionProgress,
  computeRoundTripLightDelaySec,
  formatRadioDelay,
  getExpeditionById,
  interpolateExpeditionDistanceKm,
  type ExpeditionLeg,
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
import { getClientSolarDeviceProfile } from "@/lib/solar/device";

const ExpeditionFlightScene = dynamic(
  () =>
    import("@/components/expeditions/ExpeditionFlightScene").then(
      (mod) => mod.ExpeditionFlightScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[260px] w-full items-center justify-center rounded-xl border-2 border-cosmos-ink bg-cosmos-ink font-mono text-xs text-cosmos-cold sm:h-[340px]">
        Inicializando cabine 3D...
      </div>
    ),
  }
);

const SPEED_OPTIONS = [1, 2, 4] as const;

function ExpeditionViewport({
  theme,
  leg,
  accent,
  secondary,
}: {
  theme: ExpeditionLeg["sceneTheme"];
  leg: ExpeditionLeg;
  accent: string;
  secondary: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border-2 border-cosmos-ink bg-cosmos-ink">
      <svg
        viewBox="0 0 800 280"
        role="img"
        aria-label={`Janela de observação: ${leg.titlePt}. ${leg.cinematicMomentPt}`}
        className="h-auto w-full"
      >
        <rect width={800} height={280} fill={COSMOS_COLORS.ink} />
        {[
          [60, 42, 1.5],
          [140, 88, 1.2],
          [230, 34, 2],
          [320, 74, 1.1],
          [440, 38, 1.6],
          [560, 62, 1.3],
          [690, 45, 1.9],
          [740, 110, 1.2],
          [95, 150, 1.1],
          [630, 130, 1.4],
          [480, 120, 1.0],
          [185, 118, 1.2],
        ].map(([cx, cy, r], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={COSMOS_COLORS.cream}
            opacity={0.75}
          />
        ))}

        {theme === "earthrise" && (
          <>
            <circle cx={510} cy={104} r={34} fill={COSMOS_COLORS.coldData} />
            <circle
              cx={522}
              cy={96}
              r={14}
              fill={COSMOS_COLORS.success}
              opacity={0.7}
            />
            <circle
              cx={510}
              cy={104}
              r={40}
              fill="none"
              stroke={COSMOS_COLORS.coldData}
              strokeWidth={2}
              opacity={0.4}
            />
            <path
              d="M0 245 Q240 165 520 205 T800 220 L800 280 L0 280 Z"
              fill={COSMOS_COLORS.surface}
              stroke={COSMOS_COLORS.lineStrong}
              strokeWidth={2}
            />
          </>
        )}

        {theme === "mars" && (
          <>
            <circle
              cx={480}
              cy={138}
              r={84}
              fill={COSMOS_COLORS.ignition}
              stroke={COSMOS_COLORS.sunGold}
              strokeWidth={2}
            />
            <ellipse
              cx={465}
              cy={128}
              rx={38}
              ry={12}
              fill={COSMOS_COLORS.ink}
              opacity={0.22}
            />
            <path
              d="M0 260 Q280 218 800 250 L800 280 L0 280 Z"
              fill={COSMOS_COLORS.surface}
              opacity={0.9}
            />
          </>
        )}

        {theme === "europa" && (
          <>
            <circle
              cx={260}
              cy={135}
              r={132}
              fill={COSMOS_COLORS.sunGold}
              opacity={0.85}
            />
            <ellipse
              cx={260}
              cy={128}
              rx={128}
              ry={18}
              fill={COSMOS_COLORS.ignition}
              opacity={0.38}
            />
            <circle
              cx={565}
              cy={142}
              r={36}
              fill={COSMOS_COLORS.cream}
              stroke={COSMOS_COLORS.coldData}
              strokeWidth={2}
            />
            <path
              d="M542 132 L584 150 M550 160 L588 134"
              stroke={COSMOS_COLORS.ignition}
              strokeWidth={1.6}
              opacity={0.75}
            />
          </>
        )}

        {theme === "saturn" && (
          <>
            <ellipse
              cx={420}
              cy={142}
              rx={175}
              ry={34}
              fill="none"
              stroke={secondary}
              strokeWidth={14}
              opacity={0.75}
              transform="rotate(-14 420 142)"
            />
            <circle cx={420} cy={142} r={66} fill={COSMOS_COLORS.cream} />
            <ellipse
              cx={420}
              cy={142}
              rx={175}
              ry={34}
              fill="none"
              stroke={accent}
              strokeWidth={4}
              opacity={0.9}
              strokeDasharray="190 300"
              transform="rotate(-14 420 142)"
            />
          </>
        )}

        {theme === "pale-blue-dot" && (
          <>
            <polygon
              points="520,0 595,0 410,280 355,280"
              fill={COSMOS_COLORS.sunGold}
              opacity={0.14}
            />
            <circle cx={448} cy={148} r={4} fill={COSMOS_COLORS.coldData} />
            <circle
              cx={448}
              cy={148}
              r={18}
              fill="none"
              stroke={COSMOS_COLORS.coldData}
              strokeDasharray="3 4"
              strokeWidth={1.4}
            />
            <text
              x={476}
              y={152}
              fill={COSMOS_COLORS.coldData}
              fontSize={12}
              fontWeight={700}
            >
              Terra (&lt; 1 pixel · 40 UA)
            </text>
          </>
        )}

        <path
          d="M24 24 H64 M24 24 V64 M776 24 H736 M776 24 V64 M24 256 H64 M24 256 V216 M776 256 H736 M776 256 V216"
          stroke={COSMOS_COLORS.lineStrong}
          strokeWidth={2}
          fill="none"
          opacity={0.65}
        />
      </svg>
    </div>
  );
}

export function ExpeditionsConsole() {
  const { liteMode } = useObservatory();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [expId, setExpId] = useState(COSMOS_EXPEDITIONS[0].id);
  const [legIdx, setLegIdx] = useState(0);
  const [legProgress, setLegProgress] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] =
    useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [cameraMode, setCameraMode] = useState<"cockpit" | "chase">("cockpit");
  const [force2d, setForce2d] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(false);

  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [missionCompleteBanner, setMissionCompleteBanner] = useState(false);
  const [logbook, setLogbook] = useState<ExpeditionLogEntry[]>([]);
  const [savedBanner, setSavedBanner] =
    useState<SavedExpeditionProgress | null>(null);

  const [radioState, setRadioState] = useState<"idle" | "sending" | "received">(
    "idle"
  );
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [liveInput, setLiveInput] = useState<LiveSpaceInput>({
    cmeCount: 0,
    maxFlareClass: null,
    closestAsteroidName: null,
    closestAsteroidLd: null,
    liveDataAvailable: false,
  });

  const timerRef = useRef<number | null>(null);
  const lastSaveMsRef = useRef(0);
  const flightRef = useRef({ legIdx: 0, legProgress: 1 });
  useEffect(() => {
    flightRef.current = { legIdx, legProgress };
  }, [legIdx, legProgress]);

  const expedition = useMemo(
    () => getExpeditionById(expId) ?? COSMOS_EXPEDITIONS[0],
    [expId]
  );
  const leg = expedition.legs[legIdx] ?? expedition.legs[0];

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

  const solarShieldActive =
    decisions[`ev-solar-${expedition.id}`] === "shield-safe";

  const show3d = webglAvailable && !liteMode && !force2d && !webglFailed;

  const appendLog = useCallback((textPt: string) => {
    const entry: ExpeditionLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      atIso: new Date().toISOString(),
      textPt,
    };
    setLogbook((prev) => [entry, ...prev].slice(0, 20));
    return entry;
  }, []);

  const persistSnapshot = useCallback(
    (overrides?: Partial<SavedExpeditionProgress>) => {
      saveExpeditionProgress({
        version: 2,
        expeditionId: overrides?.expeditionId ?? expId,
        legIdx: overrides?.legIdx ?? flightRef.current.legIdx,
        legProgress: overrides?.legProgress ?? flightRef.current.legProgress,
        completedIds: overrides?.completedIds ?? completedIds,
        decisions: overrides?.decisions ?? decisions,
        logbook: overrides?.logbook ?? logbook,
        updatedAt: new Date().toISOString(),
      });
    },
    [completedIds, decisions, expId, logbook]
  );

  // Detecta WebGL e recupera progresso salvo no cliente
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const profile = getClientSolarDeviceProfile();
      setWebglAvailable(profile.webglSupported && profile.tier !== "fallback");

      const saved = loadExpeditionProgress();
      if (saved) {
        setSavedBanner(saved);
        setCompletedIds(saved.completedIds);
        setDecisions(saved.decisions);
        setLogbook(saved.logbook);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Feeds ao vivo da NASA (clima solar + asteroides)
  useEffect(() => {
    let active = true;
    async function loadLive() {
      try {
        const [wxRes, astRes] = await Promise.all([
          fetch("/api/space-weather"),
          fetch("/api/asteroids"),
        ]);
        if (!active) return;

        let cmeCount = 0;
        let maxFlareClass: string | null = null;
        let closestAsteroidName: string | null = null;
        let closestAsteroidLd: number | null = null;
        let okCount = 0;

        if (wxRes.ok) {
          const wxJson = (await wxRes.json()) as {
            data?: {
              cmes?: unknown[];
              flares?: Array<{ classType?: string }>;
            };
          };
          if (wxJson.data) {
            okCount += 1;
            cmeCount = wxJson.data.cmes?.length ?? 0;
            maxFlareClass = wxJson.data.flares?.[0]?.classType ?? null;
          }
        }

        if (astRes.ok) {
          const astJson = (await astRes.json()) as {
            data?: {
              asteroids?: Array<{
                name?: string;
                missDistanceLunar?: number;
              }>;
            };
          };
          const first = astJson.data?.asteroids?.[0];
          if (first) {
            okCount += 1;
            closestAsteroidName = first.name ?? null;
            closestAsteroidLd =
              typeof first.missDistanceLunar === "number"
                ? first.missDistanceLunar
                : null;
          }
        }

        if (active && okCount > 0) {
          setLiveInput({
            cmeCount,
            maxFlareClass,
            closestAsteroidName,
            closestAsteroidLd,
            liveDataAvailable: true,
          });
        }
      } catch {
        // Fallback simulado já está ativo e rotulado
      }
    }

    void loadLive();
    return () => {
      active = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Loop contínuo de voo (atualiza UI a cada ~100 ms; 3D roda fluido via useFrame)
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
        const entry = appendLog(
          `${expedition.targetNamePt} · Checkpoint: ${expedition.legs[cur.legIdx].titlePt}`
        );
        nextLog = [entry, ...nextLog].slice(0, 20);
      }

      if (next.legChanged) {
        cosmosSound.playUiClick();
        const entry = appendLog(
          `${expedition.targetNamePt} · Novo trecho: ${expedition.legs[next.legIdx].titlePt}`
        );
        nextLog = [entry, ...nextLog].slice(0, 20);
      }

      if (next.completed) {
        setIsPlaying(false);
        setMissionCompleteBanner(true);
        cosmosSound.playStarCollect();
        if (!nextCompleted.includes(expedition.id)) {
          nextCompleted = [...nextCompleted, expedition.id];
          setCompletedIds(nextCompleted);
        }
        const entry = appendLog(
          `Expedição concluída: ${expedition.titlePt} (${expedition.maxDistanceKm.toLocaleString("pt-BR")} km)`
        );
        nextLog = [entry, ...nextLog].slice(0, 20);
      }

      if (
        next.legChanged ||
        next.checkpointReached ||
        next.completed ||
        now - lastSaveMsRef.current > 2000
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
    appendLog,
    completedIds,
    decisions,
    expedition,
    isPlaying,
    logbook,
    speedMultiplier,
  ]);

  function handleSelectExpedition(nextId: string) {
    const nextExp = getExpeditionById(nextId) ?? COSMOS_EXPEDITIONS[0];
    setIsPlaying(false);
    setMissionCompleteBanner(false);
    setExpId(nextExp.id);
    setLegIdx(0);
    setLegProgress(1);
    setRadioState("idle");
    const entry = appendLog(`Rota selecionada: ${nextExp.titlePt}`);
    persistSnapshot({
      expeditionId: nextExp.id,
      legIdx: 0,
      legProgress: 1,
      logbook: [entry, ...logbook].slice(0, 20),
    });
  }

  function handleJumpLeg(idx: number) {
    setIsPlaying(false);
    setMissionCompleteBanner(false);
    setLegIdx(idx);
    setLegProgress(1);
    setRadioState("idle");
    const targetLeg = expedition.legs[idx] ?? expedition.legs[0];
    const entry = appendLog(
      `${expedition.targetNamePt} · Trecho: ${targetLeg.titlePt}`
    );
    const snap: SavedExpeditionProgress = {
      version: 2,
      expeditionId: expedition.id,
      legIdx: idx,
      legProgress: 1,
      completedIds,
      decisions,
      logbook: [entry, ...logbook].slice(0, 20),
      updatedAt: new Date().toISOString(),
    };
    saveExpeditionProgress(snap);
    setSavedBanner(snap);
  }

  function handleTogglePlay() {
    if (isPlaying) {
      setIsPlaying(false);
      persistSnapshot();
      return;
    }
    cosmosSound.playUiClick();
    setMissionCompleteBanner(false);
    let nextIdx = legIdx;
    let nextProgress = legProgress;
    if (legProgress >= 1 && legIdx >= expedition.legs.length - 1) {
      nextIdx = 0;
      nextProgress = 0;
    } else if (legProgress >= 1) {
      nextProgress = 0;
    }
    flightRef.current = { legIdx: nextIdx, legProgress: nextProgress };
    setLegIdx(nextIdx);
    setLegProgress(nextProgress);
    setIsPlaying(true);
    const snap: SavedExpeditionProgress = {
      version: 2,
      expeditionId: expedition.id,
      legIdx: nextIdx,
      legProgress: nextProgress,
      completedIds,
      decisions,
      logbook,
      updatedAt: new Date().toISOString(),
    };
    saveExpeditionProgress(snap);
    setSavedBanner(snap);
  }

  function handleResumeSaved() {
    if (!savedBanner) return;
    setIsPlaying(false);
    setMissionCompleteBanner(false);
    setExpId(savedBanner.expeditionId);
    setLegIdx(savedBanner.legIdx);
    setLegProgress(savedBanner.legProgress);
    setCompletedIds(savedBanner.completedIds);
    setDecisions(savedBanner.decisions);
    setLogbook(savedBanner.logbook);
    setRadioState("idle");
    cosmosSound.playUiClick();
  }

  function handleResetSaved() {
    clearExpeditionProgress();
    setSavedBanner(null);
    setIsPlaying(false);
    setMissionCompleteBanner(false);
    setCompletedIds([]);
    setDecisions({});
    setLogbook([]);
    setExpId(COSMOS_EXPEDITIONS[0].id);
    setLegIdx(0);
    setLegProgress(1);
  }

  function triggerRadioPing() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setRadioState("sending");
    cosmosSound.playScannerBeep();
    const waitMs = isRealTimeRadio ? Math.max(400, roundTripSec * 1000) : 1400;
    timerRef.current = window.setTimeout(() => {
      setRadioState("received");
      timerRef.current = null;
    }, waitMs);
  }

  function handleDecision(evId: string, optId: string, isOptimal: boolean) {
    const nextDecisions = { ...decisions, [evId]: optId };
    setDecisions(nextDecisions);
    if (isOptimal) cosmosSound.playStarCollect();
    const entry = appendLog(
      `Decisão de bordo em ${expedition.targetNamePt}: ${
        isOptimal ? "procedimento nominal" : "risco registrado"
      }`
    );
    persistSnapshot({
      decisions: nextDecisions,
      logbook: [entry, ...logbook].slice(0, 20),
    });
  }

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

  const optimalCount = useMemo(
    () =>
      liveEvents.filter((ev) => {
        const chosen = decisions[ev.id];
        return ev.options.some((o) => o.id === chosen && o.isOptimal);
      }).length,
    [decisions, liveEvents]
  );

  const nextExpeditionIdx =
    (COSMOS_EXPEDITIONS.findIndex((e) => e.id === expedition.id) + 1) %
    COSMOS_EXPEDITIONS.length;
  const nextExpedition = COSMOS_EXPEDITIONS[nextExpeditionIdx];

  return (
    <div className="space-y-6">
      {/* Atalho integrado S5: Cabine 3D (Sistema Solar) e Mapa 2D (Além do Sistema Solar) */}
      <div className="cosmos-toon-panel flex flex-wrap items-center justify-between gap-3 bg-cosmos-surface/95 p-4">
        <div className="space-y-0.5">
          <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
            Expedições 2.0 integradas
          </p>
          <p className="text-xs text-cosmos-text-muted sm:text-sm">
            Voe esta expedição dentro do foguete 3D ou salte além da Heliopausa
            no Mapa do Universo 2D (viagem simulada).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/sistema-solar?modo=foguete&expedicao=${expedition.id}`}
            className="cosmos-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold"
          >
            <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pilotar esta expedição na Cabine 3D</span>
          </Link>
          <Link
            href="/mapa-universo?destino=proxima-centauri&salto=1"
            className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-cold px-3.5 py-2 font-mono text-xs font-bold text-cosmos-ink"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Além do Sistema Solar (Mapa 2D · Simulado)</span>
          </Link>
        </div>
      </div>

      {/* Barra de salvar/retomar progresso local */}
      {savedBanner && savedExpMeta && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-4 py-3 shadow-ink-xs"
        >
          <div className="flex items-center gap-2 font-mono text-xs text-cosmos-text">
            <BookmarkCheck
              className="h-4 w-4 shrink-0 text-cosmos-success"
              aria-hidden="true"
            />
            <span>
              <strong>Progresso salvo</strong> · {savedExpMeta.titlePt} (
              {savedPct}%) · {completedIds.length}/{COSMOS_EXPEDITIONS.length}{" "}
              concluídas
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResumeSaved}
              className="cosmos-toon-btn bg-cosmos-cold px-3 py-1 font-mono text-[11px] font-bold text-cosmos-ink"
            >
              Continuar
            </button>
            <button
              type="button"
              onClick={handleResetSaved}
              className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-bg px-3 py-1 font-mono text-[11px] font-bold text-cosmos-text-muted hover:text-cosmos-text"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reiniciar progresso
            </button>
          </div>
        </div>
      )}

      {/* Seletor das 5 expedições */}
      <div
        role="group"
        aria-label="Selecionar expedição espacial"
        className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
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
              className={`cosmos-toon-btn flex flex-col items-start rounded-xl p-3.5 text-left ${
                active
                  ? "bg-cosmos-gold text-cosmos-ink"
                  : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1 font-mono text-[10px] font-bold uppercase opacity-80">
                <span>{item.targetNamePt}</span>
                {done && (
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0"
                    aria-label="Concluída"
                  />
                )}
              </div>
              <span className="mt-0.5 font-display text-sm font-bold leading-snug">
                {item.titlePt}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cabine da expedição 2.0 */}
      <section className="cosmos-toon-panel space-y-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
              {expedition.missionRefPt} · {expedition.spacecraftLabelPt}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-cosmos-text sm:text-3xl">
              {expedition.titlePt}
            </h2>
            <p className="text-sm text-cosmos-text-muted">
              {expedition.subtitlePt}
            </p>
          </div>
          <a
            href={expedition.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-cosmos-cold hover:underline"
          >
            <span>{expedition.source.name}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Viewport: Cabine 3D contínua ou SVG leve */}
        {show3d ? (
          <ExpeditionFlightScene
            expedition={expedition}
            leg={leg}
            legIdx={legIdx}
            legProgress={legProgress}
            isPlaying={isPlaying}
            speedMultiplier={speedMultiplier}
            cameraMode={cameraMode}
            solarShieldActive={solarShieldActive}
            reducedMotion={prefersReducedMotion}
            onWebglError={() => setWebglFailed(true)}
          />
        ) : (
          <ExpeditionViewport
            theme={leg.sceneTheme}
            leg={leg}
            accent={expedition.accentToken}
            secondary={expedition.secondaryToken}
          />
        )}

        {/* Controles de voo contínuo, velocidade e câmera */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/90 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="cosmos-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold"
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
                  className={`cosmos-toon-btn px-2.5 py-1.5 font-mono text-[11px] font-bold ${
                    speedMultiplier === spd
                      ? "bg-cosmos-gold text-cosmos-ink"
                      : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                  }`}
                >
                  {spd}×
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {show3d && (
              <button
                type="button"
                onClick={() =>
                  setCameraMode((prev) =>
                    prev === "cockpit" ? "chase" : "cockpit"
                  )
                }
                className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-surface px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
              >
                <Camera
                  className="h-3.5 w-3.5 text-cosmos-cold"
                  aria-hidden="true"
                />
                <span>
                  {cameraMode === "cockpit"
                    ? "Câmera 3ª pessoa"
                    : "Cabine 1ª pessoa"}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setForce2d((prev) => !prev)}
              className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-surface px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
            >
              <Eye
                className="h-3.5 w-3.5 text-cosmos-gold"
                aria-hidden="true"
              />
              <span>{show3d ? "Visão 2D leve" : "Cabine 3D"}</span>
            </button>
          </div>
        </div>

        {/* Barra de progresso do voo contínuo */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-cosmos-text-muted">
            <span>
              Progresso da missão:{" "}
              <strong className="text-cosmos-gold">{overallPercent}%</strong> ·
              Trecho {Math.round(legProgress * 100)}% ({leg.durationSec}s em 1×)
            </span>
            <span>
              Velocidade de referência:{" "}
              <strong className="text-cosmos-cold">
                {leg.cruiseSpeedKmS.toLocaleString("pt-BR")} km/s
              </strong>
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full border-2 border-cosmos-ink bg-cosmos-bg">
            <div
              className="h-full bg-cosmos-cold transition-[width] duration-150"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        {/* Controles dos trechos */}
        <div className="flex flex-wrap gap-2">
          {expedition.legs.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={idx === legIdx}
              onClick={() => handleJumpLeg(idx)}
              className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold ${
                idx === legIdx
                  ? "bg-cosmos-cold text-cosmos-ink"
                  : "bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.titlePt}</span>
            </button>
          ))}
        </div>

        {/* Card de conclusão da expedição */}
        {missionCompleteBanner && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-success/20 p-5"
          >
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold uppercase text-cosmos-success">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Expedição concluída · {expedition.titlePt}
              </p>
              <p className="text-sm text-cosmos-text">
                Distância máxima:{" "}
                <strong className="font-mono">
                  {expedition.maxDistanceKm.toLocaleString("pt-BR")} km
                </strong>{" "}
                · Atraso de ida e volta:{" "}
                <strong className="font-mono">
                  {formatRadioDelay(
                    computeRoundTripLightDelaySec(expedition.maxDistanceKm)
                  )}
                </strong>{" "}
                · Decisões ideais: {optimalCount}/{liveEvents.length}.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleSelectExpedition(nextExpedition.id)}
                className="cosmos-btn-primary px-4 py-2 text-xs font-extrabold"
              >
                Próxima: {nextExpedition.targetNamePt} →
              </button>
              <button
                type="button"
                onClick={handleTogglePlay}
                className="cosmos-btn-secondary px-4 py-2 text-xs font-bold"
              >
                Rever voo
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-5">
            <h3 className="font-display text-xl font-bold text-cosmos-gold">
              {leg.titlePt}
            </h3>
            <p className="text-sm leading-relaxed text-cosmos-text">
              {leg.summaryPt}
            </p>
            <p className="border-l-2 border-cosmos-cold pl-3 font-mono text-xs text-cosmos-text-muted">
              {leg.cinematicMomentPt}
            </p>
            {legProgress >= 0.5 && (
              <div className="rounded-lg border border-cosmos-gold/40 bg-cosmos-surface p-3 text-xs leading-relaxed text-cosmos-text">
                <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                  Checkpoint científico alcançado
                </p>
                <p className="mt-1">{leg.checkpointFactPt}</p>
              </div>
            )}
          </div>

          {/* Ping de rádio com atraso real na velocidade da luz */}
          <div className="flex flex-col justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-cosmos-cold">
                <Radio className="h-4 w-4" aria-hidden="true" />
                <span className="font-mono text-xs font-bold uppercase">
                  Telemetria de rádio (c = 299.792 km/s)
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
                <div>
                  <dt className="text-cosmos-text-muted">Só ida</dt>
                  <dd className="text-base font-bold text-cosmos-text">
                    {formatRadioDelay(oneWaySec)}
                  </dd>
                </div>
                <div>
                  <dt className="text-cosmos-text-muted">Ida e volta</dt>
                  <dd className="text-base font-bold text-cosmos-gold">
                    {formatRadioDelay(roundTripSec)}
                  </dd>
                </div>
              </dl>
              <p className="text-[11px] text-cosmos-text-muted">
                Distância atual:{" "}
                <strong className="font-mono text-cosmos-text">
                  {currentDistanceKm.toLocaleString("pt-BR")} km
                </strong>{" "}
                ·{" "}
                {isRealTimeRadio
                  ? "Resposta simulada em tempo real."
                  : "Animação acelerada; tempos exibidos acima são reais."}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={triggerRadioPing}
                disabled={radioState === "sending"}
                className="cosmos-btn-primary w-full text-xs disabled:opacity-60"
              >
                {radioState === "sending"
                  ? "Sinal viajando até a Terra..."
                  : "Enviar ping de rádio à Terra"}
              </button>
              {radioState === "received" && (
                <p
                  role="status"
                  className="rounded-lg border border-cosmos-success/60 bg-cosmos-surface px-3 py-2 font-mono text-xs font-bold text-cosmos-success"
                >
                  ACK recebido! Tempo real de ida e volta:{" "}
                  {formatRadioDelay(roundTripSec)}.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Diretor de Eventos ao Vivo */}
      <section
        aria-labelledby="diretor-eventos-titulo"
        className="cosmos-toon-panel space-y-4 p-5 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-cosmos-ink pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-5 w-5 text-cosmos-gold"
              aria-hidden="true"
            />
            <h2
              id="diretor-eventos-titulo"
              className="font-display text-2xl font-bold text-cosmos-text"
            >
              Diretor de Eventos ao Vivo
            </h2>
          </div>
          <span
            className={
              liveInput.liveDataAvailable
                ? "cosmos-chip-info"
                : "cosmos-chip-reward"
            }
          >
            {liveInput.liveDataAvailable
              ? "Feed NASA conectado"
              : "Modo simulado"}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {liveEvents.map((ev) => {
            const chosenId = decisions[ev.id];
            const chosenOption = ev.options.find((o) => o.id === chosenId);
            return (
              <article
                key={ev.id}
                className="flex flex-col justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                    {ev.isSimulated ? (
                      <AlertTriangle
                        className="h-3.5 w-3.5 text-cosmos-gold"
                        aria-hidden="true"
                      />
                    ) : (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-cosmos-success"
                        aria-hidden="true"
                      />
                    )}
                    <span>{ev.sourceLabelPt}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-cosmos-text">
                    {ev.titlePt}
                  </h3>
                  <p className="font-mono text-xs text-cosmos-gold">
                    {ev.telemetryPt}
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  {ev.options.map((opt) => {
                    const selected = chosenId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          handleDecision(ev.id, opt.id, opt.isOptimal)
                        }
                        className={`cosmos-toon-btn w-full rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                          selected
                            ? opt.isOptimal
                              ? "bg-cosmos-success text-cosmos-ink"
                              : "bg-cosmos-alert text-cosmos-ink"
                            : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                        }`}
                      >
                        {opt.labelPt}
                      </button>
                    );
                  })}
                  {chosenOption && (
                    <p
                      role="status"
                      className="rounded-lg border border-cosmos-line bg-cosmos-surface p-3 text-xs leading-relaxed text-cosmos-text-muted"
                    >
                      {chosenOption.outcomePt}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Diário de bordo local */}
      {logbook.length > 0 && (
        <section
          aria-label="Diário de bordo da expedição"
          className="cosmos-toon-panel space-y-3 p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 text-cosmos-cold">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-mono text-xs font-bold uppercase">
              Diário de bordo local ({logbook.length})
            </h2>
          </div>
          <ul className="max-h-48 space-y-1.5 overflow-y-auto font-mono text-xs text-cosmos-text-muted">
            {logbook.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-cosmos-line bg-cosmos-bg/70 px-3 py-2 text-cosmos-text"
              >
                {item.textPt}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Rádio da Nave */}
      <RadioDeck />
    </div>
  );
}
