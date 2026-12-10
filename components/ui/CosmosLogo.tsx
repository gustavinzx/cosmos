import { cn } from "@/lib/cn";
import { COSMOS_COLORS } from "@/lib/design/tokens";

export interface CosmosMarkProps {
  size?: number;
  customSrc?: string | null;
  className?: string;
}

/**
 * Símbolo geométrico do Cosmos:
 * arco orbital aberto (texto claro), núcleo central e ponto em órbita (Ignição).
 * Se existir `/public/brand/logo-custom.*`, exibe o arquivo customizado no lugar.
 */
export function CosmosMark({
  size = 24,
  customSrc,
  className,
}: CosmosMarkProps) {
  if (customSrc) {
    const badgeSize = Math.max(size + 6, 30);
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={customSrc}
        width={badgeSize}
        height={badgeSize}
        alt=""
        aria-hidden="true"
        className={cn(
          "shrink-0 rounded-full object-cover ring-1 ring-cosmos-border-strong",
          className
        )}
        style={{ width: badgeSize, height: badgeSize }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M20.25 9.94A8.5 8.5 0 1 1 15.46 4.23"
        stroke={COSMOS_COLORS.text}
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.4" fill={COSMOS_COLORS.text} />
      <circle cx="18.51" cy="6.54" r="2.2" fill={COSMOS_COLORS.ignition} />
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
  size = 22,
  customSrc,
  showSubtitle = false,
  className,
}: CosmosLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <CosmosMark size={size} customSrc={customSrc} />
      <span className="flex items-baseline gap-2.5">
        <span className="font-display text-sm font-semibold tracking-[-0.02em] text-cosmos-text">
          Cosmos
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
