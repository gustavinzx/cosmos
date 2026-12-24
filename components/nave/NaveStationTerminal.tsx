"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ASSET_MANIFEST } from "@/lib/assets/manifest";
import type { NaveStationId, SolarAlertState } from "@/lib/nave/ship-graph";
import type { GeneratedQuizQuestion } from "@/lib/quiz/generator";
import {
  computePlanetHeliocentricPosition,
  formatLightTimePt,
} from "@/lib/solar/ephemeris";
import type { PlanetId } from "@/lib/solar/planets";
import type {
  IssTelemetryData,
  UpcomingLaunchesData,
} from "@/lib/space/live-parsers";
import {
  getAllUniverseObjects,
  getUniverseObjectsByType,
} from "@/lib/universe";
import type {
  ApiResponse,
  ApodData,
  AsteroidsData,
  ExoplanetsData,
  SpaceWeatherData,
} from "@/types/nasa";

interface NaveStationTerminalProps {
  stationId: NaveStationId;
  todayData: {
    loading: boolean;
    apod: ApodData | null;
    asteroids: AsteroidsData | null;
    weather: SpaceWeatherData | null;
    iss: IssTelemetryData | null;
    launches: UpcomingLaunchesData | null;
  };
  solarAlert: SolarAlertState;
  onWalkTo: (target: NaveStationId | "cupula") => void;
  onQuizCelebrate: () => void;
}

const ORRERY_PLANETS: readonly { id: PlanetId; label: string }[] = [
  { id: "mercurio", label: "Mercúrio" },
  { id: "venus", label: "Vênus" },
  { id: "terra", label: "Terra" },
  { id: "marte", label: "Marte" },
  { id: "jupiter", label: "Júpiter" },
  { id: "saturno", label: "Saturno" },
  { id: "urano", label: "Urano" },
  { id: "netuno", label: "Netuno" },
];

const NEIGHBOR_STARS_VERIFIED = [
  {
    name: "Proxima Centauri (Alfa Centauri C)",
    distLy: "4,24 al",
    type: "Anã vermelha M5.5Ve",
  },
  { name: "Estrela de Barnard", distLy: "5,96 al", type: "Anã vermelha M4Ve" },
  { name: "Ross 128", distLy: "11,01 al", type: "Anã vermelha M4V" },
  { name: "Tau Ceti", distLy: "11,91 al", type: "Anã amarela G8V" },
  { name: "TRAPPIST-1", distLy: "40,66 al", type: "Anã ultra-fria M8V" },
] as const;

const STATION_NASA_EXHIBIT: Record<NaveStationId, string> = {
  ponte: "Sonda NASA Voyager (nasa-voyager.glb) + Mascote Cosmos",
  hoje: "Asteroide real 1999 RQ36 Bennu (nasa-bennu.glb)",
  universo: "Sonda NASA Juno (nasa-juno.glb)",
  orrery: "Sonda NASA Cassini-Huygens (nasa-cassini.glb)",
  missoes: "James Webb · ISS · Saturn V · Apollo LM (4 GLBs NASA)",
  vizinhanca: "Telescópio Espacial Hubble (nasa-hubble.glb)",
  galaxias: "Remanescente de Supernova G292.0+1.8 (nasa-supernova.glb)",
  exoplanetas: "Satélite Caçador de Exoplanetas TESS (nasa-tess.glb)",
  quiz: "Mascote Astronauta Instrutor (animado no simulador)",
  sobre: "Traje EVA NASA em vitrine de museu (nasa-astronaut.glb)",
};

export function NaveStationTerminal({
  stationId,
  todayData,
  solarAlert,
  onWalkTo,
  onQuizCelebrate,
}: NaveStationTerminalProps) {
  const [universeQuery, setUniverseQuery] = useState("");
  const [exoplanets, setExoplanets] = useState<ExoplanetsData | null>(null);
  const [exoLoading, setExoLoading] = useState(false);

  const [quizQuestions, setQuizQuestions] = useState<GeneratedQuizQuestion[]>(
    []
  );
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  // Busca sob demanda para Estação 07 (Exoplanetas)
  useEffect(() => {
    if (stationId !== "exoplanetas" || exoplanets) return;
    let cancelled = false;
    const ctrl = new AbortController();
    Promise.resolve()
      .then(() => {
        if (!cancelled) setExoLoading(true);
        return fetch("/api/exoplanets?limit=6&sort=year&dir=desc", {
          signal: ctrl.signal,
        });
      })
      .then((r) => r.json() as Promise<ApiResponse<ExoplanetsData>>)
      .then((payload) => {
        if (!cancelled && payload.ok) setExoplanets(payload.data);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setExoLoading(false);
      });
    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [stationId, exoplanets]);

  // Carrega mini-rodada real para Estação 08 (Simulador)
  useEffect(() => {
    if (stationId !== "quiz" || quizQuestions.length > 0) return;
    let cancelled = false;
    const ctrl = new AbortController();
    fetch("/api/quiz/knowledge?mode=misto", { signal: ctrl.signal })
      .then(
        (r) =>
          r.json() as Promise<{
            ok: boolean;
            questions?: GeneratedQuizQuestion[];
          }>
      )
      .then((data) => {
        if (!cancelled && data.ok && Array.isArray(data.questions)) {
          setQuizQuestions(data.questions.slice(0, 3));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [stationId, quizQuestions.length]);

  const universeFiltered = useMemo(() => {
    const all = getAllUniverseObjects();
    const q = universeQuery.trim().toLowerCase();
    if (!q) return all.slice(0, 8);
    return all
      .filter(
        (o) =>
          o.namePt.toLowerCase().includes(q) ||
          o.classificationLabel.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [universeQuery]);

  const orrerySnapshot = useMemo(() => {
    if (stationId !== "orrery") return [];
    const now = new Date();
    return ORRERY_PLANETS.map((p) => {
      const pos = computePlanetHeliocentricPosition(p.id, now);
      return {
        ...p,
        au: pos.distanceAu.toFixed(2).replace(".", ","),
        lightTime: formatLightTimePt(pos.lightTimeSeconds),
      };
    });
  }, [stationId]);

  const galaxiesList = useMemo(() => {
    if (stationId !== "galaxias") return [];
    return getUniverseObjectsByType("galaxy").slice(0, 6);
  }, [stationId]);

  const missionsList = useMemo(() => {
    if (stationId !== "missoes") return [];
    return ASSET_MANIFEST.filter((a) => a.categoria === "missao");
  }, [stationId]);

  if (stationId === "ponte") {
    return (
      <div className="space-y-4">
        <div className="cosmos-toon-chip rounded-control bg-cosmos-bg/90 px-3 py-2 font-mono text-[11px] text-cosmos-cold">
          3D em cena: {STATION_NASA_EXHIBIT.ponte}
        </div>
        <p className="text-sm leading-relaxed text-cosmos-text-muted">
          Bem-vindo à Ponte de Comando ilustrada da Nave Cosmos. Explore o
          corredor com 12 modelos GLB oficiais da NASA (James Webb, Hubble,
          Voyager, TESS, Bennu, Cassini, Juno, ISS, Saturn V, Apollo LM e
          Supernova) até a Cúpula do Sistema Solar.
        </p>
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => onWalkTo("hoje")}
            className="cosmos-btn-glow w-full rounded-control px-3.5 py-2.5 text-left font-mono text-xs"
          >
            01 · Ir até Hoje no espaço (Asteroide Bennu) →
          </button>
          <button
            type="button"
            onClick={() => onWalkTo("missoes")}
            className="cosmos-toon-btn w-full rounded-control bg-cosmos-bg px-3.5 py-2 text-left font-mono text-xs text-cosmos-text hover:border-cosmos-accent"
          >
            04 · Hangar 3D (James Webb, ISS, Saturn V & Apollo LM)
          </button>
          <button
            type="button"
            onClick={() => onWalkTo("exoplanetas")}
            className="cosmos-toon-btn w-full rounded-control bg-cosmos-bg px-3.5 py-2 text-left font-mono text-xs text-cosmos-text hover:border-cosmos-accent"
          >
            07 · Exoplanetas (Satélite NASA TESS)
          </button>
          <button
            type="button"
            onClick={() => onWalkTo("cupula")}
            className="cosmos-toon-btn w-full rounded-control bg-cosmos-bg px-3.5 py-2 text-left font-mono text-xs text-cosmos-accent hover:border-cosmos-accent"
          >
            ★ · Salto de dobra até a Cúpula (Sol + 8 planetas + Lua)
          </button>
        </div>

        <div className="border-t border-cosmos-border pt-3">
          <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-cosmos-gold">
            Abrir direto no painel (sem sair da nave)
          </p>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
            {[
              { href: "/hoje", label: "Hoje na NASA" },
              { href: "/universo", label: "Universo" },
              { href: "/exoplanetas", label: "Exoplanetas" },
              { href: "/universo/missoes", label: "Missões 3D" },
              { href: "/universo/zoom", label: "Zoom Profundo" },
              { href: "/universo/calendario", label: "Calendário" },
              { href: "/meu-ceu", label: "Meu Céu Agora" },
              { href: "/academia", label: "Academia" },
              { href: "/cultura", label: "Cultura & Enigmas" },
              { href: "/foguete", label: "Construa Foguete" },
              { href: "/expedicoes", label: "Expedições" },
              { href: "/quiz", label: "Quiz 3D" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="cosmos-toon-btn bg-cosmos-bg px-2.5 py-1.5 text-center font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (stationId === "hoje") {
    return (
      <div className="space-y-3">
        <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-cosmos-text-muted">
              CLIMA SOLAR
            </span>
            <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
              medido
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-cosmos-text">
            {solarAlert.label}
          </p>
          {todayData.weather && (
            <p className="mt-1 font-mono text-[11px] text-cosmos-text-muted">
              {todayData.weather.flares.length} erupções ·{" "}
              {todayData.weather.cmes.length} CMEs registradas
            </p>
          )}
        </div>

        <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-cosmos-text-muted">
              ASTEROIDES HOJE (NEOWS)
            </span>
            <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
              medido
            </span>
          </div>
          {todayData.loading ? (
            <p className="mt-1 font-mono text-xs text-cosmos-text-muted">
              Consultando NeoWs…
            </p>
          ) : todayData.asteroids ? (
            <div className="mt-1.5 space-y-1 font-mono text-xs">
              <p className="text-cosmos-text">
                {todayData.asteroids.totalCount} objetos na janela ·{" "}
                {todayData.asteroids.hazardousCount} PHAs
              </p>
              {todayData.asteroids.closestAsteroid && (
                <p className="text-[11px] text-cosmos-text-muted">
                  Mais próximo: {todayData.asteroids.closestAsteroid.name} (
                  {todayData.asteroids.closestAsteroid.missDistanceLunar.toFixed(
                    2
                  )}{" "}
                  LD)
                </p>
              )}
            </div>
          ) : (
            <p className="mt-1 font-mono text-xs text-cosmos-warning">
              NeoWs indisponível no momento.
            </p>
          )}
        </div>

        {todayData.iss && (
          <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-cosmos-text-muted">
                ESTAÇÃO ESPACIAL INTERNACIONAL
              </span>
              <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                medido
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-cosmos-text">
              Lat {todayData.iss.latitude.toFixed(2)}° · Lon{" "}
              {todayData.iss.longitude.toFixed(2)}° ·{" "}
              {Math.round(todayData.iss.altitudeKm)} km alt
            </p>
          </div>
        )}

        {todayData.launches && todayData.launches.items.length > 0 && (
          <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-cosmos-text-muted">
                PRÓXIMO LANÇAMENTO
              </span>
              <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                agenda
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-cosmos-text">
              {todayData.launches.items[0].name}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-cosmos-text-muted">
              {todayData.launches.items[0].providerName} ·{" "}
              {todayData.launches.items[0].statusAbbrev}
            </p>
          </div>
        )}

        {todayData.apod && (
          <div className="rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-cosmos-text-muted">
                APOD · {todayData.apod.date}
              </span>
              <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                NASA
              </span>
            </div>
            <p className="mt-1 font-display text-sm text-cosmos-text">
              {todayData.apod.title}
            </p>
            {todayData.apod.mediaType === "image" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={todayData.apod.url}
                alt={todayData.apod.title}
                className="mt-2 h-28 w-full rounded-tag object-cover"
              />
            )}
          </div>
        )}

        <Link
          href="/hoje"
          className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
        >
          Abrir painel completo (/hoje)
        </Link>
      </div>
    );
  }

  if (stationId === "universo") {
    return (
      <div className="space-y-3">
        <p className="text-xs text-cosmos-text-muted">
          46 fichas astronômicas curadas com fontes verificáveis (NASA, JPL,
          ESA).
        </p>
        <input
          type="search"
          value={universeQuery}
          onChange={(e) => setUniverseQuery(e.target.value)}
          placeholder="Filtrar planeta, lua, galáxia…"
          aria-label="Filtrar objetos do Universo"
          className="w-full rounded-control border border-cosmos-border bg-cosmos-bg px-3 py-2 font-mono text-xs text-cosmos-text placeholder:text-cosmos-text-muted focus:border-cosmos-accent focus:outline-none"
        />
        <div className="space-y-1.5">
          {universeFiltered.map((obj) => (
            <Link
              key={obj.id}
              href={`/universo/${obj.slug}`}
              className="flex items-center justify-between rounded-control border border-cosmos-border bg-cosmos-bg/70 px-3 py-2 transition-colors hover:border-cosmos-accent"
            >
              <div>
                <p className="font-display text-xs text-cosmos-text">
                  {obj.namePt}
                </p>
                <p className="font-mono text-[10px] text-cosmos-text-muted">
                  {obj.classificationLabel}
                </p>
              </div>
              <span className="font-mono text-[10px] text-cosmos-cold">
                medido →
              </span>
            </Link>
          ))}
        </div>
        <Link
          href="/universo"
          className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
        >
          Abrir enciclopédia completa (/universo)
        </Link>
      </div>
    );
  }

  if (stationId === "orrery") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-cosmos-cold">
            EFEMÉRIDES NASA/JPL · HOJE UTC
          </span>
          <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
            calculado
          </span>
        </div>
        <div className="space-y-1.5">
          {orrerySnapshot.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between rounded-control border border-cosmos-border bg-cosmos-bg/75 px-3 py-1.5 font-mono text-xs"
            >
              <span className="text-cosmos-text">{row.label}</span>
              <span className="text-cosmos-text-muted">
                {row.au} UA · {row.lightTime}
              </span>
            </div>
          ))}
        </div>
        <Link
          href="/universo/orrery"
          className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
        >
          Abrir Orrery 1800–2050 em escala real
        </Link>
      </div>
    );
  }

  if (stationId === "missoes") {
    return (
      <div className="space-y-3">
        <p className="text-xs text-cosmos-text-muted">
          Modelos 3D oficiais em domínio público da NASA Science 3D Resources
          expostos no hangar (
          <strong>James Webb, ISS, Saturn V e Apollo LM</strong> em vitrine
          nesta sala, além de Voyager, Bennu, Juno, Cassini, Hubble, Supernova
          G292 e TESS ao longo do corredor).
        </p>
        <div className="space-y-1.5">
          {missionsList.slice(0, 6).map((m) => (
            <div
              key={m.id}
              className="rounded-control border border-cosmos-border bg-cosmos-bg/75 p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xs text-cosmos-text">
                  {m.id.replace(/^(nasa-|missao-)/, "").toUpperCase()}
                </p>
                <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
                  {m.licenca}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-cosmos-text-muted">
                Crédito: {m.credito} · {m.pesoKB} KB
              </p>
            </div>
          ))}
        </div>
        <Link
          href="/universo/missoes"
          className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
        >
          Inspecionar todas no Hangar (/universo/missoes)
        </Link>
      </div>
    );
  }

  if (stationId === "vizinhanca") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-cosmos-cold">
            ESTRELAS VIZINHAS VERIFICADAS
          </span>
          <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
            medido
          </span>
        </div>
        <div className="space-y-1.5">
          {NEIGHBOR_STARS_VERIFIED.map((s) => (
            <div
              key={s.name}
              className="rounded-control border border-cosmos-border bg-cosmos-bg/75 p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xs text-cosmos-text">
                  {s.name}
                </p>
                <span className="font-mono text-xs text-cosmos-accent">
                  {s.distLy}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-cosmos-text-muted">
                {s.type}
              </p>
            </div>
          ))}
        </div>
        <Link
          href="/universo/vizinhanca"
          className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
        >
          Abrir Mapa Estelar 3D ICRS (/universo/vizinhanca)
        </Link>
      </div>
    );
  }

  if (stationId === "galaxias") {
    return (
      <div className="space-y-3">
        <p className="text-xs text-cosmos-text-muted">
          Estruturas extragalácticas curadas com tipo morfológico e distância ao
          Sistema Solar.
        </p>
        <div className="space-y-1.5">
          {galaxiesList.map((g) => (
            <Link
              key={g.id}
              href={`/universo/galaxias/${g.slug}`}
              className="block rounded-control border border-cosmos-border bg-cosmos-bg/75 p-2.5 transition-colors hover:border-cosmos-accent"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xs text-cosmos-text">
                  {g.namePt}
                </p>
                <span className="font-mono text-[10px] text-cosmos-cold">
                  {g.galaxyMeta?.distanceMly === 0
                    ? "Nossa galáxia"
                    : `${g.galaxyMeta?.distanceMly ?? "--"} Mly`}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-cosmos-text-muted">
                {g.galaxyMeta?.morphologicalType}
              </p>
            </Link>
          ))}
        </div>
        <Link
          href="/universo/galaxias"
          className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
        >
          Abrir Atlas de Galáxias (/universo/galaxias)
        </Link>
      </div>
    );
  }

  if (stationId === "exoplanetas") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-cosmos-cold">
            NASA EXOPLANET ARCHIVE · AO VIVO
          </span>
          <span className="rounded-tag border border-cosmos-border px-1.5 py-0.5 font-mono text-[10px] text-cosmos-cold">
            medido
          </span>
        </div>
        {exoLoading ? (
          <p className="font-mono text-xs text-cosmos-text-muted">
            Consultando TAP NASA…
          </p>
        ) : exoplanets ? (
          <div className="space-y-1.5">
            {exoplanets.exoplanets.map((p) => (
              <Link
                key={p.slug}
                href={`/exoplanetas/${p.slug}`}
                className="flex items-center justify-between rounded-control border border-cosmos-border bg-cosmos-bg/75 px-3 py-2 transition-colors hover:border-cosmos-accent"
              >
                <div>
                  <p className="font-display text-xs text-cosmos-text">
                    {p.name}
                  </p>
                  <p className="font-mono text-[10px] text-cosmos-text-muted">
                    {p.radiusEarth.toFixed(1)} R⊕ ·{" "}
                    {Math.round(p.equilibriumTempK)} K ·{" "}
                    {p.discoveryYear ?? "--"}
                  </p>
                </div>
                <span className="font-mono text-[10px] text-cosmos-accent">
                  Ver 3D →
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="font-mono text-xs text-cosmos-warning">
            Catálogo temporariamente indisponível.
          </p>
        )}
        <Link
          href="/exoplanetas"
          className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
        >
          Explorar catálogo completo (/exoplanetas)
        </Link>
      </div>
    );
  }

  if (stationId === "quiz") {
    const q = quizQuestions[quizIndex];
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-cosmos-cold">
            TREINO RÁPIDO A BORDO
          </span>
          <span className="font-mono text-xs text-cosmos-accent">
            Acertos: {quizScore}/3
          </span>
        </div>

        {q ? (
          <div className="space-y-2 rounded-control border border-cosmos-border bg-cosmos-bg/80 p-3">
            <p className="font-mono text-[10px] uppercase text-cosmos-text-muted">
              Pergunta {quizIndex + 1} de {quizQuestions.length} ·{" "}
              {q.objectName}
            </p>
            <p className="text-xs font-medium leading-relaxed text-cosmos-text">
              {q.prompt}
            </p>
            <div className="space-y-1.5 pt-1">
              {q.options.map((opt) => {
                const chosen = quizSelected === opt;
                const isCorrect = opt === q.correctOption;
                const cls = quizSelected
                  ? isCorrect
                    ? "border-cosmos-success bg-cosmos-success/15 text-cosmos-text"
                    : chosen
                      ? "border-cosmos-alert bg-cosmos-alert/15 text-cosmos-text"
                      : "border-cosmos-border bg-cosmos-surface/60 text-cosmos-text-muted"
                  : "border-cosmos-border bg-cosmos-surface text-cosmos-text hover:border-cosmos-accent";
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(quizSelected)}
                    onClick={() => {
                      setQuizSelected(opt);
                      if (opt === q.correctOption) {
                        setQuizScore((s) => s + 1);
                        onQuizCelebrate();
                      }
                    }}
                    className={`w-full rounded-tag border px-2.5 py-2 text-left font-mono text-[11px] transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizSelected && (
              <div className="space-y-2 border-t border-cosmos-border pt-2">
                <p className="text-[11px] text-cosmos-text-muted">
                  {q.explanation}
                </p>
                {quizIndex < quizQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizIndex((i) => i + 1);
                      setQuizSelected(null);
                    }}
                    className="rounded-tag bg-cosmos-accent px-3 py-1 font-mono text-[11px] font-semibold text-cosmos-ink"
                  >
                    Próxima pergunta →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizQuestions([]);
                      setQuizIndex(0);
                      setQuizSelected(null);
                      setQuizScore(0);
                    }}
                    className="rounded-tag border border-cosmos-border-strong px-3 py-1 font-mono text-[11px] text-cosmos-text"
                  >
                    Nova mini-rodada
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="font-mono text-xs text-cosmos-text-muted">
            Carregando simulador científico…
          </p>
        )}

        <Link
          href="/quiz"
          className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
        >
          Simulador completo + Ranking Supabase (/quiz)
        </Link>
      </div>
    );
  }

  // Station 09: Sobre / Diário de bordo
  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-cosmos-text-muted">
        Cosmos é um projeto educativo independente (sem afiliação oficial à
        NASA) alimentado por dados públicos verificáveis:
      </p>
      <ul className="space-y-1.5 font-mono text-[11px] text-cosmos-text">
        <li className="rounded-control border border-cosmos-border bg-cosmos-bg/75 px-3 py-2">
          • NASA Open APIs (APOD, NeoWs, DONKI, Exoplanet Archive TAP)
        </li>
        <li className="rounded-control border border-cosmos-border bg-cosmos-bg/75 px-3 py-2">
          • NASA Science 3D Resources (Astronaut, ISS, Saturn V + missões GLB)
        </li>
        <li className="rounded-control border border-cosmos-border bg-cosmos-bg/75 px-3 py-2">
          • Solar System Scope · Texturas planetárias CC BY 4.0
        </li>
        <li className="rounded-control border border-cosmos-border bg-cosmos-bg/75 px-3 py-2">
          • NOAA SWPC GOES, Where the ISS at? & Launch Library 2
        </li>
      </ul>
      <Link
        href="/sobre"
        className="block w-full rounded-control bg-cosmos-accent px-4 py-2.5 text-center font-mono text-xs font-semibold text-cosmos-ink"
      >
        Ver todos os créditos e licenças (/sobre)
      </Link>
    </div>
  );
}
