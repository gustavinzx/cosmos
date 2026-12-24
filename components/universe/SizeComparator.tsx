"use client";

import { ArrowLeftRight, ExternalLink, Info, Ruler } from "lucide-react";
import { useMemo, useState } from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  COSMIC_SIZE_BODIES,
  SIZE_PRESETS,
  compareCosmicSizes,
  computeLogScalePercent,
  formatDiameterMetric,
  formatLightCrossingTime,
  formatRatioMetric,
} from "@/lib/universe/size-comparator";

/**
 * Comparador interativo lado a lado em escala linear (diâmetro real) com
 * régua logarítmica de 12 m até ~1,98 bilhão de km e aviso honesto de sub-pixel.
 */
export function SizeComparator() {
  const [bodyAId, setBodyAId] = useState("terra");
  const [bodyBId, setBodyBId] = useState("sol");

  const result = useMemo(
    () => compareCosmicSizes(bodyAId, bodyBId, 118),
    [bodyAId, bodyBId]
  );

  const svgWidth = 760;
  const svgHeight = 300;
  const centerY = 148;
  const centerAX = 200;
  const centerBX = 560;

  return (
    <div className="space-y-6">
      {/* Presets de 1 clique */}
      <div className="cosmos-toon-panel space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-cosmos-gold" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-cosmos-text">
              Comparações rápidas
            </h2>
          </div>
          <span className="font-mono text-[11px] text-cosmos-text-muted">
            13 ordens de grandeza · escala linear no painel
          </span>
        </div>

        <div
          role="group"
          aria-label="Comparações predefinidas de tamanho"
          className="flex flex-wrap gap-2"
        >
          {SIZE_PRESETS.map((preset) => {
            const active =
              (bodyAId === preset.bodyAId && bodyBId === preset.bodyBId) ||
              (bodyAId === preset.bodyBId && bodyBId === preset.bodyAId);
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setBodyAId(preset.bodyAId);
                  setBodyBId(preset.bodyBId);
                }}
                className={`cosmos-toon-btn px-3 py-1.5 font-mono text-xs font-bold ${
                  active
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Seletores A e B */}
        <div className="grid gap-3 pt-1 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
              Corpo A
            </span>
            <select
              value={bodyAId}
              onChange={(event) => setBodyAId(event.target.value)}
              className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-bg px-3 py-2.5 text-sm font-semibold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              {COSMIC_SIZE_BODIES.map((body) => (
                <option key={body.id} value={body.id}>
                  {body.namePt} ({formatDiameterMetric(body.diameterKm)})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              setBodyAId(bodyBId);
              setBodyBId(bodyAId);
            }}
            aria-label="Inverter Corpo A e Corpo B"
            title="Inverter A e B"
            className="cosmos-toon-btn inline-flex h-11 w-full items-center justify-center gap-1.5 bg-cosmos-elevated px-3 text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink sm:w-11"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-xs font-bold sm:sr-only">
              Inverter
            </span>
          </button>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] font-bold uppercase text-cosmos-gold">
              Corpo B
            </span>
            <select
              value={bodyBId}
              onChange={(event) => setBodyBId(event.target.value)}
              className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-bg px-3 py-2.5 text-sm font-semibold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              {COSMIC_SIZE_BODIES.map((body) => (
                <option key={body.id} value={body.id}>
                  {body.namePt} ({formatDiameterMetric(body.diameterKm)})
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Viewport SVG lado a lado */}
      <section
        aria-label="Visualização em escala linear comparativa"
        className="cosmos-toon-panel overflow-hidden p-4 sm:p-6"
      >
        <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-ink/80 p-2 sm:p-4">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            role="img"
            aria-label={`Comparação de diâmetro entre ${result.bodyA.namePt} (${formatDiameterMetric(result.bodyA.diameterKm)}) e ${result.bodyB.namePt} (${formatDiameterMetric(result.bodyB.diameterKm)}).`}
            className="h-auto w-full"
          >
            {/* Grade sutil de referência */}
            <line
              x1={32}
              y1={centerY}
              x2={svgWidth - 32}
              y2={centerY}
              stroke={COSMOS_COLORS.line}
              strokeDasharray="4 6"
              strokeWidth={1.5}
            />
            <line
              x1={svgWidth / 2}
              y1={24}
              x2={svgWidth / 2}
              y2={svgHeight - 24}
              stroke={COSMOS_COLORS.line}
              strokeWidth={1}
              opacity={0.55}
            />

            {/* Corpo A */}
            <circle
              cx={centerAX}
              cy={centerY}
              r={result.radiusAPx}
              fill={result.bodyA.colorToken}
              stroke={result.bodyA.rimToken}
              strokeWidth={result.radiusAPx < 6 ? 1.5 : 3}
            />
            {result.bodyA.id === result.smaller.id &&
              result.isSubPixelClamped && (
                <circle
                  cx={centerAX}
                  cy={centerY}
                  r={18}
                  fill="none"
                  stroke={COSMOS_COLORS.sunGold}
                  strokeDasharray="3 3"
                  strokeWidth={1.5}
                />
              )}
            <text
              x={centerAX}
              y={svgHeight - 16}
              textAnchor="middle"
              fill={COSMOS_COLORS.text}
              fontSize={14}
              fontWeight={700}
            >
              {result.bodyA.namePt}
            </text>
            <text
              x={centerAX}
              y={24}
              textAnchor="middle"
              fill={COSMOS_COLORS.coldData}
              fontSize={12}
              fontWeight={600}
            >
              {formatDiameterMetric(result.bodyA.diameterKm)} ·{" "}
              {result.bodyA.status}
            </text>

            {/* Corpo B */}
            <circle
              cx={centerBX}
              cy={centerY}
              r={result.radiusBPx}
              fill={result.bodyB.colorToken}
              stroke={result.bodyB.rimToken}
              strokeWidth={result.radiusBPx < 6 ? 1.5 : 3}
            />
            {result.bodyB.id === result.smaller.id &&
              result.isSubPixelClamped && (
                <circle
                  cx={centerBX}
                  cy={centerY}
                  r={18}
                  fill="none"
                  stroke={COSMOS_COLORS.sunGold}
                  strokeDasharray="3 3"
                  strokeWidth={1.5}
                />
              )}
            <text
              x={centerBX}
              y={svgHeight - 16}
              textAnchor="middle"
              fill={COSMOS_COLORS.text}
              fontSize={14}
              fontWeight={700}
            >
              {result.bodyB.namePt}
            </text>
            <text
              x={centerBX}
              y={24}
              textAnchor="middle"
              fill={COSMOS_COLORS.sunGold}
              fontSize={12}
              fontWeight={600}
            >
              {formatDiameterMetric(result.bodyB.diameterKm)} ·{" "}
              {result.bodyB.status}
            </text>
          </svg>
        </div>

        {/* Aviso honesto de sub-pixel */}
        {result.isSubPixelClamped && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-cosmos-gold"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-cosmos-text-muted">
                <strong className="text-cosmos-gold">
                  Aviso de escala (sub-pixel):
                </strong>{" "}
                na escala linear real deste painel,{" "}
                <strong className="text-cosmos-text">
                  {result.smaller.namePt}
                </strong>{" "}
                teria apenas{" "}
                <span className="font-mono text-cosmos-cold">
                  {result.rawSmallerRadiusPx.toFixed(4)} px
                </span>{" "}
                de raio — menor que um pixel visível. O ponto foi ampliado para
                1,5 px e circundado por mira tracejada.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-lg border border-cosmos-line bg-cosmos-surface px-3 py-2">
              <svg
                width={32}
                height={32}
                viewBox="0 0 32 32"
                aria-hidden="true"
              >
                <circle
                  cx={16}
                  cy={16}
                  r={12}
                  fill={result.smaller.colorToken}
                  stroke={result.smaller.rimToken}
                  strokeWidth={2}
                />
              </svg>
              <span className="font-mono text-[11px] font-bold text-cosmos-text">
                Lupa: {result.smaller.namePt}
              </span>
            </div>
          </div>
        )}

        {/* Métricas físicas */}
        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4">
            <dt className="font-mono text-[11px] font-bold uppercase text-cosmos-text-muted">
              Razão de diâmetro
            </dt>
            <dd className="mt-1 font-display text-2xl font-bold text-cosmos-gold">
              {formatRatioMetric(result.diameterRatio)}
            </dd>
            <dd className="mt-0.5 text-xs text-cosmos-text-muted">
              {result.larger.namePt} / {result.smaller.namePt}
            </dd>
          </div>
          <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4">
            <dt className="font-mono text-[11px] font-bold uppercase text-cosmos-text-muted">
              Razão de volume (esfera)
            </dt>
            <dd className="mt-1 font-display text-2xl font-bold text-cosmos-cold">
              {formatRatioMetric(result.volumeRatio)}
            </dd>
            <dd className="mt-0.5 text-xs text-cosmos-text-muted">
              Aproximação esférica (D₁/D₂)³
            </dd>
          </div>
          <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4">
            <dt className="font-mono text-[11px] font-bold uppercase text-cosmos-text-muted">
              Luz atravessa {result.bodyA.namePt}
            </dt>
            <dd className="mt-1 font-mono text-xl font-bold text-cosmos-text">
              {formatLightCrossingTime(result.lightCrossingSecA)}
            </dd>
            <dd className="mt-0.5 text-xs text-cosmos-text-muted">
              No vácuo (c = 299.792 km/s)
            </dd>
          </div>
          <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4">
            <dt className="font-mono text-[11px] font-bold uppercase text-cosmos-text-muted">
              Luz atravessa {result.bodyB.namePt}
            </dt>
            <dd className="mt-1 font-mono text-xl font-bold text-cosmos-text">
              {formatLightCrossingTime(result.lightCrossingSecB)}
            </dd>
            <dd className="mt-0.5 text-xs text-cosmos-text-muted">
              No vácuo (c = 299.792 km/s)
            </dd>
          </div>
        </dl>
      </section>

      {/* Régua logarítmica interativa */}
      <section
        aria-label="Régua logarítmica de tamanhos"
        className="cosmos-toon-panel space-y-4 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-cosmos-text">
            Régua logarítmica (10⁻² km → 10⁹ km)
          </h2>
          <span className="font-mono text-[11px] text-cosmos-text-muted">
            Clique em um corpo para definir como Corpo A
          </span>
        </div>

        <div className="relative h-14 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg px-4">
          <div
            aria-hidden="true"
            className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 bg-cosmos-line"
          />
          {COSMIC_SIZE_BODIES.map((body) => {
            const leftPct = computeLogScalePercent(body.diameterKm);
            const isA = body.id === bodyAId;
            const isB = body.id === bodyBId;
            return (
              <button
                key={body.id}
                type="button"
                title={`${body.namePt} · ${formatDiameterMetric(body.diameterKm)}`}
                aria-label={`Selecionar ${body.namePt} (${formatDiameterMetric(body.diameterKm)}) como Corpo A`}
                onClick={() => setBodyAId(body.id)}
                style={{
                  left: `calc(16px + (100% - 32px) * ${leftPct / 100})`,
                }}
                className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cosmos-ink transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
                  isA
                    ? "z-20 h-5 w-5 bg-cosmos-cold"
                    : isB
                      ? "z-20 h-5 w-5 bg-cosmos-gold"
                      : "z-10 h-3.5 w-3.5 bg-cosmos-elevated"
                }`}
              />
            );
          })}
        </div>

        <div className="grid gap-3 pt-1 sm:grid-cols-2">
          {[result.bodyA, result.bodyB].map((body, idx) => (
            <div
              key={`${body.id}-${idx}`}
              className="flex flex-col justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                    {idx === 0 ? "Corpo A" : "Corpo B"} · {body.status}
                  </span>
                  <span className="font-mono text-xs font-bold text-cosmos-cold">
                    {formatDiameterMetric(body.diameterKm)}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-cosmos-text">
                  {body.namePt}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                  {body.notePt}
                </p>
              </div>
              <a
                href={body.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-cosmos-cold hover:underline"
              >
                <span>Fonte: {body.source.name}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
