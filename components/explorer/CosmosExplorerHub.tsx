"use client";

import { ArrowUpRight, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ASTRONAUT_BEACONS,
  type ExplorerMode,
} from "@/components/explorer/CosmosExplorerScene";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import {
  Badge,
  Button,
  ButtonLink,
  SearchInput,
  Skeleton,
  Tabs,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { CONSTELLATIONS } from "@/lib/solar/constellations";
import type { ExplorerBodyId } from "@/lib/solar/planet-layers";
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
    heading: "Sistema Solar",
    subtitle: "Navegue pelo Sol e pelos oito planetas em 3D",
  },
  {
    id: "constelacoes",
    label: "Constelações",
    heading: "Constelações",
    subtitle: "Explore o mapa estelar em coordenadas reais J2000",
  },
  {
    id: "astronauta",
    label: "Navegação orbital",
    heading: "Navegação orbital",
    subtitle: "Escolha um destino e viaje entre os laboratórios do Cosmos",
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

  return (
    <div
      ref={stageRef}
      className="relative flex min-h-[calc(100dvh-4rem)] w-full flex-col overflow-hidden bg-cosmos-bg lg:h-[calc(100dvh-4rem)]"
    >
      {/* Cabeçalho do explorador */}
      <div className="relative z-20 border-b border-cosmos-border bg-cosmos-surface px-4 py-3 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-content flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-xl font-semibold text-cosmos-text sm:text-2xl">
              {activeModeMeta.heading}
            </h1>
            <p className="text-xs text-cosmos-text-muted sm:text-sm">
              {activeModeMeta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
            <Tabs
              ariaLabel="Modos do Sistema Solar"
              items={EXPLORER_MODES.map((m) => ({ id: m.id, label: m.label }))}
              value={mode}
              onChange={setMode}
            />

            <div className="hidden items-center gap-2 font-mono text-xs xl:flex">
              <Link
                href="/universo/orrery"
                className="inline-flex h-9 items-center gap-1 rounded-control border border-cosmos-border bg-cosmos-bg px-3 text-cosmos-text-muted transition-colors hover:border-cosmos-border-strong hover:text-cosmos-text"
              >
                <span>Orrery</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <button
                type="button"
                aria-pressed={liteMode}
                onClick={toggleLiteMode}
                className={cn(
                  "h-9 rounded-control border px-3 transition-colors",
                  liteMode
                    ? "border-cosmos-accent bg-cosmos-elevated text-cosmos-accent"
                    : "border-cosmos-border bg-cosmos-bg text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                )}
              >
                Modo leve: {liteMode ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Área principal 3D + painéis */}
      <div className="relative flex min-h-[520px] flex-1 flex-col overflow-hidden lg:min-h-0 lg:flex-row">
        {/* Lista lateral de constelações */}
        {mode === "constelacoes" && (
          <aside
            aria-label="Lista de constelações"
            className="z-30 order-2 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface lg:order-1 lg:h-full lg:w-64 lg:border-t-0 lg:border-r"
          >
            <div className="border-b border-cosmos-border p-3.5">
              <SearchInput
                id="constellation-search"
                value={constellationQuery}
                onChange={(e) => setConstellationQuery(e.target.value)}
                placeholder="Buscar constelação..."
                aria-label="Buscar constelação"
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
                          "flex w-full items-center justify-between rounded-control border px-3 py-2 text-left text-xs transition-colors",
                          active
                            ? "border-cosmos-accent bg-cosmos-elevated font-semibold text-cosmos-text"
                            : "border-transparent text-cosmos-text-muted hover:bg-cosmos-elevated hover:text-cosmos-text"
                        )}
                      >
                        <span className="truncate">{c.namePt}</span>
                        <span className="font-mono text-[10px] text-cosmos-text-muted">
                          {c.stars.length}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        )}

        {/* Painel esquerdo de destinos orbitais */}
        {mode === "astronauta" && (
          <aside
            aria-label="Destinos espaciais"
            className="z-30 order-2 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface lg:order-1 lg:h-full lg:w-80 lg:border-t-0 lg:border-r"
          >
            <div className="border-b border-cosmos-border p-4">
              <p className="font-mono text-xs text-cosmos-text-muted">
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
                      "flex w-full items-start gap-3 rounded-panel border p-3 text-left transition-colors",
                      active
                        ? "border-cosmos-accent bg-cosmos-elevated text-cosmos-text"
                        : "border-cosmos-border bg-cosmos-bg text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-cosmos-text">
                        {beacon.label}
                      </span>
                      <span className="block truncate text-xs text-cosmos-text-muted">
                        {beacon.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-cosmos-border p-4">
              {activeBeacon.targetMode ? (
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={() => setMode(activeBeacon.targetMode!)}
                >
                  Abrir {activeBeacon.label}
                </Button>
              ) : activeBeacon.href ? (
                <ButtonLink
                  href={activeBeacon.href}
                  variant="primary"
                  size="md"
                  className="w-full"
                >
                  Viajar para {activeBeacon.label}
                </ButtonLink>
              ) : null}
            </div>
          </aside>
        )}

        {/* Palco WebGL principal */}
        <div className="relative order-1 min-h-[420px] min-w-0 flex-1 overflow-hidden lg:order-2 lg:min-h-0">
          {!webglFailed ? (
            <CosmosExplorerScene
              mode={mode}
              selectedBodyId={selectedBodyId}
              onSelectBody={setSelectedBodyId}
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
                Continue explorando todos os dados científicos pela enciclopédia
                do Universo.
              </p>
              <ButtonLink href="/universo" variant="primary" size="md">
                Abrir catálogo do Universo
              </ButtonLink>
            </div>
          )}

          {/* Instrução discreta sobre a cena */}
          <div className="pointer-events-none absolute top-3.5 left-4 z-20 rounded-control border border-cosmos-border bg-cosmos-surface/90 px-3 py-1 font-mono text-[11px] text-cosmos-text-muted">
            {mode === "sistema-solar" &&
              "Arraste para orbitar · Roda para zoom · Clique no Sol ou em qualquer planeta"}
            {mode === "constelacoes" &&
              "Arraste o céu em 360° · Passe o mouse sobre uma estrela para ver o nome"}
            {mode === "astronauta" &&
              "Arraste para rotacionar · Escolha um destino no painel ou nos portais 3D"}
          </div>
        </div>

        {/* Painel direito: Sistema Solar (corpo selecionado) */}
        {mode === "sistema-solar" && inspectedUniverseObject && (
          <aside
            aria-label={`Detalhes de ${inspectedUniverseObject.namePt}`}
            className="z-30 order-3 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface lg:h-full lg:w-[360px] lg:border-t-0 lg:border-l"
          >
            <div className="flex items-start justify-between gap-3 border-b border-cosmos-border p-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-cosmos-text">
                  {inspectedUniverseObject.namePt}
                </h2>
                <div className="mt-2">
                  <Badge variant="accent">
                    {inspectedUniverseObject.classificationLabel}
                  </Badge>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBodyId(null)}
                aria-label="Voltar à visão geral do Sistema Solar"
                className="inline-flex h-8 w-8 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-bg text-cosmos-text-muted transition-colors hover:border-cosmos-border-strong hover:text-cosmos-text"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <p className="text-sm leading-relaxed text-cosmos-text-muted">
                {inspectedUniverseObject.summary}
              </p>

              <dl className="divide-y divide-cosmos-border border-y border-cosmos-border">
                {inspectedUniverseObject.keyData.slice(0, 4).map((d) => (
                  <div
                    key={d.key}
                    className="flex items-baseline justify-between gap-3 py-2.5"
                  >
                    <dt className="text-xs text-cosmos-text-muted">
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
                <p className="font-mono text-xs text-cosmos-text-muted">
                  Fatos verificados
                </p>
                <ul className="space-y-2.5 text-xs leading-relaxed text-cosmos-text-muted">
                  {inspectedUniverseObject.facts.slice(0, 3).map((fact) => (
                    <li
                      key={fact.id}
                      className="border-l-2 border-cosmos-accent/50 pl-3"
                    >
                      {fact.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-cosmos-border bg-cosmos-bg p-4">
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

        {/* Painel direito: Constelações */}
        {mode === "constelacoes" && (
          <aside
            aria-label={`Detalhes de ${activeConstellation.namePt}`}
            className="z-30 order-3 flex w-full shrink-0 flex-col border-t border-cosmos-border bg-cosmos-surface lg:h-full lg:w-[340px] lg:border-t-0 lg:border-l"
          >
            <div className="border-b border-cosmos-border p-5">
              <p className="font-mono text-xs text-cosmos-text-muted">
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
                    "rounded-control border px-3 py-1 font-mono text-xs transition-colors",
                    showConstellationLines
                      ? "border-cosmos-accent bg-cosmos-elevated text-cosmos-accent"
                      : "border-cosmos-border bg-cosmos-bg text-cosmos-text-muted"
                  )}
                >
                  Linhas: {showConstellationLines ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  aria-pressed={showConstellationNames}
                  onClick={() => setShowConstellationNames((v) => !v)}
                  className={cn(
                    "rounded-control border px-3 py-1 font-mono text-xs transition-colors",
                    showConstellationNames
                      ? "border-cosmos-accent bg-cosmos-elevated text-cosmos-accent"
                      : "border-cosmos-border bg-cosmos-bg text-cosmos-text-muted"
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

              <dl className="divide-y divide-cosmos-border border-y border-cosmos-border font-mono text-xs">
                <div className="flex justify-between gap-2 py-2.5">
                  <dt className="text-cosmos-text-muted">Hemisfério</dt>
                  <dd className="text-cosmos-text">
                    {activeConstellation.hemisphere}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 py-2.5">
                  <dt className="text-cosmos-text-muted">Estrela principal</dt>
                  <dd className="text-cosmos-accent">
                    {activeConstellation.brightestStar}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-cosmos-text-muted">
                    Melhor época no Brasil
                  </dt>
                  <dd className="mt-1 font-sans text-xs text-cosmos-text">
                    {activeConstellation.bestSeasonBrazil}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <p className="font-mono text-xs text-cosmos-text-muted">
                  Estrelas mapeadas ({activeConstellation.stars.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeConstellation.stars.map((s) => (
                    <Badge key={s.id} variant="neutral">
                      {s.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Barra inferior de planetas */}
      {mode === "sistema-solar" && (
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-1.5 border-t border-cosmos-border bg-cosmos-surface px-4 py-2.5">
          <button
            type="button"
            onClick={() => setSelectedBodyId(null)}
            className={cn(
              "rounded-control border px-3 py-1.5 font-mono text-xs transition-colors",
              selectedBodyId === null
                ? "border-cosmos-accent bg-cosmos-accent font-bold text-cosmos-ink"
                : "border-cosmos-border bg-cosmos-bg text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
            )}
          >
            Visão geral
          </button>

          {ALL_BODIES.map((body) => {
            const active = selectedBodyId === body.id;
            return (
              <button
                key={body.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setSelectedBodyId((prev) =>
                    prev === body.id ? null : body.id
                  )
                }
                className={cn(
                  "rounded-control border px-3 py-1.5 font-mono text-xs transition-colors",
                  active
                    ? "border-cosmos-accent bg-cosmos-accent font-bold text-cosmos-ink"
                    : "border-cosmos-border bg-cosmos-bg text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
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
