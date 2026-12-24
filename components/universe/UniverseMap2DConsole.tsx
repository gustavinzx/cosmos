"use client";

import {
  CheckCircle2,
  Compass,
  ExternalLink,
  Gamepad2,
  List,
  Map as MapIcon,
  Minus,
  Plus,
  Rocket,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  ACADEMY_STORAGE_KEY,
  applyXpAndStreak,
  type CosmosAcademyProgress,
} from "@/lib/study/cosmos-academy";
import { getMinigameMetadata } from "@/lib/study/minigame-contract";
import {
  computeMapExplorationProgress,
  filterMapNodes,
  MAP_VISITED_EVENT,
  MAP_VISITED_STORAGE_KEY,
  mergeExoplanetHostStars,
  UNIVERSE_MAP_NODES,
  type ExoplanetCatalogBrief,
  type UniverseMapNode,
} from "@/lib/universe/map-2d-data";
import {
  applyWheelZoomAtPoint,
  clampZoomLog,
  computeScaleBar,
  computeSimulatedJumpTelemetry,
  formatLightTravelTime,
  formatLightYearsValue,
  getScaleBandById,
  getScaleBandForLog,
  projectNodeToSvg,
  UNIVERSE_SCALE_BANDS,
  type UniverseScaleBandId,
} from "@/lib/universe/map-2d-viewport";

const SVG_W = 900;
const SVG_H = 540;

const JUMP_RADIAL_ANGLES = Array.from(
  { length: 24 },
  (_, i) => (i / 24) * Math.PI * 2
);

const AMBIENT_STAR_COORDS = Array.from({ length: 42 }, (_, i) => ({
  cx: (i * 197 + 43) % SVG_W,
  cy: (i * 131 + 29) % SVG_H,
  r: i % 5 === 0 ? 1.8 : i % 2 === 0 ? 1.2 : 0.85,
  opacity: i % 4 === 0 ? 0.55 : 0.28,
}));

function loadVisitedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(MAP_VISITED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

function awardMapDiscoveryXp(xpAmount: number) {
  try {
    const raw = window.localStorage.getItem(ACADEMY_STORAGE_KEY);
    const base: CosmosAcademyProgress = raw
      ? (JSON.parse(raw) as CosmosAcademyProgress)
      : {
          xp: 0,
          dailyXp: 0,
          streakDays: 0,
          lastActiveDate: null,
          completedTracks: [],
          conqueredPlanets: [],
          alienMissionsDone: [],
        };
    const next = applyXpAndStreak(base, xpAmount);
    window.localStorage.setItem(ACADEMY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage bloqueado
  }
}

export function UniverseMap2DConsole() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [nodes, setNodes] = useState<UniverseMapNode[]>(() => [
    ...UNIVERSE_MAP_NODES,
  ]);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [zoomLog, setZoomLog] = useState<number>(
    UNIVERSE_SCALE_BANDS[0].focusLog
  );
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [query, setQuery] = useState("");
  const [bandFilter, setBandFilter] = useState<UniverseScaleBandId | "todas">(
    "todas"
  );
  const [selectedId, setSelectedId] = useState<string>("terra");
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<
    "idle" | "loaded" | "offline"
  >("idle");
  const [jumpState, setJumpState] = useState<{
    target: UniverseMapNode;
    distanceLabel: string;
    lightTimeLabel: string;
    isNewVisit: boolean;
  } | null>(null);
  const [arrivalNotice, setArrivalNotice] = useState<string | null>(null);
  const [pendingAutoJumpId, setPendingAutoJumpId] = useState<string | null>(
    null
  );

  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });
  const activeTouchesRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const pinchDistRef = useRef<number | null>(null);
  const jumpTimerRef = useRef<number | null>(null);
  const autoJumpDoneRef = useRef(false);

  // Hidrata destinos visitados e parâmetros ?destino=&salto= sem mismatch de SSR
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setVisitedIds(loadVisitedIds());
      const params = new URLSearchParams(window.location.search);
      const destId = params.get("destino");
      if (destId) {
        const target = UNIVERSE_MAP_NODES.find((n) => n.id === destId);
        if (target) {
          setSelectedId(target.id);
          setZoomLog(getScaleBandById(target.band).focusLog);
          setPanX(0);
          setPanY(0);
          if (params.get("salto") === "1" && !autoJumpDoneRef.current) {
            autoJumpDoneRef.current = true;
            setPendingAutoJumpId(target.id);
          }
        }
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Enriquece estrelas próximas com catálogo real do NASA Exoplanet Archive
  useEffect(() => {
    let cancelled = false;
    fetch("/api/exoplanets")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) {
          if (!cancelled) setCatalogStatus("offline");
          return;
        }
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data.exoplanets)
            ? data.exoplanets
            : Array.isArray(data.items)
              ? data.items
              : [];
        if (list.length === 0) {
          setCatalogStatus("offline");
          return;
        }
        const mapped: ExoplanetCatalogBrief[] = list
          .filter(
            (item: unknown): item is Record<string, unknown> =>
              Boolean(item) && typeof item === "object"
          )
          .map((item: Record<string, unknown>) => ({
            name: String(item.name ?? ""),
            slug: String(item.slug ?? ""),
            hostStar: String(item.hostStar ?? ""),
            distanceParsecs:
              typeof item.distanceParsecs === "number"
                ? item.distanceParsecs
                : null,
            starSpectralType:
              typeof item.starSpectralType === "string"
                ? item.starSpectralType
                : null,
          }));
        setNodes(mergeExoplanetHostStars(UNIVERSE_MAP_NODES, mapped, 8));
        setCatalogStatus("loaded");
      })
      .catch(() => {
        if (!cancelled) setCatalogStatus("offline");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, []);

  const currentBand = useMemo(() => getScaleBandForLog(zoomLog), [zoomLog]);
  const scaleBar = useMemo(() => computeScaleBar(zoomLog, SVG_W), [zoomLog]);
  const zoomFactor = useMemo(
    () =>
      Math.max(
        0.55,
        Math.min(2.2, Math.pow(2, currentBand.focusLog - zoomLog))
      ),
    [currentBand.focusLog, zoomLog]
  );

  const filteredNodes = useMemo(
    () => filterMapNodes(nodes, query, bandFilter),
    [nodes, query, bandFilter]
  );

  const selectedNode = useMemo(
    () =>
      nodes.find((n) => n.id === selectedId) ?? filteredNodes[0] ?? nodes[0],
    [nodes, filteredNodes, selectedId]
  );

  const visibleCanvasNodes = useMemo(() => {
    if (query.trim() || bandFilter !== "todas") {
      return filteredNodes;
    }
    return nodes.filter((n) => n.band === currentBand.id);
  }, [nodes, filteredNodes, query, bandFilter, currentBand.id]);

  const exploration = useMemo(
    () => computeMapExplorationProgress(visitedIds, nodes.length),
    [visitedIds, nodes.length]
  );

  const focusBand = useCallback((bandId: UniverseScaleBandId) => {
    const band = getScaleBandById(bandId);
    setZoomLog(band.focusLog);
    setPanX(0);
    setPanY(0);
    setBandFilter("todas");
    cosmosSound.playUiClick();
  }, []);

  const selectNodeAndFocus = useCallback((node: UniverseMapNode) => {
    setSelectedId(node.id);
    const band = getScaleBandById(node.band);
    setZoomLog(band.focusLog);
    setPanX(-node.x * 0.25);
    setPanY(-node.y * 0.25);
    cosmosSound.playUiClick();
  }, []);

  const triggerSimulatedJump = useCallback(
    (target: UniverseMapNode) => {
      const fromDist = selectedNode?.distanceLy ?? 0;
      const telemetry = computeSimulatedJumpTelemetry(
        fromDist,
        target.distanceLy
      );
      const isNewVisit = !visitedIds.includes(target.id);
      setSelectedId(target.id);
      const targetBand = getScaleBandById(target.band);
      setZoomLog(targetBand.focusLog);
      setPanX(0);
      setPanY(0);
      setArrivalNotice(null);
      cosmosSound.playSectorWarp();

      const finishJump = () => {
        setJumpState(null);
        setVisitedIds((prev) => {
          if (prev.includes(target.id)) return prev;
          const next = [...prev, target.id];
          try {
            window.localStorage.setItem(
              MAP_VISITED_STORAGE_KEY,
              JSON.stringify(next)
            );
            window.dispatchEvent(new Event(MAP_VISITED_EVENT));
          } catch {
            // storage bloqueado
          }
          awardMapDiscoveryXp(15);
          return next;
        });
        setArrivalNotice(
          isNewVisit
            ? `Viagem simulada concluída: ${target.namePt} registrado no Códice (+15 XP).`
            : `Chegada simulada em ${target.namePt} (${telemetry.distanceLabel}).`
        );
        cosmosSound.playScannerBeep();
      };

      if (prefersReducedMotion) {
        finishJump();
        return;
      }

      setJumpState({
        target,
        distanceLabel: telemetry.distanceLabel,
        lightTimeLabel: telemetry.lightTimeLabel,
        isNewVisit,
      });

      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
      jumpTimerRef.current = window.setTimeout(
        finishJump,
        telemetry.simulatedDurationMs
      );
    },
    [prefersReducedMotion, selectedNode, visitedIds]
  );

  // Dispara salto 2D simulado quando aberto a partir do voo de foguete 3D (?destino=...&salto=1)
  useEffect(() => {
    if (!pendingAutoJumpId) return;
    const target = nodes.find((n) => n.id === pendingAutoJumpId);
    if (!target) return;
    const timer = window.setTimeout(() => {
      setPendingAutoJumpId(null);
      triggerSimulatedJump(target);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [pendingAutoJumpId, nodes, triggerSimulatedJump]);

  const handleWheel = (e: ReactWheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const rect = svgRef.current?.getBoundingClientRect();
    const pointerX = rect
      ? ((e.clientX - rect.left) / rect.width) * SVG_W
      : SVG_W / 2;
    const pointerY = rect
      ? ((e.clientY - rect.top) / rect.height) * SVG_H
      : SVG_H / 2;
    const res = applyWheelZoomAtPoint({
      currentZoomLog: zoomLog,
      deltaY: e.deltaY,
      panX,
      panY,
      pointerX,
      pointerY,
      width: SVG_W,
      height: SVG_H,
    });
    setZoomLog(res.nextZoomLog);
    setPanX(res.nextPanX);
    setPanY(res.nextPanY);
  };

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest("[data-map-node='true']")) return;
    activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activeTouchesRef.current.size === 2) {
      const pts = Array.from(activeTouchesRef.current.values());
      pinchDistRef.current = Math.hypot(
        pts[0].x - pts[1].x,
        pts[0].y - pts[1].y
      );
      dragRef.current.active = false;
      return;
    }
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: panX,
      origPanY: panY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (activeTouchesRef.current.has(e.pointerId)) {
      activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activeTouchesRef.current.size === 2) {
      const pts = Array.from(activeTouchesRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchDistRef.current !== null && dist > 10) {
        const ratio = pinchDistRef.current / dist;
        setZoomLog((z) => clampZoomLog(z + Math.log10(ratio) * 1.4));
      }
      pinchDistRef.current = dist;
      return;
    }
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) {
      return;
    }
    const dx = (e.clientX - dragRef.current.startX) / zoomFactor;
    const dy = (e.clientY - dragRef.current.startY) / zoomFactor;
    setPanX(Math.max(-360, Math.min(360, dragRef.current.origPanX + dx)));
    setPanY(Math.max(-220, Math.min(220, dragRef.current.origPanY + dy)));
  };

  const handlePointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    activeTouchesRef.current.delete(e.pointerId);
    if (activeTouchesRef.current.size < 2) pinchDistRef.current = null;
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
    }
  };

  const handleMapKeyDown = (e: ReactKeyboardEvent<SVGSVGElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPanX((x) => Math.min(360, x + 36));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPanX((x) => Math.max(-360, x - 36));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setPanY((y) => Math.min(220, y + 36));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setPanY((y) => Math.max(-220, y - 36));
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      setZoomLog((z) => clampZoomLog(z - 0.45));
    } else if (e.key === "-") {
      e.preventDefault();
      setZoomLog((z) => clampZoomLog(z + 0.45));
    }
  };

  const recommendedMeta = getMinigameMetadata(
    selectedNode.recommendedMinigameId
  );

  return (
    <div className="mx-auto w-full max-w-[1220px] space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      {/* Cabeçalho do Console */}
      <div className="cosmos-toon-panel border border-cosmos-line/60 bg-cosmos-surface/80 p-4 backdrop-blur-xl sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cosmos-cold/30 bg-cosmos-cold/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cosmos-cold">
                <Compass className="h-3 w-3" aria-hidden="true" />
                <span>Atlas Cósmico 2D · 7 Escalas Reais</span>
              </span>
              <span className="rounded-full border border-cosmos-line/60 bg-cosmos-night/70 px-2.5 py-0.5 font-mono text-[10px] text-cosmos-text-muted">
                {exploration.visitedCount}/{exploration.total} no Códice (
                {exploration.pct}%)
              </span>
            </div>
            <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-cosmos-text sm:text-2xl">
              Mapa do Universo em 2D
            </h1>
            <p className="mt-0.5 text-xs text-cosmos-text-muted">
              Zoom contínuo do Sistema Solar ao universo observável com régua em
              anos-luz.{" "}
              <span className="text-cosmos-cold">
                Sem planetas inventados fora da Via Láctea.
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/sistema-solar?modo=foguete&expedicao=terra-lua"
              className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-elevated/80 px-3 py-1.5 font-mono text-[11px] font-semibold text-cosmos-ignition hover:text-cosmos-cold"
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Voar no Espaço 3D</span>
            </Link>
            <div
              role="tablist"
              aria-label="Modo de visualização do mapa"
              className="inline-flex rounded-control border border-cosmos-line/70 bg-cosmos-night/80 p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "map"}
                onClick={() => setViewMode("map")}
                className={`inline-flex items-center gap-1.5 rounded-tag px-3 py-1 font-sans text-xs font-semibold transition-colors ${
                  viewMode === "map"
                    ? "bg-cosmos-ignition text-cosmos-ink"
                    : "text-cosmos-text-muted hover:text-cosmos-text"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mapa 2D</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "list"}
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-tag px-3 py-1 font-sans text-xs font-semibold transition-colors ${
                  viewMode === "list"
                    ? "bg-cosmos-ignition text-cosmos-ink"
                    : "text-cosmos-text-muted hover:text-cosmos-text"
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lista acessível</span>
              </button>
            </div>
          </div>
        </div>

        {/* Barra compacta única: Busca + Filtro + 7 Escalas */}
        <div className="mt-3.5 grid gap-2.5 md:grid-cols-[1fr_200px]">
          <label className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-cosmos-text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar estrela, planeta, nebulosa ou galáxia (ex: Andrômeda, TRAPPIST-1)"
              aria-label="Buscar objeto no Mapa do Universo 2D"
              className="w-full rounded-control border border-cosmos-line/70 bg-cosmos-night/85 py-1.5 pl-8 pr-3 text-xs text-cosmos-text placeholder:text-cosmos-text-muted focus:border-cosmos-cold focus:outline-none sm:text-sm"
            />
          </label>
          <select
            aria-label="Filtrar por faixa de escala"
            value={bandFilter}
            onChange={(e) => {
              const val = e.target.value as UniverseScaleBandId | "todas";
              setBandFilter(val);
              if (val !== "todas") {
                setZoomLog(getScaleBandById(val).focusLog);
                setPanX(0);
                setPanY(0);
              }
            }}
            className="rounded-control border border-cosmos-line/70 bg-cosmos-night/85 px-3 py-1.5 font-mono text-xs text-cosmos-text focus:border-cosmos-cold focus:outline-none"
          >
            <option value="todas">Todas as 7 escalas</option>
            {UNIVERSE_SCALE_BANDS.map((band) => (
              <option key={band.id} value={band.id}>
                {band.order}. {band.labelPt}
              </option>
            ))}
          </select>
        </div>

        {/* Seletor elegante das 7 faixas semânticas */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {UNIVERSE_SCALE_BANDS.map((band) => {
            const active = currentBand.id === band.id;
            return (
              <button
                key={band.id}
                type="button"
                aria-pressed={active}
                onClick={() => focusBand(band.id)}
                className={`rounded-control border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  active
                    ? "border-cosmos-ignition bg-cosmos-ignition text-cosmos-ink"
                    : "border-cosmos-line/60 bg-cosmos-night/65 text-cosmos-text-muted hover:border-cosmos-cold/50 hover:text-cosmos-text"
                }`}
              >
                {band.order}. {band.shortLabelPt}
              </button>
            );
          })}
        </div>
      </div>

      {arrivalNotice && (
        <div
          role="status"
          aria-live="polite"
          className="cosmos-toon-chip flex items-center justify-between gap-2 bg-cosmos-success/20 px-4 py-2.5 text-xs font-bold text-cosmos-text"
        >
          <span className="inline-flex items-center gap-2">
            <Sparkles
              className="h-4 w-4 shrink-0 text-cosmos-success"
              aria-hidden="true"
            />
            {arrivalNotice}
          </span>
          <button
            type="button"
            onClick={() => setArrivalNotice(null)}
            className="font-mono text-[11px] text-cosmos-cold underline"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Corpo principal: Mapa SVG ou Tabela Acessível + Ficha lateral */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        {viewMode === "map" ? (
          <div className="space-y-3">
            <div className="cosmos-toon-panel relative overflow-hidden bg-cosmos-night p-2 sm:p-3">
              {/* Faixa informativa de escala ativa */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
                <div>
                  <p className="font-display text-sm font-bold text-cosmos-gold sm:text-base">
                    Escala {currentBand.order}/7: {currentBand.labelPt} (
                    {currentBand.rangeLabelPt})
                  </p>
                  <p className="font-mono text-[10px] text-cosmos-text-muted">
                    {currentBand.schematicNoticePt ?? currentBand.descriptionPt}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Aproximar zoom"
                    onClick={() => setZoomLog((z) => clampZoomLog(z - 0.5))}
                    className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Afastar zoom"
                    onClick={() => setZoomLog((z) => clampZoomLog(z + 0.5))}
                    className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Centralizar mapa"
                    onClick={() => {
                      setPanX(0);
                      setPanY(0);
                      setZoomLog(currentBand.focusLog);
                    }}
                    className="cosmos-toon-btn inline-flex h-8 items-center gap-1 bg-cosmos-elevated px-2 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Centro</span>
                  </button>
                </div>
              </div>

              {/* Viewport SVG Pan/Zoom — Carta Astronômica Cinematográfica */}
              <div className="relative overflow-hidden rounded-xl border border-cosmos-line/70 bg-cosmos-ink shadow-inner">
                <svg
                  ref={svgRef}
                  viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                  tabIndex={0}
                  role="application"
                  aria-label="Mapa interativo do universo em 2D. Arraste para mover, use scroll ou botões + e - para zoom, ou alterne para Lista acessível."
                  onWheel={handleWheel}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onKeyDown={handleMapKeyDown}
                  className="block h-[420px] w-full cursor-grab touch-none select-none active:cursor-grabbing sm:h-[510px]"
                >
                  <defs>
                    <radialGradient id="atlas-nebula-bg" cx="50%" cy="50%" r="65%">
                      <stop offset="0%" stopColor={COSMOS_COLORS.elevated} stopOpacity="0.88" />
                      <stop offset="52%" stopColor={COSMOS_COLORS.night} stopOpacity="0.96" />
                      <stop offset="100%" stopColor={COSMOS_COLORS.ink} stopOpacity="1" />
                    </radialGradient>
                    <radialGradient id="atlas-node-halo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={COSMOS_COLORS.coldData} stopOpacity="0.45" />
                      <stop offset="100%" stopColor={COSMOS_COLORS.coldData} stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="atlas-sun-halo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={COSMOS_COLORS.sunGold} stopOpacity="0.62" />
                      <stop offset="55%" stopColor={COSMOS_COLORS.sunGold} stopOpacity="0.14" />
                      <stop offset="100%" stopColor={COSMOS_COLORS.sunGold} stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Fundo de nebulosa espacial profunda + retícula polar sutil */}
                  <rect width={SVG_W} height={SVG_H} fill="url(#atlas-nebula-bg)" />
                  <g aria-hidden="true" opacity={0.22}>
                    <line
                      x1={0}
                      y1={SVG_H / 2}
                      x2={SVG_W}
                      y2={SVG_H / 2}
                      stroke={COSMOS_COLORS.lineStrong}
                      strokeWidth={0.75}
                      strokeDasharray="3 6"
                    />
                    <line
                      x1={SVG_W / 2}
                      y1={0}
                      x2={SVG_W / 2}
                      y2={SVG_H}
                      stroke={COSMOS_COLORS.lineStrong}
                      strokeWidth={0.75}
                      strokeDasharray="3 6"
                    />
                    <circle
                      cx={SVG_W / 2}
                      cy={SVG_H / 2}
                      r={235}
                      fill="none"
                      stroke={COSMOS_COLORS.lineStrong}
                      strokeWidth={0.75}
                    />
                  </g>

                  {/* Estrelas sutis de fundo */}
                  <g aria-hidden="true">
                    {AMBIENT_STAR_COORDS.map((st, idx) => (
                      <circle
                        key={idx}
                        cx={st.cx}
                        cy={st.cy}
                        r={st.r}
                        fill={COSMOS_COLORS.cream}
                        opacity={st.opacity}
                      />
                    ))}
                  </g>

                  {/* Guias geométricas específicas por faixa semântica */}
                  <g
                    transform={`translate(${SVG_W / 2 + panX * zoomFactor}, ${SVG_H / 2 + panY * zoomFactor}) scale(${zoomFactor})`}
                    aria-hidden="true"
                  >
                    {currentBand.id === "sistema-solar" && (
                      <>
                        {[60, 92, 122, 158, 206, 245, 290, 326].map((r) => (
                          <circle
                            key={r}
                            cx={0}
                            cy={0}
                            r={r}
                            fill="none"
                            stroke={COSMOS_COLORS.line}
                            strokeWidth={1 / zoomFactor}
                            strokeDasharray="4 4"
                            opacity={0.65}
                          />
                        ))}
                      </>
                    )}

                    {currentBand.id === "heliopausa-oort" && (
                      <>
                        <circle
                          cx={0}
                          cy={0}
                          r={165}
                          fill="none"
                          stroke={COSMOS_COLORS.coldData}
                          strokeWidth={1.6 / zoomFactor}
                          strokeDasharray="6 6"
                          opacity={0.6}
                        />
                        <circle
                          cx={0}
                          cy={0}
                          r={235}
                          fill="none"
                          stroke={COSMOS_COLORS.lineStrong}
                          strokeWidth={22 / zoomFactor}
                          opacity={0.14}
                        />
                        <text
                          x={0}
                          y={-174}
                          textAnchor="middle"
                          fill={COSMOS_COLORS.coldData}
                          fontSize={11 / zoomFactor}
                        >
                          Heliopausa esquemática (~122 UA)
                        </text>
                      </>
                    )}

                    {currentBand.id === "estrelas-proximas" && (
                      <>
                        {[90, 180, 270].map((r) => (
                          <circle
                            key={r}
                            cx={0}
                            cy={0}
                            r={r}
                            fill="none"
                            stroke={COSMOS_COLORS.line}
                            strokeWidth={1 / zoomFactor}
                            strokeDasharray="3 5"
                            opacity={0.55}
                          />
                        ))}
                        <circle
                          cx={0}
                          cy={0}
                          r={6}
                          fill={COSMOS_COLORS.sunGold}
                        />
                        <text
                          x={0}
                          y={18}
                          textAnchor="middle"
                          fill={COSMOS_COLORS.sunGold}
                          fontSize={10 / zoomFactor}
                        >
                          Sol (origem)
                        </text>
                      </>
                    )}

                    {currentBand.id === "via-lactea" && (
                      <>
                        <ellipse
                          cx={0}
                          cy={0}
                          rx={245}
                          ry={155}
                          fill="none"
                          stroke={COSMOS_COLORS.lineStrong}
                          strokeWidth={1.5 / zoomFactor}
                          opacity={0.4}
                        />
                        <path
                          d="M -40 -10 C -110 -120, 40 -180, 175 -85"
                          fill="none"
                          stroke={COSMOS_COLORS.coldData}
                          strokeWidth={16 / zoomFactor}
                          strokeLinecap="round"
                          opacity={0.15}
                        />
                        <path
                          d="M 40 10 C 110 120, -40 180, -175 85"
                          fill="none"
                          stroke={COSMOS_COLORS.sunGold}
                          strokeWidth={16 / zoomFactor}
                          strokeLinecap="round"
                          opacity={0.15}
                        />
                        <path
                          d="M -15 20 C 30 95, 130 135, 225 65"
                          fill="none"
                          stroke={COSMOS_COLORS.coldData}
                          strokeWidth={10 / zoomFactor}
                          strokeLinecap="round"
                          opacity={0.16}
                        />
                        <rect
                          x={-36}
                          y={-12}
                          width={72}
                          height={24}
                          rx={12}
                          fill={COSMOS_COLORS.sunGold}
                          opacity={0.22}
                        />
                      </>
                    )}

                    {(currentBand.id === "grupo-local" ||
                      currentBand.id === "galaxias-famosas" ||
                      currentBand.id === "universo-observavel") && (
                      <>
                        {[110, 210, 310].map((r) => (
                          <circle
                            key={r}
                            cx={0}
                            cy={0}
                            r={r}
                            fill="none"
                            stroke={COSMOS_COLORS.line}
                            strokeWidth={1 / zoomFactor}
                            strokeDasharray="5 5"
                            opacity={0.42}
                          />
                        ))}
                      </>
                    )}
                  </g>

                  {/* Marcadores clicáveis e navegáveis por teclado */}
                  {visibleCanvasNodes.map((node) => {
                    const { sx, sy } = projectNodeToSvg(
                      node.x,
                      node.y,
                      panX,
                      panY,
                      zoomFactor,
                      SVG_W,
                      SVG_H
                    );
                    const isSelected = selectedNode.id === node.id;
                    const isVisited = visitedIds.includes(node.id);
                    const fill = COSMOS_COLORS[node.colorToken];
                    const r = Math.max(
                      6,
                      Math.min(
                        24,
                        node.radiusPx * Math.min(1.2, Math.max(0.8, zoomFactor))
                      )
                    );

                    return (
                      <g
                        key={node.id}
                        data-map-node="true"
                        role="button"
                        tabIndex={0}
                        aria-label={`${node.namePt}, distância ${formatLightYearsValue(node.distanceLy)}`}
                        onClick={() => selectNodeAndFocus(node)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectNodeAndFocus(node);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        {/* Halo luminoso suave para estrelas, galáxias e item focado */}
                        {(node.id === "sol" ||
                          node.colorToken === "sunGold" ||
                          isSelected) && (
                          <circle
                            cx={sx}
                            cy={sy}
                            r={node.id === "sol" ? r * 2.6 : r * 2.1}
                            fill={
                              node.colorToken === "sunGold"
                                ? "url(#atlas-sun-halo)"
                                : "url(#atlas-node-halo)"
                            }
                          />
                        )}
                        {isSelected && (
                          <circle
                            cx={sx}
                            cy={sy}
                            r={r + 8}
                            fill="none"
                            stroke={COSMOS_COLORS.coldData}
                            strokeWidth={1.8}
                            strokeDasharray="5 3"
                          />
                        )}
                        {node.id === "saturno" && (
                          <ellipse
                            cx={sx}
                            cy={sy}
                            rx={r * 1.85}
                            ry={r * 0.62}
                            fill="none"
                            stroke={COSMOS_COLORS.sunGold}
                            strokeWidth={1.6}
                            opacity={0.78}
                            transform={`rotate(-18 ${sx} ${sy})`}
                          />
                        )}
                        <circle
                          cx={sx}
                          cy={sy}
                          r={r}
                          fill={fill}
                          stroke={
                            isVisited
                              ? COSMOS_COLORS.success
                              : "rgba(241, 245, 252, 0.28)"
                          }
                          strokeWidth={isVisited ? 2 : 1.2}
                        />
                        {/* Brilho especular esférico sutil */}
                        {r >= 7 && (
                          <circle
                            cx={sx - r * 0.28}
                            cy={sy - r * 0.28}
                            r={Math.max(1.4, r * 0.26)}
                            fill={COSMOS_COLORS.text}
                            opacity={0.34}
                          />
                        )}
                        <text
                          x={sx}
                          y={sy + r + 15}
                          textAnchor="middle"
                          fill={
                            isSelected
                              ? COSMOS_COLORS.coldData
                              : COSMOS_COLORS.text
                          }
                          fontSize={isSelected ? 12 : 10.5}
                          fontWeight={isSelected ? 700 : 500}
                        >
                          {node.namePt.split(" (")[0]}
                        </text>
                      </g>
                    );
                  })}

                  {/* Animação curta de Viagem Simulada 2D */}
                  {jumpState && (
                    <g aria-hidden="true">
                      <rect
                        x={0}
                        y={0}
                        width={SVG_W}
                        height={SVG_H}
                        fill={COSMOS_COLORS.ink}
                        opacity={0.78}
                      />
                      {JUMP_RADIAL_ANGLES.map((ang, i) => (
                        <line
                          key={i}
                          x1={SVG_W / 2 + Math.cos(ang) * 40}
                          y1={SVG_H / 2 + Math.sin(ang) * 40}
                          x2={SVG_W / 2 + Math.cos(ang) * 480}
                          y2={SVG_H / 2 + Math.sin(ang) * 480}
                          stroke={
                            i % 2 === 0
                              ? COSMOS_COLORS.coldData
                              : COSMOS_COLORS.sunGold
                          }
                          strokeWidth={i % 3 === 0 ? 2.5 : 1.2}
                          opacity={0.85}
                        />
                      ))}
                      <text
                        x={SVG_W / 2}
                        y={SVG_H / 2 - 14}
                        textAnchor="middle"
                        fill={COSMOS_COLORS.sunGold}
                        fontSize={16}
                        fontWeight={700}
                      >
                        VIAGEM SIMULADA · {jumpState.target.namePt}
                      </text>
                      <text
                        x={SVG_W / 2}
                        y={SVG_H / 2 + 12}
                        textAnchor="middle"
                        fill={COSMOS_COLORS.cream}
                        fontSize={13}
                      >
                        Salto: {jumpState.distanceLabel} · Tempo da luz:{" "}
                        {jumpState.lightTimeLabel}
                      </text>
                    </g>
                  )}
                </svg>

                {/* Régua de escala fixa em anos-luz */}
                <div
                  data-testid="map-scale-bar"
                  className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-cosmos-line-strong bg-cosmos-ink/90 px-3 py-1.5 font-mono text-[10px] text-cosmos-cream"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-1.5 border-x-2 border-b-2 border-cosmos-cold"
                      style={{ width: `${scaleBar.barWidthPx}px` }}
                      aria-hidden="true"
                    />
                    <span className="font-bold text-cosmos-cold">
                      {scaleBar.lightYearsLabel}
                    </span>
                    {scaleBar.secondaryUnitLabel && (
                      <span className="text-cosmos-text-muted">
                        ({scaleBar.secondaryUnitLabel})
                      </span>
                    )}
                  </div>
                </div>

                {/* Status do catálogo NASA Exoplanet Archive */}
                <div className="pointer-events-none absolute bottom-3 right-3 hidden rounded-lg border border-cosmos-line bg-cosmos-ink/90 px-2.5 py-1 font-mono text-[10px] text-cosmos-text-muted sm:block">
                  {catalogStatus === "loaded"
                    ? "NASA Exoplanet Archive sincronizado"
                    : "Base verificada offline + catálogo local"}
                </div>
              </div>
            </div>

            {/* Resultados rápidos de busca quando há texto */}
            {query.trim() && (
              <div className="cosmos-toon-panel p-3.5">
                <p className="mb-2 font-mono text-[11px] font-bold text-cosmos-gold">
                  {filteredNodes.length} resultado(s) para &ldquo;{query}&rdquo;
                </p>
                {filteredNodes.length === 0 ? (
                  <p className="text-xs text-cosmos-text-muted">
                    Nenhum marcador encontrado. Tente buscar por Sol, Lua,
                    TRAPPIST-1, Carina ou Andrômeda.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {filteredNodes.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => selectNodeAndFocus(n)}
                        className="cosmos-toon-btn bg-cosmos-elevated px-2.5 py-1 text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
                      >
                        {n.namePt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Versão acessível em tabela navegável por teclado */
          <div className="cosmos-toon-panel overflow-x-auto p-4">
            <h2 className="mb-3 font-display text-lg font-bold text-cosmos-text">
              Lista acessível de destinos ({filteredNodes.length})
            </h2>
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b-2 border-cosmos-ink font-mono text-[11px] text-cosmos-gold">
                  <th className="py-2 pr-3">Objeto</th>
                  <th className="py-2 pr-3">Escala</th>
                  <th className="py-2 pr-3">Distância (al)</th>
                  <th className="py-2 pr-3">Tempo da luz</th>
                  <th className="py-2">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredNodes.map((node) => {
                  const visited = visitedIds.includes(node.id);
                  return (
                    <tr
                      key={node.id}
                      className={`border-b border-cosmos-line/60 ${
                        selectedNode.id === node.id
                          ? "bg-cosmos-elevated/80"
                          : "hover:bg-cosmos-surface/60"
                      }`}
                    >
                      <td className="py-2.5 pr-3 font-bold text-cosmos-text">
                        {node.namePt}
                        {visited && (
                          <CheckCircle2
                            className="ml-1 inline h-3.5 w-3.5 text-cosmos-success"
                            aria-label="Registrado no Códice"
                          />
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-cosmos-text-muted">
                        {getScaleBandById(node.band).shortLabelPt}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-cosmos-cold">
                        {formatLightYearsValue(node.distanceLy)}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-cosmos-text-muted">
                        {formatLightTravelTime(node.distanceLy)}
                      </td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedId(node.id)}
                            className="cosmos-toon-btn bg-cosmos-surface px-2 py-1 text-[11px] font-bold text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
                          >
                            Ver ficha
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerSimulatedJump(node)}
                            className="cosmos-toon-btn bg-cosmos-gold px-2 py-1 text-[11px] font-bold text-cosmos-ink"
                          >
                            Viajar (simulado)
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Painel de ficha do destino selecionado */}
        <aside
          aria-label={`Ficha de ${selectedNode.namePt}`}
          className="cosmos-toon-panel flex flex-col gap-3.5 p-5"
        >
          <div className="border-b-2 border-cosmos-ink pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="cosmos-toon-chip bg-cosmos-cold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
                {getScaleBandById(selectedNode.band).labelPt}
              </span>
              {selectedNode.isIllustration && !selectedNode.media && (
                <span className="cosmos-toon-chip bg-cosmos-elevated px-2 py-0.5 font-mono text-[10px] font-bold text-cosmos-gold">
                  Ilustração esquemática
                </span>
              )}
              {visitedIds.includes(selectedNode.id) && (
                <span className="cosmos-toon-chip bg-cosmos-success px-2 py-0.5 font-mono text-[10px] font-bold text-cosmos-ink">
                  No Códice
                </span>
              )}
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-cosmos-text">
              {selectedNode.namePt}
            </h2>
            <p className="font-mono text-[11px] font-bold text-cosmos-cold">
              {selectedNode.subtitle}
            </p>
          </div>

          {selectedNode.media && (
            <figure className="overflow-hidden rounded-xl border-2 border-cosmos-ink bg-cosmos-ink">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedNode.media.url}
                alt={selectedNode.media.alt}
                className="h-40 w-full object-cover"
                loading="lazy"
              />
              <figcaption className="space-y-1 p-2.5 font-mono text-[10px] text-cosmos-text-muted">
                <p className="font-bold text-cosmos-text">
                  {selectedNode.media.isIllustration
                    ? "Conceito artístico / ilustração oficial"
                    : "Fotografia astronômica real"}
                </p>
                <p>Crédito: {selectedNode.media.credit}</p>
                <p>Licença: {selectedNode.media.license}</p>
                <a
                  href={selectedNode.media.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cosmos-cold underline"
                >
                  <span>Fonte oficial</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </figcaption>
            </figure>
          )}

          <dl className="grid grid-cols-2 gap-2">
            <div className="cosmos-toon-chip bg-cosmos-elevated/90 p-2.5">
              <dt className="font-mono text-[10px] text-cosmos-text-muted">
                Distância
              </dt>
              <dd className="font-mono text-xs font-bold text-cosmos-text">
                {formatLightYearsValue(selectedNode.distanceLy)}
              </dd>
            </div>
            <div className="cosmos-toon-chip bg-cosmos-elevated/90 p-2.5">
              <dt className="font-mono text-[10px] text-cosmos-text-muted">
                Tempo da luz
              </dt>
              <dd className="font-mono text-xs font-bold text-cosmos-gold">
                {formatLightTravelTime(selectedNode.distanceLy)}
              </dd>
            </div>
          </dl>

          <p className="text-xs leading-relaxed text-cosmos-text-muted sm:text-sm">
            {selectedNode.summary}
          </p>

          {selectedNode.noExtragalacticPlanetsNote && (
            <p className="rounded-xl border-2 border-cosmos-ink bg-cosmos-elevated px-3 py-2 font-mono text-[10px] leading-snug text-cosmos-gold">
              {selectedNode.noExtragalacticPlanetsNote}
            </p>
          )}

          <div className="space-y-2">
            {selectedNode.facts.map((fact) => (
              <div
                key={fact.text}
                className="rounded-xl border border-cosmos-line bg-cosmos-bg/85 p-2.5 text-xs text-cosmos-text"
              >
                <p>{fact.text}</p>
                <a
                  href={fact.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cosmos-cold underline"
                >
                  <span>Fonte: {fact.sourceName}</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>

          <div className="mt-auto space-y-2 pt-2">
            <button
              type="button"
              onClick={() => triggerSimulatedJump(selectedNode)}
              className="cosmos-btn-glow inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm"
            >
              <Rocket className="h-4 w-4" aria-hidden="true" />
              <span>Viajar até aqui (Simulado)</span>
            </button>
            <Link
              href={`/academia?tab=minijogos&jogo=${selectedNode.recommendedMinigameId}`}
              className="cosmos-toon-btn inline-flex w-full items-center justify-center gap-2 bg-cosmos-elevated px-3 py-2 text-xs font-bold text-cosmos-gold hover:bg-cosmos-gold hover:text-cosmos-ink"
            >
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              <span>Mini-jogo: {recommendedMeta.shortTitle}</span>
            </Link>
            <Link
              href={selectedNode.detailHref}
              className="cosmos-toon-btn inline-flex w-full items-center justify-center gap-2 bg-cosmos-surface px-3 py-2 text-xs font-bold text-cosmos-cold hover:bg-cosmos-cold hover:text-cosmos-ink"
            >
              <span>Abrir ficha completa →</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
