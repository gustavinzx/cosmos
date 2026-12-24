"use client";

import { Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  GameInputState,
  GameViewMode,
  PlayerHudTelemetry,
  RocketJumpCommand,
  TeleportCommand,
} from "@/components/game/CosmosGameScene";
import { RocketExpeditionOverlay } from "@/components/expeditions/RocketExpeditionOverlay";
import { CosmosWelcomeIntro } from "@/components/game/CosmosWelcomeIntro";
import { DestinationInspectorDrawer } from "@/components/game/hub/DestinationInspectorDrawer";
import { GameBottomHud } from "@/components/game/hub/GameBottomHud";
import { GameMapModal } from "@/components/game/hub/GameMapModal";
import {
  GameOverlaysModals,
  SquadPanel,
  WebglFallbackView,
} from "@/components/game/hub/GameOverlaysModals";
import { GameSettingsModal } from "@/components/game/hub/GameSettingsModal";
import { GameTopHud } from "@/components/game/hub/GameTopHud";
import {
  TelescopeAlbumModal,
  type TelescopePhoto,
} from "@/components/game/hub/TelescopeAlbumModal";
import { useCosmosEasterEggs } from "@/components/game/hub/useCosmosEasterEggs";
import {
  DEFAULT_ACADEMY_PROGRESS,
  useCosmosExhibitsAndAcademy,
} from "@/components/game/hub/useCosmosExhibitsAndAcademy";
import { useCosmosKeyboard } from "@/components/game/hub/useCosmosKeyboard";
import { useCosmosLiveTelemetry } from "@/components/game/hub/useCosmosLiveTelemetry";
import { useCosmosSquad } from "@/components/game/hub/useCosmosSquad";
import { NaveStationTerminal } from "@/components/nave/NaveStationTerminal";
import { useShipPanel } from "@/components/nave/ShipPanelProvider";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import {
  mapLiveTelemetryToLiveSpaceInput,
  parseExpeditionQueryParam,
} from "@/lib/expeditions/engine";
import {
  detectBrowserPerformanceProfile,
  type PerformanceProfile,
} from "@/lib/game/performance-profile";
import {
  formatRocketTelemetry,
  ROCKET_THROTTLE_TIERS,
} from "@/lib/game/rocket-telemetry";
import type { SceneObjectMeta } from "@/lib/game/scene-inspector";
import {
  formatProbeLightTime,
  type NasaSpaceProbeSpec,
} from "@/lib/game/space-probes";
import {
  getDefaultOrreryIsoDate,
  parseSolarModeParam,
  type UnifiedSolarMode,
} from "@/lib/game/solar-modes";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  ALL_COSMIC_DESTINATIONS,
  GALAXY_DESTINATIONS,
  getCosmicDestinationById,
  SECTOR_JUMP_POINTS,
  type CosmicDestinationSpec,
  type CosmicSectorId,
} from "@/lib/game/universe-destinations";
import { buildWorldCosmicDestination } from "@/lib/worlds";
import {
  COSMIC_STARS,
  OBSERVATORY_STATIONS,
  WING_META,
  worldToRadarSvg,
  type GameCameraMode,
  type GameWingId,
  type NearbyInteractable,
} from "@/lib/game/world-layout";
import {
  getCupolaMoonMetadata,
  getStationById,
  type NaveStationId,
  type NaveViewMode,
} from "@/lib/nave/ship-graph";
import { STATION_PREVIEWS } from "@/lib/nave/station-previews";
import {
  ACADEMY_STORAGE_KEY,
  ALIEN_EASTER_EGG_MISSIONS,
  getPlanetFieldChallenge,
  type CosmosAcademyProgress,
} from "@/lib/study/cosmos-academy";

const CosmosGameScene = dynamic(
  () =>
    import("@/components/game/CosmosGameScene").then((m) => m.CosmosGameScene),
  { ssr: false }
);

const STARS_STORAGE_KEY = "cosmos:stars-v5";
const WELCOME_STORAGE_KEY = "cosmos:welcome-seen-v1";
const ALBUM_STORAGE_KEY = "cosmos:telescope-album-v1";
let nextShipMountSeq = 0;

interface CosmosGameHubProps {
  initialView?: NaveViewMode;
  initialStation?: NaveStationId;
}

export function CosmosGameHub({
  initialView = "hall",
  initialStation = "ponte",
}: CosmosGameHubProps) {
  const router = useRouter();
  const { isPanelOpen } = useShipPanel();
  const { liteMode, toggleLiteMode, reducedMotion } = useObservatory();
  const [shipMountId, setShipMountId] = useState("ship-init");
  useEffect(() => {
    const seq = ++nextShipMountSeq;
    const rafId = window.requestAnimationFrame(() => {
      setShipMountId(`ship-${seq}`);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);
  const [viewMode, setViewMode] = useState<GameViewMode>(initialView);
  const [solarMode, setSolarMode] = useState<UnifiedSolarMode>(
    initialView === "solar" ? "foguete" : "foguete"
  );
  const [orreryDateIso, setOrreryDateIso] = useState<string>("2026-01-01");
  const [rocketFlightMode, setRocketFlightMode] = useState(
    initialView === "solar"
  );
  const [cameraMode, setCameraMode] = useState<GameCameraMode>("third-person");
  const [selectedDestinationId, setSelectedDestinationId] = useState<
    string | null
  >(null);
  const [activeSpaceSector, setActiveSpaceSector] =
    useState<CosmicSectorId>("sistema-solar");
  const [surfaceDestination, setSurfaceDestination] =
    useState<CosmicDestinationSpec | null>(null);
  const [surfaceDetailsOpen, setSurfaceDetailsOpen] = useState(false);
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [expeditionOpen, setExpeditionOpen] = useState(false);
  const [activeExpeditionId, setActiveExpeditionId] = useState("terra-lua");
  const [rocketCockpitView, setRocketCockpitView] = useState(true);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [throttleTier, setThrottleTier] = useState(1);
  const [galaxyTourIndex, setGalaxyTourIndex] = useState<number | null>(null);
  const [telescopePhotos, setTelescopePhotos] = useState<TelescopePhoto[]>([]);
  const [controlsHintVisible, setControlsHintVisible] = useState(true);
  const [cultureOpen, setCultureOpen] = useState(false);
  const [academyOpen, setAcademyOpen] = useState(false);
  const [realScaleMode, setRealScaleMode] = useState(false);
  const [softwareWebglRenderer, setSoftwareWebglRenderer] = useState<
    string | null
  >(null);
  const [braveTipDismissed, setBraveTipDismissed] = useState(false);
  const [alienActive, setAlienActive] = useState(false);
  const [nearAlien, setNearAlien] = useState(false);
  const [alienModalOpen, setAlienModalOpen] = useState(false);
  const [alienMissionIdx, setAlienMissionIdx] = useState(0);
  const [alienPickedOption, setAlienPickedOption] = useState<number | null>(
    null
  );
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
  const [soundOn, setSoundOn] = useState(false);
  const [inspectorEnabled, setInspectorEnabled] = useState(false);
  const [inspectorHover, setInspectorHover] = useState<SceneObjectMeta | null>(
    null
  );
  const [emoteCommand, setEmoteCommand] = useState<{
    kind: "wave" | "celebrate" | "interact";
    nonce: number;
  } | null>(null);
  const [quizCelebrationNonce, setQuizCelebrationNonce] = useState(0);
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
  const [collectedStars, setCollectedStars] = useState<Set<string>>(
    () => new Set()
  );
  const [performanceProfile, setPerformanceProfile] =
    useState<PerformanceProfile>(() =>
      detectBrowserPerformanceProfile(liteMode, reducedMotion)
    );

  const viewModeRef = useRef<GameViewMode>(viewMode);
  const lowFpsStreakRef = useRef(0);
  const orreryDateHydratedRef = useRef(false);
  const radarArrowRef = useRef<SVGGElement | null>(null);
  const speedTextRef = useRef<HTMLElement | null>(null);
  const throttleTierRef = useRef(1);
  const snapshotTriggerRef = useRef<(() => string | null) | null>(null);
  const lastWingRef = useRef<GameWingId>("central");
  const lastSectorRef = useRef<CosmicSectorId>("sistema-solar");
  const toastTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const hintInteractedRef = useRef(false);
  const surfaceTakeOffAtRef = useRef(0);
  const markerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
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
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    pointerType: string;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: number;
  }>({
    active: false,
    pointerId: null,
    pointerType: "mouse",
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });

  const scheduleHideControlsHint = useCallback((delayMs: number) => {
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setControlsHintVisible(false);
    }, delayMs);
  }, []);

  const handleUserMoveHint = useCallback(() => {
    if (hintInteractedRef.current) return;
    hintInteractedRef.current = true;
    scheduleHideControlsHint(2000);
  }, [scheduleHideControlsHint]);

  const toggleControlsHint = useCallback(() => {
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    setControlsHintVisible((prev) => !prev);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const live = useCosmosLiveTelemetry();
  const squad = useCosmosSquad(showToast);
  const exhibits = useCosmosExhibitsAndAcademy({
    showToast,
    solarAlert: live.solarAlert,
  });

  const { setAcademyProgress, handleGainAcademyXp } = exhibits;
  const easterEggs = useCosmosEasterEggs(showToast, (xp) =>
    handleGainAcademyXp(xp)
  );

  useEffect(() => {
    throttleTierRef.current = throttleTier;
  }, [throttleTier]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    if (guidedTourStep !== null) return;
    hintInteractedRef.current = false;
    const rafId = window.requestAnimationFrame(() => {
      setControlsHintVisible(true);
      scheduleHideControlsHint(7000);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, [viewMode, guidedTourStep, scheduleHideControlsHint]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!isPanelOpen) return;
    const rafId = window.requestAnimationFrame(() => {
      setTerminalOpen(false);
      setMapOpen(false);
      setSimpleModeOpen(false);
      setSettingsOpen(false);
      setAcademyOpen(false);
      setCultureOpen(false);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isPanelOpen]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setPerformanceProfile(
        detectBrowserPerformanceProfile(
          liteMode || autoLiteTriggered,
          reducedMotion
        )
      );
      if (!orreryDateHydratedRef.current) {
        orreryDateHydratedRef.current = true;
        setOrreryDateIso(getDefaultOrreryIsoDate());
        setSoundOn(cosmosSound.isEnabled());
        const initParams = new URLSearchParams(window.location.search);
        if (initParams.get("inspector") === "1") {
          setInspectorEnabled(true);
        }
      }
      if (initialView === "solar") {
        const params = new URLSearchParams(window.location.search);
        const mode = parseSolarModeParam(params.get("modo"));
        const expParam = parseExpeditionQueryParam(params.get("expedicao"));
        if (expParam) {
          setSolarMode("foguete");
          setRocketFlightMode(true);
          setActiveExpeditionId(expParam);
          setExpeditionOpen(true);
          setRocketCockpitView(true);
        } else {
          setSolarMode(mode);
          setRocketFlightMode(mode === "foguete");
        }
      }
      try {
        const saved = window.localStorage.getItem(STARS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed))
            setCollectedStars(
              new Set(parsed.filter((s) => typeof s === "string"))
            );
        }
        const seenWelcome = window.localStorage.getItem(WELCOME_STORAGE_KEY);
        if (initialView === "hall" && !seenWelcome) setGuidedTourStep(0);
        const savedAlbum = window.localStorage.getItem(ALBUM_STORAGE_KEY);
        if (savedAlbum) {
          const parsedAlbum = JSON.parse(savedAlbum) as TelescopePhoto[];
          if (Array.isArray(parsedAlbum)) {
            setTelescopePhotos(parsedAlbum.slice(0, 12));
          }
        }
        const savedAcademy = window.localStorage.getItem(ACADEMY_STORAGE_KEY);
        if (savedAcademy) {
          const p = JSON.parse(savedAcademy) as Partial<CosmosAcademyProgress>;
          if (p && typeof p.xp === "number") {
            setAcademyProgress({
              ...DEFAULT_ACADEMY_PROGRESS,
              ...p,
              completedTracks: Array.isArray(p.completedTracks)
                ? p.completedTracks
                : [],
              conqueredPlanets: Array.isArray(p.conqueredPlanets)
                ? p.conqueredPlanets
                : [],
              alienMissionsDone: Array.isArray(p.alienMissionsDone)
                ? p.alienMissionsDone
                : [],
            });
          }
        }
      } catch {
        // ignora storage bloqueado
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [
    initialView,
    liteMode,
    autoLiteTriggered,
    reducedMotion,
    setAcademyProgress,
  ]);

  useEffect(() => {
    if (typeof window === "undefined" || initialView !== "hall") return;
    const req = new URLSearchParams(window.location.search).get(
      "estacao"
    ) as NaveStationId | null;
    const found = req ? OBSERVATORY_STATIONS.find((s) => s.id === req) : null;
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

  useEffect(() => {
    if (viewMode !== "hall" || guidedTourStep !== null || alienActive) return;
    const timer = window.setTimeout(() => {
      setAlienActive(true);
      cosmosSound.playSpaceArpeggio();
      showToast("Sinal Alienígena na Praça Central! Visite o Visitante Zorg!");
    }, 16000);
    return () => window.clearTimeout(timer);
  }, [viewMode, guidedTourStep, alienActive, showToast]);

  const handleToggleLiteMode = useCallback(() => {
    cosmosSound.playUiClick();
    if (autoLiteTriggered) {
      setAutoLiteTriggered(false);
      if (liteMode) toggleLiteMode();
      showToast("Modo Leve automático desligado");
      return;
    }
    toggleLiteMode();
  }, [autoLiteTriggered, liteMode, toggleLiteMode, showToast]);

  const handleToggleInspector = useCallback(() => {
    cosmosSound.playUiClick();
    setInspectorEnabled((prev) => {
      const next = !prev;
      if (!next) setInspectorHover(null);
      showToast(
        next
          ? "Inspetor de cena 3D ativo (passe o mouse nos objetos)"
          : "Inspetor de cena 3D fechado"
      );
      return next;
    });
  }, [showToast]);

  const handleTriggerEmote = useCallback(
    (kind: "wave" | "celebrate" | "interact") => {
      setEmoteCommand({ kind, nonce: Date.now() });
      if (kind === "wave") {
        cosmosSound.playEmoteWave();
        showToast("Astro: acenando!");
      } else if (kind === "celebrate") {
        cosmosSound.playSpaceArpeggio();
        showToast("Astro: comemorando!");
      }
    },
    [showToast]
  );

  const handleInspectorHover = useCallback((meta: SceneObjectMeta | null) => {
    setInspectorHover(meta);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      cosmosSound.setEnabled(next);
      if (next) cosmosSound.playUiClick();
      showToast(next ? "Áudio espacial ativado" : "Áudio silenciado");
      return next;
    });
  }, [showToast]);

  const handleSelectSolarMode = useCallback(
    (mode: UnifiedSolarMode) => {
      cosmosSound.playUiClick();
      setSolarMode(mode);
      setSelectedDestinationId(null);
      setAutopilotTargetId(null);
      setRocketFlightMode(mode === "foguete");
      if (mode === "orrery") {
        showToast("Modo Orrery ativo — posições aproximadas NASA/JPL");
      } else if (mode === "orbital") {
        showToast("Visão Orbital panorâmica — arraste para girar");
      } else {
        showToast("Voo de Foguete ativo — WASD + Shift");
      }
    },
    [showToast]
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
          `★ ${meta?.title ?? "Estrela"} coletada (${next.size}/${COSMIC_STARS.length})`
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

  const handleSummonAlien = useCallback(() => {
    setAlienActive(true);
    setViewMode("hall");
    setTeleportCommand({ x: -4.6, z: -0.4, yaw: 0, nonce: Date.now() });
    cosmosSound.playSpaceArpeggio();
    showToast("Visitante Zorg na Praça Central! Clique ou aperte E");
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
        easterEggs.triggerEasterEgg("zorg-visitor");
        showToast(
          `Missão de ${mission.alienName} concluída (+${mission.xpReward} XP)`
        );
      } else {
        cosmosSound.playSolarAlert();
      }
    },
    [
      alienPickedOption,
      alienMissionIdx,
      handleGainAcademyXp,
      easterEggs,
      showToast,
    ]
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
        showToast(
          next.size >= 3
            ? `3/3 Amostras coletadas (${label}). Desafio desbloqueado`
            : `Amostra ${next.size}/3: ${label} (+30 XP)`
        );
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
          `${surfaceDestination?.namePt ?? "Planeta"} conquistado (+100 XP)`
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

  const handleTelemetrySample = useCallback(
    (t: PlayerHudTelemetry) => {
      squad.sendPose({
        viewMode: viewModeRef.current,
        x: t.x,
        y: t.y,
        z: t.z,
        yaw: t.yaw,
        speed: t.rocketSpeed,
      });
      if (radarArrowRef.current) {
        const px = worldToRadarSvg(t.x);
        const pz = worldToRadarSvg(t.z);
        const rotDeg = (-t.yaw * 180) / Math.PI;
        radarArrowRef.current.setAttribute(
          "transform",
          `translate(${px.toFixed(1)}, ${pz.toFixed(1)}) rotate(${rotDeg.toFixed(1)})`
        );
      }
      if (speedTextRef.current) {
        const tel = formatRocketTelemetry(
          t.rocketSpeed,
          throttleTierRef.current
        );
        speedTextRef.current.textContent = tel.isSimulated
          ? `${tel.speedKmSLabel} · ${tel.lightSpeedPctLabel} (sim.)`
          : `${tel.speedKmSLabel} · ${tel.lightSpeedPctLabel}`;
      }
      if (t.wing !== lastWingRef.current) {
        lastWingRef.current = t.wing;
        setCurrentWing(t.wing);
      }
      if (t.sector !== lastSectorRef.current) {
        lastSectorRef.current = t.sector;
        setCurrentSpaceSector(t.sector);
      }
    },
    [squad]
  );

  const handleFpsSample = useCallback(
    (sample: number) => {
      setFps(sample);
      if (sample > 0 && sample < 28 && !liteMode && !autoLiteTriggered) {
        lowFpsStreakRef.current += 1;
        if (lowFpsStreakRef.current >= 2) {
          setAutoLiteTriggered(true);
          showToast("Modo Leve ativado automaticamente");
        }
      } else if (sample >= 32) {
        lowFpsStreakRef.current = 0;
      }
    },
    [liteMode, autoLiteTriggered, showToast]
  );

  const handleRequestWarp = useCallback(() => {
    if (viewMode !== "hall") return;
    setTerminalOpen(false);
    setMapOpen(false);
    exhibits.setActiveDiscovery(null);
    cosmosSound.playWarpLaunch();
    setViewMode("warp");
  }, [viewMode, exhibits]);

  const handleWarpComplete = useCallback(() => {
    setWarpProgress(0);
    setActiveSpaceSector("sistema-solar");
    setViewMode("solar");
    setSolarMode("foguete");
    setRocketFlightMode(true);
  }, []);

  const handleJumpToSector = useCallback(
    (sector: CosmicSectorId) => {
      const target = SECTOR_JUMP_POINTS[sector];
      cosmosSound.playSectorWarp();
      setSelectedDestinationId(null);
      setSurfaceDetailsOpen(false);
      setActiveSpaceSector(sector);
      setViewMode("solar");
      setSolarMode("foguete");
      setRocketFlightMode(true);
      setRocketJumpCommand({
        pos: target.pos,
        yaw: target.yaw,
        nonce: Date.now(),
      });
      showToast(`Setor: ${target.label} (${target.badge})`);
    },
    [showToast]
  );

  const handleLandOnDestination = useCallback(
    (destId: string) => {
      const dest =
        getCosmicDestinationById(destId) ?? buildWorldCosmicDestination(destId);
      if (!dest) return;
      if (!dest.canLandOnSurface) {
        cosmosSound.playUiClick();
        setSelectedDestinationId(dest.id);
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
      showToast(`Pouso em ${dest.namePt} — colete as 3 amostras`);
    },
    [showToast]
  );

  const handleTakeOffFromSurface = useCallback(() => {
    surfaceTakeOffAtRef.current = performance.now();
    cosmosSound.playTakeoffBlast();
    setSurfaceDetailsOpen(false);
    setViewMode("solar");
    setSolarMode("foguete");
    setRocketFlightMode(true);
  }, []);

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
      showToast(`Estação: ${target.label}`);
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
    if (nearby.kind === "warp") handleRequestWarp();
    else if (nearby.kind === "toy") exhibits.handleActivateToy(nearby.toy.id);
    else if (nearby.kind === "station") {
      cosmosSound.playUiClick();
      setEmoteCommand({ kind: "interact", nonce: Date.now() });
      if (nearby.station.id === "ponte") {
        setActiveStation("ponte");
        setTerminalOpen(true);
      } else if (nearby.station.id === "orrery") {
        setViewMode("solar");
        setSolarMode("orrery");
        setRocketFlightMode(false);
      } else {
        router.push(nearby.station.route);
      }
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
    exhibits,
    router,
  ]);

  const cycleCameraMode = useCallback(() => {
    cosmosSound.playUiClick();
    setCameraMode((prev) =>
      prev === "third-person"
        ? "first-person"
        : prev === "first-person"
          ? "top-down"
          : "third-person"
    );
  }, []);

  const consumePointerDeltas = useCallback(() => {
    const out = {
      dragYaw: inputRef.current.dragYawDelta,
      dragPitch: inputRef.current.dragPitchDelta,
      wheelZoom: inputRef.current.wheelZoomDelta,
    };
    inputRef.current.dragYawDelta = 0;
    inputRef.current.dragPitchDelta = 0;
    inputRef.current.wheelZoomDelta = 0;
    return out;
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
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    },
    []
  );

  useCosmosKeyboard({
    inputRef,
    viewMode,
    guidedTourStep,
    alienModalOpen,
    planetChallengeOpen,
    academyOpen,
    cultureOpen,
    simpleModeOpen,
    settingsOpen,
    expeditionOpen,
    albumOpen,
    mapOpen,
    terminalOpen,
    externalPanelOpen: isPanelOpen,
    surfaceDetailsOpen,
    selectedDestinationId,
    nearbyDestinationId,
    autopilotTargetId,
    setAlienModalOpen,
    setPlanetChallengeOpen,
    setAcademyOpen,
    setCultureOpen,
    setSimpleModeOpen,
    setSettingsOpen,
    setExpeditionOpen,
    setAlbumOpen,
    setMapOpen,
    setTerminalOpen,
    setSurfaceDetailsOpen,
    setSelectedDestinationId,
    setAutopilotTargetId,
    setRocketFlightMode: (updater) =>
      setRocketFlightMode((prev) => {
        const next = updater(prev);
        setSolarMode(next ? "foguete" : "orbital");
        return next;
      }),
    handleInteract,
    handleLandOnDestination,
    handleTakeOffFromSurface,
    handleReturnToShip,
    cycleCameraMode,
    handleToggleZeroG: exhibits.handleToggleZeroG,
    toggleSound,
    toggleControlsHint,
    onToggleInspector: handleToggleInspector,
    onTriggerEmote: handleTriggerEmote,
    onUserMoveHint: handleUserMoveHint,
    onSelectThrottle: (tier) => {
      setThrottleTier(tier);
      cosmosSound.playUiClick();
      showToast(`Manete: ${ROCKET_THROTTLE_TIERS[tier]?.label ?? "1×"}`);
    },
  });

  const focusedDestination = useMemo(() => {
    if (viewMode === "surface")
      return surfaceDetailsOpen ? surfaceDestination : null;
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
  const activeAlienMission =
    ALIEN_EASTER_EGG_MISSIONS[
      alienMissionIdx % ALIEN_EASTER_EGG_MISSIONS.length
    ];

  const promptLabel = useMemo(() => {
    if (viewMode === "surface") return null;
    if (viewMode === "solar")
      return nearbyDestination && !selectedDestinationId
        ? `Ver detalhes de ${nearbyDestination.namePt}`
        : null;
    if (nearAlien && alienActive)
      return "Falar com o Visitante Zorg (Missão Secreta!)";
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

  const expeditionLiveInput = useMemo(
    () => mapLiveTelemetryToLiveSpaceInput(live.spaceWeather, live.asteroids),
    [live.spaceWeather, live.asteroids]
  );

  const handleToggleExpeditionOverlay = useCallback(() => {
    cosmosSound.playUiClick();
    setMapOpen(false);
    setSettingsOpen(false);
    setSimpleModeOpen(false);
    setSelectedDestinationId(null);
    setExpeditionOpen((prev) => {
      const next = !prev;
      if (next) {
        setViewMode("solar");
        setSolarMode("foguete");
        setRocketFlightMode(true);
      }
      return next;
    });
  }, []);

  const handleOpenDeepSpaceMap = useCallback(
    (nodeId?: string, autoJump = true) => {
      cosmosSound.playSectorWarp();
      setExpeditionOpen(false);
      setMapOpen(false);
      setSettingsOpen(false);
      setSimpleModeOpen(false);
      const url = nodeId
        ? `/mapa-universo?destino=${encodeURIComponent(nodeId)}${autoJump ? "&salto=1" : ""}`
        : "/mapa-universo";
      router.push(url);
    },
    [router]
  );

  const handleNextGalaxyInTour = useCallback(() => {
    if (galaxyTourIndex === null) return;
    const nextIdx = (galaxyTourIndex + 1) % GALAXY_DESTINATIONS.length;
    const nextGal = GALAXY_DESTINATIONS[nextIdx];
    if (!nextGal) return;
    cosmosSound.playSectorWarp();
    setSelectedDestinationId(null);
    setSolarMode("foguete");
    setRocketFlightMode(true);
    setThrottleTier(4);
    setActiveSpaceSector("galaxias");
    setGalaxyTourIndex(nextIdx);
    setAutopilotTargetId(nextGal.id);
    showToast(
      `Passeio Galáctico (${nextIdx + 1}/${GALAXY_DESTINATIONS.length}): rumo a ${nextGal.namePt}`
    );
  }, [galaxyTourIndex, showToast]);

  const handleStopGalaxyTour = useCallback(() => {
    setGalaxyTourIndex(null);
    setAutopilotTargetId(null);
    showToast("Passeio Galáctico encerrado — controle manual ativo");
  }, [showToast]);

  const handleCaptureTelescopePhoto = useCallback(() => {
    const dataUrl = snapshotTriggerRef.current?.() ?? null;
    if (!dataUrl) {
      showToast("Não foi possível capturar o quadro agora.");
      return;
    }
    const label =
      focusedDestination?.namePt ??
      nearbyDestination?.namePt ??
      SECTOR_JUMP_POINTS[currentSpaceSector].label;
    const photo: TelescopePhoto = {
      id: `pic-${Date.now()}`,
      label,
      capturedAt: new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      dataUrl,
    };
    setTelescopePhotos((prev) => {
      const next = [photo, ...prev].slice(0, 12);
      try {
        window.localStorage.setItem(ALBUM_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignora cota cheia
      }
      return next;
    });
    cosmosSound.playScannerBeep();
    showToast(`Foto salva no álbum: ${label}`);
  }, [focusedDestination, nearbyDestination, currentSpaceSector, showToast]);

  const handleClearAlbum = useCallback(() => {
    setTelescopePhotos([]);
    try {
      window.localStorage.removeItem(ALBUM_STORAGE_KEY);
    } catch {
      // ignora
    }
    showToast("Álbum do telescópio limpo");
  }, [showToast]);

  const handleSelectProbe = useCallback(
    (probe: NasaSpaceProbeSpec) => {
      cosmosSound.playScannerBeep();
      exhibits.setActiveDiscovery({
        title: `${probe.namePt} (${probe.launchYear})`,
        category: "Sonda Real NASA",
        reading: `${probe.distanceAu.toString().replace(".", ",")} UA · ${formatProbeLightTime(probe.distanceAu)} · ${probe.speedKmS} km/s`,
        fact: probe.summaryPt,
        source: probe.sourceName,
      });
    },
    [exhibits]
  );

  if (webglFailed) return <WebglFallbackView />;

  return (
    <div
      className="relative h-screen w-full overflow-hidden bg-cosmos-bg text-cosmos-text select-none"
      data-fps={fps}
      data-view-mode={viewMode}
      data-ship-mount-id={shipMountId}
      data-ship-paused={String(tabHidden || isPanelOpen)}
    >
      <div
        className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          if (dragRef.current.active) return;
          dragRef.current = {
            active: true,
            pointerId: e.pointerId,
            pointerType: e.pointerType || "mouse",
            startX: e.clientX,
            startY: e.clientY,
            lastX: e.clientX,
            lastY: e.clientY,
            moved: 0,
          };
        }}
        onPointerMove={(e) => {
          if (
            !dragRef.current.active ||
            e.pointerId !== dragRef.current.pointerId
          )
            return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          dragRef.current.moved += Math.hypot(dx, dy);
          if (dragRef.current.moved > 10) handleUserMoveHint();
          const isTouch = dragRef.current.pointerType === "touch";
          inputRef.current.dragYawDelta += dx * (isTouch ? 0.0068 : 0.0055);
          inputRef.current.dragPitchDelta += dy * (isTouch ? 0.0052 : 0.0045);
        }}
        onPointerUp={(e) => {
          if (
            !dragRef.current.active ||
            e.pointerId !== dragRef.current.pointerId
          )
            return;
          const wasClick = dragRef.current.moved < 8;
          dragRef.current.active = false;
          dragRef.current.pointerId = null;
          if (
            wasClick &&
            viewMode === "surface" &&
            !surfaceDetailsOpen &&
            performance.now() - surfaceTakeOffAtRef.current > 250
          ) {
            window.setTimeout(() => {
              if (performance.now() - surfaceTakeOffAtRef.current > 250) {
                cosmosSound.playScannerBeep();
                setSurfaceDetailsOpen(true);
              }
            }, 30);
          }
        }}
        onPointerCancel={(e) => {
          if (e.pointerId !== dragRef.current.pointerId) return;
          dragRef.current.active = false;
          dragRef.current.pointerId = null;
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
          rocketCockpitView={
            viewMode === "solar" &&
            solarMode === "foguete" &&
            expeditionOpen &&
            rocketCockpitView &&
            !selectedDestinationId
          }
          cameraMode={cameraMode}
          selectedDestinationId={selectedDestinationId}
          surfaceDestination={surfaceDestination}
          nearby={nearby}
          collectedStars={collectedStars}
          exhibitState={exhibits.exhibitState}
          quizCelebrationNonce={quizCelebrationNonce}
          liteMode={liteMode || autoLiteTriggered}
          performanceProfile={performanceProfile}
          effectsReduced={reducedMotion}
          paused={tabHidden || isPanelOpen}
          solarAlert={live.solarAlert}
          asteroidCount={live.asteroids?.totalCount ?? 0}
          flareCount={live.spaceWeather?.flares.length ?? 0}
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
          onAutopilotArrived={(destId) => {
            setAutopilotTargetId(null);
            const dest = getCosmicDestinationById(destId);
            if (dest) {
              cosmosSound.playScannerBeep();
              showToast(`Chegamos em ${dest.namePt}`);
              if (galaxyTourIndex !== null && dest.sector === "galaxias") {
                setSelectedDestinationId(dest.id);
              }
            }
          }}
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
          solarMode={solarMode}
          orreryDateIso={orreryDateIso}
          throttleTier={throttleTier}
          activeSpaceSector={activeSpaceSector}
          onSelectProbe={handleSelectProbe}
          snapshotTriggerRef={snapshotTriggerRef}
          remotePeers={squad.squadPeers}
          remotePosesRef={squad.remotePosesRef}
          alienActive={alienActive}
          onInteractAlien={handleOpenAlienMission}
          onDiscoverEasterEgg={(id) => {
            easterEggs.triggerEasterEgg(id);
          }}
          onAlienNearbyChange={setNearAlien}
          collectedSurfaceSamples={collectedSurfaceSamples}
          onCollectSurfaceSample={handleCollectSurfaceSample}
          onSoftwareWebglDetected={(r) => {
            setSoftwareWebglRenderer(r);
            setAutoLiteTriggered(true);
          }}
          onWebglError={() => setWebglFailed(true)}
          inspectorEnabled={inspectorEnabled}
          onInspectorHover={handleInspectorHover}
          emoteCommand={emoteCommand}
        />
      </div>

      {inspectorEnabled && (
        <aside
          aria-live="polite"
          aria-label="Inspetor de cena 3D"
          className="pointer-events-none fixed left-4 top-20 z-40 w-[300px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-cosmos-cold bg-cosmos-canvas/95 p-3.5 text-cosmos-text shadow-lg"
        >
          <div className="flex items-center justify-between gap-2 border-b border-cosmos-ink pb-1.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cosmos-cold">
              Inspetor 3D · F8 / Shift+I
            </span>
            {inspectorHover && (
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                  inspectorHover.animated
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-elevated text-cosmos-text-muted"
                }`}
              >
                {inspectorHover.animated ? "Animado" : "Estático"}
              </span>
            )}
          </div>
          {inspectorHover ? (
            <div className="mt-2 space-y-1 text-xs">
              <p className="font-display text-sm font-bold text-cosmos-text">
                {inspectorHover.name}
              </p>
              <p className="text-[11px] leading-snug text-cosmos-text-muted">
                {inspectorHover.purpose}
              </p>
              <p className="break-all font-mono text-[10px] text-cosmos-cold">
                {inspectorHover.sourceFile}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-[11px] text-cosmos-text-muted">
              Passe o cursor sobre qualquer estação, experimento ou easter egg
              para ver nome, função e arquivo de origem.
            </p>
          )}
        </aside>
      )}

      {viewMode === "warp" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
          style={{
            background: `radial-gradient(circle, rgba(255,253,245,${(warpProgress * 0.85).toFixed(2)}) 0%, rgba(125,211,252,${(warpProgress * 0.4).toFixed(2)}) 45%, rgba(18,16,51,0) 80%)`,
          }}
        >
          <p className="cosmos-toon-chip bg-cosmos-gold px-4 py-1.5 font-display text-lg font-bold text-cosmos-ink">
            SALTO DE DOBRA ATIVADO
          </p>
        </div>
      )}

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
              className={`pointer-events-auto absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-full border border-cosmos-line/70 bg-cosmos-night/80 px-2.5 py-0.5 font-mono text-[11px] font-medium backdrop-blur-md transition-colors hover:border-cosmos-cold hover:bg-cosmos-elevated/90 ${
                dest.sector === "galaxias"
                  ? "text-cosmos-cold"
                  : dest.sector === "exoplanetas"
                    ? "text-cosmos-gold"
                    : "text-cosmos-text"
              }`}
              style={{ opacity: 0 }}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  dest.sector === "galaxias"
                    ? "bg-cosmos-cold"
                    : dest.sector === "exoplanetas"
                      ? "bg-cosmos-gold"
                      : "bg-cosmos-ignition"
                }`}
              />
              <span>{dest.namePt}</span>
            </button>
          ))}
        </div>
      )}

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {viewMode === "hall"
          ? `Nave Cosmos — ${WING_META[currentWing].name}`
          : viewMode === "surface" && surfaceDestination
            ? `Superfície de ${surfaceDestination.namePt}`
            : `${SECTOR_JUMP_POINTS[currentSpaceSector].label} — modo ${solarMode}`}
      </div>

      {guidedTourStep === null && (
        <GameTopHud
          viewMode={viewMode}
          currentWingName={WING_META[currentWing].name}
          currentSpaceSector={currentSpaceSector}
          activeSpaceSector={activeSpaceSector}
          solarMode={solarMode}
          orreryDateIso={orreryDateIso}
          focusedDestination={focusedDestination}
          surfaceDestination={surfaceDestination}
          activePlanetChallenge={activePlanetChallenge}
          collectedSurfaceSamples={collectedSurfaceSamples}
          collectedStarsSize={collectedStars.size}
          discoveredToysSize={exhibits.discoveredToys.size}
          squadStatus={squad.squadStatus}
          squadPeerCount={squad.squadPeers.length}
          academyOpen={academyOpen}
          cultureOpen={cultureOpen}
          settingsOpen={settingsOpen}
          expeditionOpen={expeditionOpen}
          academyProgress={exhibits.academyProgress}
          liteMode={liteMode}
          autoLiteTriggered={autoLiteTriggered}
          softwareWebglRenderer={softwareWebglRenderer}
          braveTipDismissed={braveTipDismissed}
          mapOpen={mapOpen}
          simpleModeOpen={simpleModeOpen}
          selectedDestinationId={selectedDestinationId}
          onDismissBraveTip={() => setBraveTipDismissed(true)}
          onGoHome={() => {
            easterEggs.handleLogoClick();
            handleTeleportToStation("ponte");
          }}
          onReturnToShip={handleReturnToShip}
          onTakeOff={handleTakeOffFromSurface}
          onOpenMap={() => setMapOpen(true)}
          onToggleMap={() => {
            cosmosSound.playUiClick();
            setSettingsOpen(false);
            setSimpleModeOpen(false);
            setAcademyOpen(false);
            setCultureOpen(false);
            setMapOpen((prev) => !prev);
          }}
          onSelectSolarMode={handleSelectSolarMode}
          onChangeOrreryDate={setOrreryDateIso}
          onToggleAcademy={() => {
            cosmosSound.playUiClick();
            setMapOpen(false);
            setTerminalOpen(false);
            setCultureOpen(false);
            setSettingsOpen(false);
            setSimpleModeOpen(false);
            router.push("/academia");
          }}
          onToggleCulture={() => {
            cosmosSound.playUiClick();
            setMapOpen(false);
            setTerminalOpen(false);
            setAcademyOpen(false);
            setSettingsOpen(false);
            setSimpleModeOpen(false);
            router.push("/cultura");
          }}
          onToggleSettings={() => {
            cosmosSound.playUiClick();
            setMapOpen(false);
            setTerminalOpen(false);
            setAcademyOpen(false);
            setCultureOpen(false);
            setSimpleModeOpen(false);
            setSettingsOpen((prev) => !prev);
          }}
          onToggleSimpleMode={() => {
            cosmosSound.playUiClick();
            setMapOpen(false);
            setSettingsOpen(false);
            setAcademyOpen(false);
            setCultureOpen(false);
            setSimpleModeOpen((prev) => !prev);
          }}
          onJumpToSector={handleJumpToSector}
          onToggleExpeditionOverlay={handleToggleExpeditionOverlay}
          onOpenDeepSpaceMap={handleOpenDeepSpaceMap}
          onEnterSolarSpace={handleRequestWarp}
          onOpenPlanetChallenge={() => {
            cosmosSound.playUiClick();
            setPlanetChallengePicked(null);
            setPlanetChallengeOpen(true);
          }}
        />
      )}

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 top-16 z-40 flex justify-center px-4 sm:top-20"
        >
          <div className="cosmos-toon-chip inline-flex items-center gap-2 bg-cosmos-cream px-4 py-2 font-display text-xs font-bold text-cosmos-ink sm:text-sm">
            <Sparkles
              className="h-4 w-4 shrink-0 text-cosmos-ignition"
              aria-hidden="true"
            />
            <span>{toastMsg}</span>
          </div>
        </div>
      )}

      <GameBottomHud
        viewMode={viewMode}
        rocketFlightMode={rocketFlightMode}
        guidedTourStep={guidedTourStep}
        terminalOpen={terminalOpen}
        externalPanelOpen={isPanelOpen}
        expeditionOpen={expeditionOpen}
        mapOpen={mapOpen}
        simpleModeOpen={simpleModeOpen}
        settingsOpen={settingsOpen}
        showControlsHint={controlsHintVisible}
        promptLabel={promptLabel}
        nearbyStationPreview={
          nearby?.kind === "station"
            ? STATION_PREVIEWS[nearby.station.id]
            : null
        }
        onOpenQuickTerminal={
          nearby?.kind === "station"
            ? () => {
                cosmosSound.playUiClick();
                setActiveStation(nearby.station.id);
                setTerminalOpen(true);
              }
            : undefined
        }
        nearbyDestination={nearbyDestination}
        focusedDestination={focusedDestination}
        surfaceDestination={surfaceDestination}
        sectorDestinations={sectorDestinations}
        selectedDestinationId={selectedDestinationId}
        activeDiscovery={exhibits.activeDiscovery}
        collectedStars={collectedStars}
        radarArrowRef={radarArrowRef}
        speedTextRef={speedTextRef}
        throttleTier={throttleTier}
        galaxyTourActive={galaxyTourIndex !== null}
        albumCount={telescopePhotos.length}
        onChangeThrottle={(tier) => {
          setThrottleTier(tier);
          cosmosSound.playUiClick();
          showToast(`Manete: ${ROCKET_THROTTLE_TIERS[tier]?.label ?? "1×"}`);
        }}
        onOpenDeepSpaceMap={handleOpenDeepSpaceMap}
        onCapturePhoto={handleCaptureTelescopePhoto}
        onOpenAlbum={() => setAlbumOpen(true)}
        onJoystickChange={(x, y) => {
          inputRef.current.joyX = x;
          inputRef.current.joyY = y;
          if (Math.hypot(x, y) > 0.12) handleUserMoveHint();
        }}
        onJumpChange={(pressed) => {
          inputRef.current.jump = pressed;
        }}
        onDismissControlsHint={() => {
          if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
          setControlsHintVisible(false);
        }}
        onCloseDiscovery={() => exhibits.setActiveDiscovery(null)}
        onOpenMap={() => setMapOpen(true)}
        onRequestWarp={handleRequestWarp}
        onInteract={handleInteract}
        onLand={handleLandOnDestination}
        onSelectDestination={setSelectedDestinationId}
        onQuickTeleportStation={handleTeleportToStation}
        onOpenSurfaceDetails={() => {
          cosmosSound.playScannerBeep();
          setSurfaceDetailsOpen(true);
        }}
      />

      {viewMode === "solar" &&
        expeditionOpen &&
        !mapOpen &&
        !settingsOpen &&
        !simpleModeOpen && (
          <RocketExpeditionOverlay
            initialExpeditionId={activeExpeditionId}
            liveInput={expeditionLiveInput}
            cockpitCamera={rocketCockpitView}
            reducedMotion={reducedMotion}
            liteMode={liteMode || autoLiteTriggered}
            onToggleCockpitCamera={() => setRocketCockpitView((prev) => !prev)}
            onSyncRocketFlight={(targetBodyId, tier) => {
              setSelectedDestinationId(null);
              setActiveSpaceSector("sistema-solar");
              setSolarMode("foguete");
              setRocketFlightMode(true);
              setThrottleTier(tier);
              setAutopilotTargetId(targetBodyId);
            }}
            onInspectBody={(bodyId) => {
              setExpeditionOpen(false);
              setSelectedDestinationId(bodyId);
            }}
            onLaunch2DMapJump={(mapNodeId) =>
              handleOpenDeepSpaceMap(mapNodeId, true)
            }
            onClose={() => setExpeditionOpen(false)}
          />
        )}

      {(viewMode === "solar" || viewMode === "surface") &&
        focusedDestination && (
          <DestinationInspectorDrawer
            viewMode={viewMode}
            destination={focusedDestination}
            moonMeta={moonMeta}
            onClose={() => {
              if (viewMode === "surface") setSurfaceDetailsOpen(false);
              else setSelectedDestinationId(null);
            }}
            onLand={handleLandOnDestination}
            onAutopilot={(dest) => {
              setSelectedDestinationId(null);
              setSolarMode("foguete");
              setRocketFlightMode(true);
              setAutopilotTargetId(dest.id);
              showToast(`Piloto automático: indo para ${dest.namePt}`);
            }}
            onTakeOff={handleTakeOffFromSurface}
            onSwitchToOrrery={() => {
              setSelectedDestinationId(null);
              setViewMode("solar");
              handleSelectSolarMode("orrery");
            }}
            galaxyTourLabel={
              galaxyTourIndex !== null
                ? `Próxima Galáxia (${((galaxyTourIndex + 1) % GALAXY_DESTINATIONS.length) + 1}/${GALAXY_DESTINATIONS.length})`
                : null
            }
            onNextGalaxyInTour={handleNextGalaxyInTour}
            onStopGalaxyTour={handleStopGalaxyTour}
          />
        )}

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
                loading: live.loadingLive,
                apod: live.apod,
                asteroids: live.asteroids,
                weather: live.spaceWeather,
                iss: live.iss,
                launches: live.launches,
              }}
              solarAlert={live.solarAlert}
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

      {easterEggs.rareCometVisible && (
        <button
          type="button"
          onClick={easterEggs.collectRareComet}
          className="cosmos-btn-primary fixed bottom-20 right-4 z-40 px-4 py-2 font-mono text-xs font-extrabold shadow-ink-sm"
        >
          ✦ Cometa raro avistado — Registrar
        </button>
      )}

      {squad.squadOpen && (
        <SquadPanel
          squadName={squad.squadName}
          squadCodeInput={squad.squadCodeInput}
          squadStatus={squad.squadStatus}
          squadPeers={squad.squadPeers}
          squadEmotes={squad.squadEmotes}
          crewVoteSummary={squad.crewVoteSummary}
          myVoteDestId={squad.myVoteDestId}
          onNameChange={squad.setSquadName}
          onCodeChange={squad.setSquadCodeInput}
          onJoin={squad.joinSquad}
          onLeave={squad.leaveSquad}
          onSendEmote={squad.sendEmote}
          onVoteDestination={squad.sendDestinationVote}
          onLaunchCrewDestination={(destId) => {
            const dest = getCosmicDestinationById(destId);
            if (!dest) return;
            cosmosSound.playSectorWarp();
            squad.setSquadOpen(false);
            if (dest.sector === "galaxias") {
              handleJumpToSector("galaxias");
              setSelectedDestinationId(dest.id);
              showToast(
                `Tripulação decolando para ${dest.namePt} (viagem simulada)`
              );
            } else {
              handleLandOnDestination(dest.id);
            }
          }}
          onClose={() => squad.setSquadOpen(false)}
        />
      )}

      {settingsOpen && (
        <GameSettingsModal
          viewMode={viewMode}
          cameraMode={cameraMode}
          zeroG={exhibits.zeroG}
          soundOn={soundOn}
          liteMode={liteMode}
          autoLiteTriggered={autoLiteTriggered}
          performanceProfile={performanceProfile}
          fps={fps}
          realScaleMode={realScaleMode}
          squadStatus={squad.squadStatus}
          squadPeerCount={squad.squadPeers.length}
          controlsHintVisible={controlsHintVisible}
          alienActive={alienActive}
          inspectorEnabled={inspectorEnabled}
          onClose={() => setSettingsOpen(false)}
          onCycleCamera={cycleCameraMode}
          onToggleZeroG={exhibits.handleToggleZeroG}
          onToggleSound={toggleSound}
          onToggleLite={handleToggleLiteMode}
          onToggleInspector={handleToggleInspector}
          onToggleRealScale={() => {
            cosmosSound.playUiClick();
            setRealScaleMode((p) => !p);
          }}
          onOpenSquad={() => {
            cosmosSound.playUiClick();
            setSettingsOpen(false);
            squad.setSquadOpen(true);
          }}
          onStartTour={() => {
            cosmosSound.playAstroVoiceBlip(0);
            setSettingsOpen(false);
            setCultureOpen(false);
            setTerminalOpen(false);
            setMapOpen(false);
            setViewMode("hall");
            setGuidedTourStep(0);
          }}
          onOpenSimpleMode={() => {
            cosmosSound.playUiClick();
            setSettingsOpen(false);
            setSimpleModeOpen(true);
          }}
          onToggleControlsHint={() => {
            toggleControlsHint();
            setSettingsOpen(false);
          }}
          onSummonAlien={() => {
            setSettingsOpen(false);
            handleSummonAlien();
          }}
        />
      )}

      {albumOpen && (
        <TelescopeAlbumModal
          photos={telescopePhotos}
          onClear={handleClearAlbum}
          onClose={() => setAlbumOpen(false)}
        />
      )}

      {mapOpen && (
        <GameMapModal
          collectedStars={collectedStars}
          discoveredToys={exhibits.discoveredToys}
          onClose={() => setMapOpen(false)}
          onOpenGalacticMap={() => {
            cosmosSound.playUiClick();
            setMapOpen(false);
            router.push("/mapa-universo");
          }}
          onTeleportStation={handleTeleportToStation}
          onJumpSector={(sec) => {
            setMapOpen(false);
            if (viewMode === "hall" && sec === "sistema-solar")
              handleRequestWarp();
            else handleJumpToSector(sec);
          }}
          onTeleportToy={(toy) => {
            cosmosSound.playUiClick();
            setMapOpen(false);
            setViewMode("hall");
            setTeleportCommand({
              x: toy.pos[0],
              z: toy.pos[1] > 0 ? toy.pos[1] - 1.8 : toy.pos[1] + 1.8,
              yaw: toy.pos[1] > 0 ? Math.PI : 0,
              nonce: Date.now(),
            });
            showToast(`Teleportado para ${toy.label}`);
          }}
        />
      )}

      <GameOverlaysModals
        academyOpen={academyOpen}
        academyProgress={exhibits.academyProgress}
        onGainXp={(amount, trackId) => handleGainAcademyXp(amount, trackId)}
        onCloseAcademy={() => setAcademyOpen(false)}
        onJumpToSpace={() => {
          setAcademyOpen(false);
          setCultureOpen(false);
          if (viewMode === "hall") handleRequestWarp();
          else setViewMode("solar");
        }}
        onSummonAlien={handleSummonAlien}
        alienModalOpen={alienModalOpen}
        activeAlienMission={activeAlienMission}
        alienPickedOption={alienPickedOption}
        onAnswerAlien={handleAnswerAlienMission}
        onNextAlienMission={() => {
          setAlienMissionIdx((i) => i + 1);
          setAlienPickedOption(null);
        }}
        onCloseAlien={() => setAlienModalOpen(false)}
        planetChallengeOpen={planetChallengeOpen}
        surfaceDestination={surfaceDestination}
        activePlanetChallenge={activePlanetChallenge}
        collectedSurfaceSamplesSize={collectedSurfaceSamples.size}
        planetChallengePicked={planetChallengePicked}
        onAnswerPlanetChallenge={handleAnswerPlanetChallenge}
        onClosePlanetChallenge={() => setPlanetChallengeOpen(false)}
        cultureOpen={cultureOpen}
        onCloseCulture={() => setCultureOpen(false)}
        simpleModeOpen={simpleModeOpen}
        onCloseSimpleMode={() => setSimpleModeOpen(false)}
      />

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
    </div>
  );
}
