import * as THREE from "three";

export interface ShipToonAtlas {
  toonGradient: THREE.DataTexture;
  floorMap: THREE.CanvasTexture;
  floorBumpMap: THREE.CanvasTexture;
  wallMap: THREE.CanvasTexture;
  wallBumpMap: THREE.CanvasTexture;
  ceilingMap: THREE.CanvasTexture;
  doorMap: THREE.CanvasTexture;
  ribMap: THREE.CanvasTexture;
  starSpriteMap: THREE.CanvasTexture;
}

/**
 * Mapa de gradiente suave mantido para compatibilidade com subcomponentes 3D.
 */
export function createToonGradientMap(): THREE.DataTexture {
  const levels = [128, 178, 224, 255];
  const data = new Uint8Array(levels.length * 4);
  for (let i = 0; i < levels.length; i++) {
    const v = levels[i];
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, levels.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(size = 512): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexto 2D indisponível para texturas da nave.");
  }
  return { canvas, ctx };
}

function configureRepeatedTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isLinearData = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 16;
  tex.colorSpace = isLinearData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawChamferedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  ch: number
) {
  ctx.beginPath();
  ctx.moveTo(x + ch, y);
  ctx.lineTo(x + w - ch, y);
  ctx.lineTo(x + w, y + ch);
  ctx.lineTo(x + w, y + h - ch);
  ctx.lineTo(x + w - ch, y + h);
  ctx.lineTo(x + ch, y + h);
  ctx.lineTo(x, y + h - ch);
  ctx.lineTo(x, y + ch);
  ctx.closePath();
}

/**
 * Sprite circular suave 64×64 para estrelas astronômicas (elimina 100% dos quadrados brancos no WebGL!).
 */
export function createSoftStarSpriteTexture(): THREE.CanvasTexture {
  const S = 64;
  const { canvas, ctx } = makeCanvas(S);
  ctx.clearRect(0, 0, S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.22, "rgba(235, 246, 255, 0.92)");
  g.addColorStop(0.52, "rgba(140, 205, 255, 0.34)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Atlas PBR de alta definição da Nave-Observatório MK-III (estilo SpaceX Crew Dragon / Lunar Gateway):
 * - Placas compostas acetinadas com micro-grão de alumínio escovado + bumpMap de relevo real
 * - Painéis arquitetônicos claros-grafite com iluminação indireta em sanca (sem aspecto escuro/chapado)
 * - Sprite estelar radial suave eliminando pontos quadrados
 */
export function createShipToonAtlas(): ShipToonAtlas {
  const FS = 1024;

  // 1. PISO AEROESPACIAL ACETINADO + BUMP MAP DE RELEVO (1024×1024, repeat 6×6)
  const f = makeCanvas(FS);
  const fb = makeCanvas(FS);

  f.ctx.fillStyle = "#0F1829";
  f.ctx.fillRect(0, 0, FS, FS);
  fb.ctx.fillStyle = "#303030";
  fb.ctx.fillRect(0, 0, FS, FS);

  for (const gx of [0, 512]) {
    for (const gy of [0, 512]) {
      const alt = (gx + gy) % 1024 === 0;
      const pGrad = f.ctx.createLinearGradient(gx, gy, gx + 512, gy + 512);
      pGrad.addColorStop(0, alt ? "#243554" : "#1F2E4B");
      pGrad.addColorStop(0.5, alt ? "#1D2C47" : "#192740");
      pGrad.addColorStop(1, alt ? "#16233B" : "#142036");

      drawChamferedRectPath(f.ctx, gx + 8, gy + 8, 496, 496, 20);
      f.ctx.fillStyle = pGrad;
      f.ctx.fill();

      // Relevo alto da placa no bumpMap
      drawChamferedRectPath(fb.ctx, gx + 10, gy + 10, 492, 492, 18);
      fb.ctx.fillStyle = "#C8C8C8";
      fb.ctx.fill();

      // Micro-grão metálico escovado sutil
      f.ctx.fillStyle = "rgba(226, 236, 248, 0.025)";
      fb.ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      for (let lineY = gy + 22; lineY < gy + 490; lineY += 12) {
        f.ctx.fillRect(gx + 20, lineY, 472, 2);
        fb.ctx.fillRect(gx + 20, lineY, 472, 1.5);
      }

      // Chanfro iluminado de alumínio anodizado
      drawChamferedRectPath(f.ctx, gx + 12, gy + 12, 488, 488, 18);
      f.ctx.strokeStyle = "rgba(186, 214, 248, 0.16)";
      f.ctx.lineWidth = 2.5;
      f.ctx.stroke();

      // Rebaixo interno técnico
      drawChamferedRectPath(f.ctx, gx + 42, gy + 42, 428, 428, 12);
      f.ctx.strokeStyle = "rgba(12, 20, 36, 0.55)";
      f.ctx.lineWidth = 3;
      f.ctx.stroke();

      drawChamferedRectPath(fb.ctx, gx + 42, gy + 42, 428, 428, 12);
      fb.ctx.strokeStyle = "#787878";
      fb.ctx.lineWidth = 4;
      fb.ctx.stroke();

      // Parafusos aeroespaciais embutidos nos 4 cantos
      for (const [bx, by] of [
        [gx + 30, gy + 30],
        [gx + 482, gy + 30],
        [gx + 30, gy + 482],
        [gx + 482, gy + 482],
      ]) {
        f.ctx.fillStyle = "rgba(148, 175, 212, 0.28)";
        f.ctx.beginPath();
        f.ctx.arc(bx, by, 4, 0, Math.PI * 2);
        f.ctx.fill();

        fb.ctx.fillStyle = "#505050";
        fb.ctx.beginPath();
        fb.ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        fb.ctx.fill();
      }
    }
  }

  // 2. PAREDES COMPOSTAS AEROESPACIAIS + BUMP MAP (512×512, repeat 6×1)
  const S = 512;
  const w = makeCanvas(S);
  const wb = makeCanvas(S);

  const wGrad = w.ctx.createLinearGradient(0, 0, 0, S);
  wGrad.addColorStop(0, "#1E2E4A");
  wGrad.addColorStop(0.55, "#26395B");
  wGrad.addColorStop(0.78, "#1A2942");
  wGrad.addColorStop(1, "#101A2C");
  w.ctx.fillStyle = wGrad;
  w.ctx.fillRect(0, 0, S, S);

  wb.ctx.fillStyle = "#909090";
  wb.ctx.fillRect(0, 0, S, S);

  // Sanca superior de luz fria indireta
  w.ctx.fillStyle = "rgba(220, 238, 255, 0.55)";
  w.ctx.fillRect(0, 14, S, 5);
  // Filete inferior de guia orbital ciano
  w.ctx.fillStyle = "#111B2E";
  w.ctx.fillRect(0, 390, S, 122);
  w.ctx.fillStyle = "rgba(86, 180, 255, 0.82)";
  w.ctx.fillRect(0, 386, S, 3.5);

  for (const x of [0, 256]) {
    // Junta vertical usinada
    w.ctx.fillStyle = "#0B1322";
    w.ctx.fillRect(x, 0, 5, S);
    wb.ctx.fillStyle = "#303030";
    wb.ctx.fillRect(x, 0, 6, S);

    // Almofada acústica/estrutural chanfrada (estilo cabine Crew Dragon)
    drawChamferedRectPath(w.ctx, x + 18, 38, 220, 322, 14);
    const padGrad = w.ctx.createLinearGradient(x, 38, x, 360);
    padGrad.addColorStop(0, "#2B4066");
    padGrad.addColorStop(0.5, "#223454");
    padGrad.addColorStop(1, "#1A2842");
    w.ctx.fillStyle = padGrad;
    w.ctx.fill();
    w.ctx.strokeStyle = "rgba(191, 219, 254, 0.24)";
    w.ctx.lineWidth = 2;
    w.ctx.stroke();

    drawChamferedRectPath(wb.ctx, x + 18, 38, 220, 322, 14);
    wb.ctx.fillStyle = "#DCDCDC";
    wb.ctx.fill();
    wb.ctx.strokeStyle = "#606060";
    wb.ctx.lineWidth = 4;
    wb.ctx.stroke();

    // Frisos acústicos horizontais finos
    for (let v = 0; v < 3; v++) {
      w.ctx.fillStyle = "rgba(15, 24, 42, 0.48)";
      w.ctx.fillRect(x + 38, 294 + v * 14, 180, 3);
      wb.ctx.fillStyle = "#707070";
      wb.ctx.fillRect(x + 38, 294 + v * 14, 180, 3);
    }

    // Micro-LED de telemetria
    w.ctx.fillStyle = "#42D9E8";
    w.ctx.beginPath();
    w.ctx.arc(x + 214, 62, 3.5, 0, Math.PI * 2);
    w.ctx.fill();
  }

  // 3. TETO MODULAR COM PAINÉIS DIFUSORES DE ESTÚDIO
  const c = makeCanvas(S);
  c.ctx.fillStyle = "#101A2D";
  c.ctx.fillRect(0, 0, S, S);
  for (const gx of [0, 256]) {
    for (const gy of [0, 256]) {
      drawChamferedRectPath(c.ctx, gx + 10, gy + 10, 236, 236, 12);
      c.ctx.fillStyle = "#1A2844";
      c.ctx.fill();
      c.ctx.strokeStyle = "rgba(186, 214, 248, 0.18)";
      c.ctx.lineWidth = 2;
      c.ctx.stroke();

      // Difusor luminoso central
      drawChamferedRectPath(c.ctx, gx + 64, gy + 108, 128, 40, 8);
      c.ctx.fillStyle = "rgba(224, 242, 254, 0.42)";
      c.ctx.fill();
      c.ctx.strokeStyle = "rgba(86, 180, 255, 0.55)";
      c.ctx.lineWidth = 1.5;
      c.ctx.stroke();
    }
  }

  // 4. COMPORTAS PRESSURIZADAS EM TITÂNIO ESCOVADO PRATA-AZULADO
  const d = makeCanvas(S);
  const dGrad = d.ctx.createLinearGradient(0, 0, S, S);
  dGrad.addColorStop(0, "#243656");
  dGrad.addColorStop(0.5, "#2F466E");
  dGrad.addColorStop(1, "#1B2A45");
  d.ctx.fillStyle = dGrad;
  d.ctx.fillRect(0, 0, S, S);

  for (const py of [24, 282]) {
    drawChamferedRectPath(d.ctx, 26, py, S - 52, 204, 14);
    d.ctx.fillStyle = "#1F304E";
    d.ctx.fill();
    d.ctx.strokeStyle = "rgba(191, 219, 254, 0.32)";
    d.ctx.lineWidth = 2.5;
    d.ctx.stroke();
  }

  // Visor vertical em vidro fumê com guia luminosa ciano
  drawChamferedRectPath(d.ctx, S - 64, 48, 24, S - 96, 6);
  d.ctx.fillStyle = "#091528";
  d.ctx.fill();
  d.ctx.strokeStyle = "rgba(86, 180, 255, 0.62)";
  d.ctx.lineWidth = 2;
  d.ctx.stroke();
  d.ctx.fillStyle = "rgba(66, 217, 232, 0.9)";
  d.ctx.fillRect(S - 54, 76, 4, S - 152);

  // Barra central de travamento pneumático
  d.ctx.fillStyle = "#121D33";
  d.ctx.fillRect(0, 238, S, 36);
  d.ctx.fillStyle = "rgba(86, 180, 255, 0.85)";
  d.ctx.fillRect(32, 254, S - 110, 3);

  // 5. NERVURAS E ARCOS ESTRUTURAIS USINADOS
  const r = makeCanvas(256);
  const rGrad = r.ctx.createLinearGradient(0, 0, 256, 256);
  rGrad.addColorStop(0, "#1D2D49");
  rGrad.addColorStop(1, "#2A3F64");
  r.ctx.fillStyle = rGrad;
  r.ctx.fillRect(0, 0, 256, 256);
  r.ctx.strokeStyle = "rgba(191, 219, 254, 0.25)";
  r.ctx.lineWidth = 3;
  r.ctx.strokeRect(14, 14, 228, 228);

  return {
    toonGradient: createToonGradientMap(),
    floorMap: configureRepeatedTexture(f.canvas, 6, 6),
    floorBumpMap: configureRepeatedTexture(fb.canvas, 6, 6, true),
    wallMap: configureRepeatedTexture(w.canvas, 6, 1),
    wallBumpMap: configureRepeatedTexture(wb.canvas, 6, 1, true),
    ceilingMap: configureRepeatedTexture(c.canvas, 4, 4),
    doorMap: configureRepeatedTexture(d.canvas, 1, 1),
    ribMap: configureRepeatedTexture(r.canvas, 1, 2),
    starSpriteMap: createSoftStarSpriteTexture(),
  };
}

export function disposeShipToonAtlas(atlas: ShipToonAtlas) {
  atlas.toonGradient.dispose();
  atlas.floorMap.dispose();
  atlas.floorBumpMap.dispose();
  atlas.wallMap.dispose();
  atlas.wallBumpMap.dispose();
  atlas.ceilingMap.dispose();
  atlas.doorMap.dispose();
  atlas.ribMap.dispose();
  atlas.starSpriteMap.dispose();
}

export function createStationPlaqueTexture(
  code: string,
  title: string,
  subtitle: string,
  accentColor = "#42D9E8"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 220;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 1024, 220);
    bg.addColorStop(0, "#0A1426");
    bg.addColorStop(0.5, "#10203B");
    bg.addColorStop(1, "#091224");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawChamferedRectPath(ctx, 8, 8, canvas.width - 16, canvas.height - 16, 16);
    ctx.strokeStyle = "rgba(148, 197, 255, 0.36)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.fillRect(28, 8, 160, 5);
    ctx.fillRect(28, 42, 5, 136);

    ctx.fillStyle = accentColor;
    ctx.font = "700 23px 'JetBrains Mono', monospace";
    ctx.fillText(`EST. ${code}`, 52, 72);

    ctx.fillStyle = "#9AAAC0";
    ctx.font = "500 20px 'JetBrains Mono', monospace";
    ctx.fillText(`·  ${subtitle.toUpperCase()}`, 168, 72);

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "700 54px 'Plus Jakarta Sans', 'Inter', sans-serif";
    ctx.fillText(title, 52, 152);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createTelemetryScreenTexture(
  variant: "radar" | "solar" | "bridge",
  headline: string,
  metricA: string,
  metricB: string,
  alertColor = "#42D9E8"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 400);
    bg.addColorStop(0, "#081428");
    bg.addColorStop(1, "#050C18");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(86, 180, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 40; x < 640; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 400);
      ctx.stroke();
    }
    for (let y = 40; y < 400; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(640, y);
      ctx.stroke();
    }

    drawChamferedRectPath(ctx, 6, 6, canvas.width - 12, canvas.height - 12, 14);
    ctx.strokeStyle = "rgba(86, 180, 255, 0.42)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "rgba(18, 34, 62, 0.92)";
    ctx.fillRect(8, 8, canvas.width - 16, 48);
    ctx.fillStyle = alertColor;
    ctx.fillRect(8, 54, canvas.width - 16, 2.5);

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "600 18px monospace";
    ctx.fillText(headline.toUpperCase(), 24, 38);

    ctx.fillStyle = alertColor;
    ctx.beginPath();
    ctx.arc(canvas.width - 30, 32, 7, 0, Math.PI * 2);
    ctx.fill();

    if (variant === "radar") {
      const cx = 468;
      const cy = 224;
      const rGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 118);
      rGlow.addColorStop(0, "rgba(66, 217, 232, 0.22)");
      rGlow.addColorStop(1, "rgba(66, 217, 232, 0)");
      ctx.fillStyle = rGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 118, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(66, 217, 232, 0.48)";
      ctx.lineWidth = 1.5;
      for (const r of [38, 76, 112]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#56B4FF";
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F5B84B";
      for (const [dx, dy] of [
        [34, -48],
        [-62, 24],
        [80, 52],
        [-34, -84],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (variant === "solar") {
      ctx.strokeStyle = alertColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 28; x < 612; x += 8) {
        const y = 216 + Math.sin(x * 0.045) * 34 + Math.cos(x * 0.12) * 16;
        if (x === 28) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      ctx.strokeStyle = "rgba(86, 180, 255, 0.5)";
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(320, 216, 52 + i * 38, 22 + i * 15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#F5B84B";
      ctx.beginPath();
      ctx.arc(320, 216, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "700 30px sans-serif";
    ctx.fillText(metricA, 26, 312);

    ctx.fillStyle = "#42D9E8";
    ctx.font = "500 18px monospace";
    ctx.fillText(metricB, 26, 352);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export type SpacePosterTheme = "mars" | "voyager" | "jwst" | "cupula";

export function createSpacePosterTexture(
  theme: SpacePosterTheme
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const accentMap: Record<SpacePosterTheme, string> = {
      mars: "#F5B84B",
      voyager: "#56B4FF",
      jwst: "#42D9E8",
      cupula: "#34D399",
    };
    const accent = accentMap[theme];

    const bg = ctx.createLinearGradient(0, 0, 0, 680);
    bg.addColorStop(0, "#0B162B");
    bg.addColorStop(1, "#060D1A");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawChamferedRectPath(ctx, 12, 12, canvas.width - 24, canvas.height - 24, 18);
    ctx.strokeStyle = "rgba(148, 197, 255, 0.32)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.fillRect(36, 12, canvas.width - 72, 5);

    const glow = ctx.createRadialGradient(256, 260, 18, 256, 260, 210);
    glow.addColorStop(0, "rgba(86, 180, 255, 0.28)");
    glow.addColorStop(1, "rgba(6, 13, 26, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(24, 36, 464, 440);

    if (theme === "mars") {
      const pGrad = ctx.createRadialGradient(216, 220, 18, 256, 260, 112);
      pGrad.addColorStop(0, "#F0A074");
      pGrad.addColorStop(0.65, "#B85335");
      pGrad.addColorStop(1, "#3A1710");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(256, 260, 110, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "voyager") {
      ctx.strokeStyle = "rgba(66, 217, 232, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(256, 260, 168, 48, -0.32, 0, Math.PI * 2);
      ctx.stroke();
      const gGrad = ctx.createRadialGradient(232, 236, 10, 256, 260, 82);
      gGrad.addColorStop(0, "#FDE68A");
      gGrad.addColorStop(1, "#B45309");
      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.arc(256, 260, 80, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#060D1A";
      ctx.beginPath();
      ctx.arc(256, 260, 20, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "jwst") {
      const hexR = 36;
      const centers = [
        [256, 260],
        [256, 186],
        [256, 334],
        [192, 223],
        [320, 223],
        [192, 297],
        [320, 297],
      ];
      for (const [cx, cy] of centers) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const px = cx + Math.cos(a) * hexR;
          const py = cy + Math.sin(a) * hexR;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle =
          cx === 256 && cy === 260 ? "#060D1A" : "rgba(245, 184, 75, 0.9)";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#0B162B";
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "rgba(66, 217, 232, 0.55)";
      ctx.lineWidth = 2;
      for (const r of [84, 128, 172]) {
        ctx.beginPath();
        ctx.arc(256, 260, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#F5B84B";
      ctx.beginPath();
      ctx.arc(256, 260, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#56B4FF";
      ctx.beginPath();
      ctx.arc(372, 202, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    const titles: Record<SpacePosterTheme, [string, string]> = {
      mars: ["MARTE", "PLANETA ROCHOSO · 1,52 UA"],
      voyager: ["VOYAGER 1977", "DISCO DE OURO · INTERESTELAR"],
      jwst: ["JAMES WEBB", "INFRAVERMELHO · PONTO L2"],
      cupula: ["SISTEMA SOLAR", "OBSERVATÓRIO · ÓRBITAS 3D"],
    };
    const [headline, sub] = titles[theme];

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "700 38px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(headline, canvas.width / 2, 554);

    ctx.fillStyle = accent;
    ctx.font = "600 18px monospace";
    ctx.fillText(sub, canvas.width / 2, 598);
    ctx.textAlign = "left";
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createWingSignTexture(
  deckLabel: string,
  wingTitle: string,
  accentHex = "#42D9E8"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 1024, 192);
    bg.addColorStop(0, "#091326");
    bg.addColorStop(0.5, "#112240");
    bg.addColorStop(1, "#091326");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawChamferedRectPath(ctx, 8, 8, canvas.width - 16, canvas.height - 16, 16);
    ctx.strokeStyle = "rgba(148, 197, 255, 0.34)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.fillRect(32, 8, 220, 5);
    ctx.fillRect(32, 38, 6, canvas.height - 76);

    ctx.fillStyle = accentHex;
    ctx.font = "700 22px monospace";
    ctx.fillText(deckLabel.toUpperCase(), 58, 74);

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "700 50px sans-serif";
    ctx.fillText(wingTitle, 58, 140);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
