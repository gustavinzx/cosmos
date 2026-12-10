import { cn } from "@/lib/cn";
import { COSMOS_COLORS } from "@/lib/design/tokens";

export interface CosmosMarkProps {
  size?: number;
  customSrc?: string | null;
  className?: string;
}

/**
 * Emblema planetário com anel orbital inclinada em azul-celeste + núcleo luminoso,
 * fiel ao cabeçalho e rodapé das 11 telas de referência do Cosmos.
 */
export function CosmosMark({ size = 26, className }: CosmosMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <circle
        cx="14"
        cy="14"
        r="7.2"
        fill={COSMOS_COLORS.elevated}
        stroke={COSMOS_COLORS.ignition}
        strokeWidth="1.6"
      />
      <path
        d="M10.2 10.6A5.2 5.2 0 0 1 17.6 10.2"
        stroke={COSMOS_COLORS.text}
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.85"
      />
      <ellipse
        cx="14"
        cy="14"
        rx="12.2"
        ry="4.3"
        transform="rotate(-24 14 14)"
        stroke={COSMOS_COLORS.coldData}
        strokeWidth="1.5"
      />
      <circle cx="23.4" cy="9.9" r="1.7" fill={COSMOS_COLORS.text} />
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
  size = 26,
  showSubtitle = false,
  className,
}: CosmosLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <CosmosMark size={size} />
      <span className="flex items-baseline gap-2.5">
        <span className="font-display text-[15px] font-bold tracking-[0.16em] uppercase text-cosmos-text">
          COSMOS
        </span>
        {showSubtitle && (
          <span className="hidden font-mono text-[11px] text-cosmos-text-muted sm:inline">
            Observatório
          </span>
        )}
      </span>
    </span>
  );
}
