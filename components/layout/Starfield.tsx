"use client";

import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  tint: string;
}

interface ShootingStar {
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

function buildStars(width: number, height: number): StarParticle[] {
  const rand = createSeededRandom(20261208);
  const areaFactor = Math.min(
    Math.max((width * height) / (1440 * 900), 0.55),
    1.3
  );

  const layers = [
    {
      count: Math.round(76 * areaFactor),
      rMin: 0.4,
      rMax: 0.7,
      alpha: 0.16,
      speed: 1.1,
    },
    {
      count: Math.round(32 * areaFactor),
      rMin: 0.65,
      rMax: 0.9,
      alpha: 0.22,
      speed: 2.4,
    },
    {
      count: Math.round(9 * areaFactor),
      rMin: 0.8,
      rMax: 1.05,
      alpha: 0.28,
      speed: 4.0,
    },
  ];

  const stars: StarParticle[] = [];

  for (const layer of layers) {
    for (let i = 0; i < layer.count; i++) {
      const tintPick = rand();
      const tint =
        tintPick > 0.94
          ? "229, 189, 138" // toque quente muito discreto
          : tintPick > 0.65
            ? "178, 192, 212" // azul-grafite frio
            : "238, 242, 246"; // branco-gelo

      stars.push({
        x: rand() * width,
        y: rand() * height,
        radius: layer.rMin + rand() * (layer.rMax - layer.rMin),
        baseAlpha: layer.alpha * (0.65 + rand() * 0.5),
        twinklePhase: rand() * Math.PI * 2,
        twinkleSpeed: 0.35 + rand() * 0.65,
        vx: -layer.speed * 0.75,
        vy: -layer.speed * 0.42,
        tint,
      });
    }
  }

  return stars;
}

function spawnShootingStar(width: number, height: number): ShootingStar {
  const startX = width * (0.35 + Math.random() * 0.6);
  const startY = height * (0.05 + Math.random() * 0.35);
  const angle = Math.PI * (0.72 + Math.random() * 0.14); // diagonal curta descendente
  const speed = 420 + Math.random() * 140;

  return {
    x: startX,
    y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    length: 58 + Math.random() * 34,
    age: 0,
    duration: 0.55 + Math.random() * 0.25,
  };
}

/**
 * Fundo espacial discreto em 2 camadas:
 * 1) Nebulosa/poeira cósmica extremamente sutil em CSS (tons frios + leve toque âmbar).
 * 2) Um único canvas 2D leve com estrelas em 3 profundidades em deriva lenta e
 *    estrela cadente rara (a cada 30–60s).
 *
 * Na Home (`/`), o canvas 2D fica oculto e pausado para não duplicar as estrelas
 * da cena 3D do Sistema Solar nem competir com o WebGL.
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
    let stars = buildStars(width, height);
    let shootingStar: ShootingStar | null = null;
    // Próxima estrela cadente entre 30s e 60s
    let nextMeteorIn = 30 + Math.random() * 30;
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
      stars = buildStars(width, height);
      drawFrame(0);
    }

    function drawFrame(dt: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        if (!prefersReducedMotion && dt > 0) {
          star.x += star.vx * dt;
          star.y += star.vy * dt;

          if (star.x < -2) star.x = width + 2;
          if (star.y < -2) star.y = height + 2;
        }

        const twinkle = prefersReducedMotion
          ? 1
          : 0.8 +
            0.2 * Math.sin(elapsed * star.twinkleSpeed + star.twinklePhase);
        const alpha = star.baseAlpha * twinkle;

        ctx.fillStyle = `rgba(${star.tint}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Estrela cadente rara (apenas quando movimento não está reduzido)
      if (!prefersReducedMotion && dt > 0) {
        nextMeteorIn -= dt;
        if (!shootingStar && nextMeteorIn <= 0) {
          shootingStar = spawnShootingStar(width, height);
          nextMeteorIn = 32 + Math.random() * 28;
        }

        if (shootingStar) {
          shootingStar.age += dt;
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;

          const progress = shootingStar.age / shootingStar.duration;
          if (progress >= 1) {
            shootingStar = null;
          } else {
            const fade = Math.sin(progress * Math.PI);
            const speedMag = Math.hypot(shootingStar.vx, shootingStar.vy);
            const tailX =
              shootingStar.x -
              (shootingStar.vx / speedMag) * shootingStar.length;
            const tailY =
              shootingStar.y -
              (shootingStar.vy / speedMag) * shootingStar.length;

            const grad = ctx.createLinearGradient(
              shootingStar.x,
              shootingStar.y,
              tailX,
              tailY
            );
            grad.addColorStop(
              0,
              `rgba(238, 242, 246, ${(0.72 * fade).toFixed(3)})`
            );
            grad.addColorStop(
              0.35,
              `rgba(229, 149, 58, ${(0.28 * fade).toFixed(3)})`
            );
            grad.addColorStop(1, "rgba(238, 242, 246, 0)");

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(shootingStar.x, shootingStar.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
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
      // Limita a ~30fps para manter custo de CPU/GPU desprezível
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
      {/* Nebulosa extremamente discreta em tons frios + leve toque quente */}
      <div className="cosmos-nebula-veil" />

      {/* Canvas 2D leve (oculto e pausado na Home onde a cena 3D já possui estrelas) */}
      {!suppressStarsForHero && (
        <canvas
          ref={canvasRef}
          className="fixed inset-0 h-full w-full pointer-events-none"
        />
      )}
    </div>
  );
}
