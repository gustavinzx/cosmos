import { COSMOS_COLORS } from "@/lib/design/tokens";
import type { ExoplanetTemperatureBand } from "@/types/nasa";

interface EarthScaleIndicatorProps {
  radiusEarth: number;
  temperatureBand: ExoplanetTemperatureBand;
  planetName: string;
}

const BAND_FILL: Record<ExoplanetTemperatureBand, string> = {
  frio: COSMOS_COLORS.coldData,
  temperado: COSMOS_COLORS.success,
  quente: COSMOS_COLORS.ignition,
};

/**
 * Indicador leve em SVG do raio relativo à Terra (substitui miniaturas 3D na lista).
 * Círculo tracejado à esquerda = Terra (1 R⊕); círculo preenchido = exoplaneta em escala comprimida.
 */
export function EarthScaleIndicator({
  radiusEarth,
  temperatureBand,
  planetName,
}: EarthScaleIndicatorProps) {
  const earthR = 3.5;
  // Compressão suave (potência 0.45) para manter planetas de 0,4 R⊕ até 20 R⊕ legíveis
  const planetR = Math.min(
    9.5,
    Math.max(2, earthR * Math.pow(Math.max(radiusEarth, 0.2), 0.45))
  );

  return (
    <svg
      width="36"
      height="22"
      viewBox="0 0 36 22"
      role="img"
      aria-label={`${planetName}: ${radiusEarth.toFixed(2)} vezes o raio da Terra`}
      className="shrink-0"
    >
      {/* Referência Terra (1 R⊕) */}
      <circle
        cx="6.5"
        cy="11"
        r={earthR}
        fill="none"
        stroke={COSMOS_COLORS.textMuted}
        strokeWidth="1"
        strokeDasharray="2 1.5"
      />
      {/* Exoplaneta */}
      <circle
        cx="23.5"
        cy="11"
        r={planetR}
        fill={BAND_FILL[temperatureBand]}
        fillOpacity="0.88"
      />
    </svg>
  );
}
