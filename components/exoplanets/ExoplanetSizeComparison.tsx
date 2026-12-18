import { formatNumberPtBr } from "@/lib/dashboard/format";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import { classifyPlanet } from "@/lib/exoplanets/classify-planet";
import type { Exoplanet } from "@/types/nasa";

const JUPITER_RADIUS_EARTH = 11.209;
const MAX_CIRCLE_RADIUS_PX = 44;
const MIN_CIRCLE_RADIUS_PX = 3;

export interface ExoplanetSizeComparisonProps {
  planet: Exoplanet;
}

export function ExoplanetSizeComparison({
  planet,
}: ExoplanetSizeComparisonProps) {
  const classification = classifyPlanet(planet);
  const planetRadiusEarth = planet.radiusEarth;
  const maxRefRadius = Math.max(1, JUPITER_RADIUS_EARTH, planetRadiusEarth);

  const scaleToPx = (radiusEarth: number) =>
    Math.max(
      MIN_CIRCLE_RADIUS_PX,
      (radiusEarth / maxRefRadius) * MAX_CIRCLE_RADIUS_PX
    );

  const earthPx = scaleToPx(1);
  const planetPx = scaleToPx(planetRadiusEarth);
  const jupiterPx = scaleToPx(JUPITER_RADIUS_EARTH);

  const ratioJupiter = planetRadiusEarth / JUPITER_RADIUS_EARTH;
  const baselineY = 104;

  return (
    <div className="border-t border-cosmos-border pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[11px] text-cosmos-text-subtle">
          COMPARATIVO DE TAMANHO (ESCALA LINEAR DE RAIO)
        </p>
        <span className="font-mono text-[11px] text-cosmos-text-subtle">
          Dados medidos
        </span>
      </div>

      <div className="mt-4 rounded-control border border-cosmos-border bg-cosmos-surface/60 px-4 py-4">
        <svg
          viewBox="0 0 420 132"
          className="h-auto w-full"
          role="img"
          aria-label={`Comparativo em escala linear de raio: Terra (1,00 R⊕), ${planet.name} (${formatNumberPtBr(planetRadiusEarth, 2)} R⊕) e Júpiter (11,21 R⊕).`}
        >
          {/* Linha de base para comparação direta de diâmetro */}
          <line
            x1="20"
            y1={baselineY}
            x2="400"
            y2={baselineY}
            stroke={COSMOS_COLORS.line}
            strokeWidth="1"
          />

          {/* Terra */}
          <g>
            <circle
              cx="75"
              cy={baselineY - earthPx}
              r={earthPx}
              fill={COSMOS_COLORS.coldData}
              fillOpacity="0.45"
              stroke={COSMOS_COLORS.coldData}
              strokeWidth="1"
            />
            <text
              x="75"
              y="122"
              textAnchor="middle"
              fill={COSMOS_COLORS.textMuted}
              fontSize="10"
              fontFamily="var(--font-mono), monospace"
            >
              Terra · 1,00 R⊕
            </text>
          </g>

          {/* Exoplaneta em foco */}
          <g>
            <circle
              cx="210"
              cy={baselineY - planetPx}
              r={planetPx}
              fill={classification.palette.midTone}
              stroke={COSMOS_COLORS.ignition}
              strokeWidth="1.5"
            />
            <text
              x="210"
              y="122"
              textAnchor="middle"
              fill={COSMOS_COLORS.text}
              fontSize="10"
              fontFamily="var(--font-mono), monospace"
            >
              {planet.name} · {formatNumberPtBr(planetRadiusEarth, 2)} R⊕
            </text>
          </g>

          {/* Júpiter */}
          <g>
            <circle
              cx="345"
              cy={baselineY - jupiterPx}
              r={jupiterPx}
              fill={COSMOS_COLORS.elevated}
              stroke={COSMOS_COLORS.textMuted}
              strokeWidth="1"
            />
            <text
              x="345"
              y="122"
              textAnchor="middle"
              fill={COSMOS_COLORS.textMuted}
              fontSize="10"
              fontFamily="var(--font-mono), monospace"
            >
              Júpiter · 11,21 R⊕
            </text>
          </g>
        </svg>

        <dl className="mt-3 grid grid-cols-2 gap-4 border-t border-cosmos-border pt-3 font-mono text-xs">
          <div>
            <dt className="text-[10px] text-cosmos-text-subtle">
              RAZÃO EM RELAÇÃO À TERRA
            </dt>
            <dd className="mt-0.5 text-cosmos-text">
              {formatNumberPtBr(planetRadiusEarth, 2)}× raio da Terra
            </dd>
          </div>
          <div>
            <dt className="text-[10px] text-cosmos-text-subtle">
              RAZÃO EM RELAÇÃO A JÚPITER
            </dt>
            <dd className="mt-0.5 text-cosmos-text">
              {formatNumberPtBr(ratioJupiter, 2)}× raio de Júpiter
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
