import {
  formatCompactKm,
  formatNumberPtBr,
  formatShortDayMonth,
} from "@/lib/dashboard/format";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import type { AsteroidsByDate } from "@/types/nasa";

const LUNAR_DISTANCE_KM = 384_400;

interface AsteroidsDistanceChartProps {
  byDate: AsteroidsByDate[];
}

/**
 * Gráfico de menor distância de passagem por dia em SVG puro (sem dependências externas).
 * Eixos em IBM Plex Mono; acento âmbar usado estritamente para o dia da aproximação mais próxima.
 */
export function AsteroidsDistanceChart({
  byDate,
}: AsteroidsDistanceChartProps) {
  const days = byDate.map((entry) => {
    const closestKm = entry.closestDistanceKm;
    const closestLunar =
      closestKm !== null && closestKm > 0
        ? closestKm / LUNAR_DISTANCE_KM
        : null;
    return {
      date: entry.date,
      label: formatShortDayMonth(entry.date),
      count: entry.count,
      closestKm,
      closestLunar,
    };
  });

  const validLunarValues = days
    .map((d) => d.closestLunar)
    .filter((v): v is number => v !== null);

  if (validLunarValues.length === 0) {
    return null;
  }

  const minLunar = Math.min(...validLunarValues);
  const maxLunar = Math.max(...validLunarValues, 1);
  const yMax = Math.ceil(maxLunar * 1.15);

  const svgWidth = 680;
  const svgHeight = 220;
  const padLeft = 58;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 46;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const yTicks = [0, yMax / 2, yMax];
  const stepX = plotW / Math.max(days.length, 1);

  return (
    <figure className="flex flex-col gap-3 border-b border-cosmos-border pb-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[11px] text-cosmos-text-subtle">
          MENOR DISTÂNCIA DE PASSAGEM POR DIA (DISTÂNCIAS LUNARES · LD)
        </p>
        <p className="font-mono text-[11px] text-cosmos-accent">
          Ignição: dia mais próximo ({formatNumberPtBr(minLunar, 1)} LD)
        </p>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="img"
          aria-label={`Gráfico da menor distância de passagem de asteroides por dia nos próximos ${days.length} dias, medida em distâncias lunares. A aproximação mais próxima ocorre a ${formatNumberPtBr(minLunar, 1)} distâncias lunares.`}
          className="h-auto w-full min-w-[460px]"
        >
          {/* Linhas de grade horizontais e eixo Y */}
          {yTicks.map((tick) => {
            const y = padTop + plotH - (tick / yMax) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={svgWidth - padRight}
                  y2={y}
                  stroke={COSMOS_COLORS.line}
                  strokeWidth="1"
                  strokeDasharray={tick === 0 ? undefined : "3 3"}
                />
                <text
                  x={padLeft - 10}
                  y={y + 3.5}
                  textAnchor="end"
                  fill={COSMOS_COLORS.textMuted}
                  fontSize="10"
                  fontFamily="var(--font-mono), monospace"
                >
                  {formatNumberPtBr(tick, tick < 10 ? 1 : 0)} LD
                </text>
              </g>
            );
          })}

          {/* Barras por dia */}
          {days.map((day, idx) => {
            const centerX = padLeft + idx * stepX + stepX / 2;
            const barWidth = Math.min(32, stepX * 0.42);
            const val = day.closestLunar ?? 0;
            const barHeight =
              day.closestLunar !== null ? Math.max(4, (val / yMax) * plotH) : 0;
            const barY = padTop + plotH - barHeight;
            const isClosest =
              day.closestLunar !== null &&
              Math.abs(day.closestLunar - minLunar) < 0.0001;

            return (
              <g key={day.date}>
                {day.closestLunar !== null && (
                  <>
                    <rect
                      x={centerX - barWidth / 2}
                      y={barY}
                      width={barWidth}
                      height={barHeight}
                      rx="2"
                      fill={
                        isClosest
                          ? COSMOS_COLORS.ignition
                          : COSMOS_COLORS.coldData
                      }
                      fillOpacity={isClosest ? 1 : 0.45}
                    />
                    <text
                      x={centerX}
                      y={barY - 6}
                      textAnchor="middle"
                      fill={
                        isClosest
                          ? COSMOS_COLORS.ignition
                          : COSMOS_COLORS.coldData
                      }
                      fontSize="10"
                      fontFamily="var(--font-mono), monospace"
                    >
                      {formatNumberPtBr(val, 1)}
                    </text>
                  </>
                )}

                <text
                  x={centerX}
                  y={padTop + plotH + 18}
                  textAnchor="middle"
                  fill={
                    isClosest ? COSMOS_COLORS.text : COSMOS_COLORS.textMuted
                  }
                  fontSize="10.5"
                  fontFamily="var(--font-mono), monospace"
                >
                  {day.label}
                </text>
                <text
                  x={centerX}
                  y={padTop + plotH + 33}
                  textAnchor="middle"
                  fill={COSMOS_COLORS.textMuted}
                  fontSize="9.5"
                  fontFamily="var(--font-mono), monospace"
                >
                  {day.count} obj.
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Alternativa textual acessível para leitores de tela e consulta rápida */}
      <details className="text-xs text-cosmos-text-subtle">
        <summary className="cursor-pointer font-mono text-[11px] hover:text-cosmos-text">
          Ver valores do gráfico em texto
        </summary>
        <ul className="mt-2 grid grid-cols-1 gap-1.5 font-mono text-[11px] sm:grid-cols-2">
          {days.map((day) => (
            <li key={day.date} className="text-cosmos-text-muted">
              {day.label}:{" "}
              {day.closestLunar !== null && day.closestKm !== null
                ? `${formatNumberPtBr(day.closestLunar, 2)} LD (${formatCompactKm(day.closestKm)})`
                : "sem passagens"}{" "}
              · {day.count} asteroides
            </li>
          ))}
        </ul>
      </details>
    </figure>
  );
}
