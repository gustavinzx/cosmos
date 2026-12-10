"use client";

import {
  ArrowRight,
  Compass,
  Focus,
  Pause,
  Play,
  RotateCcw,
  Rocket,
  Satellite,
  Search,
  Sparkles,
  Wrench,
  ZoomIn,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ASTRONAUT_BEACONS,
  type EarthCoreLayerId,
  type ExplorerMode,
} from "@/components/explorer/CosmosExplorerScene";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { ButtonLink, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { CONSTELLATIONS } from "@/lib/solar/constellations";
import type { ExplorerBodyId } from "@/lib/solar/planet-layers";
import { PLANETS } from "@/lib/solar/planets";

const CosmosExplorerScene = dynamic(
  () =>
    import("@/components/explorer/CosmosExplorerScene").then(
      (m) => m.CosmosExplorerScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-cosmos-bg">
        <Skeleton className="h-full w-full opacity-35" />
      </div>
    ),
  }
);

const EXPLORER_MODES: readonly {
  id: ExplorerMode;
  label: string;
  heading: string;
  subtitle: string;
}[] = [
  {
    id: "sistema-solar",
    label: "Sistema Solar",
    heading: "Explorar 3D",
    subtitle: "Navegue pelo Sistema Solar em tempo real",
  },
  {
    id: "camadas",
    label: "Camadas da Terra",
    heading: "Camadas da Terra",
    subtitle: "Explore a estrutura do nosso planeta",
  },
  {
    id: "constelacoes",
    label: "Constelações",
    heading: "Constelações",
    subtitle: "Explore o mapa estelar",
  },
  {
    id: "astronauta",
    label: "Astronauta 3D",
    heading: "Astronauta 3D",
    subtitle: "Explore o espaço de perto",
  },
];

const BODY_SHOWCASE_DETAILS: Record<
  ExplorerBodyId,
  {
    name: string;
    category: string;
    summary: string;
    diameter: string;
    distance: string;
    orbitalPeriod: string;
    rotation: string;
    slug: string;
  }
> = {
  sol: {
    name: "Sol",
    category: "Estrela Anã Amarela",
    summary:
      "Estrela central do Sistema Solar que concentra 99,86% de toda a massa do sistema e sustenta a vida na Terra.",
    diameter: "1.392.700 km",
    distance: "Centro (0 km)",
    orbitalPeriod: "~230 mi anos",
    rotation: "25,4 dias",
    slug: "sol",
  },
  mercurio: {
    name: "Mercúrio",
    category: "Planeta Rochoso",
    summary:
      "O menor e mais interno planeta do Sistema Solar, com superfície repleta de crateras e variações térmicas extremas.",
    diameter: "4.879 km",
    distance: "57,9 milhões km",
    orbitalPeriod: "88 dias",
    rotation: "58,6 dias",
    slug: "mercurio",
  },
  venus: {
    name: "Vênus",
    category: "Planeta Rochoso",
    summary:
      "Envolto por densas nuvens de ácido sulfúrico e dióxido de carbono, é o planeta mais quente do Sistema Solar.",
    diameter: "12.104 km",
    distance: "108,2 milhões km",
    orbitalPeriod: "224,7 dias",
    rotation: "243 dias (retróg.)",
    slug: "venus",
  },
  terra: {
    name: "Terra",
    category: "Planeta Rochoso",
    summary:
      "Nosso mundo oceânico com atmosfera rica em nitrogênio e oxigênio, campo magnético protetor e biosfera ativa.",
    diameter: "12.756 km",
    distance: "149,6 milhões km",
    orbitalPeriod: "365,25 dias",
    rotation: "23h 56min",
    slug: "terra",
  },
  marte: {
    name: "Marte",
    category: "Planeta Rochoso",
    summary:
      "O Planeta Vermelho abriga o vulcão Olympus Mons, cânions gigantescos e vestígios geológicos de antigos rios.",
    diameter: "6.792 km",
    distance: "227,9 milhões km",
    orbitalPeriod: "687 dias",
    rotation: "24h 37min",
    slug: "marte",
  },
  jupiter: {
    name: "Júpiter",
    category: "Gigante Gasoso",
    summary:
      "O maior planeta do Sistema Solar, conhecido por suas faixas de nuvens turbulentas e pela Grande Mancha Vermelha.",
    diameter: "142.984 km",
    distance: "778,5 milhões km",
    orbitalPeriod: "11,86 anos",
    rotation: "9h 56min",
    slug: "jupiter",
  },
  saturno: {
    name: "Saturno",
    category: "Gigante Gasoso",
    summary:
      "Célebre pelo mais extenso e brilhante sistema de anéis de gelo e rocha do Sistema Solar e por luas como Titã.",
    diameter: "120.536 km",
    distance: "1,43 bilhão km",
    orbitalPeriod: "29,45 anos",
    rotation: "10h 42min",
    slug: "saturno",
  },
  urano: {
    name: "Urano",
    category: "Gigante de Gelo",
    summary:
      "Gigante gelado de tonalidade azul-ciano devido ao metano atmosférico, girando inclinado a 97,8° em sua órbita.",
    diameter: "51.118 km",
    distance: "2,87 bilhões km",
    orbitalPeriod: "84 anos",
    rotation: "17h 14min",
    slug: "urano",
  },
  netuno: {
    name: "Netuno",
    category: "Gigante de Gelo",
    summary:
      "O planeta mais distante do Sol, varrido pelos ventos supersônicos mais velozes do Sistema Solar.",
    diameter: "49.528 km",
    distance: "4,50 bilhões km",
    orbitalPeriod: "164,8 anos",
    rotation: "16h 06min",
    slug: "netuno",
  },
};

const EARTH_CORE_LAYERS: readonly {
  id: EarthCoreLayerId;
  name: string;
  dotClass: string;
  ringClass: string;
  description: string;
  thickness: string;
  temperature: string;
}[] = [
  {
    id: "terra-crosta",
    name: "Crosta",
    dotClass: "bg-cosmos-accent",
    ringClass: "border-cosmos-accent shadow-[0_0_12px_rgba(77,166,255,0.65)]",
    description:
      "Camada rochosa superficial fina onde repousam os continentes, o assoalho oceânico e toda a biosfera terrestre.",
    thickness: "5 a 70 km",
    temperature: "~ 0 °C a 400 °C",
  },
  {
    id: "terra-manto",
    name: "Manto",
    dotClass: "bg-cosmos-cold",
    ringClass: "border-cosmos-cold shadow-[0_0_12px_rgba(92,225,230,0.65)]",
    description:
      "Camada rochosa quente de silicatos que se estende abaixo da crosta e impulsiona a deriva das placas tectônicas.",
    thickness: "~ 2.900 km",
    temperature: "~ 1.000 °C a 3.700 °C",
  },
  {
    id: "terra-nucleo-externo",
    name: "Núcleo Externo",
    dotClass: "bg-cosmos-warning",
    ringClass: "border-cosmos-warning shadow-[0_0_12px_rgba(245,184,75,0.65)]",
    description:
      "Liga líquida de ferro e níquel em convecção contínua responsável por gerar o campo geomagnético protetor da Terra.",
    thickness: "~ 2.200 km",
    temperature: "~ 4.000 °C a 5.000 °C",
  },
  {
    id: "terra-nucleo-interno",
    name: "Núcleo Interno",
    dotClass: "bg-cosmos-danger",
    ringClass: "border-cosmos-danger shadow-[0_0_12px_rgba(248,113,113,0.65)]",
    description:
      "Esfera sólida e densa de ferro e níquel mantida coesa pela pressão gravitacional extrema no centro do planeta.",
    thickness: "~ 1.220 km (raio)",
    temperature: "~ 5.400 °C",
  },
];

const CONSTELLATION_IMAGES: Record<string, string> = {
  orion: "https://images-assets.nasa.gov/image/PIA09579/PIA09579~medium.jpg",
  default:
    "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
};

export interface CosmosExplorerHubProps {
  initialMode?: ExplorerMode;
}

export function CosmosExplorerHub({
  initialMode = "sistema-solar",
}: CosmosExplorerHubProps) {
  const { liteMode, reducedMotion } = useObservatory();

  const [mode, setMode] = useState<ExplorerMode>(() => {
    if (typeof window !== "undefined") {
      const qMode = new URLSearchParams(window.location.search).get("modo");
      if (
        qMode === "sistema-solar" ||
        qMode === "camadas" ||
        qMode === "constelacoes" ||
        qMode === "astronauta"
      ) {
        return qMode;
      }
    }
    return initialMode;
  });
  const [selectedBodyId, setSelectedBodyId] = useState<ExplorerBodyId | null>(
    "jupiter"
  );
  const [orbitAnimating, setOrbitAnimating] = useState(false);
  const [cameraZoomFocused, setCameraZoomFocused] = useState(false);

  const [activeLayerId, setActiveLayerId] =
    useState<EarthCoreLayerId>("terra-manto");

  const defaultConstellation =
    CONSTELLATIONS.find((c) => c.id === "orion")?.id ?? CONSTELLATIONS[0].id;
  const [selectedConstellationId, setSelectedConstellationId] =
    useState<string>(defaultConstellation);
  const [constellationQuery, setConstellationQuery] = useState("");

  const [selectedBeaconId, setSelectedBeaconId] =
    useState<string>("conquistas");
  const [webglFailed, setWebglFailed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onPop = () => {
      const qMode = new URLSearchParams(window.location.search).get("modo");
      if (
        qMode === "sistema-solar" ||
        qMode === "camadas" ||
        qMode === "constelacoes" ||
        qMode === "astronauta"
      ) {
        setMode(qMode);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const filteredConstellations = useMemo(() => {
    const q = constellationQuery.trim().toLowerCase();
    if (!q) return CONSTELLATIONS;
    return CONSTELLATIONS.filter(
      (c) =>
        c.namePt.toLowerCase().includes(q) ||
        c.latinName.toLowerCase().includes(q) ||
        c.brightestStar.toLowerCase().includes(q)
    );
  }, [constellationQuery]);

  const activeConstellation =
    CONSTELLATIONS.find((c) => c.id === selectedConstellationId) ??
    CONSTELLATIONS[0];

  const activeModeMeta =
    EXPLORER_MODES.find((m) => m.id === mode) ?? EXPLORER_MODES[0];

  const activeBodyDetails = BODY_SHOWCASE_DETAILS[selectedBodyId ?? "jupiter"];

  const activeLayer =
    EARTH_CORE_LAYERS.find((l) => l.id === activeLayerId) ??
    EARTH_CORE_LAYERS[1];

  return (
    <div className="relative flex min-h-[calc(100dvh-68px)] w-full flex-col overflow-hidden bg-cosmos-bg lg:h-[calc(100dvh-68px)]">
      {/* Palco 3D ocupando a tela inteira atrás dos painéis de vidro (idêntico às Telas 2, 3, 4 e 5) */}
      <div className="relative h-[540px] w-full shrink-0 lg:absolute lg:inset-0 lg:h-full">
        {!webglFailed ? (
          <CosmosExplorerScene
            mode={mode}
            selectedBodyId={selectedBodyId}
            onSelectBody={(id) => {
              setSelectedBodyId(id);
              if (id) setCameraZoomFocused(true);
            }}
            orbitAnimating={orbitAnimating}
            cameraZoomFocused={cameraZoomFocused}
            activeLayerId={activeLayerId}
            onSelectLayer={setActiveLayerId}
            selectedConstellationId={selectedConstellationId}
            onSelectConstellation={setSelectedConstellationId}
            showConstellationLines={true}
            showConstellationNames={true}
            selectedBeaconId={selectedBeaconId}
            onSelectBeacon={setSelectedBeaconId}
            reducedMotion={reducedMotion}
            liteMode={liteMode}
            paused={!tabVisible}
            onWebglError={() => setWebglFailed(true)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="font-display text-lg text-cosmos-text">
              WebGL indisponível neste dispositivo
            </p>
            <ButtonLink href="/universo" variant="primary" size="md">
              Abrir Enciclopédia do Universo
            </ButtonLink>
          </div>
        )}

        {/* Cabeçalho flutuante superior esquerdo sobre o espaço (Telas 2, 3, 4 e 5) */}
        <div className="pointer-events-none absolute top-5 right-4 left-4 z-20 mx-auto max-w-content sm:top-7 sm:right-6 sm:left-6 lg:right-8 lg:left-8">
          <div className="pointer-events-auto inline-flex flex-col gap-3">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-4xl">
                {activeModeMeta.heading}
              </h1>
              <p className="mt-1 text-sm text-cosmos-text-muted">
                {activeModeMeta.subtitle}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Modos do Explorar 3D"
              className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-cosmos-border/80 bg-cosmos-surface/85 p-1 backdrop-blur-xl"
            >
              {EXPLORER_MODES.map((item) => {
                const active = item.id === mode;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(item.id)}
                    className={cn(
                      "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all",
                      active
                        ? "cosmos-btn-glow font-semibold text-cosmos-text"
                        : "text-cosmos-text-muted hover:text-cosmos-text"
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Controles inferiores discretos — Tela 2 (Sistema Solar) */}
        {mode === "sistema-solar" && (
          <div className="pointer-events-none absolute right-4 bottom-5 left-4 z-20 mx-auto flex max-w-content flex-wrap items-center justify-between gap-3 sm:right-6 sm:left-6 lg:right-8 lg:left-8">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOrbitAnimating((v) => !v)}
                aria-label={
                  orbitAnimating ? "Pausar órbitas" : "Animar órbitas"
                }
                title={orbitAnimating ? "Pausar órbitas" : "Animar órbitas"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface/85 text-cosmos-text-muted backdrop-blur-md transition-colors hover:border-cosmos-accent hover:text-cosmos-text"
              >
                {orbitAnimating ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setCameraZoomFocused((v) => !v)}
                aria-pressed={cameraZoomFocused}
                aria-label="Focar câmera no planeta selecionado"
                title="Zoom no planeta selecionado"
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors",
                  cameraZoomFocused
                    ? "border-cosmos-accent bg-cosmos-cta/30 text-cosmos-accent"
                    : "border-cosmos-border bg-cosmos-surface/85 text-cosmos-text-muted hover:border-cosmos-accent hover:text-cosmos-text"
                )}
              >
                <Focus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setOrbitAnimating(false);
                  setCameraZoomFocused(false);
                  setSelectedBodyId("jupiter");
                }}
                aria-label="Restaurar alinhamento padrão"
                title="Restaurar visão padrão"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface/85 text-cosmos-text-muted backdrop-blur-md transition-colors hover:border-cosmos-accent hover:text-cosmos-text"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <div className="no-scrollbar hidden items-center gap-1 overflow-x-auto rounded-full border border-cosmos-border/75 bg-cosmos-surface/80 px-2 py-1 backdrop-blur-md md:flex">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBodyId("sol");
                    setCameraZoomFocused(true);
                  }}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                    selectedBodyId === "sol"
                      ? "bg-cosmos-cta text-cosmos-text"
                      : "text-cosmos-text-muted hover:text-cosmos-text"
                  )}
                >
                  Sol
                </button>
                {PLANETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedBodyId(p.id);
                      setCameraZoomFocused(true);
                    }}
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                      selectedBodyId === p.id
                        ? "bg-cosmos-cta text-cosmos-text"
                        : "text-cosmos-text-muted hover:text-cosmos-text"
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Barra inferior de dica — Tela 5 (Astronauta 3D) */}
        {mode === "astronauta" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center px-4">
            <div className="cosmos-glass inline-flex items-center gap-4 rounded-full px-5 py-2 text-xs text-cosmos-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Compass
                  className="h-3.5 w-3.5 text-cosmos-accent"
                  aria-hidden="true"
                />
                Arraste para rotacionar
              </span>
              <span aria-hidden="true" className="text-cosmos-border-strong">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ZoomIn
                  className="h-3.5 w-3.5 text-cosmos-accent"
                  aria-hidden="true"
                />
                Zoom
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* PAINÉIS FLUTUANTES DE CADA MODO (DESKTOP OVERLAY / MOBILE ABAIXO)      */}
      {/* ===================================================================== */}

      <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-content flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:px-8">
        {/* MODO 1: CARD FLUTUANTE À DIREITA — SISTEMA SOLAR (TELA 2) */}
        {mode === "sistema-solar" && (
          <aside
            aria-label={`Detalhes de ${activeBodyDetails.name}`}
            className="cosmos-glass pointer-events-auto w-full rounded-panel p-6 lg:ml-auto lg:w-[330px]"
          >
            <h2 className="font-display text-2xl font-bold text-cosmos-text">
              {activeBodyDetails.name}
            </h2>

            <span className="mt-2 inline-flex rounded-full border border-cosmos-accent/40 bg-cosmos-cta/25 px-3 py-0.5 text-xs font-medium text-cosmos-accent">
              {activeBodyDetails.category}
            </span>

            <p className="mt-3.5 text-xs leading-relaxed text-cosmos-text-muted">
              {activeBodyDetails.summary}
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-cosmos-border/70 pt-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-cosmos-text-muted">Diâmetro</dt>
                <dd className="font-mono font-semibold text-cosmos-text">
                  {activeBodyDetails.diameter}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-cosmos-text-muted">Distância do Sol</dt>
                <dd className="font-mono font-semibold text-cosmos-text">
                  {activeBodyDetails.distance}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-cosmos-text-muted">Período Orbital</dt>
                <dd className="font-mono font-semibold text-cosmos-text">
                  {activeBodyDetails.orbitalPeriod}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-cosmos-text-muted">Rotação</dt>
                <dd className="font-mono font-semibold text-cosmos-text">
                  {activeBodyDetails.rotation}
                </dd>
              </div>
            </dl>

            <Link
              href={`/universo/${activeBodyDetails.slug}`}
              className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-cosmos-border bg-cosmos-surface/90 text-xs font-semibold text-cosmos-text transition-colors hover:border-cosmos-accent/60 hover:bg-cosmos-elevated"
            >
              <span>Ver mais detalhes</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </aside>
        )}

        {/* MODO 2: SELETOR VERTICAL + CARD CONECTADO — CAMADAS DA TERRA (TELA 3) */}
        {mode === "camadas" && (
          <div className="pointer-events-auto flex flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:ml-auto">
            {/* Pílulas verticais com pontos luminosos coloridos */}
            <div
              role="tablist"
              aria-label="Selecionar camada interna da Terra"
              className="flex flex-col gap-2.5 sm:w-52"
            >
              {EARTH_CORE_LAYERS.map((layer) => {
                const active = layer.id === activeLayer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveLayerId(layer.id)}
                    className={cn(
                      "cosmos-glass relative flex items-center gap-3 rounded-control px-4 py-3 text-left text-sm font-medium transition-all",
                      active
                        ? "border-cosmos-accent/70 bg-cosmos-elevated/95 text-cosmos-text"
                        : "text-cosmos-text-muted hover:text-cosmos-text"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                        active ? layer.ringClass : "border-cosmos-border"
                      )}
                    >
                      <span
                        className={cn(
                          "h-2.5 w-2.5 rounded-full",
                          layer.dotClass
                        )}
                      />
                    </span>
                    <span>{layer.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Conector horizontal luminoso entre a pílula ativa e o card */}
            <div
              aria-hidden="true"
              className="hidden h-[1px] w-8 bg-cosmos-accent/60 sm:block"
            />

            {/* Card de detalhes da camada (idêntico à Tela 3) */}
            <aside
              aria-label={`Detalhes da camada ${activeLayer.name}`}
              className="cosmos-glass w-full rounded-panel p-6 sm:w-[310px]"
            >
              <h2 className="font-display text-2xl font-bold text-cosmos-text">
                {activeLayer.name}
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-cosmos-text-muted">
                {activeLayer.description}
              </p>

              <dl className="mt-5 space-y-3 border-t border-cosmos-border/70 pt-4">
                <div>
                  <dt className="text-[11px] text-cosmos-text-muted">
                    Espessura
                  </dt>
                  <dd className="mt-0.5 font-display text-lg font-bold text-cosmos-text">
                    {activeLayer.thickness}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-cosmos-text-muted">
                    Temperatura
                  </dt>
                  <dd className="mt-0.5 font-display text-lg font-bold text-cosmos-text">
                    {activeLayer.temperature}
                  </dd>
                </div>
              </dl>

              <Link
                href="/universo/terra"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-cosmos-accent hover:underline"
              >
                <span>Ver ficha completa e atmosfera</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}

        {/* MODO 3: LISTA À ESQUERDA + CARD À DIREITA — CONSTELAÇÕES (TELA 4) */}
        {mode === "constelacoes" && (
          <div className="pointer-events-none flex w-full flex-col justify-between gap-5 lg:mt-24 lg:flex-row lg:items-center">
            {/* Sidebar esquerda com busca e lista */}
            <aside
              aria-label="Lista de constelações"
              className="cosmos-glass pointer-events-auto flex max-h-[370px] w-full flex-col rounded-panel p-3.5 lg:w-[250px]"
            >
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-cosmos-text-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={constellationQuery}
                  onChange={(e) => setConstellationQuery(e.target.value)}
                  placeholder="Buscar constelação..."
                  aria-label="Buscar constelação"
                  className="h-9 w-full rounded-control border border-cosmos-border bg-cosmos-bg/85 pr-3 pl-8 text-xs text-cosmos-text placeholder:text-cosmos-text-muted/70 focus:border-cosmos-accent focus:outline-none"
                />
              </div>

              <ul className="mt-3 flex-1 space-y-1 overflow-y-auto pr-1">
                {filteredConstellations.map((c) => {
                  const active = c.id === activeConstellation.id;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedConstellationId(c.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-control px-3 py-2 text-left text-xs transition-colors",
                          active
                            ? "border border-cosmos-accent/55 bg-cosmos-cta/25 font-semibold text-cosmos-text"
                            : "text-cosmos-text-muted hover:bg-cosmos-elevated/70 hover:text-cosmos-text"
                        )}
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <Sparkles
                            className={cn(
                              "h-3 w-3 shrink-0",
                              active
                                ? "text-cosmos-accent"
                                : "text-cosmos-text-muted/60"
                            )}
                            aria-hidden="true"
                          />
                          <span className="truncate">{c.namePt}</span>
                        </span>
                        <span className="font-mono text-[10px] text-cosmos-text-muted">
                          {c.stars.length}★
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>

            {/* Card direito de detalhes da constelação */}
            <aside
              aria-label={`Detalhes de ${activeConstellation.namePt}`}
              className="cosmos-glass pointer-events-auto w-full rounded-panel p-5 lg:w-[290px]"
            >
              <h2 className="font-display text-2xl font-bold text-cosmos-text">
                {activeConstellation.namePt}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-cosmos-text-muted">
                {activeConstellation.summary}
              </p>

              <div className="cosmos-image-veil mt-3.5 aspect-[16/9] w-full overflow-hidden rounded-control border border-cosmos-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    CONSTELLATION_IMAGES[activeConstellation.id] ??
                    CONSTELLATION_IMAGES.default
                  }
                  alt={`Campo estelar na região de ${activeConstellation.namePt} (NASA)`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-3.5 border-t border-cosmos-border/70 pt-3">
                <p className="text-[11px] text-cosmos-text-muted">
                  Estrelas principais
                </p>
                <p className="mt-0.5 text-xs font-semibold text-cosmos-text">
                  {activeConstellation.stars
                    .slice(0, 3)
                    .map((s) => s.name)
                    .join(", ")}
                </p>
              </div>

              <Link
                href="/universo/vizinhanca"
                className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-cosmos-border bg-cosmos-surface/90 text-xs font-semibold text-cosmos-text transition-colors hover:border-cosmos-accent/60 hover:bg-cosmos-elevated"
              >
                <span>Ver detalhes</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}

        {/* MODO 4: PÍLULAS INTERATIVAS À ESQUERDA — ASTRONAUTA 3D (TELA 5) */}
        {mode === "astronauta" && (
          <div className="pointer-events-auto mt-16 flex w-full max-w-xs flex-col gap-3">
            {ASTRONAUT_BEACONS.map((beacon, idx) => {
              const Icon = idx === 0 ? Rocket : idx === 1 ? Satellite : Wrench;
              const iconColor =
                idx === 0
                  ? "text-cosmos-accent border-cosmos-accent/40 bg-cosmos-cta/20"
                  : idx === 1
                    ? "text-cosmos-warning border-cosmos-warning/40 bg-cosmos-warning/15"
                    : "text-cosmos-cold border-cosmos-cold/40 bg-cosmos-cold/15";

              return (
                <Link
                  key={beacon.id}
                  href={beacon.href ?? "/universo"}
                  onMouseEnter={() => setSelectedBeaconId(beacon.id)}
                  className="cosmos-glass group flex items-center gap-3.5 rounded-full px-4 py-3 transition-all hover:translate-x-1 hover:border-cosmos-accent/60"
                >
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                      iconColor
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-cosmos-text">
                      {beacon.label}
                    </p>
                    <p className="truncate text-[11px] text-cosmos-text-muted">
                      {beacon.subtitle}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-cosmos-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cosmos-accent"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
