import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ContainerSize = "narrow" | "default" | "wide";

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  size?: ContainerSize;
  as?: "div" | "section" | "main" | "article";
}

const SIZE_CLASSES: Record<ContainerSize, string> = {
  narrow: "max-w-reading",
  default: "max-w-content",
  wide: "max-w-content",
};

export function Container({
  size = "default",
  as: Component = "div",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
