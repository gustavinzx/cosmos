import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SectionTitleProps extends HTMLAttributes<HTMLDivElement> {
  /** Selo curto de contexto estilo carimbo HQ. */
  meta?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2" | "h3";
  layout?: "stack" | "split";
}

const HEADING_CLASSES: Record<"h1" | "h2" | "h3", string> = {
  h1: "font-display text-3xl sm:text-5xl leading-[1.06] font-bold tracking-[-0.015em]",
  h2: "font-display text-2xl sm:text-3xl leading-[1.14] font-bold tracking-[-0.01em]",
  h3: "font-display text-lg sm:text-xl leading-[1.25] font-semibold tracking-[-0.005em]",
};

export function SectionTitle({
  meta,
  title,
  description,
  as: Heading = "h2",
  layout = "stack",
  className,
  ...props
}: SectionTitleProps) {
  const metaBadge = meta ? (
    <span className="cosmos-toon-chip inline-flex w-fit items-center bg-cosmos-gold px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-cosmos-ink">
      {meta}
    </span>
  ) : null;

  if (layout === "split") {
    return (
      <div
        className={cn(
          "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-8",
          className
        )}
        {...props}
      >
        <div className="lg:col-span-4">{metaBadge}</div>
        <div className="flex flex-col gap-3 lg:col-span-8">
          <Heading className={cn("text-cosmos-text", HEADING_CLASSES[Heading])}>
            {title}
          </Heading>
          {description && (
            <p className="max-w-reading text-base leading-relaxed text-cosmos-text-muted">
              {description}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      {metaBadge}
      <Heading className={cn("text-cosmos-text", HEADING_CLASSES[Heading])}>
        {title}
      </Heading>
      {description && (
        <p className="max-w-reading text-base leading-relaxed text-cosmos-text-muted">
          {description}
        </p>
      )}
    </div>
  );
}
