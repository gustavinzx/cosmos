import { COSMOS_COLORS } from "@/lib/design/tokens";
import { classifyPlanet } from "@/lib/exoplanets/classify-planet";
import type { Exoplanet } from "@/types/nasa";

interface ExoplanetFallbackSvgProps {
  planet: Exoplanet;
  reason?: string;
}

export function ExoplanetFallbackSvg({
  planet,
  reason,
}: ExoplanetFallbackSvgProps) {
  const classification = classifyPlanet(planet);
  const { palette } = classification;
  const gradientId = `exo-fb-body-${planet.slug}`;
  const atmoId = `exo-fb-atmo-${planet.slug}`;
  const clipId = `exo-fb-clip-${planet.slug}`;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center bg-cosmos-bg"
      role="img"
      aria-label={`Ilustração em SVG do exoplaneta ${planet.name} (${classification.label}).`}
    >
      <svg viewBox="0 0 420 300" className="h-full w-full max-w-md" fill="none">
        <defs>
          <radialGradient id={gradientId} cx="34%" cy="34%" r="72%">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="52%" stopColor={palette.midTone} />
            <stop offset="100%" stopColor={palette.baseDark} />
          </radialGradient>
          <radialGradient id={atmoId} cx="50%" cy="50%" r="50%">
            <stop offset="76%" stopColor={palette.atmosphere} stopOpacity="0" />
            <stop
              offset="94%"
              stopColor={palette.atmosphere}
              stopOpacity="0.3"
            />
            <stop
              offset="100%"
              stopColor={palette.atmosphere}
              stopOpacity="0"
            />
          </radialGradient>
          <clipPath id={clipId}>
            <circle cx="210" cy="150" r="82" />
          </clipPath>
        </defs>

        <circle cx="210" cy="150" r="98" fill={`url(#${atmoId})`} />
        <circle
          cx="210"
          cy="150"
          r="82"
          fill={`url(#${gradientId})`}
          stroke={palette.atmosphere}
          strokeOpacity="0.4"
          strokeWidth="1"
        />

        {/* Faixas sutis para gigantes/sub-Netunos */}
        {classification.shaderMode >= 4 && (
          <g clipPath={`url(#${clipId})`} opacity="0.28">
            <rect
              x="120"
              y="108"
              width="180"
              height="14"
              fill={palette.accent}
            />
            <rect
              x="120"
              y="138"
              width="180"
              height="18"
              fill={palette.baseDark}
            />
            <rect
              x="120"
              y="172"
              width="180"
              height="12"
              fill={palette.highlight}
            />
          </g>
        )}

        {/* Terminador mais marcado em rotação síncrona */}
        {classification.isTidallyLocked && (
          <ellipse
            cx="248"
            cy="150"
            rx="62"
            ry="84"
            clipPath={`url(#${clipId})`}
            fill={COSMOS_COLORS.night}
            fillOpacity="0.42"
          />
        )}
      </svg>

      {reason && (
        <p className="pointer-events-none absolute right-3 bottom-3 font-mono text-[11px] text-cosmos-text-subtle">
          {reason}
        </p>
      )}
    </div>
  );
}
