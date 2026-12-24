"use client";

import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

interface DeepStar {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  tint: string;
}

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildDeepStars(width: number, height: number): DeepStar[] {
  const rand = createSeededRandom(20261224);
  const areaFactor = Math.min(
    Math.max((width * height) / (1440 * 900), 0.55),
    1.35
  );
  const count = Math.round(92 * areaFactor);
  const stars: DeepStar[] = [];

  for (let i = 0; i < count; i++) {
    const pick = rand();
    const tint =
      pick > 0.86
        ? "245, 184, 75" // âmbar tênue
        : pick > 0.58
          ? "115, 191, 255" // azul atmosférico
          : "241, 245, 252"; // branco-frio

    stars.push({
      x: rand() * width,
      y: rand() * height,
      size: 0.6 + rand() * 1.15,
      baseAlpha: 0.16 + rand() * 0.34,
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.4 + rand() * 0.7,
      vx: -(0.35 + rand() * 0.45),
      vy: -(0.12 + rand() * 0.2),
      tint,
    });
  }

  return stars;
}

/**
 * Fundo estelar limpo e discreto (Design v6 Observatório Cinematográfico).
 * Sem formas cartoon, sem planetas nas margens e sem brilho excessivo.
 */
export function Starfield() {
  const pathname = usePathname();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const suppressStarsForHero =
    pathname === "/" ||
    pathname === "/sistema-solar" ||
    pathname === "/explorar" ||
    pathname === "/universo/orrery" ||
    pathname === "/universo/vizinhanca";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || suppressStarsForHero) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let stars = buildDeepStars(width, height);
    let rafId = 0;
    let lastTimestamp = 0;
    let elapsed = 0;
    let isHidden = document.hidden;

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = buildDeepStars(width, height);
      drawFrame(0);
    }

    function drawFrame(dt: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        if (!prefersReducedMotion && dt > 0) {
          star.x += star.vx * dt;
          star.y += star.vy * dt;
          if (star.x < -8) star.x = width + 8;
          if (star.y < -8) star.y = height + 8;
        }
        const twinkle = prefersReducedMotion
          ? 1
          : 0.72 +
            0.28 * Math.sin(elapsed * star.twinkleSpeed + star.twinklePhase);
        const alpha = star.baseAlpha * twinkle;
        ctx.fillStyle = `rgba(${star.tint}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function tick(timestamp: number) {
      if (isHidden || prefersReducedMotion) return;
      rafId = window.requestAnimationFrame(tick);
      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
        return;
      }
      const deltaMs = timestamp - lastTimestamp;
      if (deltaMs < 40) return;
      const dt = Math.min(deltaMs / 1000, 0.1);
      lastTimestamp = timestamp;
      elapsed += dt;
      drawFrame(dt);
    }

    function handleVisibilityChange() {
      isHidden = document.hidden;
      if (isHidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!prefersReducedMotion) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    resizeCanvas();
    if (!prefersReducedMotion && !isHidden) {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [prefersReducedMotion, suppressStarsForHero]);

  return (
    <div className="cosmos-space-bg" aria-hidden="true">
      <div className="cosmos-nebula-veil" />
      {!suppressStarsForHero && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
