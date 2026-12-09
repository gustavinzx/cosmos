"use client";

import { PLANETS, type PlanetId } from "@/lib/solar/planets";

interface SolarSystemFallbackProps {
  selectedPlanetId: PlanetId | null;
  onSelectPlanet: (id: PlanetId) => void;
  reason?: string;
}

/**
 * Representação esquemática estática em SVG do Sistema Solar
 * exibida quando WebGL não está disponível, perde contexto ou em conexões lentas.
 */
export function SolarSystemFallback({
  selectedPlanetId,
  onSelectPlanet,
  reason,
}: SolarSystemFallbackProps) {
  const cx = 420;
  const cy = 280;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      role="img"
      aria-label="Diagrama estático do Sistema Solar com o Sol e os oito planetas em órbita."
    >
      <svg
        viewBox="0 0 840 560"
        className="h-full w-full max-w-4xl select-none"
        fill="none"
      >
        <defs>
          <radialGradient id="fallback-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E5953A" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#E5953A" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#07090D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Brilho sutil do Sol */}
        <circle cx={cx} cy={cy} r="96" fill="url(#fallback-sun-glow)" />
        <circle cx={cx} cy={cy} r="22" fill="#E5953A" />

        {/* Órbitas e planetas */}
        {PLANETS.map((planet, index) => {
          const rx = 54 + index * 42;
          const ry = rx * 0.56;
          const angle = planet.initialAngle;
          const px = cx + Math.cos(angle) * rx;
          const py = cy + Math.sin(angle) * ry;
          const isSelected = selectedPlanetId === planet.id;
          const dotRadius = Math.max(4, Math.min(11, planet.visualRadius * 10));

          return (
            <g key={planet.id}>
              <ellipse
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                stroke={isSelected ? "#E5953A" : "#232A36"}
                strokeWidth={isSelected ? 1.5 : 1}
              />

              {planet.ring && (
                <ellipse
                  cx={px}
                  cy={py}
                  rx={dotRadius * 2.1}
                  ry={dotRadius * 0.72}
                  transform={`rotate(-18 ${px} ${py})`}
                  stroke="#9CA7B8"
                  strokeWidth="1.2"
                  opacity="0.7"
                />
              )}

              <g
                className="cursor-pointer"
                onClick={() => onSelectPlanet(planet.id)}
              >
                <circle cx={px} cy={py} r={dotRadius + 6} fill="transparent" />
                <circle
                  cx={px}
                  cy={py}
                  r={dotRadius}
                  fill={planet.fallbackColor}
                  stroke={isSelected ? "#E5953A" : "#07090D"}
                  strokeWidth={isSelected ? 2 : 1}
                />
                <text
                  x={px + dotRadius + 7}
                  y={py + 3}
                  fill={isSelected ? "#EEF2F6" : "#7F8B9E"}
                  fontSize="10"
                  fontFamily="var(--font-mono), monospace"
                >
                  {planet.name}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {reason && (
        <p className="pointer-events-none absolute right-4 bottom-4 font-mono text-[11px] text-cosmos-text-subtle">
          {reason}
        </p>
      )}
    </div>
  );
}
