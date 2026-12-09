import { cn } from "@/lib/cn";

export interface CosmosMarkProps {
  size?: number;
  customSrc?: string | null;
  className?: string;
}

/**
 * Símbolo geométrico oficial do Cosmos:
 * arco orbital aberto (branco-gelo), núcleo central e ponto em órbita (âmbar).
 * Se existir `/public/brand/logo-custom.*`, exibe o arquivo customizado no lugar.
 */
export function CosmosMark({
  size = 24,
  customSrc,
  className,
}: CosmosMarkProps) {
  if (customSrc) {
    const badgeSize = Math.max(size + 8, 32);
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={customSrc}
        width={badgeSize}
        height={badgeSize}
        alt=""
        aria-hidden="true"
        className={cn(
          "shrink-0 rounded-full object-cover ring-1 ring-cosmos-cyan/35",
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
        stroke="#EEF2F6"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.4" fill="#EEF2F6" />
      <circle cx="18.51" cy="6.54" r="2.2" fill="#F2A23A" />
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
        <span className="font-sans text-[17px] font-medium tracking-[-0.01em] text-white">
          cos<span className="text-cosmos-cyan">mos</span>
        </span>
        {showSubtitle && (
          <span className="hidden font-mono text-[10px] tracking-[0.08em] text-cosmos-text-subtle sm:inline">
            OBS · NASA
          </span>
        )}
      </span>
    </span>
  );
}
