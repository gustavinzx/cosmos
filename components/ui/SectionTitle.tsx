import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SectionTitleProps extends HTMLAttributes<HTMLDivElement> {
  /** Legenda técnica curta em tom neutro, usada apenas quando ajuda na leitura. */
  meta?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2" | "h3";
  layout?: "stack" | "split";
}

const HEADING_CLASSES: Record<"h1" | "h2" | "h3", string> = {
  h1: "font-display text-3xl sm:text-5xl leading-[1.08] font-semibold tracking-[-0.025em]",
  h2: "font-display text-2xl sm:text-3xl leading-[1.16] font-semibold tracking-[-0.02em]",
  h3: "font-sans text-lg sm:text-xl leading-[1.3] font-semibold tracking-[-0.01em]",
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
  if (layout === "split") {
    return (
      <div
        className={cn(
          "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-8",
          className
        )}
        {...props}
      >
        <div className="lg:col-span-4">
          {meta && (
            <p className="font-mono text-xs text-cosmos-text-muted lg:pt-2">
              {meta}
            </p>
          )}
        </div>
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
      {meta && (
        <p className="font-mono text-xs text-cosmos-text-muted">{meta}</p>
      )}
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
