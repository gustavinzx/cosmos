import Link, { type LinkProps } from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-cyan disabled:pointer-events-none disabled:opacity-45 select-none";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-white text-[#071020] border border-white/80 shadow-[0_0_28px_rgba(255,255,255,0.28)] hover:bg-[#f0f7ff] hover:shadow-[0_0_38px_rgba(255,255,255,0.46)] active:scale-[0.985]",
  secondary:
    "bg-white/[0.04] text-cosmos-text border border-white/20 backdrop-blur-md hover:bg-white/[0.09] hover:border-cosmos-cyan/60 hover:text-white",
  ghost:
    "bg-transparent text-cosmos-text-muted border border-transparent hover:bg-white/[0.06] hover:text-cosmos-text",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[11px] uppercase tracking-[0.12em]",
  md: "h-10 px-6 text-[11px] uppercase tracking-[0.14em]",
  lg: "h-12 px-8 text-xs uppercase tracking-[0.16em]",
};

export function getButtonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
): string {
  return cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={getButtonClasses(variant, size, className)}
      {...props}
    >
      {isLoading && (
        <span
          className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}

export interface ButtonLinkProps
  extends
    LinkProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={getButtonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
