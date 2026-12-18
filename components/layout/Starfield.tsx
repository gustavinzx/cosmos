"use client";

import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

interface CartoonStar {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  tint: string;
  shape: "dot" | "sparkle" | "ring";
}

interface CartoonComet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  age: number;
  duration: number;
}

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildCartoonStars(width: number, height: number): CartoonStar[] {
  const rand = createSeededRandom(20261216);
  const areaFactor = Math.min(
    Math.max((width * height) / (1440 * 900), 0.55),
    1.3
  );

  const stars: CartoonStar[] = [];

  // Camada 1: pontinhos pastéis de fundo
  const dotCount = Math.round(78 * areaFactor);
  for (let i = 0; i < dotCount; i++) {
    const pick = rand();
    const tint =
      pick > 0.82
        ? "255, 184, 48" // ouro solar
        : pick > 0.55
          ? "125, 211, 252" // ciano celeste
          : pick > 0.35
            ? "255, 122, 77" // coral
            : "255, 253, 245"; // creme papel

    stars.push({
      x: rand() * width,
      y: rand() * height,
      size: 1.1 + rand() * 1.6,
      baseAlpha: 0.24 + rand() * 0.26,
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.7 + rand() * 0.9,
      vx: -(1.2 + rand() * 1.4),
      vy: -(0.6 + rand() * 0.8),
      tint,
      shape: "dot",
    });
  }

  // Camada 2: estrelinhas desenhadas de 4 pontas (✦ estilo Kurzgesagt)
  const sparkleCount = Math.round(22 * areaFactor);
  for (let i = 0; i < sparkleCount; i++) {
    const pick = rand();
    const tint =
      pick > 0.65
        ? "255, 184, 48"
        : pick > 0.35
          ? "125, 211, 252"
          : "255, 253, 245";

    stars.push({
      x: rand() * width,
      y: rand() * height,
      size: 3.6 + rand() * 3.8,
      baseAlpha: 0.28 + rand() * 0.22,
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 1.1 + rand() * 1.1,
      vx: -(2.0 + rand() * 1.6),
      vy: -(1.0 + rand() * 0.9),
      tint,
      shape: "sparkle",
    });
  }

  // Camada 3: 4 mini-planetas anelados discretos nas margens laterais
  const marginSlots = [
    { x: width * 0.06, y: height * 0.24, tint: "255, 122, 77" },
    { x: width * 0.93, y: height * 0.32, tint: "125, 211, 252" },
    { x: width * 0.08, y: height * 0.78, tint: "255, 184, 48" },
    { x: width * 0.91, y: height * 0.82, tint: "199, 196, 236" },
  ];
  for (const slot of marginSlots) {
    stars.push({
      x: slot.x,
      y: slot.y,
      size: 8 + rand() * 5,
      baseAlpha: 0.26,
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.5,
      vx: -0.9,
      vy: -0.4,
      tint: slot.tint,
      shape: "ring",
    });
  }

  return stars;
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  const inner = radius * 0.28;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x + inner, y - inner, x + radius, y);
  ctx.quadraticCurveTo(x + inner, y + inner, x, y + radius);
  ctx.quadraticCurveTo(x - inner, y + inner, x - radius, y);
  ctx.quadraticCurveTo(x - inner, y - inner, x, y - radius);
  ctx.closePath();
  ctx.fill();
}

function spawnCartoonComet(width: number, height: number): CartoonComet {
  const startX = width * (0.3 + Math.random() * 0.65);
  const startY = height * (0.04 + Math.random() * 0.3);
  const angle = Math.PI * (0.72 + Math.random() * 0.12);
  const speed = 440 + Math.random() * 140;

  return {
    x: startX,
    y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    length: 76 + Math.random() * 40,
    age: 0,
    duration: 0.65 + Math.random() * 0.25,
  };
}

/**
 * Fundo espacial ilustrado (estilo Kurzgesagt / HQ espacial):
 * 1) Nebulosas em silhuetas planas + retícula sutil em CSS.
 * 2) Canvas 2D leve com estrelinhas desenhadas de 4 pontas (✦), mini-planetas
 *    discretos nas margens e cometas cartoon ocasionais.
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
    let stars = buildCartoonStars(width, height);
    let comet: CartoonComet | null = null;
    let nextCometIn = 18 + Math.random() * 20;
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
      stars = buildCartoonStars(width, height);
      drawFrame(0);
    }

    function drawFrame(dt: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        if (!prefersReducedMotion && dt > 0) {
          star.x += star.vx * dt;
          star.y += star.vy * dt;

          if (star.x < -20) star.x = width + 20;
          if (star.y < -20) star.y = height + 20;
        }

        const twinkle = prefersReducedMotion
          ? 1
          : 0.72 +
            0.28 * Math.sin(elapsed * star.twinkleSpeed + star.twinklePhase);
        const alpha = star.baseAlpha * twinkle;

        if (star.shape === "dot") {
          ctx.fillStyle = `rgba(${star.tint}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (star.shape === "sparkle") {
          ctx.fillStyle = `rgba(${star.tint}, ${alpha.toFixed(3)})`;
          drawFourPointSparkle(ctx, star.x, star.y, star.size * twinkle);
        } else {
          // Mini-planeta cartoon anelado discreto
          ctx.save();
          ctx.translate(star.x, star.y);
          ctx.rotate(-0.38);
          ctx.strokeStyle = `rgba(255, 253, 245, ${(alpha * 0.9).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            star.size * 1.65,
            star.size * 0.48,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          ctx.fillStyle = `rgba(${star.tint}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, star.size * 0.72, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (!prefersReducedMotion && dt > 0) {
        nextCometIn -= dt;
        if (!comet && nextCometIn <= 0) {
          comet = spawnCartoonComet(width, height);
          nextCometIn = 22 + Math.random() * 24;
        }

        if (comet) {
          comet.age += dt;
          comet.x += comet.vx * dt;
          comet.y += comet.vy * dt;

          const progress = comet.age / comet.duration;
          if (progress >= 1) {
            comet = null;
          } else {
            const fade = Math.sin(progress * Math.PI);
            const speedMag = Math.hypot(comet.vx, comet.vy);
            const tailX = comet.x - (comet.vx / speedMag) * comet.length;
            const tailY = comet.y - (comet.vy / speedMag) * comet.length;

            const grad = ctx.createLinearGradient(
              comet.x,
              comet.y,
              tailX,
              tailY
            );
            grad.addColorStop(
              0,
              `rgba(255, 253, 245, ${(0.88 * fade).toFixed(3)})`
            );
            grad.addColorStop(
              0.4,
              `rgba(255, 184, 48, ${(0.55 * fade).toFixed(3)})`
            );
            grad.addColorStop(1, "rgba(125, 211, 252, 0)");

            ctx.strokeStyle = grad;
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(comet.x, comet.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            ctx.fillStyle = `rgba(255, 253, 245, ${(0.95 * fade).toFixed(3)})`;
            drawFourPointSparkle(ctx, comet.x, comet.y, 4.5);
          }
        }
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
      if (deltaMs < 33) return;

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
