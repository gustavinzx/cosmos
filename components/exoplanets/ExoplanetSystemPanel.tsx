import Link from "next/link";
import { cn } from "@/lib/cn";
import { formatNumberPtBr } from "@/lib/dashboard/format";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  getHostStarClassLabel,
  getHostStarDiskHex,
} from "@/lib/exoplanets/classify-planet";
import type { Exoplanet } from "@/types/nasa";

export interface ExoplanetSystemPanelProps {
  currentPlanet: Exoplanet;
  systemPlanets: Exoplanet[];
}

/**
 * Calcula posição horizontal (em coordenadas SVG) em escala logarítmica para
 * acomodar sistemas compactos (0,01 UA) e sistemas amplos (> 5 UA) com clareza.
 */
function computeOrbitPositions(planets: Exoplanet[]): number[] {
  const minX = 112;
  const maxX = 560;

  if (planets.length <= 1) {
    return [240];
  }

  const values = planets.map(
    (p, idx) =>
      p.semiMajorAxisAu ??
      (p.orbitalPeriodDays
        ? Math.pow(p.orbitalPeriodDays / 365.25, 2 / 3)
        : (idx + 1) * 0.1)
  );
  const logs = values.map((v) => Math.log10(Math.max(v, 0.005)));
  const minLog = Math.min(...logs);
  const maxLog = Math.max(...logs);
  const span = maxLog - minLog;

  const rawPositions = logs.map((val, idx) => {
    if (span < 0.02) {
      return minX + ((maxX - minX) * idx) / (planets.length - 1);
    }
    return minX + ((val - minLog) / span) * (maxX - minX);
  });

  // Garante afastamento mínimo entre planetas muito próximos para leitura e clique confortáveis
  const minGap = Math.min(44, (maxX - minX) / Math.max(planets.length, 1));
  const adjusted = [...rawPositions];
  for (let i = 1; i < adjusted.length; i++) {
    if (adjusted[i] - adjusted[i - 1] < minGap) {
      adjusted[i] = adjusted[i - 1] + minGap;
    }
  }

  // Reencaixa na margem direita se o empurrão ultrapassou maxX
  const last = adjusted[adjusted.length - 1];
  if (last > maxX) {
    const excess = last - maxX;
    const totalSpan = last - minX;
    if (totalSpan > 0) {
      for (let i = 0; i < adjusted.length; i++) {
        const ratio = (adjusted[i] - minX) / totalSpan;
        adjusted[i] = minX + ratio * (maxX - minX - Math.min(excess, 0));
      }
      // Normalização linear exata para [minX, maxX]
      const newMin = adjusted[0];
      const newMax = adjusted[adjusted.length - 1];
      const newSpan = newMax - newMin || 1;
      for (let i = 0; i < adjusted.length; i++) {
        adjusted[i] = minX + ((adjusted[i] - newMin) / newSpan) * (maxX - minX);
      }
    }
  }

  return adjusted;
}

export function ExoplanetSystemPanel({
  currentPlanet,
  systemPlanets,
}: ExoplanetSystemPanelProps) {
  const planets = systemPlanets.length > 0 ? systemPlanets : [currentPlanet];
  const starDiskColor = getHostStarDiskHex(currentPlanet.starTempK);
  const starClass = getHostStarClassLabel(
    currentPlanet.starTempK,
    currentPlanet.starSpectralType
  );
  // Raio visual do disco estelar proporcional (comprimido) a `st_rad`
  const starVisualR = currentPlanet.starRadiusSolar
    ? Math.min(
        34,
        Math.max(15, 16 + Math.pow(currentPlanet.starRadiusSolar, 0.4) * 10)
      )
    : 22;

  const positions = computeOrbitPositions(planets);

  return (
    <div className="border-t border-cosmos-border pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] text-cosmos-text-subtle">
            SISTEMA · {currentPlanet.hostStar.toUpperCase()}
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-[-0.02em] text-cosmos-text sm:text-xl">
            Estrela hospedeira e arquitetura orbital
          </h2>
        </div>
        <span className="font-mono text-[11px] text-cosmos-text-subtle">
          Dados medidos · {planets.length}{" "}
          {planets.length === 1 ? "planeta catalogado" : "planetas catalogados"}
        </span>
      </div>

      {/* Resumo da estrela hospedeira */}
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-cosmos-border py-3.5 text-xs sm:grid-cols-4">
        <div>
          <dt className="font-mono text-[10px] text-cosmos-text-subtle">
            ESTRELA
          </dt>
          <dd className="mt-0.5 font-mono text-cosmos-text">
            {currentPlanet.hostStar}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] text-cosmos-text-subtle">
            CLASSE / TIPO
          </dt>
          <dd className="mt-0.5 font-mono text-cosmos-text">{starClass}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] text-cosmos-text-subtle">
            TEMP. ESTELAR
          </dt>
          <dd className="mt-0.5 font-mono text-cosmos-text">
            {currentPlanet.starTempK !== null
              ? `${formatNumberPtBr(currentPlanet.starTempK)} K`
              : "Não catalogada"}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] text-cosmos-text-subtle">
            RAIO ESTELAR
          </dt>
          <dd className="mt-0.5 font-mono text-cosmos-text">
            {currentPlanet.starRadiusSolar !== null
              ? `${formatNumberPtBr(currentPlanet.starRadiusSolar, 2)} R☉`
              : "Não catalogado"}
          </dd>
        </div>
      </dl>

      {/* Diagrama orbital clicável em SVG (escala logarítmica) */}
      <div className="mt-5 overflow-x-auto rounded-control border border-cosmos-border bg-cosmos-surface/60 px-4 py-4">
        <svg
          viewBox="0 0 600 156"
          className="h-auto min-w-[460px] w-full"
          role="img"
          aria-label={`Diagrama orbital em escala logarítmica do sistema ${currentPlanet.hostStar} com ${planets.length} planeta(s).`}
        >
          {/* Eixo orbital */}
          <line
            x1="44"
            y1="78"
            x2="582"
            y2="78"
            stroke={COSMOS_COLORS.line}
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Arcos orbitais sutis */}
          {planets.map((p, idx) => {
            const x = positions[idx];
            const isCurrent = p.slug === currentPlanet.slug;
            return (
              <circle
                key={`orbit-${p.slug}`}
                cx="44"
                cy="78"
                r={Math.max(12, x - 44)}
                fill="none"
                stroke={isCurrent ? COSMOS_COLORS.ignition : COSMOS_COLORS.line}
                strokeOpacity={isCurrent ? "0.65" : "0.8"}
                strokeWidth={isCurrent ? "1.2" : "1"}
              />
            );
          })}

          {/* Disco da estrela hospedeira */}
          <g>
            <circle
              cx="44"
              cy="78"
              r={starVisualR + 6}
              fill={starDiskColor}
              fillOpacity="0.14"
            />
            <circle
              cx="44"
              cy="78"
              r={starVisualR}
              fill={starDiskColor}
              stroke={COSMOS_COLORS.text}
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            <text
              x="44"
              y="138"
              textAnchor="middle"
              fill={COSMOS_COLORS.textMuted}
              fontSize="9.5"
              fontFamily="var(--font-mono), monospace"
            >
              {currentPlanet.hostStar}
            </text>
          </g>

          {/* Planetas clicáveis no diagrama */}
          {planets.map((p, idx) => {
            const x = positions[idx];
            const isCurrent = p.slug === currentPlanet.slug;
            const dotR = Math.min(
              11,
              Math.max(4, 3.2 + Math.pow(p.radiusEarth, 0.32) * 2.3)
            );
            const shortLetter = p.name.startsWith(currentPlanet.hostStar)
              ? p.name.slice(currentPlanet.hostStar.length).trim() || p.name
              : p.name;
            const labelAbove = idx % 2 === 0;
            const labelY = labelAbove ? 78 - dotR - 14 : 78 + dotR + 20;
            const auY = labelAbove ? labelY - 12 : labelY + 12;

            return (
              <Link
                key={p.slug}
                href={`/exoplanetas/${p.slug}`}
                aria-label={`Abrir ficha de ${p.name}`}
              >
                <g className="cursor-pointer">
                  {isCurrent && (
                    <circle
                      cx={x}
                      cy="78"
                      r={dotR + 5}
                      fill="none"
                      stroke={COSMOS_COLORS.ignition}
                      strokeWidth="1.2"
                    />
                  )}
                  <circle
                    cx={x}
                    cy="78"
                    r={dotR}
                    fill={
                      isCurrent
                        ? COSMOS_COLORS.ignition
                        : COSMOS_COLORS.coldData
                    }
                    stroke={COSMOS_COLORS.night}
                    strokeWidth="1.2"
                  />
                  <text
                    x={x}
                    y={labelY}
                    textAnchor="middle"
                    fill={
                      isCurrent ? COSMOS_COLORS.text : COSMOS_COLORS.textMuted
                    }
                    fontSize="10.5"
                    fontWeight={isCurrent ? "600" : "400"}
                    fontFamily="var(--font-mono), monospace"
                  >
                    {shortLetter}
                  </text>
                  {p.semiMajorAxisAu !== null && (
                    <text
                      x={x}
                      y={auY}
                      textAnchor="middle"
                      fill={COSMOS_COLORS.textMuted}
                      fontSize="8.5"
                      fontFamily="var(--font-mono), monospace"
                    >
                      {formatNumberPtBr(p.semiMajorAxisAu, 3)} UA
                    </text>
                  )}
                </g>
              </Link>
            );
          })}
        </svg>

        <p className="mt-2 font-mono text-[10px] text-cosmos-text-subtle">
          Distâncias orbitais em escala logarítmica (tamanhos de estrela e
          planetas não estão na mesma escala). Clique em qualquer planeta para
          abrir sua ficha.
        </p>
      </div>

      {/* Lista acessível em HTML para navegação direta por teclado entre planetas do sistema */}
      <ul
        className="mt-4 flex flex-wrap gap-2"
        aria-label="Planetas do sistema"
      >
        {planets.map((p) => {
          const isCurrent = p.slug === currentPlanet.slug;
          return (
            <li key={`chip-${p.slug}`}>
              <Link
                href={`/exoplanetas/${p.slug}`}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "inline-flex items-baseline gap-2 rounded-control border px-2.5 py-1.5 font-mono text-xs transition-colors",
                  isCurrent
                    ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                    : "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                )}
              >
                <span>{p.name}</span>
                <span className="text-[10px] text-cosmos-text-subtle">
                  {p.semiMajorAxisAu !== null
                    ? `${formatNumberPtBr(p.semiMajorAxisAu, 3)} UA`
                    : p.orbitalPeriodDays !== null
                      ? `${formatNumberPtBr(p.orbitalPeriodDays, 1)} d`
                      : `${formatNumberPtBr(p.radiusEarth, 2)} R⊕`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
