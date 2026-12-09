"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ASTRONAUT_BEACONS,
  type ExplorerMode,
} from "@/components/explorer/CosmosExplorerScene";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { ButtonLink, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { CONSTELLATIONS } from "@/lib/solar/constellations";
import {
  PLANET_LAYERS_CATALOG,
  type ExplorerBodyId,
} from "@/lib/solar/planet-layers";
import { PLANETS } from "@/lib/solar/planets";
import { getUniverseObjectById } from "@/lib/universe";

const CosmosExplorerScene = dynamic(
  () =>
    import("@/components/explorer/CosmosExplorerScene").then(
      (m) => m.CosmosExplorerScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-cosmos-bg">
        <Skeleton className="h-full w-full" />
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
    label: "Camadas 3D",
    heading: "Camadas da Terra & Planetas",
    subtitle: "Explore a estrutura interna e a atmosfera em corte transversal",
  },
  {
    id: "constelacoes",
    label: "Constelações",
    heading: "Constelações",
    subtitle: "Explore o mapa estelar em coordenadas reais J2000",
  },
  {
    id: "astronauta",
    label: "Astronauta 3D",
    heading: "Astronauta 3D",
    subtitle: "Explore o espaço de perto e navegue entre laboratórios",
  },
];

const ALL_BODIES: readonly { id: ExplorerBodyId; label: string }[] = [
  { id: "sol", label: "Sol" },
  ...PLANETS.map((p) => ({ id: p.id as ExplorerBodyId, label: p.name })),
];

export function CosmosExplorerHub() {
  const { liteMode, toggleLiteMode, reducedMotion } = useObservatory();
  const stageRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<ExplorerMode>("sistema-solar");
  const [selectedBodyId, setSelectedBodyId] = useState<ExplorerBodyId | null>(
    null
  );
  const [cutawayBodyId, setCutawayBodyId] = useState<ExplorerBodyId>("terra");
  const [activeLayerId, setActiveLayerId] = useState<string>(
    PLANET_LAYERS_CATALOG.terra.layers[0].id
  );
  const [cutawayOpen, setCutawayOpen] = useState(true);
  const [explodedLayers, setExplodedLayers] = useState(false);

  const [selectedConstellationId, setSelectedConstellationId] =
    useState<string>("cruzeiro-do-sul");
  const [constellationQuery, setConstellationQuery] = useState("");
  const [showConstellationLines, setShowConstellationLines] = useState(true);
  const [showConstellationNames, setShowConstellationNames] = useState(true);

  const [selectedBeaconId, setSelectedBeaconId] =
    useState<string>("sistema-solar");

  const [webglFailed, setWebglFailed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const inspectedUniverseObject = useMemo(() => {
    if (!selectedBodyId) return null;
    return getUniverseObjectById(selectedBodyId);
  }, [selectedBodyId]);

  const activeCutawaySpec = PLANET_LAYERS_CATALOG[cutawayBodyId];
  const activeLayer =
    activeCutawaySpec.layers.find((l) => l.id === activeLayerId) ??
    activeCutawaySpec.layers[0];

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

  const activeBeacon =
    ASTRONAUT_BEACONS.find((b) => b.id === selectedBeaconId) ??
    ASTRONAUT_BEACONS[0];

  const activeModeMeta =
    EXPLORER_MODES.find((m) => m.id === mode) ?? EXPLORER_MODES[0];

  function openBodyLayers(id: ExplorerBodyId) {
    setCutawayBodyId(id);
    setActiveLayerId(PLANET_LAYERS_CATALOG[id].layers[0].id);
    setCutawayOpen(true);
    setMode("camadas");
  }

  return (
    <div
      ref={stageRef}
      className="relative flex min-h-[calc(100dvh-5.25rem)] w-full flex-col overflow-hidden bg-cosmos-bg lg:h-[calc(100dvh-5.25rem)]"
    >
      {/* CABEÇALHO DO EXPLORADOR (TÍTULO EXPRESSIVO + PÍLULAS DE MODO COMO NA REFERÊNCIA) */}
      <div className="relative z-20 border-b border-cosmos-border bg-cosmos-bg/85 px-4 py-2.5 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-xl font-semibold tracking-[-0.025em] text-cosmos-text sm:text-2xl">
              {activeModeMeta.heading}
            </h1>
            <p className="text-xs text-cosmos-text-muted sm:text-sm">
              {activeModeMeta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
            <div
              role="tablist"
              aria-label="Modos do Explorador 3D"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-cosmos-border bg-cosmos-surface/80 p-1 backdrop-blur-md"
            >
              {EXPLORER_MODES.map((m) => {
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(m.id)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150",
                      active
                        ? "bg-white font-semibold text-[#071020] shadow-[0_0_20px_rgba(255,255,255,0.28)]"
                        : "text-cosmos-text-muted hover:text-cosmos-text"
                    )}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden items-center gap-2 font-mono text-[11px] xl:flex">
              <Link
                href="/universo/orrery"
                className="rounded-full border border-cosmos-border bg-cosmos-surface/70 px-3 py-1.5 text-cosmos-text-muted transition-colors hover:border-cosmos-sky/50 hover:text-cosmos-sky"
              >
                Orrery ↗
              </Link>
              <button
                type="button"
                aria-pressed={liteMode}
                onClick={toggleLiteMode}
                className={cn(
                  "rounded-full border px-3 py-1.5 transition-colors",
                  liteMode
                    ? "border-cosmos-accent/60 bg-cosmos-accent/15 text-cosmos-accent"
                    : "border-cosmos-border bg-cosmos-surface/70 text-cosmos-text-muted hover:border-cosmos-sky/40 hover:text-cosmos-text"
                )}
              >
                Modo leve: {liteMode ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ÁREA PRINCIPAL 3D + PAINÉIS TRANSLÚCIDOS ESTILO ESTÚDIO */}
      <div className="relative flex min-h-[540px] flex-1 flex-col overflow-hidden lg:min-h-0 lg:flex-row">
        {/* PAINEL ESQUERDO EM CONSTELAÇÕES (lista pesquisável como no painel 4 da referência) */}
        {mode === "constelacoes" && (
          <aside
            aria-label="Lista de constelações"
            className="z-20 order-2 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface/85 backdrop-blur-xl lg:order-1 lg:h-full lg:w-64 lg:border-t-0 lg:border-r"
          >
            <div className="border-b border-cosmos-border p-3.5">
              <label htmlFor="constellation-search" className="sr-only">
                Buscar constelação
              </label>
              <input
                id="constellation-search"
                type="search"
                value={constellationQuery}
                onChange={(e) => setConstellationQuery(e.target.value)}
                placeholder="Buscar constelação..."
                className="h-9 w-full rounded-full border border-cosmos-border bg-cosmos-bg/80 px-3.5 text-xs text-cosmos-text placeholder:text-cosmos-text-subtle focus:border-cosmos-sky/60"
              />
            </div>

            <div className="flex-1 overflow-y-auto p-2.5">
              <ul className="grid grid-cols-2 gap-1 lg:grid-cols-1">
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
                            ? "border border-cosmos-sky/45 bg-cosmos-deep/80 font-medium text-white"
                            : "border border-transparent text-cosmos-text-muted hover:bg-white/[0.04] hover:text-cosmos-text"
                        )}
                      >
                        <span className="truncate">{c.namePt}</span>
                        <span className="font-mono text-[10px] text-cosmos-cyan">
                          {c.stars.length}★
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        )}

        {/* PAINEL ESQUERDO EM ASTRONAUTA 3D (botões de navegação como no painel 5 da referência) */}
        {mode === "astronauta" && (
          <aside
            aria-label="Destinos do astronauta 3D"
            className="z-20 order-2 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface/85 backdrop-blur-xl lg:order-1 lg:h-full lg:w-80 lg:border-t-0 lg:border-r"
          >
            <div className="border-b border-cosmos-border p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                Navegação espacial
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-cosmos-text">
                {activeBeacon.label}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                {activeBeacon.subtitle}
              </p>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
              {ASTRONAUT_BEACONS.map((beacon) => {
                const active = beacon.id === activeBeacon.id;
                return (
                  <button
                    key={beacon.id}
                    type="button"
                    onClick={() => setSelectedBeaconId(beacon.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-card border p-3 text-left transition-all",
                      active
                        ? "border-cosmos-sky/55 bg-cosmos-deep/80 text-white"
                        : "border-cosmos-border bg-cosmos-bg/55 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: beacon.color }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-cosmos-text">
                        {beacon.label}
                      </span>
                      <span className="block truncate text-[11px] text-cosmos-text-subtle">
                        {beacon.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-cosmos-border p-4">
              {activeBeacon.targetMode ? (
                <button
                  type="button"
                  onClick={() => setMode(activeBeacon.targetMode!)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-white text-xs font-semibold uppercase tracking-[0.14em] text-[#071020] shadow-[0_0_24px_rgba(255,255,255,0.28)] transition-all hover:bg-[#f0f7ff] hover:shadow-[0_0_32px_rgba(255,255,255,0.44)]"
                >
                  Abrir {activeBeacon.label} →
                </button>
              ) : activeBeacon.href ? (
                <ButtonLink
                  href={activeBeacon.href}
                  variant="primary"
                  size="md"
                  className="w-full"
                >
                  Viajar para {activeBeacon.label} →
                </ButtonLink>
              ) : null}
            </div>
          </aside>
        )}

        {/* PALCO WEBGL PRINCIPAL (min-w-0 garante que nunca empurra painéis para fora!) */}
        <div className="relative order-1 min-h-[420px] min-w-0 flex-1 overflow-hidden lg:order-2 lg:min-h-0">
          {!webglFailed ? (
            <CosmosExplorerScene
              mode={mode}
              selectedBodyId={
                mode === "camadas" ? cutawayBodyId : selectedBodyId
              }
              onSelectBody={(id) => {
                setSelectedBodyId(id);
                if (id) setCutawayBodyId(id);
              }}
              activeLayerId={activeLayerId}
              onSelectLayer={setActiveLayerId}
              cutawayOpen={cutawayOpen}
              explodedLayers={explodedLayers}
              selectedConstellationId={selectedConstellationId}
              onSelectConstellation={setSelectedConstellationId}
              showConstellationLines={showConstellationLines}
              showConstellationNames={showConstellationNames}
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
              <p className="max-w-md text-sm text-cosmos-text-muted">
                Você pode continuar explorando todas as fichas verificadas,
                camadas e dados científicos pela enciclopédia HTML acessível.
              </p>
              <ButtonLink href="/universo" variant="primary" size="md">
                Abrir Enciclopédia do Universo
              </ButtonLink>
            </div>
          )}

          {/* Dica discreta em vidro translúcido */}
          <div className="pointer-events-none absolute top-3.5 left-4 z-10 rounded-full border border-cosmos-border bg-cosmos-bg/75 px-3.5 py-1 font-mono text-[10px] text-cosmos-text-muted backdrop-blur-md">
            {mode === "sistema-solar" &&
              "Arraste para orbitar · Roda para zoom · Clique no Sol ou em qualquer planeta"}
            {mode === "camadas" &&
              "Arraste para girar o corte 3D · Clique em uma camada para destacar"}
            {mode === "constelacoes" &&
              "Arraste o céu em 360° · Passe o mouse sobre uma estrela para ver o nome"}
            {mode === "astronauta" &&
              "Arraste para rotacionar · Escolha um destino no painel ou nos portais 3D"}
          </div>
        </div>

        {/* PAINEL DIREITO: SISTEMA SOLAR (fiel ao card flutuante de Júpiter na referência) */}
        {mode === "sistema-solar" && inspectedUniverseObject && (
          <aside
            aria-label={`Ficha rápida de ${inspectedUniverseObject.namePt}`}
            className="z-20 order-3 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface/88 backdrop-blur-xl lg:h-full lg:w-[360px] lg:border-t-0 lg:border-l"
          >
            <div className="flex items-start justify-between gap-3 border-b border-cosmos-border p-5">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-cosmos-text">
                  {inspectedUniverseObject.namePt}
                </h2>
                <span className="mt-1.5 inline-block rounded-full border border-cosmos-sky/35 bg-cosmos-deep/75 px-2.5 py-0.5 font-mono text-[10px] text-cosmos-sky">
                  {inspectedUniverseObject.classificationLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBodyId(null)}
                aria-label="Fechar painel e voltar ao sistema solar"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-cosmos-border text-cosmos-text-muted transition-colors hover:border-cosmos-sky/50 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                {inspectedUniverseObject.summary}
              </p>

              <dl className="divide-y divide-cosmos-border/70 border-y border-cosmos-border/70">
                {inspectedUniverseObject.keyData.slice(0, 4).map((d) => (
                  <div
                    key={d.key}
                    className="flex items-baseline justify-between gap-3 py-2.5"
                  >
                    <dt className="text-xs text-cosmos-text-subtle">
                      {d.label}
                    </dt>
                    <dd className="font-mono text-xs font-medium text-cosmos-text">
                      {d.value}
                      {d.unit ? ` ${d.unit}` : ""}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                  Fatos verificados
                </p>
                <ul className="space-y-2.5 text-xs leading-relaxed text-cosmos-text-muted">
                  {inspectedUniverseObject.facts.slice(0, 3).map((fact) => (
                    <li
                      key={fact.id}
                      className="border-l-2 border-cosmos-sky/45 pl-3"
                    >
                      {fact.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-cosmos-border bg-cosmos-bg/80 p-4">
              {selectedBodyId && (
                <button
                  type="button"
                  onClick={() => openBodyLayers(selectedBodyId)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full border border-cosmos-sky/45 bg-cosmos-deep/70 text-xs font-medium text-cosmos-sky transition-colors hover:bg-cosmos-deep hover:text-white"
                >
                  Ver camadas internas em 3D →
                </button>
              )}
              <ButtonLink
                href={`/universo/${inspectedUniverseObject.slug}`}
                variant="primary"
                size="md"
                className="w-full"
              >
                Ver mais detalhes →
              </ButtonLink>
            </div>
          </aside>
        )}

        {/* PAINEL DIREITO: CAMADAS 3D (grid de 2 colunas com nós coloridos + card de detalhe amplo) */}
        {mode === "camadas" && (
          <aside
            aria-label={`Camadas internas de ${activeCutawaySpec.namePt}`}
            className="z-20 order-3 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface/88 backdrop-blur-xl lg:h-full lg:w-[390px] lg:border-t-0 lg:border-l"
          >
            <div className="border-b border-cosmos-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-cosmos-text">
                  {activeCutawaySpec.namePt}
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={explodedLayers}
                    onClick={() => setExplodedLayers((v) => !v)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors",
                      explodedLayers
                        ? "border-cosmos-sky bg-cosmos-deep text-cosmos-sky"
                        : "border-cosmos-border bg-cosmos-bg/60 text-cosmos-text-muted hover:border-cosmos-sky/50 hover:text-white"
                    )}
                  >
                    {explodedLayers ? "Unir camadas" : "Separar camadas"}
                  </button>
                  <button
                    type="button"
                    aria-pressed={cutawayOpen}
                    onClick={() => setCutawayOpen((v) => !v)}
                    className="rounded-full border border-cosmos-border bg-cosmos-bg/60 px-2.5 py-1 font-mono text-[10px] text-cosmos-text-muted transition-colors hover:border-cosmos-sky/50 hover:text-white"
                  >
                    {cutawayOpen ? "Fechar esfera" : "Abrir corte"}
                  </button>
                </div>
              </div>
              <p className="mt-1 text-xs text-cosmos-text-muted">
                {activeCutawaySpec.subtitle}
              </p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <div className="grid grid-cols-2 gap-1.5">
                {activeCutawaySpec.layers.map((layer) => {
                  const active = layer.id === activeLayer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayerId(layer.id)}
                      className={cn(
                        "flex flex-col items-start rounded-control border px-2.5 py-2 text-left transition-all",
                        active
                          ? "border-cosmos-sky/60 bg-cosmos-deep/85 text-white shadow-[0_0_20px_-8px_rgba(66,217,232,0.5)]"
                          : "border-cosmos-border bg-cosmos-bg/55 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                      )}
                    >
                      <span className="flex w-full items-center gap-2 text-[11px] font-medium leading-tight">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/20"
                          style={{ backgroundColor: layer.colorHex }}
                        />
                        <span className="truncate">{layer.name}</span>
                      </span>
                      <span className="mt-0.5 pl-4 font-mono text-[9px] uppercase text-cosmos-cyan/80">
                        {layer.kind}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Card detalhado (como o card "Manto" na referência!) */}
              <div className="cosmos-card-surface space-y-3 rounded-card p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                  Estrutura selecionada
                </p>
                <h3 className="font-display text-lg font-semibold text-cosmos-text">
                  {activeLayer.name}
                </h3>
                <p className="text-xs leading-relaxed text-cosmos-text-muted">
                  {activeLayer.role}
                </p>
                <dl className="space-y-2 border-t border-cosmos-border pt-3 font-mono text-[11px]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-cosmos-text-subtle">Espessura</dt>
                    <dd className="text-right text-cosmos-cyan">
                      {activeLayer.thickness}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-cosmos-text-subtle">Composição</dt>
                    <dd className="mt-0.5 text-cosmos-text">
                      {activeLayer.composition}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="border-t border-cosmos-border bg-cosmos-bg/85 px-4 py-3 font-mono text-[10px] text-cosmos-text-subtle">
              Fonte:{" "}
              <a
                href={activeCutawaySpec.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-sky underline underline-offset-2 hover:text-cosmos-cyan"
              >
                {activeCutawaySpec.sourceName} ↗
              </a>
            </div>
          </aside>
        )}

        {/* PAINEL DIREITO: CONSTELAÇÕES (card translúcido à direita como no painel 4 da referência) */}
        {mode === "constelacoes" && (
          <aside
            aria-label={`Detalhes de ${activeConstellation.namePt}`}
            className="z-20 order-3 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface/88 backdrop-blur-xl lg:h-full lg:w-[340px] lg:border-t-0 lg:border-l"
          >
            <div className="border-b border-cosmos-border p-5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                Constelação IAU · {activeConstellation.latinName}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-cosmos-text">
                {activeConstellation.namePt}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={showConstellationLines}
                  onClick={() => setShowConstellationLines((v) => !v)}
                  className={cn(
                    "rounded-full border px-3 py-1 font-mono text-[10px] transition-colors",
                    showConstellationLines
                      ? "border-cosmos-sky/60 bg-cosmos-deep/80 text-cosmos-sky"
                      : "border-cosmos-border text-cosmos-text-muted"
                  )}
                >
                  Linhas: {showConstellationLines ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  aria-pressed={showConstellationNames}
                  onClick={() => setShowConstellationNames((v) => !v)}
                  className={cn(
                    "rounded-full border px-3 py-1 font-mono text-[10px] transition-colors",
                    showConstellationNames
                      ? "border-cosmos-sky/60 bg-cosmos-deep/80 text-cosmos-sky"
                      : "border-cosmos-border text-cosmos-text-muted"
                  )}
                >
                  Nomes: {showConstellationNames ? "ON" : "OFF"}
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                {activeConstellation.summary}
              </p>

              <dl className="divide-y divide-cosmos-border/70 border-y border-cosmos-border/70 font-mono text-xs">
                <div className="flex justify-between gap-2 py-2.5">
                  <dt className="text-cosmos-text-subtle">Hemisfério</dt>
                  <dd className="text-cosmos-text">
                    {activeConstellation.hemisphere}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 py-2.5">
                  <dt className="text-cosmos-text-subtle">Estrela principal</dt>
                  <dd className="text-cosmos-cyan">
                    {activeConstellation.brightestStar}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-cosmos-text-subtle">
                    Melhor época no Brasil
                  </dt>
                  <dd className="mt-1 font-sans text-xs text-cosmos-text">
                    {activeConstellation.bestSeasonBrazil}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                  Estrelas mapeadas ({activeConstellation.stars.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeConstellation.stars.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full border border-cosmos-border bg-cosmos-bg/65 px-2.5 py-0.5 font-mono text-[10px] text-cosmos-text-muted"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* BARRA INFERIOR MINIMALISTA DE PLANETAS (Sistema Solar e Camadas 3D) */}
      {(mode === "sistema-solar" || mode === "camadas") && (
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-1.5 border-t border-cosmos-border bg-cosmos-bg/90 px-4 py-2.5 backdrop-blur-xl">
          {mode === "sistema-solar" && (
            <button
              type="button"
              onClick={() => setSelectedBodyId(null)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors",
                selectedBodyId === null
                  ? "border-cosmos-sky/60 bg-cosmos-deep/85 text-white"
                  : "border-cosmos-border text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
              )}
            >
              Visão geral
            </button>
          )}

          {ALL_BODIES.map((body) => {
            const active =
              mode === "camadas"
                ? cutawayBodyId === body.id
                : selectedBodyId === body.id;
            return (
              <button
                key={body.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (mode === "camadas") {
                    setCutawayBodyId(body.id);
                    setActiveLayerId(
                      PLANET_LAYERS_CATALOG[body.id].layers[0].id
                    );
                  } else {
                    setSelectedBodyId((prev) =>
                      prev === body.id ? null : body.id
                    );
                  }
                }}
                className={cn(
                  "rounded-full border px-3 py-1 font-mono text-[11px] transition-all",
                  active
                    ? body.id === "sol"
                      ? "border-cosmos-accent/70 bg-cosmos-accent/18 text-cosmos-accent"
                      : "border-cosmos-sky/65 bg-cosmos-deep/85 text-white shadow-[0_0_16px_-6px_rgba(115,191,255,0.65)]"
                    : "border-cosmos-border bg-cosmos-surface/65 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                )}
              >
                {body.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
