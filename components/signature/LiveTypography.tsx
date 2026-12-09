"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { cn } from "@/lib/cn";

/**
 * Revelação editorial de títulos por linha com máscara (Estágio D1.5 — Assinatura #4).
 * Mantém o texto real no DOM para leitores de tela e SEO; instantâneo em prefers-reduced-motion.
 */
export function LineRevealTitle({
  lines,
  as: Tag = "h1",
  className,
  delay = 0,
}: {
  lines: readonly string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  delay?: number;
}) {
  const { reducedMotion } = useObservatory();
  const rootRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || reducedMotion) return;

    const spans = el.querySelectorAll<HTMLElement>("[data-line-inner]");
    if (spans.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spans,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          delay,
          stagger: 0.085,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, delay]);

  return (
    <Tag ref={rootRef} className={className}>
      {lines.map((line, idx) => (
        <span
          key={`${line}-${idx}`}
          className="block overflow-hidden pb-[0.06em]"
        >
          <span data-line-inner className="block will-change-transform">
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Número de telemetria que "rola" suavemente até o valor real ao entrar na viewport
 * (Estágio D1.5 — Assinatura #4). Instantâneo sob prefers-reduced-motion.
 */
export function RollingNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
  duration = 0.85,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const { reducedMotion } = useObservatory();
  const spanRef = useRef<HTMLSpanElement>(null);
  const hasAnimatedRef = useRef(false);
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    const node = spanRef.current;
    if (!node || reducedMotion || !Number.isFinite(value)) {
      const timer = window.setTimeout(() => setDisplayValue(value), 0);
      return () => window.clearTimeout(timer);
    }

    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const proxy = { n: value * 0.25 };
      gsap.to(proxy, {
        n: value,
        duration,
        ease: "power2.out",
        onUpdate: () => {
          setDisplayValue(proxy.n);
        },
        onComplete: () => {
          setDisplayValue(value);
        },
      });
    };

    if (typeof IntersectionObserver === "undefined") {
      startAnimation();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, [value, reducedMotion, duration]);

  const formatted = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(reducedMotion ? value : displayValue);

  return (
    <span ref={spanRef} className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
