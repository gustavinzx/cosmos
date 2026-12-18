"use client";

import { useEffect, useRef } from "react";
import { useObservatory } from "@/components/signature/ObservatoryProvider";

/**
 * Retícula de observação "lock-on" sob demanda:
 * - Permanece em 0% de CPU (sem loop requestAnimationFrame) quando não há alvo travado;
 * - Acorda apenas quando um componente (ex.: Sol em /hoje) publica um `reticleTarget`.
 */
export function ObservationReticle() {
  const { reducedMotion, reticleTargetRef } = useObservatory();
  const boxRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;

    const box = boxRef.current;
    const labelEl = labelRef.current;
    if (!box || !labelEl) return;

    let curX = 0;
    let curY = 0;
    let curSize = 36;
    let rafId = 0;
    let running = false;

    const tick = () => {
      const target = reticleTargetRef.current;
      if (!target) {
        box.style.opacity = "0";
        labelEl.style.opacity = "0";
        running = false;
        return;
      }

      const clampedRadius = Math.max(
        24,
        Math.min(
          target.radius,
          Math.min(window.innerWidth, window.innerHeight) * 0.42
        )
      );
      const goalSize = clampedRadius * 2.1;
      curX += (target.x - curX) * 0.25;
      curY += (target.y - curY) * 0.25;
      curSize += (goalSize - curSize) * 0.22;

      box.style.opacity = "1";
      box.style.width = `${curSize.toFixed(1)}px`;
      box.style.height = `${curSize.toFixed(1)}px`;
      box.style.transform = `translate3d(${(curX - curSize / 2).toFixed(1)}px, ${(curY - curSize / 2).toFixed(1)}px, 0)`;

      const text = target.metric
        ? `${target.label} · ${target.metric}`
        : target.label;
      if (labelEl.textContent !== text) labelEl.textContent = text;
      const placeLeft = curX + curSize / 2 + 185 > window.innerWidth;
      labelEl.style.left = placeLeft ? "auto" : "calc(100% + 10px)";
      labelEl.style.right = placeLeft ? "calc(100% + 10px)" : "auto";
      labelEl.style.opacity = "1";

      rafId = window.requestAnimationFrame(tick);
    };

    const onReticleChange = () => {
      const target = reticleTargetRef.current;
      if (target && !running) {
        curX = target.x;
        curY = target.y;
        running = true;
        rafId = window.requestAnimationFrame(tick);
      } else if (!target && box) {
        box.style.opacity = "0";
        labelEl.style.opacity = "0";
      }
    };

    window.addEventListener("cosmos:reticle-change", onReticleChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("cosmos:reticle-change", onReticleChange);
    };
  }, [reducedMotion, reticleTargetRef]);

  if (reducedMotion) return null;

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[65] hidden opacity-0 md:block"
      style={{ width: 36, height: 36 }}
    >
      <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-cosmos-accent" />
      <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-cosmos-accent" />
      <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-cosmos-accent" />
      <span className="absolute right-0 bottom-0 h-2.5 w-2.5 border-r border-b border-cosmos-accent" />
      <span
        ref={labelRef}
        className="absolute top-0 rounded bg-cosmos-bg/90 px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-cosmos-accent opacity-0 transition-opacity duration-150"
        style={{ left: "calc(100% + 10px)" }}
      />
    </div>
  );
}
