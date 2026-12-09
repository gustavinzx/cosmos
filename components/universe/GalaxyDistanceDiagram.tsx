import Link from "next/link";
import { formatNumberPtBr } from "@/lib/dashboard/format";
import type { UniverseObject } from "@/lib/universe/schema";

export interface GalaxyDistanceDiagramProps {
  galaxies: readonly UniverseObject[];
  activeSlug?: string | null;
}

/**
 * Converte distância em milhões de anos-luz para coordenada radial logarítmica,
 * mantendo a Via Láctea no centro e separando Grupo Local (0,16–2,7 M al) de galáxias até 61 M al.
 */
function computeLogRadius(distanceMly: number, maxRadiusPx: number): number {
  if (distanceMly <= 0) return 0;
  const maxVal = Math.log10(1 + 70 * 10);
  const val = Math.log10(1 + distanceMly * 10);
  return Math.max(46, (val / maxVal) * maxRadiusPx);
}

const REFERENCE_RINGS = [
  { mly: 0.2, label: "0,2 M al" },
  { mly: 3, label: "3 M al (Grupo Local)" },
  { mly: 20, label: "20 M al" },
  { mly: 65, label: "65 M al" },
] as const;

export function GalaxyDistanceDiagram({
  galaxies,
  activeSlug,
}: GalaxyDistanceDiagramProps) {
  const cx = 360;
  const cy = 225;
  const maxR = 178;

  const nonMilkyWay = galaxies.filter(
    (g) => g.galaxyMeta && g.galaxyMeta.distanceMly > 0
  );

  return (
    <div className="overflow-x-auto rounded-control border border-cosmos-border bg-cosmos-surface/55 p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] text-cosmos-text-subtle">
        <span>DIAGRAMA LOGARÍTMICO DE DISTÂNCIAS (VIA LÁCTEA AO CENTRO)</span>
        <span>Clique em uma galáxia para abrir sua ficha</span>
      </div>

      <svg
        viewBox="0 0 720 450"
        className="h-auto min-w-[520px] w-full"
        role="img"
        aria-label="Diagrama radial em escala logarítmica das distâncias entre a Via Láctea e as galáxias catalogadas, em milhões de anos-luz."
      >
        {/* Anéis logarítmicos de distância */}
        {REFERENCE_RINGS.map((ring) => {
          const r = computeLogRadius(ring.mly, maxR);
          return (
            <g key={ring.mly}>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="#232A36"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={cx + 5}
                y={cy - r + 11}
                fill="#6F7B8F"
                fontSize="8.5"
                fontFamily="var(--font-mono), monospace"
              >
                {ring.label}
              </text>
            </g>
          );
        })}

        {/* Eixos discretos */}
        <line
          x1={cx - maxR - 14}
          y1={cy}
          x2={cx + maxR + 14}
          y2={cy}
          stroke="#1D2430"
          strokeWidth="1"
        />
        <line
          x1={cx}
          y1={cy - maxR - 14}
          x2={cx}
          y2={cy + maxR + 14}
          stroke="#1D2430"
          strokeWidth="1"
        />

        {/* Via Láctea no centro */}
        {galaxies
          .filter((g) => g.galaxyMeta && g.galaxyMeta.distanceMly === 0)
          .map((galaxy) => {
            const isCurrent = activeSlug === galaxy.slug;
            return (
              <Link
                key={galaxy.id}
                href={`/universo/galaxias/${galaxy.slug}`}
                aria-label={`Abrir ficha da galáxia ${galaxy.namePt}`}
              >
                <g className="cursor-pointer">
                  {isCurrent && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={11}
                      fill="none"
                      stroke="#E5953A"
                      strokeWidth="1.2"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={6}
                    fill="#E5953A"
                    stroke="#07090D"
                    strokeWidth="1.2"
                  />
                  <text
                    x={cx}
                    y={cy + 18}
                    textAnchor="middle"
                    fill="#EEF2F6"
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="var(--font-mono), monospace"
                  >
                    Via Láctea
                  </text>
                </g>
              </Link>
            );
          })}

        {/* Demais galáxias distribuídas uniformemente em 360° (sem sobreposição de rótulos) */}
        {nonMilkyWay.map((galaxy, idx) => {
          const meta = galaxy.galaxyMeta;
          if (!meta) return null;
          const isCurrent = activeSlug === galaxy.slug;
          const r = computeLogRadius(meta.distanceMly, maxR);
          // Separação uniforme de ~32,7° entre cada uma das 11 galáxias externas, evitando o eixo vertical 12h dos anéis
          const angle =
            -Math.PI / 2 +
            0.34 +
            (idx / nonMilkyWay.length) * (Math.PI * 2 - 0.52);
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          const x = cx + cosA * r;
          const y = cy + sinA * r;
          const dotR = isCurrent ? 5.5 : 4;

          const shortName = galaxy.namePt
            .replace("Grande Nuvem de Magalhães", "Grande Nuvem Mag.")
            .replace("Pequena Nuvem de Magalhães", "Pequena Nuvem Mag.")
            .split(" (")[0];

          const onRight = cosA >= 0;
          const labelX = x + (onRight ? 9 : -9);
          const anchor = onRight ? "start" : "end";

          return (
            <Link
              key={galaxy.id}
              href={`/universo/galaxias/${galaxy.slug}`}
              aria-label={`Abrir ficha da galáxia ${galaxy.namePt}`}
            >
              <g className="cursor-pointer">
                {isCurrent && (
                  <circle
                    cx={x}
                    cy={y}
                    r={dotR + 5}
                    fill="none"
                    stroke="#E5953A"
                    strokeWidth="1.2"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={dotR}
                  fill={
                    isCurrent
                      ? "#E5953A"
                      : meta.isLocalGroup
                        ? "#A6C2DF"
                        : "#7D93AC"
                  }
                  stroke="#07090D"
                  strokeWidth="1.2"
                />
                <text
                  x={labelX}
                  y={y - 2}
                  textAnchor={anchor}
                  fill={isCurrent ? "#EEF2F6" : "#CBD3DF"}
                  fontSize="9.5"
                  fontWeight={isCurrent ? "600" : "400"}
                  fontFamily="var(--font-mono), monospace"
                >
                  {shortName}
                </text>
                <text
                  x={labelX}
                  y={y + 9}
                  textAnchor={anchor}
                  fill="#7F8B9E"
                  fontSize="8"
                  fontFamily="var(--font-mono), monospace"
                >
                  {formatNumberPtBr(
                    meta.distanceMly,
                    meta.distanceMly < 1 ? 2 : 1
                  )}{" "}
                  M al
                </text>
              </g>
            </Link>
          );
        })}
      </svg>

      <p className="mt-2 font-mono text-[10px] text-cosmos-text-subtle">
        Escala radial logarítmica para acomodar tanto as satélites da Via Láctea
        (0,16 M al) quanto galáxias a mais de 60 milhões de anos-luz. Ângulos
        são esquemáticos para legibilidade.
      </p>
    </div>
  );
}
