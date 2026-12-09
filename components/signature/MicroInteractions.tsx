"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger);

/**
 * Atração magnética sutil para botões e CTAs principais (Estágio D1.5 — Assinatura #6).
 * Limita deslocamento a ±6 px e desliga automaticamente em toque, Modo leve e reduced-motion.
 */
export function MagneticAction({
  children,
  className,
  strength = 6,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const { effectsReduced } = useObservatory();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || effectsReduced || typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX =
        (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY =
        (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const tx = Math.max(-strength, Math.min(strength, relX * strength));
      const ty = Math.max(-strength, Math.min(strength, relY * strength));
      gsap.to(el, {
        x: tx,
        y: ty,
        duration: 0.28,
        ease: "power2.out",
      });
    };

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.45,
        ease: "power3.out",
      });
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      gsap.set(el, { clearProps: "transform" });
    };
  }, [effectsReduced, strength]);

  return (
    <div
      ref={ref}
      className={cn("inline-flex will-change-transform", className)}
    >
      {children}
    </div>
  );
}

/**
 * Envoltório para fotografias astronômicas: entra suavemente do desfoque óptico ao foco
 * com paralaxe vertical discreta via GSAP ScrollTrigger (Estágio D1.5 — Assinatura #6).
 * Instantâneo e nítido sob prefers-reduced-motion e Modo leve.
 */
export function FocusRevealImage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { effectsReduced } = useObservatory();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const inner = innerRef.current;
    if (!wrapper || !inner || effectsReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { filter: "blur(8px)", scale: 1.045, opacity: 0.82 },
        {
          filter: "blur(0px)",
          scale: 1,
          opacity: 1,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: {
            trigger: wrapper,
            start: "top 88%",
            once: true,
          },
          clearProps: "filter",
        }
      );

      gsap.fromTo(
        inner,
        { yPercent: -2.5 },
        {
          yPercent: 2.5,
          ease: "none",
          scrollTrigger: {
            trigger: wrapper,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, wrapper);

    return () => ctx.revert();
  }, [effectsReduced]);

  return (
    <div ref={wrapperRef} className={cn("overflow-hidden", className)}>
      <div ref={innerRef} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
