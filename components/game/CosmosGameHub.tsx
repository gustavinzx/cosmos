"use client";

import {
  AlertTriangle,
  ArrowDownToLine,
  BookOpen,
  Camera,
  CheckCircle2,
  Compass,
  Flame,
  FlaskConical,
  Gamepad2,
  Globe2,
  GraduationCap,
  HelpCircle,
  Ruler,
  Users,
  Info,
  Map as MapIcon,
  Rocket,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { CosmicCultureHub } from "@/components/culture/CosmicCultureHub";
import { CosmosAcademyHub } from "@/components/study/CosmosAcademyHub";
import type {
  GameInputState,
  GameViewMode,
  PlayerHudTelemetry,
  RocketJumpCommand,
  TeleportCommand,
} from "@/components/game/CosmosGameScene";
import { CosmosWelcomeIntro } from "@/components/game/CosmosWelcomeIntro";
import { NaveStationTerminal } from "@/components/nave/NaveStationTerminal";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { CosmosLogo } from "@/components/ui/CosmosLogo";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  detectBrowserPerformanceProfile,
  type PerformanceProfile,
} from "@/lib/game/performance-profile";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  connectCosmosSquad,
  normalizeSquadCode,
  type CosmosSquadSession,
  type RemotePlayerPose,
  type SquadChatMessage,
  type SquadPeerSummary,
} from "@/lib/multiplayer/cosmos-room";
import {
  ALL_COSMIC_DESTINATIONS,
  getCosmicDestinationById,
  SECTOR_JUMP_POINTS,
  type CosmicDestinationSpec,
  type CosmicSectorId,
} from "@/lib/game/universe-destinations";
import {
  COSMIC_STARS,
  EARTH_CUTAWAY_LAYERS,
  OBSERVATORY_STATIONS,
  OBSERVATORY_TOYS,
  PLANET_WEIGHT_SAMPLES,
  WING_META,
  type GameCameraMode,
  type GameToyId,
  type GameWingId,
  type NearbyInteractable,
} from "@/lib/game/world-layout";
import {
  computeSolarAlertLevel,
  getCupolaMoonMetadata,
  getStationById,
  SIMPLE_MODE_LINKS,
  type NaveStationId,
  type NaveViewMode,
  type SolarAlertState,
} from "@/lib/nave/ship-graph";
import {
  ACADEMY_STORAGE_KEY,
  ALIEN_EASTER_EGG_MISSIONS,
  applyXpAndStreak,
  getPlanetFieldChallenge,
  type CosmosAcademyProgress,
  type StudyTrackId,
} from "@/lib/study/cosmos-academy";
import type {
  IssTelemetryData,
  UpcomingLaunchesData,
} from "@/lib/space/live-parsers";
import type {
  ApiResponse,
  ApodData,
  AsteroidsData,
  SpaceWeatherData,
} from "@/types/nasa";

const CosmosGameScene = dynamic(
  () =>
    import("@/components/game/CosmosGameScene").then((m) => m.CosmosGameScene),
  { ssr: false }
);

const STARS_STORAGE_KEY = "cosmos:stars-v5";
const WELCOME_STORAGE_KEY = "cosmos:welcome-seen-v1";
const DEFAULT_ACADEMY_PROGRESS: CosmosAcademyProgress = {
  xp: 0,
  dailyXp: 0,
  streakDays: 0,
  lastActiveDate: null,
  completedTracks: [],
  conqueredPlanets: [],
  alienMissionsDone: [],
};

interface CosmosGameHubProps {
  initialView?: NaveViewMode;
  initialStation?: NaveStationId;
}

/**
 * Minimapa Radar Circular SVG mostrando a planta em cruz do Observatório,
 * todas as estações, estrelas restantes e a seta do jogador ao vivo!
 */
function ObservatoryRadarMinimap({
  arrowRef,
  collectedStars,
  onOpenMap,
}: {
  arrowRef: RefObject<SVGGElement | null>;
  collectedStars: ReadonlySet<string>;
  onOpenMap: () => void;
}) {
  // Converte coordenadas do mundo (-32..+32) para o SVG (0..120)
  const toSvg = (v: number) => 60 + (v / 32) * 50;

  return (
    <button
      type="button"
      onClick={onOpenMap}
      title="Abrir Mapa Completo e Teleporte"
      aria-label="Minimapa radar do Observatório Cosmos — clique para abrir o mapa de teleporte"
      className="cosmos-toon-panel group relative hidden h-[132px] w-[132px] items-center justify-center overflow-hidden p-1.5 transition-transform hover:scale-105 sm:flex"
    >
      <svg viewBox="0 0 120 120" className="h-full w-full">
        {/* Planta em cruz da Nave-Observatório */}
        <rect
          x="48"
          y="14"
          width="24"
          height="32"
          rx="4"
          fill={COSMOS_COLORS.elevated}
          stroke={COSMOS_COLORS.sunGold}
          strokeWidth="2"
        />
        <rect
          x="48"
          y="74"
          width="24"
          height="34"
          rx="4"
          fill={COSMOS_COLORS.elevated}
          stroke={COSMOS_COLORS.success}
          strokeWidth="2"
        />
        <rect
          x="74"
          y="48"
          width="34"
          height="24"
          rx="4"
          fill={COSMOS_COLORS.elevated}
          stroke={COSMOS_COLORS.ignition}
          strokeWidth="2"
        />
        <rect
          x="12"
          y="48"
          width="34"
          height="24"
          rx="4"
          fill={COSMOS_COLORS.elevated}
          stroke={COSMOS_COLORS.coldData}
          strokeWidth="2"
        />
        <circle
          cx="60"
          cy="60"
          r="19"
          fill={COSMOS_COLORS.surface}
          stroke={COSMOS_COLORS.text}
          strokeWidth="2"
        />

        {/* Portal Norte */}
        <circle
          cx={toSvg(0)}
          cy={toSvg(-23.4)}
          r="4.2"
          fill={COSMOS_COLORS.sunGold}
          stroke={COSMOS_COLORS.ink}
          strokeWidth="1.2"
        />

        {/* Pinos das estações */}
        {OBSERVATORY_STATIONS.map((s) => (
          <circle
            key={s.id}
            cx={toSvg(s.pos[0])}
            cy={toSvg(s.pos[1])}
            r="2.4"
            fill={COSMOS_COLORS.textMuted}
          />
        ))}

        {/* Estrelas ainda não coletadas */}
        {COSMIC_STARS.filter(
          (st) => st.location === "ship" && !collectedStars.has(st.id)
        ).map((st) => (
          <circle
            key={st.id}
            cx={toSvg(st.pos[0])}
            cy={toSvg(st.pos[2])}
            r="2.5"
            fill={COSMOS_COLORS.sunGold}
          />
        ))}

        {/* Seta do jogador atualizada direto no DOM (0 re-renders React!) */}
        <g ref={arrowRef} transform="translate(60, 64) rotate(0)">
          <polygon
            points="0,-6 4.5,5 0,2.5 -4.5,5"
            fill={COSMOS_COLORS.ignition}
            stroke={COSMOS_COLORS.ink}
            strokeWidth="1.4"
          />
        </g>
      </svg>
      <span className="pointer-events-none absolute bottom-1 rounded bg-cosmos-ink/85 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-cosmos-gold">
        RADAR
      </span>
    </button>
  );
}

/**
 * Joystick Analógico Virtual para telas touch / mobile.
 */
function VirtualTouchJoystick({
  onChange,
}: {
  onChange: (x: number, y: number) => void;
}) {
  const padRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activeIdRef = useRef<number | null>(null);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, maxR);
    const nx = dist > 0 ? (dx / dist) * clampedDist : 0;
    const ny = dist > 0 ? (dy / dist) * clampedDist : 0;
    setKnob({ x: nx, y: ny });
    onChange(nx / maxR, ny / maxR);
  };

  const handleDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    activeIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activeIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromPointer(e.clientX, e.clientY);
  };

  const handleUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activeIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    activeIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    onChange(0, 0);
  };

  return (
    <div
      ref={padRef}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      aria-label="Joystick virtual para movimentação"
      className="cosmos-toon-panel relative flex h-28 w-28 touch-none items-center justify-center rounded-full sm:hidden"
    >
      <div
        className="h-11 w-11 rounded-full border-2 border-cosmos-ink bg-cosmos-ignition shadow-[2px_2px_0_var(--cosmos-ink)]"
        style={{
          transform: `translate(${knob.x.toFixed(1)}px, ${knob.y.toFixed(1)}px)`,
        }}
      />
    </div>
  );
}

export function CosmosGameHub({
  initialView = "hall",
  initialStation = "ponte",
}: CosmosGameHubProps) {
  const { liteMode, toggleLiteMode, reducedMotion } = useObservatory();
  const [viewMode, setViewMode] = useState<GameViewMode>(initialView);
  const [rocketFlightMode, setRocketFlightMode] = useState(
    initialView === "solar"
  );
  const [cameraMode, setCameraMode] = useState<GameCameraMode>("third-person");
  const [selectedDestinationId, setSelectedDestinationId] = useState<
    string | null
  >(null);
  const [surfaceDestination, setSurfaceDestination] =
    useState<CosmicDestinationSpec | null>(null);
  const [surfaceDetailsOpen, setSurfaceDetailsOpen] = useState(false);
  const [activeSpaceSector, setActiveSpaceSector] =
    useState<CosmicSectorId>("sistema-solar");
  const [rocketJumpCommand, setRocketJumpCommand] =
    useState<RocketJumpCommand | null>(null);
  const [nearby, setNearby] = useState<NearbyInteractable>(null);
  const [nearbyDestinationId, setNearbyDestinationId] = useState<string | null>(
    null
  );
  const [activeStation, setActiveStation] =
    useState<NaveStationId>(initialStation);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [simpleModeOpen, setSimpleModeOpen] = useState(false);
  const [cultureOpen, setCultureOpen] = useState(false);
  const [academyOpen, setAcademyOpen] = useState(false);
  const [realScaleMode, setRealScaleMode] = useState(false);
  const [squadOpen, setSquadOpen] = useState(false);
  const [squadCodeInput, setSquadCodeInput] = useState("MARS-74");
  const [squadName, setSquadName] = useState("Explorador");
  const [squadStatus, setSquadStatus] = useState<
    "off" | "connecting" | "connected" | "local-only"
  >("off");
  const [squadPeers, setSquadPeers] = useState<SquadPeerSummary[]>([]);
  const [squadChat, setSquadChat] = useState<SquadChatMessage[]>([]);
  const [squadChatInput, setSquadChatInput] = useState("");
  const squadSessionRef = useRef<CosmosSquadSession | null>(null);
  const remotePosesRef = useRef<Record<string, RemotePlayerPose>>({});
  const viewModeRef = useRef<GameViewMode>(
    initialView === "solar" ? "solar" : "hall"
  );
  const [academyProgress, setAcademyProgress] = useState<CosmosAcademyProgress>(
    DEFAULT_ACADEMY_PROGRESS
  );
  const [softwareWebglRenderer, setSoftwareWebglRenderer] = useState<
    string | null
  >(null);
  const [braveTipDismissed, setBraveTipDismissed] = useState(false);

  // Easter Egg Alienígena (Visitante Zorg na Praça Central)
  const [alienActive, setAlienActive] = useState(false);
  const [nearAlien, setNearAlien] = useState(false);
  const [alienModalOpen, setAlienModalOpen] = useState(false);
  const [alienMissionIdx, setAlienMissionIdx] = useState(0);
  const [alienPickedOption, setAlienPickedOption] = useState<number | null>(
    null
  );

  // Missão de Campo na Superfície Planetária (3 amostras + desafio local)
  const [collectedSurfaceSamples, setCollectedSurfaceSamples] = useState<
    Set<number>
  >(() => new Set());
  const [planetChallengeOpen, setPlanetChallengeOpen] = useState(false);
  const [planetChallengePicked, setPlanetChallengePicked] = useState<
    number | null
  >(null);
  const [guidedTourStep, setGuidedTourStep] = useState<number | null>(null);
  const [autopilotTargetId, setAutopilotTargetId] = useState<string | null>(
    null
  );
  const [autoLiteTriggered, setAutoLiteTriggered] = useState(false);
  const lowFpsStreakRef = useRef(0);
  const [performanceProfile, setPerformanceProfile] =
    useState<PerformanceProfile>(() =>
      detectBrowserPerformanceProfile(liteMode, reducedMotion)
    );
  const [soundOn, setSoundOn] = useState(false);
  const [zeroG, setZeroG] = useState(false);
  const [hydroponicsLit, setHydroponicsLit] = useState(false);
  const [gravityScaleIdx, setGravityScaleIdx] = useState(0);
  const [earthExploded, setEarthExploded] = useState(false);
  const [earthLayerIdx, setEarthLayerIdx] = useState(0);
  const [rocketLaunchNonce, setRocketLaunchNonce] = useState(0);
  const [telescopeScanUntil, setTelescopeScanUntil] = useState(0);
  const [beaconPulseUntil, setBeaconPulseUntil] = useState(0);
  const [meteorShowerUntil, setMeteorShowerUntil] = useState(0);
  const [moonScanUntil, setMoonScanUntil] = useState(0);
  const [goldenRecordUntil, setGoldenRecordUntil] = useState(0);
  const [blackHolePulseUntil, setBlackHolePulseUntil] = useState(0);
  const [jukeboxPulseUntil, setJukeboxPulseUntil] = useState(0);
  const [wowSignalUntil, setWowSignalUntil] = useState(0);
  const [sputnikUntil, setSputnikUntil] = useState(0);
  const [coffeeLoopUntil, setCoffeeLoopUntil] = useState(0);
  const [quizCelebrationNonce, setQuizCelebrationNonce] = useState(0);
  const [discoveredToys, setDiscoveredToys] = useState<Set<GameToyId>>(
    () => new Set()
  );
  const discoveredToysRef = useRef<Set<GameToyId>>(new Set());
  const [activeDiscovery, setActiveDiscovery] = useState<{
    title: string;
    category: string;
    reading?: string;
    fact: string;
    source: string;
  } | null>(null);
  const [teleportCommand, setTeleportCommand] =
    useState<TeleportCommand | null>(null);
  const [warpProgress, setWarpProgress] = useState(0);
  const [fps, setFps] = useState(60);
  const [webglFailed, setWebglFailed] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [currentWing, setCurrentWing] = useState<GameWingId>("central");
  const [currentSpaceSector, setCurrentSpaceSector] =
    useState<CosmicSectorId>("sistema-solar");
  const radarArrowRef = useRef<SVGGElement | null>(null);
  const speedTextRef = useRef<HTMLElement | null>(null);
  const lastWingRef = useRef<GameWingId>("central");
  const lastSectorRef = useRef<CosmicSectorId>("sistema-solar");

  // Estrelas colecionáveis persistidas em localStorage
  const [collectedStars, setCollectedStars] = useState<Set<string>>(
    () => new Set()
  );

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setPerformanceProfile(
        detectBrowserPerformanceProfile(
          liteMode || autoLiteTriggered,
          reducedMotion
        )
      );
      try {
        const saved = window.localStorage.getItem(STARS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setCollectedStars(
              new Set(parsed.filter((s) => typeof s === "string"))
            );
          }
        }
        const seenWelcome = window.localStorage.getItem(WELCOME_STORAGE_KEY);
        if (initialView === "hall" && !seenWelcome) {
          setGuidedTourStep(0);
        }
        const savedAcademy = window.localStorage.getItem(ACADEMY_STORAGE_KEY);
        if (savedAcademy) {
          const parsedAc = JSON.parse(
            savedAcademy
          ) as Partial<CosmosAcademyProgress>;
          if (parsedAc && typeof parsedAc.xp === "number") {
            setAcademyProgress({
              ...DEFAULT_ACADEMY_PROGRESS,
              ...parsedAc,
              completedTracks: Array.isArray(parsedAc.completedTracks)
                ? parsedAc.completedTracks
                : [],
              conqueredPlanets: Array.isArray(parsedAc.conqueredPlanets)
                ? parsedAc.conqueredPlanets
                : [],
              alienMissionsDone: Array.isArray(parsedAc.alienMissionsDone)
                ? parsedAc.alienMissionsDone
                : [],
            });
          }
        }
      } catch {
        // ignora storage bloqueado
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [initialView, liteMode, autoLiteTriggered, reducedMotion]);

  // Dados reais NASA/NOAA/ISS/Launches para o terminal Hoje & telas da nave
  const [apod, setApod] = useState<ApodData | null>(null);
  const [asteroids, setAsteroids] = useState<AsteroidsData | null>(null);
  const [spaceWeather, setSpaceWeather] = useState<SpaceWeatherData | null>(
    null
  );
  const [iss, setIss] = useState<IssTelemetryData | null>(null);
  const [launches, setLaunches] = useState<UpcomingLaunchesData | null>(null);
  const [loadingLive, setLoadingLive] = useState(true);

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const inputRef = useRef<GameInputState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
    descend: false,
    joyX: 0,
    joyY: 0,
    dragYawDelta: 0,
    dragPitchDelta: 0,
    wheelZoomDelta: 0,
  });

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });
  const surfaceTakeOffAtRef = useRef(0);
  const markerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Suporte a query param ?estacao=... para links diretos / QA
  useEffect(() => {
    if (typeof window === "undefined" || initialView !== "hall") return;
    const params = new URLSearchParams(window.location.search);
    const req = params.get("estacao") as NaveStationId | null;
    if (!req) return;
    const found = OBSERVATORY_STATIONS.find((s) => s.id === req);
    if (!found) return;
    const rafId = requestAnimationFrame(() => {
      setTeleportCommand({
        x: found.spawnPos[0],
        z: found.spawnPos[1],
        yaw: found.spawnYaw,
        nonce: Date.now(),
      });
      setActiveStation(found.id);
      setTerminalOpen(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, [initialView]);

  // Pausa WebGL com aba oculta
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Carrega telemetria real NASA/NOAA/ISS/Launches em paralelo
  useEffect(() => {
    let cancelled = false;
    async function loadLive() {
      setLoadingLive(true);
      const [apodRes, astRes, swRes, issRes, launchRes] =
        await Promise.allSettled([
          fetch("/api/apod").then(
            (r) => r.json() as Promise<ApiResponse<ApodData>>
          ),
          fetch("/api/asteroids").then(
            (r) => r.json() as Promise<ApiResponse<AsteroidsData>>
          ),
          fetch("/api/space-weather").then(
            (r) => r.json() as Promise<ApiResponse<SpaceWeatherData>>
          ),
          fetch("/api/iss").then(
            (r) => r.json() as Promise<ApiResponse<IssTelemetryData>>
          ),
          fetch("/api/launches").then(
            (r) => r.json() as Promise<ApiResponse<UpcomingLaunchesData>>
          ),
        ]);
      if (cancelled) return;
      if (apodRes.status === "fulfilled" && apodRes.value?.ok)
        setApod(apodRes.value.data);
      if (astRes.status === "fulfilled" && astRes.value?.ok)
        setAsteroids(astRes.value.data);
      if (swRes.status === "fulfilled" && swRes.value?.ok)
        setSpaceWeather(swRes.value.data);
      if (issRes.status === "fulfilled" && issRes.value?.ok)
        setIss(issRes.value.data);
      if (launchRes.status === "fulfilled" && launchRes.value?.ok)
        setLaunches(launchRes.value.data);
      setLoadingLive(false);
    }
    void loadLive();
    return () => {
      cancelled = true;
    };
  }, []);

  const solarAlert: SolarAlertState = useMemo(() => {
    const strongest = spaceWeather?.flares[0]?.classType ?? null;
    const earthCmes =
      spaceWeather?.cmes.filter((c) => c.isEarthDirected).length ?? 0;
    return computeSolarAlertLevel(strongest, earthCmes);
  }, [spaceWeather]);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      cosmosSound.setEnabled(next);
      if (next) cosmosSound.playUiClick();
      showToast(
        next
          ? "Trilha Sonora Espacial e Sons Arcade ativados!"
          : "Áudio e trilha silenciados"
      );
      return next;
    });
  }, [showToast]);

  const handleToggleZeroG = useCallback(() => {
    setZeroG((prev) => {
      const next = !prev;
      cosmosSound.playZeroGToggle(next);
      showToast(
        next
          ? "Gravidade Zero ATIVADA! Pule alto e veja os objetos flutuarem!"
          : "Gravidade normal restaurada"
      );
      return next;
    });
  }, [showToast]);

  const exhibitState = useMemo(
    () => ({
      zeroG,
      hydroponicsLit,
      gravityScaleIdx,
      earthExploded,
      rocketLaunchNonce,
      telescopeScanUntil,
      beaconPulseUntil,
      meteorShowerUntil,
      moonScanUntil,
      goldenRecordUntil,
      blackHolePulseUntil,
      jukeboxPulseUntil,
      wowSignalUntil,
      sputnikUntil,
      coffeeLoopUntil,
    }),
    [
      zeroG,
      hydroponicsLit,
      gravityScaleIdx,
      earthExploded,
      rocketLaunchNonce,
      telescopeScanUntil,
      beaconPulseUntil,
      meteorShowerUntil,
      moonScanUntil,
      goldenRecordUntil,
      blackHolePulseUntil,
      jukeboxPulseUntil,
      wowSignalUntil,
      sputnikUntil,
      coffeeLoopUntil,
    ]
  );

  // Persiste XP, sequência (streak), trilhas concluídas, planetas conquistados e missões alienígenas
  const handleGainAcademyXp = useCallback(
    (
      amount: number,
      completedTrackId?: StudyTrackId,
      conqueredPlanetId?: string,
      alienMissionId?: string
    ) => {
      setAcademyProgress((prev) => {
        const updated = applyXpAndStreak(prev, amount);
        const next: CosmosAcademyProgress = {
          ...updated,
          completedTracks:
            completedTrackId &&
            !updated.completedTracks.includes(completedTrackId)
              ? [...updated.completedTracks, completedTrackId]
              : updated.completedTracks,
          conqueredPlanets:
            conqueredPlanetId &&
            !updated.conqueredPlanets.includes(conqueredPlanetId)
              ? [...updated.conqueredPlanets, conqueredPlanetId]
              : updated.conqueredPlanets,
          alienMissionsDone:
            alienMissionId &&
            !updated.alienMissionsDone.includes(alienMissionId)
              ? [...updated.alienMissionsDone, alienMissionId]
              : updated.alienMissionsDone,
        };
        try {
          window.localStorage.setItem(
            ACADEMY_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // ignora storage bloqueado
        }
        return next;
      });
    },
    []
  );

  const handleActivateToy = useCallback(
    (toyId: GameToyId) => {
      const toyMeta = OBSERVATORY_TOYS.find((t) => t.id === toyId);
      const isNewDiscovery = !discoveredToysRef.current.has(toyId);
      if (isNewDiscovery) {
        discoveredToysRef.current.add(toyId);
        setDiscoveredToys(new Set(discoveredToysRef.current));
        handleGainAcademyXp(40);
      }

      let dynamicReading: string | undefined;

      if (toyId === "toy-zerog") {
        handleToggleZeroG();
        dynamicReading = !zeroG
          ? "Status: MICROGRAVIDADE ATIVA (0,16 g)"
          : "Status: GRAVIDADE NORMAL (1,00 g)";
      } else if (toyId === "toy-rocket") {
        setRocketLaunchNonce((n) => n + 1);
        cosmosSound.playRocketLaunch();
        dynamicReading = "Ignição: Velocidade de escape terrestre = 11,2 km/s";
        showToast("Decolagem do Mini-Foguete na Praça Central!");
      } else if (toyId === "toy-gravity-scale") {
        const nextIdx = (gravityScaleIdx + 1) % PLANET_WEIGHT_SAMPLES.length;
        setGravityScaleIdx(nextIdx);
        const sample = PLANET_WEIGHT_SAMPLES[nextIdx];
        cosmosSound.playScannerBeep();
        dynamicReading = `Em ${sample.name}: 70 kg viram ${sample.kg70} (${sample.gravityRatio.toFixed(2)}× g)`;
        showToast(`Balança Planetária: ${sample.name} (${sample.kg70})`);
      } else if (toyId === "toy-hydroponics") {
        setHydroponicsLit((prev) => !prev);
        cosmosSound.playScannerBeep();
        dynamicReading = !hydroponicsLit
          ? "LEDs Veggie ISS LIGADOS (espectro vermelho + azul)"
          : "LEDs Veggie ISS em repouso";
        showToast("Estufa Hidropônica Veggie (ISS) alternada!");
      } else if (toyId === "toy-telescope") {
        setTelescopeScanUntil(performance.now() + 4500);
        cosmosSound.playScannerBeep();
        dynamicReading =
          "Varredura infravermelha ativa · Distância > 13 bi anos-luz";
        showToast("Telescópio de Cúpula mirando o espaço profundo!");
      } else if (toyId === "toy-beacon") {
        setBeaconPulseUntil(performance.now() + 3500);
        cosmosSound.playSolarAlert();
        dynamicReading = `Clima Solar ao vivo: ${solarAlert.label}`;
        showToast(`Sirene Solar testada · ${solarAlert.label}`);
      } else if (toyId === "toy-earth-layers") {
        const nextLayer = (earthLayerIdx + 1) % EARTH_CUTAWAY_LAYERS.length;
        setEarthLayerIdx(nextLayer);
        setEarthExploded((prev) => !prev);
        cosmosSound.playScannerBeep();
        const layer = EARTH_CUTAWAY_LAYERS[nextLayer];
        dynamicReading = `${layer.name} · ${layer.depth} · ${layer.temp}`;
        showToast(`Globo 3D: ${layer.name} (${layer.temp})`);
      } else if (toyId === "toy-meteor") {
        setMeteorShowerUntil(performance.now() + 4200);
        cosmosSound.playRocketLaunch();
        dynamicReading =
          "Simulação DART · Velocidade típica de impacto: 17–70 km/s";
        showToast("Chuva de Meteoros holográfica ativada!");
      } else if (toyId === "toy-moon-rock") {
        setMoonScanUntil(performance.now() + 4200);
        cosmosSound.playScannerBeep();
        dynamicReading =
          "Amostra Basalto Lunar · Missões Apollo (382 kg coletados)";
        showToast("Scanner espectroscópico analisando Rocha Lunar Apollo!");
      } else if (toyId === "toy-golden-record") {
        setGoldenRecordUntil(performance.now() + 4500);
        cosmosSound.playGoldenRecordChime();
        dynamicReading =
          "Voyager 1 (1977) · > 24 bilhões de km da Terra · 55 idiomas";
        showToast(
          "Disco de Ouro da Voyager transmitindo mensagem interestelar!"
        );
      } else if (toyId === "toy-blackhole") {
        setBlackHolePulseUntil(performance.now() + 4200);
        cosmosSound.playBlackHolePulse();
        dynamicReading =
          "Sagitário A* · 4,3 milhões de massas solares · Jatos ativos!";
        showToast(
          "Pulso gravitacional disparado no Simulador de Buraco Negro!"
        );
      } else if (toyId === "toy-jukebox") {
        setJukeboxPulseUntil(performance.now() + 4200);
        cosmosSound.playSpaceArpeggio();
        dynamicReading =
          "Sonificação espacial · Ondas de plasma convertidas em áudio";
        showToast("Sintetizador de Sons Cósmicos tocando!");
      } else if (toyId === "toy-wow-signal") {
        setWowSignalUntil(performance.now() + 4500);
        cosmosSound.playSpaceArpeggio();
        dynamicReading =
          "Sinal 6EQUJ5 · 1420 MHz · Duração: 72 segundos (1977)";
        showToast(
          isNewDiscovery
            ? "Segredo encontrado: Sinal 'Wow!' (+40 XP)"
            : "Sinal 'Wow!' (6EQUJ5) reproduzido"
        );
      } else if (toyId === "toy-sputnik-laika") {
        setSputnikUntil(performance.now() + 4200);
        cosmosSound.playScannerBeep();
        dynamicReading =
          "Sputnik 1 (04/10/1957) · 20,005 MHz · Primeiro satélite artificial";
        showToast(
          isNewDiscovery
            ? "Segredo encontrado: Sputnik & Laika (+40 XP)"
            : "Pulso histórico do Sputnik 1 ativado"
        );
      } else if (toyId === "toy-space-coffee") {
        setCoffeeLoopUntil(performance.now() + 4000);
        cosmosSound.playZeroGToggle(true);
        dynamicReading =
          "Xícara capilar ISS · Tensão superficial em microgravidade";
        showToast(
          isNewDiscovery
            ? "Segredo encontrado: Café Zero-G da ISS (+40 XP)"
            : "Xícara capilar em microgravidade ativada"
        );
      }

      if (toyMeta) {
        setActiveDiscovery({
          title: toyMeta.label,
          category: toyMeta.categoryTag,
          reading: dynamicReading,
          fact: toyMeta.scienceFact,
          source: toyMeta.sourceLabel,
        });
      }
    },
    [
      handleGainAcademyXp,
      handleToggleZeroG,
      zeroG,
      gravityScaleIdx,
      hydroponicsLit,
      earthLayerIdx,
      showToast,
      solarAlert.label,
    ]
  );

  const handleCollectStar = useCallback(
    (starId: string) => {
      setCollectedStars((prev) => {
        if (prev.has(starId)) return prev;
        const next = new Set(prev);
        next.add(starId);
        try {
          window.localStorage.setItem(
            STARS_STORAGE_KEY,
            JSON.stringify(Array.from(next))
          );
        } catch {
          // ignora storage bloqueado
        }
        const meta = COSMIC_STARS.find((s) => s.id === starId);
        cosmosSound.playStarCollect();
        showToast(
          `★ ${meta?.title ?? "Estrela Cósmica"} coletada! (${next.size}/${COSMIC_STARS.length})`
        );
        return next;
      });
    },
    [showToast]
  );

  const handleDismissWelcome = useCallback(() => {
    setGuidedTourStep(null);
    try {
      window.localStorage.setItem(WELCOME_STORAGE_KEY, "1");
    } catch {
      // ignora storage bloqueado
    }
  }, []);

  // Easter Egg automático: Visitante Zorg pousa na Praça Central após 16s explorando a Nave!
  useEffect(() => {
    if (viewMode !== "hall" || guidedTourStep !== null || alienActive) return;
    const timer = window.setTimeout(() => {
      setAlienActive(true);
      cosmosSound.playSpaceArpeggio();
      showToast(
        "Sinal Alienígena na Praça Central! Visite o Visitante Zorg para uma missão secreta!"
      );
    }, 16000);
    return () => window.clearTimeout(timer);
  }, [viewMode, guidedTourStep, alienActive, showToast]);

  const handleSummonAlien = useCallback(() => {
    setAlienActive(true);
    setViewMode("hall");
    setTeleportCommand({
      x: -4.6,
      z: -0.4,
      yaw: 0,
      nonce: Date.now(),
    });
    cosmosSound.playSpaceArpeggio();
    showToast(
      "Visitante Zorg localizado na Praça Central! Clique ou aperte E!"
    );
  }, [showToast]);

  const handleOpenAlienMission = useCallback(() => {
    cosmosSound.playAstroVoiceBlip(1);
    setAlienPickedOption(null);
    setAlienModalOpen(true);
  }, []);

  const handleAnswerAlienMission = useCallback(
    (optIdx: number) => {
      if (alienPickedOption !== null) return;
      const mission =
        ALIEN_EASTER_EGG_MISSIONS[
          alienMissionIdx % ALIEN_EASTER_EGG_MISSIONS.length
        ];
      setAlienPickedOption(optIdx);
      if (optIdx === mission.correctIndex) {
        cosmosSound.playStarCollect();
        handleGainAcademyXp(mission.xpReward, undefined, undefined, mission.id);
        showToast(
          `Missão secreta de ${mission.alienName} concluída! +${mission.xpReward} XP!`
        );
      } else {
        cosmosSound.playSolarAlert();
      }
    },
    [alienPickedOption, alienMissionIdx, handleGainAcademyXp, showToast]
  );

  const activePlanetChallenge = useMemo(
    () =>
      surfaceDestination
        ? getPlanetFieldChallenge(
            surfaceDestination.id,
            surfaceDestination.namePt
          )
        : null,
    [surfaceDestination]
  );

  const handleCollectSurfaceSample = useCallback(
    (idx: number) => {
      setCollectedSurfaceSamples((prev) => {
        if (prev.has(idx)) return prev;
        const next = new Set(prev);
        next.add(idx);
        cosmosSound.playStarCollect();
        handleGainAcademyXp(30);
        const label =
          activePlanetChallenge?.sampleLabels[idx] ?? `Amostra #${idx + 1}`;
        if (next.size >= 3) {
          showToast(
            `3/3 Amostras coletadas (${label})! Desafio de Conquista desbloqueado!`
          );
        } else {
          showToast(`Amostra ${next.size}/3 coletada: ${label} (+30 XP)`);
        }
        return next;
      });
    },
    [activePlanetChallenge, handleGainAcademyXp, showToast]
  );

  const handleAnswerPlanetChallenge = useCallback(
    (optIdx: number) => {
      if (planetChallengePicked !== null || !activePlanetChallenge) return;
      setPlanetChallengePicked(optIdx);
      if (optIdx === activePlanetChallenge.correctIndex) {
        cosmosSound.playStarCollect();
        handleGainAcademyXp(100, undefined, activePlanetChallenge.planetId);
        showToast(
          `${surfaceDestination?.namePt ?? "Planeta"} CONQUISTADO! +100 XP!`
        );
      } else {
        cosmosSound.playSolarAlert();
      }
    },
    [
      planetChallengePicked,
      activePlanetChallenge,
      handleGainAcademyXp,
      surfaceDestination,
      showToast,
    ]
  );

  const leaveSquad = useCallback(() => {
    squadSessionRef.current?.disconnect();
    squadSessionRef.current = null;
    remotePosesRef.current = {};
    setSquadPeers([]);
    setSquadStatus("off");
  }, []);

  const joinSquad = useCallback(() => {
    squadSessionRef.current?.disconnect();
    remotePosesRef.current = {};
    setSquadPeers([]);
    setSquadChat([]);
    const code = normalizeSquadCode(squadCodeInput) || "MARS-74";
    setSquadStatus("connecting");
    squadSessionRef.current = connectCosmosSquad(code, squadName, {
      onPose: (pose) => {
        const known = remotePosesRef.current[pose.clientId];
        remotePosesRef.current[pose.clientId] = pose;
        if (!known) {
          setSquadPeers((prev) => [
            ...prev,
            {
              clientId: pose.clientId,
              name: pose.name,
              colorHex: pose.colorHex,
              viewMode: pose.viewMode,
            },
          ]);
        }
      },
      onPeerLeave: (id) => {
        delete remotePosesRef.current[id];
        setSquadPeers((prev) => prev.filter((p) => p.clientId !== id));
      },
      onChat: (msg) => setSquadChat((prev) => [...prev.slice(-24), msg]),
      onStatusChange: (s) => setSquadStatus(s),
    });
    showToast(`Esquadrão ${code} ativo! Mande o código para seus amigos.`);
  }, [squadCodeInput, squadName, showToast]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    return () => {
      squadSessionRef.current?.disconnect();
    };
  }, []);

  const handleSoftwareWebglDetected = useCallback((rendererName: string) => {
    setSoftwareWebglRenderer(rendererName);
    setAutoLiteTriggered(true);
  }, []);

  const handleTelemetrySample = useCallback((t: PlayerHudTelemetry) => {
    squadSessionRef.current?.sendPose({
      viewMode: viewModeRef.current,
      x: t.x,
      y: t.y,
      z: t.z,
      yaw: t.yaw,
      speed: t.rocketSpeed,
    });
    if (radarArrowRef.current) {
      const px = 60 + (t.x / 32) * 50;
      const pz = 60 + (t.z / 32) * 50;
      const rotDeg = (-t.yaw * 180) / Math.PI;
      radarArrowRef.current.setAttribute(
        "transform",
        `translate(${px.toFixed(1)}, ${pz.toFixed(1)}) rotate(${rotDeg.toFixed(1)})`
      );
    }
    if (speedTextRef.current) {
      speedTextRef.current.textContent = `${Math.round(t.rocketSpeed * 14)} km/s`;
    }
    if (t.wing !== lastWingRef.current) {
      lastWingRef.current = t.wing;
      setCurrentWing(t.wing);
    }
    if (t.sector !== lastSectorRef.current) {
      lastSectorRef.current = t.sector;
      setCurrentSpaceSector(t.sector);
    }
  }, []);

  const handleFpsSample = useCallback(
    (sample: number) => {
      setFps(sample);
      if (sample > 0 && sample < 28 && !liteMode && !autoLiteTriggered) {
        lowFpsStreakRef.current += 1;
        if (lowFpsStreakRef.current >= 2) {
          setAutoLiteTriggered(true);
          showToast(
            "Modo Ultra Leve ativado automaticamente para manter o jogo fluido!"
          );
        }
      } else if (sample >= 32) {
        lowFpsStreakRef.current = 0;
      }
    },
    [liteMode, autoLiteTriggered, showToast]
  );

  const handleAutopilotArrived = useCallback(
    (destId: string) => {
      setAutopilotTargetId(null);
      const dest = getCosmicDestinationById(destId);
      if (dest) {
        cosmosSound.playScannerBeep();
        showToast(
          dest.canLandOnSurface
            ? `Chegamos em ${dest.namePt}! Aperte P para pousar ou E para detalhes!`
            : `Em órbita de ${dest.namePt}! Aperte E para inspecionar!`
        );
      }
    },
    [showToast]
  );

  const handleRequestWarp = useCallback(() => {
    if (viewMode !== "hall") return;
    setTerminalOpen(false);
    setMapOpen(false);
    setActiveDiscovery(null);
    cosmosSound.playWarpLaunch();
    setViewMode("warp");
  }, [viewMode]);

  const handleWarpComplete = useCallback(() => {
    setWarpProgress(0);
    setActiveSpaceSector("sistema-solar");
    setViewMode("solar");
    setRocketFlightMode(true);
    showToast(
      "Universo 3D aberto! Pilote o foguete com WASD + Shift e pouse nos planetas!"
    );
  }, [showToast]);

  const handleJumpToSector = useCallback(
    (sector: CosmicSectorId) => {
      const target = SECTOR_JUMP_POINTS[sector];
      cosmosSound.playSectorWarp();
      setSelectedDestinationId(null);
      setSurfaceDetailsOpen(false);
      setActiveSpaceSector(sector);
      setViewMode("solar");
      setRocketFlightMode(true);
      setRocketJumpCommand({
        pos: target.pos,
        yaw: target.yaw,
        nonce: Date.now(),
      });
      showToast(`Salto hiperespacial: ${target.label} (${target.badge})!`);
    },
    [showToast]
  );

  const handleLandOnDestination = useCallback(
    (destId: string) => {
      const dest = getCosmicDestinationById(destId);
      if (!dest) return;
      if (!dest.canLandOnSurface) {
        cosmosSound.playUiClick();
        setSelectedDestinationId(dest.id);
        showToast(
          `${dest.namePt} é observado de órbita — ficha científica aberta!`
        );
        return;
      }
      cosmosSound.playLandingTouchdown();
      setMapOpen(false);
      setSimpleModeOpen(false);
      setSelectedDestinationId(null);
      setSurfaceDestination(dest);
      setSurfaceDetailsOpen(false);
      setCollectedSurfaceSamples(new Set());
      setPlanetChallengeOpen(false);
      setPlanetChallengePicked(null);
      setViewMode("surface");
      showToast(
        `Pouso em ${dest.namePt}! Colete as 3 amostras brilhantes na superfície para conquistar o planeta!`
      );
    },
    [showToast]
  );

  const handleTakeOffFromSurface = useCallback(() => {
    surfaceTakeOffAtRef.current = performance.now();
    cosmosSound.playTakeoffBlast();
    const landedName = surfaceDestination?.namePt ?? "o planeta";
    setSurfaceDetailsOpen(false);
    setViewMode("solar");
    setRocketFlightMode(true);
    showToast(`Decolagem de ${landedName} concluída! De volta ao espaço!`);
  }, [surfaceDestination, showToast]);

  const handleReturnToShip = useCallback(() => {
    cosmosSound.playUiClick();
    setSelectedDestinationId(null);
    setSurfaceDetailsOpen(false);
    setSurfaceDestination(null);
    setRocketFlightMode(false);
    setViewMode("hall");
  }, []);

  const handleTeleportToStation = useCallback(
    (stationId: NaveStationId) => {
      const target = OBSERVATORY_STATIONS.find((s) => s.id === stationId);
      if (!target) return;
      cosmosSound.playUiClick();
      setMapOpen(false);
      setSimpleModeOpen(false);
      setSelectedDestinationId(null);
      setSurfaceDetailsOpen(false);
      setSurfaceDestination(null);
      setViewMode("hall");
      setActiveStation(target.id);
      setTeleportCommand({
        x: target.spawnPos[0],
        z: target.spawnPos[1],
        yaw: target.spawnYaw,
        nonce: Date.now(),
      });
      showToast(`Teleportado para ${target.label}`);
    },
    [showToast]
  );

  const handleInteract = useCallback(() => {
    if (viewMode === "surface") {
      cosmosSound.playUiClick();
      setSurfaceDetailsOpen((prev) => !prev);
      return;
    }

    if (viewMode === "solar") {
      if (nearbyDestinationId && !selectedDestinationId) {
        cosmosSound.playUiClick();
        setSelectedDestinationId(nearbyDestinationId);
      }
      return;
    }

    if (viewMode === "hall" && nearAlien && alienActive) {
      handleOpenAlienMission();
      return;
    }

    if (!nearby) {
      setTerminalOpen((prev) => !prev);
      return;
    }

    if (nearby.kind === "warp") {
      handleRequestWarp();
    } else if (nearby.kind === "toy") {
      handleActivateToy(nearby.toy.id);
    } else if (nearby.kind === "station") {
      cosmosSound.playUiClick();
      setActiveStation(nearby.station.id);
      setTerminalOpen(true);
    }
  }, [
    viewMode,
    nearbyDestinationId,
    selectedDestinationId,
    nearAlien,
    alienActive,
    handleOpenAlienMission,
    nearby,
    handleRequestWarp,
    handleActivateToy,
  ]);

  const cycleCameraMode = useCallback(() => {
    cosmosSound.playUiClick();
    setCameraMode((prev) => {
      const next: GameCameraMode =
        prev === "third-person"
          ? "first-person"
          : prev === "first-person"
            ? "top-down"
            : "third-person";
      showToast(
        next === "third-person"
          ? "Câmera: 3ª Pessoa (Jogo)"
          : next === "first-person"
            ? "Câmera: 1ª Pessoa (Imersiva)"
            : "Câmera: Visão Aérea do Observatório"
      );
      return next;
    });
  }, [showToast]);

  // Teclado completo do jogo (WASD, Setas, Shift, Espaço/Jetpack, E, V, G, F, M, Esc)
  useEffect(() => {
    const isTypingTarget = (el: EventTarget | null) =>
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const code = e.code;

      if (code === "Escape") {
        if (alienModalOpen) setAlienModalOpen(false);
        else if (planetChallengeOpen) setPlanetChallengeOpen(false);
        else if (academyOpen) setAcademyOpen(false);
        else if (cultureOpen) setCultureOpen(false);
        else if (simpleModeOpen) setSimpleModeOpen(false);
        else if (mapOpen) setMapOpen(false);
        else if (terminalOpen) setTerminalOpen(false);
        else if (surfaceDetailsOpen) setSurfaceDetailsOpen(false);
        else if (viewMode === "surface") handleTakeOffFromSurface();
        else if (selectedDestinationId) setSelectedDestinationId(null);
        else if (viewMode === "solar") handleReturnToShip();
        return;
      }

      if (code === "KeyE") {
        e.preventDefault();
        handleInteract();
        return;
      }
      if (code === "KeyP" && viewMode === "solar") {
        const landTarget = selectedDestinationId ?? nearbyDestinationId;
        if (landTarget) {
          e.preventDefault();
          handleLandOnDestination(landTarget);
        }
        return;
      }
      if (code === "KeyL" && viewMode === "surface") {
        e.preventDefault();
        handleTakeOffFromSurface();
        return;
      }
      if (code === "KeyV" && (viewMode === "hall" || viewMode === "surface")) {
        cycleCameraMode();
        return;
      }
      if (code === "KeyG" && viewMode === "hall") {
        handleToggleZeroG();
        return;
      }
      if (code === "KeyF" && viewMode === "solar" && !selectedDestinationId) {
        setRocketFlightMode((prev) => !prev);
        cosmosSound.playUiClick();
        return;
      }
      if (code === "KeyM") {
        toggleSound();
        return;
      }

      if (
        guidedTourStep !== null ||
        academyOpen ||
        alienModalOpen ||
        planetChallengeOpen ||
        cultureOpen ||
        terminalOpen ||
        mapOpen ||
        simpleModeOpen
      )
        return;

      if (
        autopilotTargetId &&
        (code === "KeyW" ||
          code === "KeyS" ||
          code === "KeyA" ||
          code === "KeyD" ||
          code === "ArrowUp" ||
          code === "ArrowDown" ||
          code === "ArrowLeft" ||
          code === "ArrowRight")
      ) {
        setAutopilotTargetId(null);
      }

      if (code === "KeyW" || code === "ArrowUp")
        inputRef.current.forward = true;
      if (code === "KeyS" || code === "ArrowDown")
        inputRef.current.backward = true;
      if (code === "KeyA" || code === "ArrowLeft") inputRef.current.left = true;
      if (code === "KeyD" || code === "ArrowRight")
        inputRef.current.right = true;
      if (code === "ShiftLeft" || code === "ShiftRight")
        inputRef.current.sprint = true;
      if (code === "Space") {
        e.preventDefault();
        inputRef.current.jump = true;
      }
      if (code === "KeyC" || code === "ControlLeft")
        inputRef.current.descend = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === "KeyW" || code === "ArrowUp")
        inputRef.current.forward = false;
      if (code === "KeyS" || code === "ArrowDown")
        inputRef.current.backward = false;
      if (code === "KeyA" || code === "ArrowLeft")
        inputRef.current.left = false;
      if (code === "KeyD" || code === "ArrowRight")
        inputRef.current.right = false;
      if (code === "ShiftLeft" || code === "ShiftRight")
        inputRef.current.sprint = false;
      if (code === "Space") inputRef.current.jump = false;
      if (code === "KeyC" || code === "ControlLeft")
        inputRef.current.descend = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    viewMode,
    guidedTourStep,
    academyOpen,
    alienModalOpen,
    planetChallengeOpen,
    cultureOpen,
    autopilotTargetId,
    terminalOpen,
    mapOpen,
    simpleModeOpen,
    surfaceDetailsOpen,
    selectedDestinationId,
    nearbyDestinationId,
    handleInteract,
    handleLandOnDestination,
    handleTakeOffFromSurface,
    cycleCameraMode,
    handleToggleZeroG,
    handleReturnToShip,
    toggleSound,
  ]);

  const consumePointerDeltas = useCallback(() => {
    const dragYaw = inputRef.current.dragYawDelta;
    const dragPitch = inputRef.current.dragPitchDelta;
    const wheelZoom = inputRef.current.wheelZoomDelta;
    inputRef.current.dragYawDelta = 0;
    inputRef.current.dragPitchDelta = 0;
    inputRef.current.wheelZoomDelta = 0;
    return { dragYaw, dragPitch, wheelZoom };
  }, []);

  const handleProjectMarker = useCallback(
    (id: string, x: number, y: number, visible: boolean) => {
      const el = markerRefs.current[id];
      if (!el) return;
      if (!visible) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      } else {
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    },
    []
  );

  const focusedDestination: CosmicDestinationSpec | null = useMemo(() => {
    if (viewMode === "surface") {
      return surfaceDetailsOpen ? surfaceDestination : null;
    }
    return selectedDestinationId
      ? (getCosmicDestinationById(selectedDestinationId) ?? null)
      : null;
  }, [viewMode, surfaceDetailsOpen, surfaceDestination, selectedDestinationId]);

  const nearbyDestination = useMemo(
    () =>
      nearbyDestinationId
        ? (getCosmicDestinationById(nearbyDestinationId) ?? null)
        : null,
    [nearbyDestinationId]
  );

  const moonMeta = useMemo(
    () => (focusedDestination?.id === "terra" ? getCupolaMoonMetadata() : null),
    [focusedDestination]
  );

  const sectorDestinations = useMemo(
    () => ALL_COSMIC_DESTINATIONS.filter((d) => d.sector === activeSpaceSector),
    [activeSpaceSector]
  );

  const activeStationObj = getStationById(activeStation);
  const currentWingMeta = WING_META[currentWing];
  const activeAlienMission =
    ALIEN_EASTER_EGG_MISSIONS[
      alienMissionIdx % ALIEN_EASTER_EGG_MISSIONS.length
    ];
  const alienAnswered = alienPickedOption !== null;
  const alienWon = alienPickedOption === activeAlienMission.correctIndex;
  const planetChallengeAnswered = planetChallengePicked !== null;
  const planetChallengeWon =
    activePlanetChallenge !== null &&
    planetChallengePicked === activePlanetChallenge.correctIndex;

  const promptLabel = useMemo(() => {
    if (viewMode === "surface") return null;
    if (viewMode === "solar") {
      if (nearbyDestination && !selectedDestinationId) {
        return `Ver detalhes de ${nearbyDestination.namePt}`;
      }
      return null;
    }
    if (nearAlien && alienActive) {
      return "Falar com o Visitante Zorg (Missão Secreta!)";
    }
    if (!nearby) return null;
    if (nearby.kind === "warp") return "Saltar para o Universo 3D!";
    if (nearby.kind === "toy") return nearby.toy.actionHint;
    return `Abrir ${nearby.station.label}`;
  }, [
    viewMode,
    nearbyDestination,
    selectedDestinationId,
    nearAlien,
    alienActive,
    nearby,
  ]);

  if (webglFailed) {
    return (
      <section className="mx-auto flex min-h-screen w-full max-w-[960px] flex-col justify-center px-6 py-12">
        <div className="mb-6 flex items-center justify-between border-b-2 border-cosmos-ink pb-4">
          <CosmosLogo showSubtitle />
          <span className="cosmos-toon-chip bg-cosmos-gold px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-ink">
            Modo acessível ativo
          </span>
        </div>
        <h1 className="font-display text-3xl text-cosmos-text sm:text-4xl">
          Cosmos em modo clássico
        </h1>
        <p className="mt-3 max-w-[62ch] text-base text-cosmos-text-muted">
          O contexto WebGL não pôde ser iniciado neste dispositivo. Todas as
          experiências com dados da NASA continuam acessíveis diretamente:
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {SIMPLE_MODE_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="cosmos-toon-panel p-4 transition-transform hover:-translate-y-0.5"
            >
              <p className="font-display text-lg font-bold text-cosmos-text">
                {item.label}
              </p>
              <p className="mt-1 text-sm text-cosmos-text-muted">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div
      className="relative h-screen w-full overflow-hidden bg-cosmos-bg text-cosmos-text select-none"
      data-fps={fps}
      data-view-mode={viewMode}
    >
      {/* CENA 3D INTERATIVA DO JOGO */}
      <div
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            lastX: e.clientX,
            lastY: e.clientY,
            moved: 0,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          dragRef.current.moved += Math.hypot(dx, dy);
          inputRef.current.dragYawDelta += dx * 0.0055;
          inputRef.current.dragPitchDelta += dy * 0.0045;
        }}
        onPointerUp={() => {
          const wasClick = dragRef.current.active && dragRef.current.moved < 8;
          dragRef.current.active = false;
          if (
            wasClick &&
            viewMode === "surface" &&
            !surfaceDetailsOpen &&
            performance.now() - surfaceTakeOffAtRef.current > 250
          ) {
            // Aguarda um frame para respeitar clique direto no foguete de decolagem
            window.setTimeout(() => {
              if (performance.now() - surfaceTakeOffAtRef.current > 250) {
                cosmosSound.playScannerBeep();
                setSurfaceDetailsOpen(true);
              }
            }, 30);
          }
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
        onWheel={(e) => {
          inputRef.current.wheelZoomDelta += e.deltaY;
        }}
      >
        <CosmosGameScene
          viewMode={viewMode}
          activeWing={currentWing}
          guidedTourStep={guidedTourStep}
          autopilotTargetId={autopilotTargetId}
          rocketFlightMode={rocketFlightMode}
          cameraMode={cameraMode}
          selectedDestinationId={selectedDestinationId}
          surfaceDestination={surfaceDestination}
          nearby={nearby}
          collectedStars={collectedStars}
          exhibitState={exhibitState}
          quizCelebrationNonce={quizCelebrationNonce}
          liteMode={liteMode || autoLiteTriggered}
          performanceProfile={performanceProfile}
          effectsReduced={reducedMotion}
          paused={tabHidden}
          solarAlert={solarAlert}
          asteroidCount={asteroids?.totalCount ?? 0}
          flareCount={spaceWeather?.flares.length ?? 0}
          inputRef={inputRef}
          onConsumePointerDeltas={consumePointerDeltas}
          teleportCommand={teleportCommand}
          rocketJumpCommand={rocketJumpCommand}
          onSelectDestination={(id) => {
            cosmosSound.playUiClick();
            setAutopilotTargetId(null);
            setSelectedDestinationId(id);
            if (id) {
              const found = getCosmicDestinationById(id);
              if (found) setActiveSpaceSector(found.sector);
            }
          }}
          onAutopilotArrived={handleAutopilotArrived}
          onInspectSurfacePlanet={() => {
            cosmosSound.playScannerBeep();
            setSurfaceDetailsOpen(true);
          }}
          onTakeOffFromSurface={handleTakeOffFromSurface}
          onNearbyChange={setNearby}
          onNearbyDestinationChange={setNearbyDestinationId}
          onCollectStar={handleCollectStar}
          onRequestWarp={handleRequestWarp}
          onWarpFrame={setWarpProgress}
          onWarpComplete={handleWarpComplete}
          onTelemetrySample={handleTelemetrySample}
          onProjectMarker={handleProjectMarker}
          onFpsSample={handleFpsSample}
          onJumpTriggered={() => cosmosSound.playJump()}
          realScaleMode={realScaleMode}
          remotePeers={squadPeers}
          remotePosesRef={remotePosesRef}
          alienActive={alienActive}
          onInteractAlien={handleOpenAlienMission}
          onAlienNearbyChange={setNearAlien}
          collectedSurfaceSamples={collectedSurfaceSamples}
          onCollectSurfaceSample={handleCollectSurfaceSample}
          onSoftwareWebglDetected={handleSoftwareWebglDetected}
          onWebglError={() => setWebglFailed(true)}
        />
      </div>

      {/* Efeito de Dobra estilo Anime / HQ Espacial */}
      {viewMode === "warp" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
          style={{
            background: `radial-gradient(circle, rgba(255,253,245,${(warpProgress * 0.85).toFixed(2)}) 0%, rgba(125,211,252,${(warpProgress * 0.4).toFixed(2)}) 45%, rgba(18,16,51,0) 80%)`,
          }}
        >
          <p className="cosmos-toon-chip bg-cosmos-gold px-4 py-1.5 font-display text-lg font-bold text-cosmos-ink">
            SALTO DE DOBRA ATIVADO!
          </p>
        </div>
      )}

      {/* Marcadores HTML clicáveis de TODOS os 19 destinos espaciais visíveis */}
      {viewMode === "solar" && !selectedDestinationId && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {ALL_COSMIC_DESTINATIONS.map((dest) => (
            <button
              key={dest.id}
              ref={(el) => {
                markerRefs.current[dest.id] = el;
              }}
              type="button"
              onClick={() => {
                cosmosSound.playUiClick();
                setSelectedDestinationId(dest.id);
                setActiveSpaceSector(dest.sector);
              }}
              className={`cosmos-toon-btn pointer-events-auto absolute left-0 top-0 px-2.5 py-1 font-display text-xs font-bold hover:bg-cosmos-gold hover:text-cosmos-ink ${
                dest.sector === "galaxias"
                  ? "bg-cosmos-surface/95 text-cosmos-cold"
                  : dest.sector === "exoplanetas"
                    ? "bg-cosmos-surface/95 text-cosmos-gold"
                    : "bg-cosmos-surface/95 text-cosmos-text"
              }`}
              style={{ opacity: 0 }}
            >
              {dest.namePt}
            </button>
          ))}
        </div>
      )}

      {/* ============================================================
          HUD SUPERIOR GAMER HQ ESPACIAL (oculto durante o Tour 3D!)
         ============================================================ */}
      {guidedTourStep === null && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 px-3 py-3 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleTeleportToStation("ponte")}
                className="cosmos-toon-btn bg-cosmos-surface/95 px-2.5 py-1.5"
                aria-label="Voltar à Praça Central"
              >
                <CosmosLogo size={24} showSubtitle={false} />
              </button>

              {viewMode === "solar" && (
                <button
                  type="button"
                  onClick={handleReturnToShip}
                  className="cosmos-toon-btn bg-cosmos-cream px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink hover:bg-cosmos-gold"
                >
                  ← Voltar à Nave
                </button>
              )}

              {viewMode === "surface" && (
                <button
                  type="button"
                  onClick={handleTakeOffFromSurface}
                  className="cosmos-btn-glow inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                >
                  <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Decolar ao Espaço [L]</span>
                </button>
              )}

              {/* Badge da Ala / Setor / Superfície Atual */}
              <div className="cosmos-toon-chip hidden items-center gap-2 bg-cosmos-surface/95 px-3 py-1.5 md:flex">
                <span className="h-2.5 w-2.5 rounded-full border border-cosmos-ink bg-cosmos-success" />
                <span className="font-display text-xs font-bold text-cosmos-text">
                  {viewMode === "surface" && surfaceDestination
                    ? `Superfície · ${surfaceDestination.namePt} · ${surfaceDestination.gravityRatio.toFixed(2).replace(".", ",")}g`
                    : viewMode === "solar"
                      ? focusedDestination
                        ? `Inspecionando · ${focusedDestination.namePt}`
                        : rocketFlightMode
                          ? `${SECTOR_JUMP_POINTS[currentSpaceSector].label} · Foguete em Voo`
                          : "Cúpula · Visão Geral"
                      : currentWingMeta.name}
                </span>
              </div>

              {/* Contador de Estrelas Colecionáveis ★ */}
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setMapOpen(true);
                }}
                className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-gold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink"
                title="Ver progresso das Estrelas Cósmicas"
              >
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>
                  {collectedStars.size}/{COSMIC_STARS.length}
                </span>
              </button>

              {/* Contador de Experimentos Espaciais Descobertos (0/12) */}
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setMapOpen(true);
                }}
                className="cosmos-toon-btn hidden items-center gap-1.5 bg-cosmos-cold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink sm:inline-flex"
                title="Experimentos interativos descobertos na Nave"
              >
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {discoveredToys.size}/{OBSERVATORY_TOYS.length}
                </span>
              </button>
            </div>

            {/* Controles Gamer à Direita */}
            <nav
              aria-label="Controles do jogo"
              className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2"
            >
              {viewMode === "hall" ? (
                <>
                  <button
                    type="button"
                    onClick={cycleCameraMode}
                    title="Trocar câmera [V]"
                    className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-surface/95 px-2.5 py-1.5 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden lg:inline">
                      {cameraMode === "third-person"
                        ? "3ª Pessoa"
                        : cameraMode === "first-person"
                          ? "1ª Pessoa"
                          : "Aérea"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleZeroG}
                    title="Alternar Gravidade Zero [G]"
                    className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold ${
                      zeroG
                        ? "bg-cosmos-cold text-cosmos-ink"
                        : "bg-cosmos-surface/95 text-cosmos-text hover:bg-cosmos-elevated"
                    }`}
                  >
                    <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden md:inline">Zero-G</span>
                  </button>
                </>
              ) : viewMode === "surface" ? (
                <>
                  <button
                    type="button"
                    onClick={cycleCameraMode}
                    title="Trocar câmera [V]"
                    className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-surface/95 px-2.5 py-1.5 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden lg:inline">
                      {cameraMode === "third-person"
                        ? "3ª Pessoa"
                        : cameraMode === "first-person"
                          ? "1ª Pessoa"
                          : "Aérea"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      cosmosSound.playScannerBeep();
                      setSurfaceDetailsOpen((prev) => !prev);
                    }}
                    title="Abrir ou fechar ficha científica [E]"
                    className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-gold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink"
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Detalhes [E]</span>
                  </button>
                </>
              ) : (
                !selectedDestinationId && (
                  <button
                    type="button"
                    onClick={() => {
                      cosmosSound.playUiClick();
                      setRocketFlightMode((prev) => !prev);
                    }}
                    title="Alternar entre Pilotar Foguete e Visão Geral [F]"
                    className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-display text-xs font-bold ${
                      rocketFlightMode
                        ? "bg-cosmos-ignition text-cosmos-ink"
                        : "bg-cosmos-gold text-cosmos-ink"
                    }`}
                  >
                    <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {rocketFlightMode
                        ? "Pilotando Foguete"
                        : "Pilotar Foguete"}
                    </span>
                  </button>
                )
              )}

              <button
                type="button"
                onClick={toggleSound}
                title="Som arcade [M]"
                aria-label={soundOn ? "Silenciar som" : "Ativar som"}
                className={`cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center ${
                  soundOn
                    ? "bg-cosmos-success text-cosmos-ink"
                    : "bg-cosmos-surface/95 text-cosmos-text"
                }`}
              >
                {soundOn ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setMapOpen((prev) => !prev);
                }}
                className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-surface/95 px-3 py-1.5 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
              >
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mapa</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  cosmosSound.playAstroVoiceBlip(0);
                  setCultureOpen(false);
                  setTerminalOpen(false);
                  setMapOpen(false);
                  setViewMode("hall");
                  setGuidedTourStep(0);
                }}
                title="Iniciar tour 3D guiado pelo Comandante Astro"
                className="cosmos-toon-btn hidden items-center gap-1.5 bg-cosmos-surface/95 px-2.5 py-1.5 font-display text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink xl:inline-flex"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tour 3D</span>
              </button>

              {viewMode === "solar" && (
                <button
                  type="button"
                  onClick={() => {
                    cosmosSound.playUiClick();
                    setRealScaleMode((p) => !p);
                    showToast(
                      !realScaleMode
                        ? "Escala real das distâncias orbitais (UA) ativada — planetas externos ficam bem longe!"
                        : "Escala ilustrativa compacta restaurada"
                    );
                  }}
                  aria-pressed={realScaleMode}
                  className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold ${
                    realScaleMode
                      ? "bg-cosmos-gold text-cosmos-ink"
                      : "bg-cosmos-surface/95 text-cosmos-text"
                  }`}
                  title="Alternar distâncias orbitais: ilustrativa x escala real em UA"
                >
                  <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{realScaleMode ? "Escala Real" : "Escala Visual"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setSquadOpen((p) => !p);
                }}
                className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold ${
                  squadStatus !== "off"
                    ? "bg-cosmos-success text-cosmos-ink"
                    : "bg-cosmos-surface/95 text-cosmos-text"
                }`}
                title="Esquadrão: voe e explore com amigos em tempo real"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Esquadrão
                  {squadPeers.length > 0 ? ` (${squadPeers.length + 1})` : ""}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setMapOpen(false);
                  setTerminalOpen(false);
                  setCultureOpen(false);
                  setAcademyOpen((prev) => !prev);
                }}
                className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold ${
                  academyOpen
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-success text-cosmos-ink hover:bg-cosmos-gold"
                }`}
                title="Abrir Academia Cosmos (Trilhas estilo Duolingo + Sala com Amigos estilo Kahoot!)"
              >
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Academia & Kahoot</span>
                <span className="hidden items-center gap-0.5 rounded-full border border-cosmos-ink bg-cosmos-cream px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-cosmos-ink md:inline-flex">
                  <Flame className="h-2.5 w-2.5 text-cosmos-ignition" />
                  {academyProgress.streakDays} · {academyProgress.xp} XP
                </span>
              </button>

              {alienActive && viewMode === "hall" && (
                <button
                  type="button"
                  onClick={handleSummonAlien}
                  className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-cream px-2.5 py-1.5 font-mono text-[11px] font-extrabold text-cosmos-ink hover:bg-cosmos-success"
                  title="Ir até o Visitante Alienígena Zorg na Praça Central"
                >
                  <Sparkles className="h-3.5 w-3.5 text-cosmos-success" />
                  <span className="hidden xl:inline">Sinal Zorg!</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setMapOpen(false);
                  setTerminalOpen(false);
                  setAcademyOpen(false);
                  setCultureOpen((prev) => !prev);
                }}
                className={`cosmos-toon-btn hidden items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-bold lg:inline-flex ${
                  cultureOpen
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-cold text-cosmos-ink hover:bg-cosmos-gold"
                }`}
                title="Abrir Biblioteca Cósmica, Filmes, Teorias & Enigmas DENTRO da nave"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cultura & Enigmas</span>
              </button>

              <button
                type="button"
                onClick={toggleLiteMode}
                className={`cosmos-toon-btn hidden px-2.5 py-1.5 font-display text-xs font-bold sm:inline-flex ${
                  liteMode || autoLiteTriggered
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-surface/95 text-cosmos-text"
                }`}
                title={`Perfil atual: ${performanceProfile.label}`}
              >
                Leve
              </button>

              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setSimpleModeOpen((prev) => !prev);
                }}
                className="cosmos-btn-glow px-3 py-1.5 text-xs"
              >
                Páginas
              </button>
            </nav>
          </div>

          {/* AVISO BRAVE / SOFTWARE WEBGL (detectado quando a GPU está desativada no Brave!) */}
          {softwareWebglRenderer && !braveTipDismissed && (
            <div className="pointer-events-auto mx-auto flex max-w-[780px] items-start gap-2.5 rounded-2xl border-2 border-cosmos-ink bg-cosmos-gold px-3.5 py-2 text-xs font-bold text-cosmos-ink shadow-ink-sm">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p className="leading-snug">
                Renderização por CPU detectada ({softwareWebglRenderer}). No{" "}
                <strong>Brave</strong>, ative{" "}
                <code className="rounded bg-cosmos-cream px-1 py-0.5 font-mono text-[10px]">
                  brave://settings/system
                </code>{" "}
                → <strong>Usar aceleração gráfica</strong> (ou desative Shields
                para localhost) para jogar a 144 FPS como no Chrome! Modo Leve
                ativado automaticamente.
              </p>
              <button
                type="button"
                onClick={() => setBraveTipDismissed(true)}
                aria-label="Dispensar aviso de desempenho"
                className="rounded-lg border border-cosmos-ink bg-cosmos-cream p-1 hover:bg-cosmos-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* MISSÃO DE CAMPO NA SUPERFÍCIE PLANETÁRIA (3 Amostras + Desafio de Conquista!) */}
          {viewMode === "surface" &&
            surfaceDestination &&
            activePlanetChallenge && (
              <div className="pointer-events-auto flex justify-start">
                <div className="cosmos-toon-panel flex flex-col gap-2 bg-cosmos-surface/95 p-3 sm:max-w-[340px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-success">
                      <FlaskConical className="h-3.5 w-3.5" />
                      Missão em {surfaceDestination.namePt} (
                      {collectedSurfaceSamples.size}/3)
                    </span>
                    {academyProgress.conqueredPlanets.includes(
                      surfaceDestination.id
                    ) && (
                      <span className="rounded-full border border-cosmos-ink bg-cosmos-gold px-2 py-0.5 font-mono text-[9px] font-extrabold text-cosmos-ink">
                        CONQUISTADO
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    {activePlanetChallenge.sampleLabels.map((lbl, idx) => {
                      const got = collectedSurfaceSamples.has(idx);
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
                    onClick={() => {
                      cosmosSound.playUiClick();
                      setPlanetChallengePicked(null);
                      setPlanetChallengeOpen(true);
                    }}
                    className={`cosmos-toon-btn mt-0.5 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-extrabold ${
                      collectedSurfaceSamples.size >= 3
                        ? "bg-cosmos-success text-cosmos-ink"
                        : "bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
                    }`}
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    {collectedSurfaceSamples.size >= 3
                      ? "Conquistar Planeta (+100 XP)!"
                      : "Abrir Desafio Científico Local"}
                  </button>
                </div>
              </div>
            )}

          {/* SELETOR DE SETORES DO UNIVERSO (sempre abaixo da barra superior, zero sobreposição!) */}
          {viewMode === "solar" && !mapOpen && !simpleModeOpen && (
            <div className="flex justify-center">
              <div
                role="tablist"
                aria-label="Setores do Universo 3D"
                className="cosmos-toon-panel pointer-events-auto flex flex-wrap items-center justify-center gap-1 px-1.5 py-1"
              >
                {(
                  [
                    "sistema-solar",
                    "exoplanetas",
                    "galaxias",
                  ] as CosmicSectorId[]
                ).map((sec) => {
                  const meta = SECTOR_JUMP_POINTS[sec];
                  const active = activeSpaceSector === sec;
                  return (
                    <button
                      key={sec}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => handleJumpToSector(sec)}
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
            </div>
          )}
        </header>
      )}

      {/* PAINEL DO ESQUADRÃO (MULTIPLAYER EM TEMPO REAL) */}
      {squadOpen && (
        <aside
          aria-label="Esquadrão Cosmos — multiplayer"
          className="cosmos-toon-panel fixed right-3 top-28 z-40 w-[calc(100%-1.5rem)] max-w-[320px] p-4 sm:right-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-cosmos-text">
              Esquadrão Cosmos
            </h3>
            <button
              type="button"
              onClick={() => setSquadOpen(false)}
              aria-label="Fechar painel do esquadrão"
              className="cosmos-toon-btn inline-flex h-6 w-6 items-center justify-center bg-cosmos-elevated text-cosmos-text"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-cosmos-text-muted">
            Entre com o mesmo código que seus amigos: vocês se veem na nave, nos
            planetas e voando pelo espaço.
          </p>
          {squadStatus === "off" ? (
            <div className="mt-3 space-y-2">
              <input
                value={squadName}
                onChange={(e) => setSquadName(e.target.value)}
                aria-label="Seu nome"
                placeholder="Seu nome"
                className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 text-xs text-cosmos-text"
              />
              <input
                value={squadCodeInput}
                onChange={(e) => setSquadCodeInput(e.target.value)}
                aria-label="Código da sala"
                placeholder="Código (ex: MARS-74)"
                className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 font-mono text-xs text-cosmos-text"
              />
              <button
                type="button"
                onClick={joinSquad}
                className="cosmos-btn-glow w-full px-3 py-2 text-xs"
              >
                Entrar no esquadrão
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <p className="font-mono text-[11px] font-bold text-cosmos-cold">
                {squadStatus === "connected"
                  ? "Online · tempo real"
                  : squadStatus === "connecting"
                    ? "Conectando..."
                    : "Modo local (mesmo navegador)"}{" "}
                · {squadPeers.length + 1} no esquadrão
              </p>
              <div className="max-h-28 space-y-1 overflow-y-auto rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-2 text-[11px]">
                {squadChat.length === 0 && (
                  <p className="text-cosmos-text-muted">
                    Nenhuma mensagem ainda.
                  </p>
                )}
                {squadChat.map((m) => (
                  <p key={m.id} className="text-cosmos-text">
                    <strong style={{ color: m.colorHex }}>
                      {m.senderName}:
                    </strong>{" "}
                    {m.text}
                  </p>
                ))}
              </div>
              <form
                className="flex gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  squadSessionRef.current?.sendChat(squadChatInput);
                  setSquadChatInput("");
                }}
              >
                <input
                  value={squadChatInput}
                  onChange={(e) => setSquadChatInput(e.target.value)}
                  aria-label="Mensagem"
                  placeholder="Mensagem"
                  className="min-w-0 flex-1 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-2.5 py-1 text-xs text-cosmos-text"
                />
                <button
                  type="submit"
                  className="cosmos-toon-btn bg-cosmos-gold px-3 text-xs font-bold text-cosmos-ink"
                >
                  Enviar
                </button>
              </form>
              <button
                type="button"
                onClick={leaveSquad}
                className="cosmos-toon-btn w-full bg-cosmos-elevated py-1.5 text-xs font-bold text-cosmos-text"
              >
                Sair do esquadrão
              </button>
            </div>
          )}
        </aside>
      )}

      {/* TOAST DE CONQUISTA / AÇÃO */}
      {toastMsg && (
        <div className="pointer-events-none fixed inset-x-0 top-28 z-40 flex justify-center px-4">
          <div className="cosmos-toon-chip inline-flex items-center gap-2 bg-cosmos-cream px-4 py-2 font-display text-sm font-bold text-cosmos-ink">
            <Sparkles
              className="h-4 w-4 text-cosmos-ignition"
              aria-hidden="true"
            />
            <span>{toastMsg}</span>
          </div>
        </div>
      )}

      {/* CARD HQ DE DESCOBERTA CIENTÍFICA (aparece ao ativar qualquer um dos 12 experimentos!) */}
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
              onClick={() => setActiveDiscovery(null)}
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

      {/* PROMPT FLUTUANTE DE INTERAÇÃO [E] + [P] POUSAR (Estilo Videogame!) */}
      {promptLabel && !terminalOpen && !mapOpen && !simpleModeOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-44 z-30 flex flex-wrap items-center justify-center gap-2.5 px-4 sm:bottom-24">
          {viewMode === "solar" && nearbyDestination?.canLandOnSurface && (
            <button
              type="button"
              onClick={() => handleLandOnDestination(nearbyDestination.id)}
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
            onClick={handleInteract}
            className="cosmos-toon-btn pointer-events-auto inline-flex items-center gap-2.5 bg-cosmos-gold px-5 py-2.5 font-display text-sm font-bold text-cosmos-ink sm:text-base"
          >
            <span className="rounded-tag border-2 border-cosmos-ink bg-cosmos-cream px-2 py-0.5 font-mono text-xs font-bold text-cosmos-ink">
              E
            </span>
            <span>{promptLabel}</span>
          </button>
        </div>
      )}

      {/* HUD INFERIOR (oculto durante o Tour 3D para deixar o palco limpo pro Comandante Astro!) */}
      {guidedTourStep === null && (
        <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 px-3 py-3 sm:px-5">
          {viewMode === "hall" ? (
            <>
              <div className="pointer-events-auto flex items-end gap-3">
                <ObservatoryRadarMinimap
                  arrowRef={radarArrowRef}
                  collectedStars={collectedStars}
                  onOpenMap={() => setMapOpen(true)}
                />
                <VirtualTouchJoystick
                  onChange={(x, y) => {
                    inputRef.current.joyX = x;
                    inputRef.current.joyY = y;
                  }}
                />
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
                {/* Botões Arcade Mobile (Pulo/Jetpack + Ação) */}
                <button
                  type="button"
                  onPointerDown={() => {
                    inputRef.current.jump = true;
                  }}
                  onPointerUp={() => {
                    inputRef.current.jump = false;
                  }}
                  onPointerLeave={() => {
                    inputRef.current.jump = false;
                  }}
                  className="cosmos-toon-btn bg-cosmos-cold px-3.5 py-2.5 font-display text-xs font-bold text-cosmos-ink sm:hidden"
                >
                  Jetpack
                </button>

                <button
                  type="button"
                  onClick={handleRequestWarp}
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
                <VirtualTouchJoystick
                  onChange={(x, y) => {
                    inputRef.current.joyX = x;
                    inputRef.current.joyY = y;
                  }}
                />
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
                    g) · Clique no solo/bandeira ou E p/ detalhes · L decolar
                  </span>
                </div>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={() => {
                    inputRef.current.jump = true;
                  }}
                  onPointerUp={() => {
                    inputRef.current.jump = false;
                  }}
                  onPointerLeave={() => {
                    inputRef.current.jump = false;
                  }}
                  className="cosmos-toon-btn bg-cosmos-cold px-3.5 py-2.5 font-display text-xs font-bold text-cosmos-ink sm:hidden"
                >
                  Pular
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cosmosSound.playScannerBeep();
                    setSurfaceDetailsOpen(true);
                  }}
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
              {/* Atalhos dos destinos do setor ativo (clique para focar/inspecionar e pousar!) */}
              <div className="cosmos-toon-panel flex max-w-full items-center gap-1 overflow-x-auto px-2 py-1.5">
                {sectorDestinations.map((dest) => {
                  const active = selectedDestinationId === dest.id;
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => {
                        cosmosSound.playUiClick();
                        setSelectedDestinationId(active ? null : dest.id);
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

              {/* Telemetria do Foguete ou Dica */}
              <div className="cosmos-toon-chip flex items-center gap-2.5 bg-cosmos-surface/95 px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-text">
                {rocketFlightMode && !selectedDestinationId ? (
                  <span>
                    WASD voar · Shift turbo · Espaço/C subir/descer · P pousar ·{" "}
                    <strong ref={speedTextRef} className="text-cosmos-gold">
                      0 km/s
                    </strong>
                  </span>
                ) : focusedDestination?.canLandOnSurface ? (
                  <span>Arraste para girar · P pousar · Esc volta</span>
                ) : (
                  <span>Arraste para girar · Esc volta</span>
                )}
                <span className="text-cosmos-cold">{fps} FPS</span>
              </div>
            </div>
          )}
        </footer>
      )}

      {/* FICHA CIENTÍFICA UNIFICADA (SISTEMA SOLAR + EXOPLANETAS + GALÁXIAS + SUPERFÍCIE!) */}
      {(viewMode === "solar" || viewMode === "surface") &&
        focusedDestination && (
          <aside
            aria-label={`Ficha científica de ${focusedDestination.namePt}`}
            className="cosmos-toon-panel fixed bottom-16 right-3 top-28 z-30 flex w-[calc(100%-1.5rem)] max-w-[400px] flex-col overflow-y-auto p-5 sm:right-5 sm:top-20"
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-3">
              <div>
                <span className="cosmos-toon-chip bg-cosmos-gold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
                  {focusedDestination.classificationLabel}
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-cosmos-text">
                  {focusedDestination.namePt}
                </h2>
                <p className="mt-0.5 font-mono text-[11px] font-bold text-cosmos-cold">
                  {focusedDestination.distanceLabel}
                  {focusedDestination.canLandOnSurface
                    ? ` · Gravidade ${focusedDestination.gravityRatio.toFixed(2).replace(".", ",")}g`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (viewMode === "surface") setSurfaceDetailsOpen(false);
                  else setSelectedDestinationId(null);
                }}
                className="cosmos-toon-btn bg-cosmos-elevated px-2.5 py-1 font-mono text-xs font-bold text-cosmos-text"
              >
                Esc
              </button>
            </div>

            {/* Ações Principais no Espaço: Pousar + Piloto Automático até o destino! */}
            {viewMode === "solar" && (
              <div className="mt-3.5 flex flex-col gap-2">
                <p className="rounded-xl border border-cosmos-ink bg-cosmos-bg/85 px-2.5 py-1.5 font-mono text-[10px] font-bold text-cosmos-cold">
                  Arraste para orbitar 360° ao redor · Scroll aproxima/afasta
                </p>
                {focusedDestination.canLandOnSurface && (
                  <button
                    type="button"
                    onClick={() =>
                      handleLandOnDestination(focusedDestination.id)
                    }
                    className="cosmos-btn-glow inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm"
                  >
                    <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Pousar em {focusedDestination.namePt}!{" "}
                      {focusedDestination.surfaceTheme.isGasDeck
                        ? "(Plataforma Orbital)"
                        : "[P]"}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    cosmosSound.playSectorWarp();
                    setSelectedDestinationId(null);
                    setRocketFlightMode(true);
                    setAutopilotTargetId(focusedDestination.id);
                    showToast(
                      `Piloto automático ativado: voando até ${focusedDestination.namePt}!`
                    );
                  }}
                  className="cosmos-toon-btn inline-flex w-full items-center justify-center gap-2 bg-cosmos-cold px-4 py-2 font-display text-xs font-bold text-cosmos-ink"
                >
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Voar de Space Shuttle até {focusedDestination.namePt}
                  </span>
                </button>
              </div>
            )}
            {viewMode === "surface" && (
              <button
                type="button"
                onClick={handleTakeOffFromSurface}
                className="cosmos-btn-glow mt-3.5 inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm"
              >
                <Rocket className="h-4 w-4" aria-hidden="true" />
                <span>Decolar Foguete de Volta ao Espaço [L]</span>
              </button>
            )}

            <p className="mt-3.5 text-sm leading-relaxed text-cosmos-text-muted">
              {focusedDestination.summary}
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-2.5">
              {focusedDestination.keyMetrics.map((m) => (
                <div
                  key={m.label}
                  className="cosmos-toon-chip bg-cosmos-elevated/90 p-2.5"
                >
                  <dt className="font-mono text-[10px] font-bold uppercase text-cosmos-text-muted">
                    {m.label}
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-bold text-cosmos-text">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>

            {moonMeta && (
              <div className="cosmos-toon-chip mt-4 bg-cosmos-elevated/90 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                    Satélite · Lua
                  </span>
                  <Link
                    href="/universo/lua"
                    className="font-mono text-[11px] font-bold text-cosmos-cold underline"
                  >
                    Ficha completa →
                  </Link>
                </div>
                <p className="mt-1 text-xs text-cosmos-text-muted">
                  {moonMeta.summary}
                </p>
              </div>
            )}

            <div className="mt-4 space-y-2.5">
              <h3 className="font-mono text-[11px] font-bold uppercase text-cosmos-gold">
                Fatos verificados NASA/JPL/ESA
              </h3>
              {focusedDestination.facts.map((fact) => (
                <div
                  key={fact.text}
                  className="cosmos-toon-chip bg-cosmos-bg/80 p-3 text-xs leading-relaxed text-cosmos-text"
                >
                  <p>{fact.text}</p>
                  <a
                    href={fact.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block font-mono text-[10px] font-bold text-cosmos-cold underline"
                  >
                    Fonte: {fact.sourceName} ↗
                  </a>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href={focusedDestination.encyclopediaHref}
                className="cosmos-toon-btn bg-cosmos-gold px-4 py-2 font-display text-xs font-bold text-cosmos-ink"
              >
                Abrir enciclopédia completa →
              </Link>
              <Link
                href="/universo/orrery"
                className="cosmos-toon-btn bg-cosmos-elevated px-3 py-2 font-display text-xs font-bold text-cosmos-text"
              >
                Ver em escala real (Orrery)
              </Link>
            </div>
          </aside>
        )}

      {/* TERMINAL DA ESTAÇÃO (REUSA 100% DOS DADOS REAIS NASA/SUPABASE) */}
      {terminalOpen && viewMode === "hall" && (
        <aside
          aria-label={`Terminal ${activeStationObj?.label ?? activeStation}`}
          className="cosmos-toon-panel fixed bottom-16 right-3 top-16 z-30 flex w-[calc(100%-1.5rem)] max-w-[440px] flex-col overflow-hidden sm:right-5"
        >
          <div className="flex items-center justify-between border-b-2 border-cosmos-ink bg-cosmos-elevated/80 px-4 py-3">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                Estação {String(activeStationObj?.index ?? 0).padStart(2, "0")}{" "}
                · {activeStationObj?.sector ?? "Observatório"}
              </p>
              <h2 className="font-display text-lg font-bold text-cosmos-text">
                {activeStationObj?.label ?? activeStation}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setTerminalOpen(false)}
              className="cosmos-toon-btn bg-cosmos-surface px-2.5 py-1 font-mono text-xs font-bold text-cosmos-text"
            >
              Fechar [Esc]
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <NaveStationTerminal
              stationId={activeStation}
              todayData={{
                loading: loadingLive,
                apod,
                asteroids,
                weather: spaceWeather,
                iss,
                launches,
              }}
              solarAlert={solarAlert}
              onWalkTo={(target) => {
                setTerminalOpen(false);
                if (target === "cupula") handleRequestWarp();
                else handleTeleportToStation(target);
              }}
              onQuizCelebrate={() => {
                setQuizCelebrationNonce((n) => n + 1);
                cosmosSound.playStarCollect();
              }}
            />
          </div>
        </aside>
      )}

      {/* MODAL MAPA DE TELEPORTE + MISSÃO DAS 10 ESTRELAS */}
      {mapOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mapa do Observatório e Estrelas Cósmicas"
          className="fixed inset-0 z-50 flex items-center justify-center bg-cosmos-ink/80 p-4 backdrop-blur-sm"
          onClick={() => setMapOpen(false)}
        >
          <div
            className="cosmos-toon-panel max-h-[88vh] w-full max-w-[780px] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-cosmos-ink pb-4">
              <div>
                <span className="cosmos-toon-chip bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
                  Teleporte Rápido · 4 Alas + Sistema Solar
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-cosmos-text">
                  Mapa do Observatório Estelar
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMapOpen(false)}
                className="cosmos-toon-btn bg-cosmos-elevated px-3 py-1.5 font-mono text-xs font-bold text-cosmos-text"
              >
                Fechar [Esc]
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {OBSERVATORY_STATIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleTeleportToStation(s.id)}
                  className="cosmos-toon-btn flex items-start justify-between gap-3 bg-cosmos-elevated/90 p-3.5 text-left hover:bg-cosmos-surface"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                      {s.code} · {WING_META[s.wing].badge}
                    </span>
                    <p className="font-display text-base font-bold text-cosmos-text">
                      {s.label}
                    </p>
                    <p className="mt-0.5 text-xs text-cosmos-text-muted">
                      {s.subtitle}
                    </p>
                  </div>
                  <Compass
                    className="mt-1 h-4 w-4 shrink-0 text-cosmos-cold"
                    aria-hidden="true"
                  />
                </button>
              ))}

              <div className="col-span-full grid gap-2 sm:grid-cols-3">
                {(
                  [
                    "sistema-solar",
                    "exoplanetas",
                    "galaxias",
                  ] as CosmicSectorId[]
                ).map((sec) => {
                  const meta = SECTOR_JUMP_POINTS[sec];
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        setMapOpen(false);
                        if (viewMode === "hall" && sec === "sistema-solar") {
                          handleRequestWarp();
                        } else {
                          handleJumpToSector(sec);
                        }
                      }}
                      className="cosmos-btn-glow flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs"
                    >
                      <span>
                        <span className="block font-display text-sm font-bold">
                          {meta.label}
                        </span>
                        <span className="font-mono text-[10px] opacity-85">
                          Voar de Foguete · {meta.badge}
                        </span>
                      </span>
                      <Rocket className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Checklist de Estrelas Colecionáveis */}
            <div className="mt-6 border-t-2 border-cosmos-ink pt-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-cosmos-gold">
                  ★ Missão de Exploração ({collectedStars.size}/
                  {COSMIC_STARS.length} Estrelas)
                </h3>
                <span className="font-mono text-xs text-cosmos-text-muted">
                  Use o Jetpack [Espaço] e o Foguete!
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {COSMIC_STARS.map((star) => {
                  const done = collectedStars.has(star.id);
                  return (
                    <div
                      key={star.id}
                      className={`cosmos-toon-chip flex items-center gap-2 px-3 py-2 text-xs ${
                        done
                          ? "bg-cosmos-gold text-cosmos-ink font-bold"
                          : "bg-cosmos-bg/85 text-cosmos-text-muted"
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 shrink-0 ${done ? "fill-current" : ""}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {star.wingLabel}: {star.title}
                      </span>
                    </div>
                  );
                })}
              </div>
              {/* Checklist dos Experimentos & Segredos da Nave (com teleporte!) */}
              <div className="mt-6 border-t-2 border-cosmos-ink pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-2 font-display text-lg font-bold text-cosmos-cold">
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Experimentos & Segredos ({discoveredToys.size}/
                      {OBSERVATORY_TOYS.length})
                    </span>
                  </h3>
                  <span className="font-mono text-xs text-cosmos-text-muted">
                    Clique para ir direto!
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {OBSERVATORY_TOYS.map((toy) => {
                    const done = discoveredToys.has(toy.id);
                    return (
                      <button
                        key={toy.id}
                        type="button"
                        onClick={() => {
                          cosmosSound.playUiClick();
                          setMapOpen(false);
                          setViewMode("hall");
                          setTeleportCommand({
                            x: toy.pos[0],
                            z:
                              toy.pos[1] > 0
                                ? toy.pos[1] - 1.8
                                : toy.pos[1] + 1.8,
                            yaw: toy.pos[1] > 0 ? Math.PI : 0,
                            nonce: Date.now(),
                          });
                          showToast(`Teleportado para ${toy.label}`);
                        }}
                        className={`cosmos-toon-chip flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-transform hover:-translate-y-0.5 ${
                          done
                            ? "bg-cosmos-cold text-cosmos-ink font-bold"
                            : "bg-cosmos-bg/85 text-cosmos-text"
                        }`}
                      >
                        <span className="truncate">
                          {toy.label} · {WING_META[toy.wing].badge}
                        </span>
                        <span className="shrink-0 font-mono text-[10px]">
                          {done ? "✓" : "Ir →"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONSOLE INTEGRADO DA ACADEMIA COSMOS (DUOLINGO + KAHOOT DENTRO DA NAVE 3D!) */}
      {academyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Academia Cosmos: Trilhas de Estudo e Sala com Amigos estilo Kahoot"
          className="fixed inset-0 z-50 flex items-center justify-center bg-cosmos-ink/82 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setAcademyOpen(false)}
        >
          <div
            className="cosmos-toon-panel max-h-[90vh] w-full max-w-[1040px] overflow-y-auto p-5 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <CosmosAcademyHub
              progress={academyProgress}
              onGainXp={(amount, trackId) =>
                handleGainAcademyXp(amount, trackId)
              }
              onClose={() => setAcademyOpen(false)}
              onJumpToSpace={() => {
                setAcademyOpen(false);
                if (viewMode === "hall") handleRequestWarp();
                else setViewMode("solar");
              }}
              onSummonAlien={handleSummonAlien}
            />
          </div>
        </div>
      )}

      {/* EASTER EGG SECRETO: MODAL DA MISSÃO DO VISITANTE ALIENÍGENA ZORG */}
      {alienModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Missão secreta de ${activeAlienMission.alienName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-cosmos-ink/80 p-4 backdrop-blur-sm"
          onClick={() => setAlienModalOpen(false)}
        >
          <div
            className="cosmos-toon-panel w-full max-w-[560px] p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-3">
              <div>
                <span className="cosmos-toon-chip bg-cosmos-success px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-ink">
                  Easter Egg Alienígena · +{activeAlienMission.xpReward} XP
                </span>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-cosmos-text">
                  {activeAlienMission.alienName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAlienModalOpen(false)}
                className="cosmos-toon-btn bg-cosmos-elevated px-2.5 py-1 font-mono text-xs font-bold text-cosmos-text"
              >
                Esc
              </button>
            </div>

            <p className="mt-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3 text-xs italic text-cosmos-cold">
              &ldquo;{activeAlienMission.greeting}&rdquo;
            </p>

            <p className="mt-3 font-display text-base font-bold text-cosmos-text">
              {activeAlienMission.riddle}
            </p>

            <div className="mt-3 space-y-2">
              {activeAlienMission.options.map((opt, idx) => {
                let cls =
                  "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated";
                if (alienAnswered) {
                  if (idx === activeAlienMission.correctIndex) {
                    cls = "bg-cosmos-success text-cosmos-ink font-extrabold";
                  } else if (idx === alienPickedOption) {
                    cls = "bg-cosmos-ignition text-cosmos-ink";
                  } else {
                    cls = "bg-cosmos-bg/60 text-cosmos-text-muted";
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={alienAnswered}
                    onClick={() => handleAnswerAlienMission(idx)}
                    className={`cosmos-toon-btn w-full px-3.5 py-2.5 text-left text-xs font-bold ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {alienAnswered && (
              <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3.5">
                <p className="font-mono text-xs font-extrabold uppercase text-cosmos-gold">
                  {alienWon
                    ? `Transmissão decodificada! +${activeAlienMission.xpReward} XP!`
                    : "Ops! Zorg mandou a resposta certa:"}
                </p>
                <p className="mt-1 text-xs text-cosmos-text">
                  {activeAlienMission.rewardText}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAlienMissionIdx((i) => i + 1);
                      setAlienPickedOption(null);
                    }}
                    className="cosmos-toon-btn bg-cosmos-gold px-4 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink"
                  >
                    Próximo Enigma do Zorg
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlienModalOpen(false)}
                    className="cosmos-toon-btn bg-cosmos-surface px-4 py-1.5 font-mono text-xs font-bold text-cosmos-text"
                  >
                    Voltar à Nave
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* DESAFIO DE CONQUISTA NA SUPERFÍCIE PLANETÁRIA */}
      {planetChallengeOpen && surfaceDestination && activePlanetChallenge && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Desafio de conquista de ${surfaceDestination.namePt}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-cosmos-ink/80 p-4 backdrop-blur-sm"
          onClick={() => setPlanetChallengeOpen(false)}
        >
          <div
            className="cosmos-toon-panel w-full max-w-[540px] p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-3">
              <div>
                <span className="cosmos-toon-chip bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-ink">
                  Conquista de Campo · {surfaceDestination.namePt} (+100 XP)
                </span>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-cosmos-text">
                  Amostras coletadas: {collectedSurfaceSamples.size}/3
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPlanetChallengeOpen(false)}
                className="cosmos-toon-btn bg-cosmos-elevated px-2.5 py-1 font-mono text-xs font-bold text-cosmos-text"
              >
                Esc
              </button>
            </div>

            <p className="mt-3 font-display text-base font-bold text-cosmos-text">
              {activePlanetChallenge.question}
            </p>

            <div className="mt-3 space-y-2">
              {activePlanetChallenge.options.map((opt, idx) => {
                let cls =
                  "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated";
                if (planetChallengeAnswered) {
                  if (idx === activePlanetChallenge.correctIndex) {
                    cls = "bg-cosmos-success text-cosmos-ink font-extrabold";
                  } else if (idx === planetChallengePicked) {
                    cls = "bg-cosmos-ignition text-cosmos-ink";
                  } else {
                    cls = "bg-cosmos-bg/60 text-cosmos-text-muted";
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={planetChallengeAnswered}
                    onClick={() => handleAnswerPlanetChallenge(idx)}
                    className={`cosmos-toon-btn w-full px-3.5 py-2.5 text-left text-xs font-bold ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {planetChallengeAnswered && (
              <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3.5">
                <p className="font-mono text-xs font-extrabold uppercase text-cosmos-success">
                  {planetChallengeWon
                    ? `${surfaceDestination.namePt} conquistado! +100 XP!`
                    : "Quase lá — tente novamente!"}
                </p>
                <p className="mt-1 text-xs text-cosmos-text">
                  {activePlanetChallenge.factReward}
                </p>
                <button
                  type="button"
                  onClick={() => setPlanetChallengeOpen(false)}
                  className="cosmos-toon-btn mt-3 bg-cosmos-gold px-4 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink"
                >
                  Continuar Exploração
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CONSOLE INTEGRADO DE CULTURA CÓSMICA, TEORIAS & ENIGMAS (SEM SAIR DA NAVE 3D!) */}
      {cultureOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Console da Biblioteca Cósmica, Teorias e Enigmas"
          className="fixed inset-0 z-50 flex items-center justify-center bg-cosmos-ink/82 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setCultureOpen(false)}
        >
          <div
            className="cosmos-toon-panel max-h-[90vh] w-full max-w-[1040px] overflow-y-auto p-5 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <CosmicCultureHub
              embedded
              onCloseEmbedded={() => setCultureOpen(false)}
              onJumpToSpace={() => {
                setCultureOpen(false);
                if (viewMode === "hall") handleRequestWarp();
                else setViewMode("solar");
              }}
            />
          </div>
        </div>
      )}

      {/* APRESENTAÇÃO 3D VIVA DO COMANDANTE ASTRO GUIANDO PELA NAVE! */}
      {guidedTourStep !== null && (
        <CosmosWelcomeIntro
          step={guidedTourStep}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          onStepChange={setGuidedTourStep}
          onFinish={handleDismissWelcome}
          onJumpToSpace={() => {
            handleDismissWelcome();
            handleRequestWarp();
          }}
          onOpenCultureInShip={() => {
            handleDismissWelcome();
            setCultureOpen(true);
          }}
        />
      )}

      {/* MODAL MODO PÁGINAS CLÁSSICAS */}
      {simpleModeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navegação por páginas diretas"
          className="fixed inset-0 z-50 flex items-center justify-center bg-cosmos-ink/80 p-4 backdrop-blur-sm"
          onClick={() => setSimpleModeOpen(false)}
        >
          <div
            className="cosmos-toon-panel max-h-[86vh] w-full max-w-[680px] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-cosmos-ink pb-4">
              <h2 className="font-display text-2xl font-bold text-cosmos-text">
                Todas as páginas do Cosmos
              </h2>
              <button
                type="button"
                onClick={() => setSimpleModeOpen(false)}
                className="cosmos-toon-btn bg-cosmos-elevated px-3 py-1.5 font-mono text-xs font-bold text-cosmos-text"
              >
                Fechar [Esc]
              </button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {SIMPLE_MODE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSimpleModeOpen(false)}
                  className="cosmos-toon-btn bg-cosmos-elevated/90 p-4 hover:bg-cosmos-surface"
                >
                  <p className="font-display text-base font-bold text-cosmos-text">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs text-cosmos-text-muted">
                    {item.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
