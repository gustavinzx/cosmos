import { cn } from "@/lib/cn";
import { COSMOS_COLORS } from "@/lib/design/tokens";

export interface CosmosMarkProps {
  size?: number;
  customSrc?: string | null;
  className?: string;
}

/**
 * Emblema orbital minimalista Cosmos v6:
 * Esfera atmosférica limpa com órbita elíptica fina em ciano e ponto orbital.
 */
export function CosmosMark({ size = 28, className }: CosmosMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <radialGradient id="cosmos-mark-core" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={COSMOS_COLORS.cream} />
          <stop offset="48%" stopColor={COSMOS_COLORS.ignition} />
          <stop offset="100%" stopColor={COSMOS_COLORS.elevated} />
        </radialGradient>
      </defs>
      {/* Traseira do anel orbital */}
      <path
        d="M4.5 22.8C3.2 18.6 8.4 13.1 16.2 10.6C24.0 8.1 30.8 9.4 31.8 13.4"
        stroke={COSMOS_COLORS.coldData}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Esfera central limpa */}
      <circle cx="18" cy="18" r="8.2" fill="url(#cosmos-mark-core)" />
      {/* Frente do anel orbital */}
      <path
        d="M31.8 13.4C32.9 17.4 27.6 22.9 19.8 25.4C12.0 27.9 5.5 26.6 4.5 22.8"
        stroke={COSMOS_COLORS.coldData}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Satélite orbital discreto */}
      <circle cx="29.4" cy="11.2" r="1.9" fill={COSMOS_COLORS.sunGold} />
    </svg>
  );
}

export interface CosmosLogoProps {
  size?: number;
  customSrc?: string | null;
  showSubtitle?: boolean;
  className?: string;
}

export function CosmosLogo({
  size = 28,
  showSubtitle = false,
  className,
}: CosmosLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap",
        className
      )}
    >
      <CosmosMark size={size} />
      <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
        <span className="font-display text-base font-semibold tracking-[0.2em] uppercase text-cosmos-text">
          COSMOS
        </span>
        {showSubtitle && (
          <span className="hidden shrink-0 whitespace-nowrap font-mono text-[10px] font-medium tracking-[0.12em] uppercase text-cosmos-text-muted sm:inline-block">
            Observatório
          </span>
        )}
      </span>
    </span>
  );
}
