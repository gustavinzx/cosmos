import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SectionTitleProps extends HTMLAttributes<HTMLDivElement> {
  /** Índice ou legenda técnica curta e neutra, usada apenas quando ajuda na leitura. */
  meta?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2" | "h3";
  layout?: "stack" | "split";
}

const HEADING_CLASSES: Record<"h1" | "h2" | "h3", string> = {
  h1: "text-3xl sm:text-5xl leading-[1.06] tracking-[-0.03em]",
  h2: "text-2xl sm:text-[2.125rem] leading-[1.15] tracking-[-0.025em]",
  h3: "text-xl sm:text-2xl leading-[1.22] tracking-[-0.015em]",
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
            <p className="font-mono text-xs text-cosmos-text-subtle lg:pt-2">
              {meta}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3 lg:col-span-8">
          <Heading
            className={cn(
              "font-semibold text-cosmos-text",
              HEADING_CLASSES[Heading]
            )}
          >
            {title}
          </Heading>
          {description && (
            <p className="max-w-2xl text-base leading-relaxed text-cosmos-text-muted sm:text-lg">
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
        <p className="font-mono text-xs text-cosmos-text-subtle">{meta}</p>
      )}
      <Heading
        className={cn(
          "font-semibold text-cosmos-text",
          HEADING_CLASSES[Heading]
        )}
      >
        {title}
      </Heading>
      {description && (
        <p className="max-w-2xl text-base leading-relaxed text-cosmos-text-muted sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
