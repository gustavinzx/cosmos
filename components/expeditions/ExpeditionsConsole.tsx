"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Navigation,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { RadioDeck } from "@/components/game/RadioDeck";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  COSMOS_EXPEDITIONS,
  buildLiveMissionEvents,
  computeOneWayLightDelaySec,
  computeRoundTripLightDelaySec,
  formatRadioDelay,
  type ExpeditionLeg,
  type LiveSpaceInput,
} from "@/lib/expeditions/engine";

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
        {/* Estrelas discretas determinísticas */}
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

        {/* Retícula sutil da janela da cabine */}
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
  const [expId, setExpId] = useState(COSMOS_EXPEDITIONS[0].id);
  const [legIdx, setLegIdx] = useState(0);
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

  const expedition = useMemo(
    () =>
      COSMOS_EXPEDITIONS.find((item) => item.id === expId) ??
      COSMOS_EXPEDITIONS[0],
    [expId]
  );
  const leg = expedition.legs[legIdx] ?? expedition.legs[0];
  const oneWaySec = computeOneWayLightDelaySec(leg.distanceFromEarthKm);
  const roundTripSec = computeRoundTripLightDelaySec(leg.distanceFromEarthKm);
  const isRealTimeRadio = roundTripSec <= 4;

  const liveEvents = useMemo(
    () => buildLiveMissionEvents(expedition.id, liveInput),
    [expedition.id, liveInput]
  );

  function triggerRadioPing() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setRadioState("sending");
    const waitMs = isRealTimeRadio ? Math.max(400, roundTripSec * 1000) : 1400;
    timerRef.current = window.setTimeout(() => {
      setRadioState("received");
      timerRef.current = null;
    }, waitMs);
  }

  return (
    <div className="space-y-6">
      {/* Seletor das 5 expedições */}
      <div
        role="group"
        aria-label="Selecionar expedição espacial"
        className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
      >
        {COSMOS_EXPEDITIONS.map((item) => {
          const active = item.id === expedition.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setExpId(item.id);
                setLegIdx(0);
                setRadioState("idle");
              }}
              className={`cosmos-toon-btn flex flex-col items-start rounded-xl p-3.5 text-left ${
                active
                  ? "bg-cosmos-gold text-cosmos-ink"
                  : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              <span className="font-mono text-[10px] font-bold uppercase opacity-80">
                {item.targetNamePt}
              </span>
              <span className="mt-0.5 font-display text-sm font-bold leading-snug">
                {item.titlePt}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cabine da expedição */}
      <section className="cosmos-toon-panel space-y-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
              {expedition.missionRefPt}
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

        {/* Janela cinematográfica SVG */}
        <ExpeditionViewport
          theme={leg.sceneTheme}
          leg={leg}
          accent={expedition.accentToken}
          secondary={expedition.secondaryToken}
        />

        {/* Controles dos trechos */}
        <div className="flex flex-wrap gap-2">
          {expedition.legs.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={idx === legIdx}
              onClick={() => {
                setLegIdx(idx);
                setRadioState("idle");
              }}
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

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-5">
            <h3 className="font-display text-xl font-bold text-cosmos-gold">
              {leg.titlePt}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-cosmos-text">
              {leg.summaryPt}
            </p>
            <p className="mt-2 border-l-2 border-cosmos-cold pl-3 font-mono text-xs text-cosmos-text-muted">
              {leg.cinematicMomentPt}
            </p>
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
                  {leg.distanceFromEarthKm.toLocaleString("pt-BR")} km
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
                          setDecisions((prev) => ({
                            ...prev,
                            [ev.id]: opt.id,
                          }))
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

      {/* Rádio da Nave */}
      <RadioDeck />
    </div>
  );
}
