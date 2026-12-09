"use client";

import { useEffect, useRef } from "react";

const WARP_VERTEX = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

/**
 * Shader leve de pós-processamento para voo de câmera entre páginas (Estágio D1.5 — Assinatura #3):
 * gera distorção radial periférica, traços sutis de deslocamento e leve aberração cromática RGB
 * de curtíssima duração, sem bloquear o texto HTML por cima.
 */
const WARP_FRAGMENT = `
  precision mediump float;
  uniform vec2 uRes;
  uniform float uProgress;
  varying vec2 vUv;

  float hash(float n) {
    return fract(sin(n) * 43758.5453);
  }

  void main() {
    vec2 centered = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
    float r = length(centered);
    float angle = atan(centered.y, centered.x);

    // Envoltória suave em sino: pico em ~40% da transição e retorno limpo a 0
    float pulse = sin(clamp(uProgress, 0.0, 1.0) * 3.14159265);
    float edgeMask = smoothstep(0.18, 0.92, r);

    // Linhas radiais muito sutis simulando deslocamento de câmera no espaço
    float sector = floor((angle + 3.14159265) * 36.0);
    float streakSeed = hash(sector * 13.7 + 1.3);
    float streakSpeed = fract(r * 2.2 - uProgress * (1.8 + streakSeed * 1.4));
    float streak = smoothstep(0.92, 1.0, streakSpeed) * step(0.62, streakSeed) * edgeMask;

    // Aberração cromática radial discreta (deslocamento R/G/B na periferia)
    float rCh = smoothstep(0.32, 0.98, r + 0.032 * pulse) * 0.14;
    float gCh = smoothstep(0.35, 0.98, r) * 0.08;
    float bCh = smoothstep(0.28, 0.98, r - 0.032 * pulse) * 0.18;

    vec3 chroma = vec3(rCh * 0.95, gCh * 0.65, bCh * 1.05);
    vec3 streakCol = mix(vec3(0.75, 0.85, 0.98), vec3(0.95, 0.62, 0.25), step(0.84, streakSeed));

    // Vinheta óptica escura + separação cromática radial
    vec3 col = chroma + streakCol * streak * 0.42;
    float alpha = clamp((edgeMask * 0.45 + streak * 0.45) * pulse, 0.0, 0.72);

    gl_FragColor = vec4(col, alpha);
  }
`;

export function TravelWarpCanvas({ durationMs }: { durationMs: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, WARP_VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, WARP_FRAGMENT);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    const uRes = gl.getUniformLocation(program, "uRes");
    const uProgress = gl.getUniformLocation(program, "uProgress");

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);

    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const progress = Math.min(1, (now - start) / Math.max(250, durationMs));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uProgress, progress);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [durationMs]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
