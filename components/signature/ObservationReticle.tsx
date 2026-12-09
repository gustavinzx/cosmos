"use client";

import { useEffect, useRef } from "react";
import { useObservatory } from "@/components/signature/ObservatoryProvider";

/**
 * Retícula de observação "lock-on" (Estágio D1.5 — Momento de Assinatura #2).
 *
 * - Ativa apenas em dispositivos com ponteiro fino (mouse/trackpad) e sem prefers-reduced-motion;
 * - Em dispositivos de toque, permanece oculta (os corpos 3D usam realce direto no toque);
 * - Atualiza posição e tamanho diretamente via RAF + refs (0 re-renders por frame).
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

    let pointerX = -200;
    let pointerY = -200;
    let curX = -200;
    let curY = -200;
    let curSize = 36;
    let lockAlpha = 0;
    let overCanvas3D = false;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      // Retícula aparece SOMENTE sobre o canvas 3D (nunca sobre textos, botões, painéis ou rodapé)
      const targetEl = e.target as HTMLElement | null;
      overCanvas3D = Boolean(
        targetEl &&
        (targetEl.tagName === "CANVAS" ||
          targetEl.closest("[data-reticle-canvas='true']"))
      );
    };

    const onPointerLeave = () => {
      overCanvas3D = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    const tick = () => {
      const target = reticleTargetRef.current;
      const hasLock = target !== null;

      lockAlpha += ((hasLock ? 1 : 0) - lockAlpha) * 0.16;

      const clampedRadius = target
        ? Math.max(
            24,
            Math.min(
              target.radius,
              Math.min(window.innerWidth, window.innerHeight) * 0.44
            )
          )
        : 18;
      const goalSize = hasLock ? clampedRadius * 2.12 : 34;
      const goalX = hasLock && target ? target.x : pointerX;
      const goalY = hasLock && target ? target.y : pointerY;

      // Suavização exponencial rápida
      if (curX < -150 && overCanvas3D) {
        curX = goalX;
        curY = goalY;
      } else {
        curX += (goalX - curX) * (hasLock ? 0.22 : 0.28);
        curY += (goalY - curY) * (hasLock ? 0.22 : 0.28);
      }
      curSize += (goalSize - curSize) * 0.2;

      const visible = overCanvas3D || hasLock;
      box.style.opacity = visible ? (hasLock ? "1" : "0.52") : "0";
      box.style.width = `${curSize.toFixed(1)}px`;
      box.style.height = `${curSize.toFixed(1)}px`;
      box.style.transform = `translate3d(${(curX - curSize / 2).toFixed(1)}px, ${(curY - curSize / 2).toFixed(1)}px, 0)`;

      if (target) {
        const text = target.metric
          ? `${target.label} · ${target.metric}`
          : target.label;
        if (labelEl.textContent !== text) {
          labelEl.textContent = text;
        }
        // Evita vazar fora da borda direita da tela
        const placeLeft = curX + curSize / 2 + 185 > window.innerWidth;
        labelEl.style.left = placeLeft ? "auto" : "calc(100% + 10px)";
        labelEl.style.right = placeLeft ? "calc(100% + 10px)" : "auto";
      }

      labelEl.style.opacity = lockAlpha > 0.35 ? "1" : "0";

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [reducedMotion, reticleTargetRef]);

  if (reducedMotion) return null;

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[65] hidden opacity-0 will-change-transform md:block"
      style={{ width: 36, height: 36 }}
    >
      <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-cosmos-accent" />
      <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-cosmos-accent" />
      <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-cosmos-accent" />
      <span className="absolute right-0 bottom-0 h-2.5 w-2.5 border-r border-b border-cosmos-accent" />
      <span
        ref={labelRef}
        className="absolute top-0 bg-cosmos-bg/85 px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-cosmos-accent opacity-0 transition-opacity duration-150"
        style={{ left: "calc(100% + 10px)" }}
      />
    </div>
  );
}
