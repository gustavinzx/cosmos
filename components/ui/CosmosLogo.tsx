import { cn } from "@/lib/cn";
import { COSMOS_COLORS } from "@/lib/design/tokens";

export interface CosmosMarkProps {
  size?: number;
  customSrc?: string | null;
  className?: string;
}

/**
 * Emblema ilustrado estilo HQ espacial: planeta cartoon coral-dourado
 * com contorno nanquim grosso, brilho em meia-lua, anel orbital ciano
 * e estrelinha de 4 pontas.
 */
export function CosmosMark({ size = 30, className }: CosmosMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {/* Anel traseiro */}
      <path
        d="M5.5 23.5C3.5 19.6 8.2 14.3 15.8 11.4C23.4 8.5 30.8 9.2 32.5 12.8"
        stroke={COSMOS_COLORS.ink}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M5.5 23.5C3.5 19.6 8.2 14.3 15.8 11.4C23.4 8.5 30.8 9.2 32.5 12.8"
        stroke={COSMOS_COLORS.coldData}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Esfera do planeta cartoon */}
      <circle
        cx="18"
        cy="18"
        r="9.2"
        fill={COSMOS_COLORS.ignition}
        stroke={COSMOS_COLORS.ink}
        strokeWidth="2.4"
      />
      {/* Faixa de sombra cel-shaded */}
      <path
        d="M11.6 24.4A9 9 0 0 0 26.8 16.5A7.6 7.6 0 0 1 11.6 24.4Z"
        fill={COSMOS_COLORS.sunGold}
        opacity="0.55"
      />
      {/* Brilho cartoon */}
      <path
        d="M13 13.5A5.8 5.8 0 0 1 19.5 11.2"
        stroke={COSMOS_COLORS.cream}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Anel frontal */}
      <path
        d="M32.5 12.8C34.2 16.4 29.4 21.8 21.8 24.7C14.2 27.6 7.2 27.1 5.5 23.5"
        stroke={COSMOS_COLORS.ink}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M32.5 12.8C34.2 16.4 29.4 21.8 21.8 24.7C14.2 27.6 7.2 27.1 5.5 23.5"
        stroke={COSMOS_COLORS.sunGold}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Estrelinha 4 pontas cartoon */}
      <path
        d="M29.5 4.2L30.5 6.8L33.1 7.8L30.5 8.8L29.5 11.4L28.5 8.8L25.9 7.8L28.5 6.8L29.5 4.2Z"
        fill={COSMOS_COLORS.cream}
        stroke={COSMOS_COLORS.ink}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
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
  size = 30,
  showSubtitle = false,
  className,
}: CosmosLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 whitespace-nowrap",
        className
      )}
    >
      <CosmosMark size={size} />
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <span className="font-display text-lg font-bold tracking-[0.06em] uppercase text-cosmos-text drop-shadow-[2px_2px_0_var(--cosmos-ink)]">
          COSMOS
        </span>
        {showSubtitle && (
          <span className="hidden shrink-0 whitespace-nowrap rounded-tag border-2 border-cosmos-ink bg-cosmos-gold px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink sm:inline-block">
            HQ 3D
          </span>
        )}
      </span>
    </span>
  );
}
