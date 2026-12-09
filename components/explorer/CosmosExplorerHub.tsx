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
      <div className="flex h-full w-full items-center justify-center bg-[#060A14]">
        <Skeleton className="h-full w-full" />
      </div>
    ),
  }
);

const EXPLORER_MODES: readonly {
  id: ExplorerMode;
  label: string;
  shortDesc: string;
}[] = [
  {
    id: "sistema-solar",
    label: "Sistema Solar",
    shortDesc: "Sol clicável + 8 planetas",
  },
  {
    id: "camadas",
    label: "Camadas 3D",
    shortDesc: "Corte interno e atmosfera",
  },
  {
    id: "constelacoes",
    label: "Constelações",
    shortDesc: "Céu noturno real J2000",
  },
  {
    id: "astronauta",
    label: "Astronauta 3D",
    shortDesc: "Navegação livre no espaço",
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

  const activeConstellation =
    CONSTELLATIONS.find((c) => c.id === selectedConstellationId) ??
    CONSTELLATIONS[0];

  const activeBeacon =
    ASTRONAUT_BEACONS.find((b) => b.id === selectedBeaconId) ??
    ASTRONAUT_BEACONS[0];

  function openBodyLayers(id: ExplorerBodyId) {
    setCutawayBodyId(id);
    setActiveLayerId(PLANET_LAYERS_CATALOG[id].layers[0].id);
    setCutawayOpen(true);
    setMode("camadas");
  }

  return (
    <div
      ref={stageRef}
      className="relative flex h-[calc(100dvh-5rem)] min-h-[620px] w-full flex-col overflow-hidden bg-[#060A14] sm:h-[calc(100dvh-6rem)]"
    >
      {/* BARRA SUPERIOR DO SIMULADOR (4 modos claros e limpos) */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-cosmos-border bg-cosmos-bg/90 px-4 py-2.5 backdrop-blur-md sm:px-6">
        <div
          role="tablist"
          aria-label="Modos do Explorador 3D"
          className="flex flex-wrap items-center gap-1.5"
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
                  "rounded-control border px-3 py-1.5 font-mono text-xs transition-all",
                  active
                    ? "border-cosmos-accent bg-cosmos-accent/15 text-cosmos-text"
                    : "border-cosmos-border bg-cosmos-surface/70 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                )}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <Link
            href="/universo/orrery"
            className="rounded-control border border-cosmos-border px-2.5 py-1 text-cosmos-text-muted transition-colors hover:border-cosmos-accent hover:text-cosmos-accent"
          >
            Orrery Data Real ↗
          </Link>
          <Link
            href="/universo/vizinhanca"
            className="hidden rounded-control border border-cosmos-border px-2.5 py-1 text-cosmos-text-muted transition-colors hover:border-cosmos-cyan hover:text-cosmos-cyan md:inline-block"
          >
            Mapa Estelar ↗
          </Link>
          <button
            type="button"
            aria-pressed={liteMode}
            onClick={toggleLiteMode}
            className={cn(
              "rounded-control border px-2.5 py-1 transition-colors",
              liteMode
                ? "border-cosmos-accent bg-cosmos-accent/15 text-cosmos-accent"
                : "border-cosmos-border text-cosmos-text-muted hover:border-cosmos-cyan hover:text-cosmos-cyan"
            )}
          >
            Modo leve: {liteMode ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      {/* ÁREA CENTRAL: PALCO 3D + PAINEL LATERAL SEM CORTES */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Palco WebGL com min-w-0 obrigatório para nunca empurrar o painel lateral para fora */}
        <div className="relative min-w-0 flex-1 overflow-hidden">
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

          {/* Dica discreta de controle no canto superior esquerdo */}
          <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-control border border-cosmos-border/80 bg-cosmos-bg/80 px-3 py-1.5 font-mono text-[10px] text-cosmos-text-muted backdrop-blur-xs">
            {mode === "sistema-solar" &&
              "Arraste para orbitar · Roda para zoom · Clique no Sol ou em qualquer planeta"}
            {mode === "camadas" &&
              "Gire o planeta para ver o corte interno · Clique em uma camada para destacar"}
            {mode === "constelacoes" &&
              "Arraste para olhar o céu em 360° · Clique em uma constelação para focar"}
            {mode === "astronauta" &&
              "Clique em qualquer portal espacial para guiar o astronauta 3D"}
          </div>
        </div>

        {/* PAINEL LATERAL CONTEXTUAL (sempre contido, com rolagem interna própria — NUNCA corta!) */}
        {mode === "sistema-solar" && inspectedUniverseObject && (
          <aside
            aria-label={`Ficha rápida de ${inspectedUniverseObject.namePt}`}
            className="z-20 flex h-full w-full max-w-[360px] shrink-0 flex-col border-l border-cosmos-border bg-cosmos-surface/95 backdrop-blur-md"
          >
            <div className="flex items-start justify-between gap-3 border-b border-cosmos-border p-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                  {inspectedUniverseObject.classificationLabel}
                </p>
                <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.03em] text-cosmos-text">
                  {inspectedUniverseObject.namePt}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBodyId(null)}
                aria-label="Fechar painel e voltar ao sistema solar"
                className="flex h-8 w-8 items-center justify-center rounded-control border border-cosmos-border text-cosmos-text-muted transition-colors hover:border-cosmos-cyan hover:text-cosmos-text"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                {inspectedUniverseObject.summary}
              </p>

              <dl className="grid grid-cols-2 gap-3 border-y border-cosmos-border py-3.5">
                {inspectedUniverseObject.keyData.slice(0, 4).map((d) => (
                  <div key={d.key}>
                    <dt className="font-mono text-[10px] uppercase text-cosmos-text-subtle">
                      {d.label}
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs font-medium text-cosmos-text">
                      {d.value}
                      {d.unit ? ` ${d.unit}` : ""}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                  Fatos verificados
                </p>
                <ul className="space-y-2.5 text-xs leading-relaxed text-cosmos-text-muted">
                  {inspectedUniverseObject.facts.slice(0, 3).map((fact) => (
                    <li
                      key={fact.id}
                      className="border-l-2 border-cosmos-border-strong pl-3"
                    >
                      {fact.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Rodapé fixo do painel: botões SEMPRE visíveis, nunca cortados! */}
            <div className="flex flex-col gap-2 border-t border-cosmos-border bg-cosmos-bg/90 p-4">
              {selectedBodyId && (
                <button
                  type="button"
                  onClick={() => openBodyLayers(selectedBodyId)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-control border border-cosmos-cyan bg-cosmos-cyan/15 font-mono text-xs font-medium text-cosmos-cyan transition-colors hover:bg-cosmos-cyan hover:text-[#060A14]"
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
                Abrir ficha completa
              </ButtonLink>
            </div>
          </aside>
        )}

        {mode === "camadas" && (
          <aside
            aria-label={`Camadas internas de ${activeCutawaySpec.namePt}`}
            className="z-20 flex h-full w-full max-w-[380px] shrink-0 flex-col border-l border-cosmos-border bg-cosmos-surface/95 backdrop-blur-md"
          >
            <div className="border-b border-cosmos-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                  Corte transversal 3D
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={explodedLayers}
                    onClick={() => setExplodedLayers((v) => !v)}
                    className={cn(
                      "rounded-control border px-2 py-0.5 font-mono text-[10px] transition-colors",
                      explodedLayers
                        ? "border-cosmos-accent bg-cosmos-accent/15 text-cosmos-accent"
                        : "border-cosmos-border-strong text-cosmos-text hover:border-cosmos-cyan hover:text-cosmos-cyan"
                    )}
                  >
                    {explodedLayers ? "Unir camadas" : "Separar camadas"}
                  </button>
                  <button
                    type="button"
                    aria-pressed={cutawayOpen}
                    onClick={() => setCutawayOpen((v) => !v)}
                    className="rounded-control border border-cosmos-border-strong px-2 py-0.5 font-mono text-[10px] text-cosmos-text hover:border-cosmos-cyan hover:text-cosmos-cyan"
                  >
                    {cutawayOpen ? "Fechar esfera" : "Abrir corte 3D"}
                  </button>
                </div>
              </div>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.03em] text-cosmos-text">
                {activeCutawaySpec.namePt}
              </h2>
              <p className="mt-1 text-xs text-cosmos-text-muted">
                {activeCutawaySpec.subtitle}
              </p>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
              {/* Grid compacto de 2 colunas para as camadas — desafoga o card de explicação */}
              <div className="grid grid-cols-2 gap-1.5">
                {activeCutawaySpec.layers.map((layer) => {
                  const active = layer.id === activeLayer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayerId(layer.id)}
                      className={cn(
                        "flex flex-col items-start rounded-control border px-2.5 py-2 text-left transition-colors",
                        active
                          ? "border-cosmos-accent bg-cosmos-accent/14 text-cosmos-text"
                          : "border-cosmos-border bg-cosmos-bg/55 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                      )}
                    >
                      <span className="flex w-full items-center gap-1.5 text-[11px] font-medium leading-tight">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/25"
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

              {/* Card de explicação agora respira completo sem cortar espessura nem composição */}
              <div className="space-y-2.5 rounded-card border border-cosmos-border-strong bg-cosmos-bg/85 p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                  O que esta camada faz
                </p>
                <h3 className="font-display text-base font-semibold text-cosmos-text">
                  {activeLayer.name}
                </h3>
                <p className="text-xs leading-relaxed text-cosmos-text-muted">
                  {activeLayer.role}
                </p>
                <div className="space-y-1.5 border-t border-cosmos-border pt-2.5 font-mono text-[11px]">
                  <p className="text-cosmos-text-subtle">
                    Espessura:{" "}
                    <span className="text-cosmos-cyan">
                      {activeLayer.thickness}
                    </span>
                  </p>
                  <p className="text-cosmos-text-subtle">
                    Composição:{" "}
                    <span className="text-cosmos-text">
                      {activeLayer.composition}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-cosmos-border bg-cosmos-bg/90 px-4 py-3 font-mono text-[10px] text-cosmos-text-subtle">
              Fonte:{" "}
              <a
                href={activeCutawaySpec.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cosmos-cyan underline underline-offset-2"
              >
                {activeCutawaySpec.sourceName}
              </a>
            </div>
          </aside>
        )}

        {mode === "constelacoes" && (
          <aside
            aria-label="Painel de constelações reais"
            className="z-20 flex h-full w-full max-w-[360px] shrink-0 flex-col border-l border-cosmos-border bg-cosmos-surface/95 backdrop-blur-md"
          >
            <div className="border-b border-cosmos-border p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                Constelações IAU · {activeConstellation.latinName}
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.03em] text-cosmos-text">
                {activeConstellation.namePt}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={showConstellationLines}
                  onClick={() => setShowConstellationLines((v) => !v)}
                  className={cn(
                    "rounded-control border px-2.5 py-1 font-mono text-[10px]",
                    showConstellationLines
                      ? "border-cosmos-accent bg-cosmos-accent/14 text-cosmos-accent"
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
                    "rounded-control border px-2.5 py-1 font-mono text-[10px]",
                    showConstellationNames
                      ? "border-cosmos-accent bg-cosmos-accent/14 text-cosmos-accent"
                      : "border-cosmos-border text-cosmos-text-muted"
                  )}
                >
                  Nomes: {showConstellationNames ? "ON" : "OFF"}
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                {activeConstellation.summary}
              </p>

              <dl className="space-y-2 border-y border-cosmos-border py-3 font-mono text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-cosmos-text-subtle">Hemisfério</dt>
                  <dd className="text-cosmos-text">
                    {activeConstellation.hemisphere}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-cosmos-text-subtle">Estrela principal</dt>
                  <dd className="text-cosmos-cyan">
                    {activeConstellation.brightestStar}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5 pt-1">
                  <dt className="text-cosmos-text-subtle">
                    Melhor época no Brasil
                  </dt>
                  <dd className="text-cosmos-text">
                    {activeConstellation.bestSeasonBrazil}
                  </dd>
                </div>
              </dl>

              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                  Escolher constelação ({CONSTELLATIONS.length})
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {CONSTELLATIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedConstellationId(c.id)}
                      className={cn(
                        "rounded-control border px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors",
                        c.id === activeConstellation.id
                          ? "border-cosmos-accent bg-cosmos-accent/15 text-cosmos-text"
                          : "border-cosmos-border bg-cosmos-bg/50 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                      )}
                    >
                      {c.namePt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}

        {mode === "astronauta" && (
          <aside
            aria-label="Navegador do astronauta 3D"
            className="z-20 flex h-full w-full max-w-[360px] shrink-0 flex-col border-l border-cosmos-border bg-cosmos-surface/95 backdrop-blur-md"
          >
            <div className="border-b border-cosmos-border p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-cyan">
                Astronauta 3D · Navegação livre
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.03em] text-cosmos-text">
                {activeBeacon.label}
              </h2>
              <p className="mt-1.5 text-sm text-cosmos-text-muted">
                {activeBeacon.subtitle}
              </p>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                Guiar astronauta até:
              </p>
              {ASTRONAUT_BEACONS.map((beacon) => {
                const active = beacon.id === activeBeacon.id;
                return (
                  <button
                    key={beacon.id}
                    type="button"
                    onClick={() => setSelectedBeaconId(beacon.id)}
                    className={cn(
                      "flex w-full flex-col rounded-control border p-3 text-left transition-colors",
                      active
                        ? "border-cosmos-accent bg-cosmos-accent/14"
                        : "border-cosmos-border bg-cosmos-bg/50 hover:border-cosmos-border-strong"
                    )}
                  >
                    <span className="font-display text-sm font-semibold text-cosmos-text">
                      {beacon.label}
                    </span>
                    <span className="mt-0.5 text-xs text-cosmos-text-muted">
                      {beacon.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-cosmos-border bg-cosmos-bg/90 p-4">
              {activeBeacon.targetMode ? (
                <button
                  type="button"
                  onClick={() => setMode(activeBeacon.targetMode!)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-control bg-cosmos-accent font-mono text-xs font-semibold text-[#060A14] transition-colors hover:bg-cosmos-accent-hover"
                >
                  Ir para {activeBeacon.label} →
                </button>
              ) : activeBeacon.href ? (
                <ButtonLink
                  href={activeBeacon.href}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  Viajar para {activeBeacon.label} →
                </ButtonLink>
              ) : null}
            </div>
          </aside>
        )}
      </div>

      {/* BARRA INFERIOR SUPER LIMPA PARA ESCOLHER SOL OU PLANETAS (nos modos Sistema Solar e Camadas) */}
      {(mode === "sistema-solar" || mode === "camadas") && (
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-1.5 border-t border-cosmos-border bg-cosmos-bg/92 px-4 py-2.5 backdrop-blur-md">
          {mode === "sistema-solar" && (
            <button
              type="button"
              onClick={() => setSelectedBodyId(null)}
              className={cn(
                "rounded-control border px-2.5 py-1 font-mono text-[11px] transition-colors",
                selectedBodyId === null
                  ? "border-cosmos-accent bg-cosmos-accent/16 text-cosmos-accent"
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
                  "rounded-control border px-2.5 py-1 font-mono text-[11px] transition-colors",
                  active
                    ? "border-cosmos-accent bg-cosmos-accent/16 text-cosmos-accent"
                    : "border-cosmos-border bg-cosmos-surface/70 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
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
