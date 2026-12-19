import * as THREE from "three";

export interface ShipToonAtlas {
  toonGradient: THREE.DataTexture;
  floorMap: THREE.CanvasTexture;
  wallMap: THREE.CanvasTexture;
  ceilingMap: THREE.CanvasTexture;
  doorMap: THREE.CanvasTexture;
  ribMap: THREE.CanvasTexture;
}

/**
 * Mapa de gradiente em 4 degraus nítidos para MeshToonMaterial (cel-shading estilo desenho).
 */
export function createToonGradientMap(): THREE.DataTexture {
  const levels = [96, 162, 220, 255];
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
    throw new Error("Contexto 2D indisponível para atlas ilustrado da nave.");
  }
  return { canvas, ctx };
}

function configureRepeatedTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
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

function drawHalftoneDots(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  step: number,
  radius: number,
  fill: string
) {
  ctx.fillStyle = fill;
  for (let gx = x + step / 2; gx < x + w; gx += step) {
    for (let gy = y + step / 2; gy < y + h; gy += step) {
      ctx.beginPath();
      ctx.arc(gx, gy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawComicBolts(
  ctx: CanvasRenderingContext2D,
  points: readonly [number, number][],
  fill: string,
  ink = "#14102B"
) {
  for (const [x, y] of points) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

/**
 * Gera atlas ilustrado em estilo desenho / graphic novel espacial (inspirado em
 * Kurzgesagt + Outer Wilds + Sable): paredes em cerâmica creme-marfim luminosa,
 * piso ardósia azul-petróleo com placas desenhadas, portas amarelo-solar/cobalto
 * com listras de aviso e traços de nanquim (#14102B).
 */
export function createShipToonAtlas(): ShipToonAtlas {
  const S = 512;

  // 1. PISO TITÂNIO-ARDÓSIA DE BAIXA FREQUÊNCIA (sem bolinhas, zero moiré!)
  const f = makeCanvas(S);
  f.ctx.fillStyle = "#11192D";
  f.ctx.fillRect(0, 0, S, S);

  for (const gx of [0, 256]) {
    for (const gy of [0, 256]) {
      const alt = (gx + gy) % 512 === 0;
      const base = alt ? "#1A2540" : "#141C30";
      const bevelHi = alt ? "#2C3E66" : "#243456";
      const bevelLo = "#0B1120";
      const inner = alt ? "#18223A" : "#121A2E";

      drawChamferedRectPath(f.ctx, gx + 5, gy + 5, 246, 246, 14);
      f.ctx.fillStyle = base;
      f.ctx.fill();
      f.ctx.strokeStyle = bevelLo;
      f.ctx.lineWidth = 5;
      f.ctx.stroke();

      drawChamferedRectPath(f.ctx, gx + 12, gy + 12, 232, 232, 11);
      f.ctx.strokeStyle = bevelHi;
      f.ctx.lineWidth = 1.8;
      f.ctx.stroke();

      drawChamferedRectPath(f.ctx, gx + 34, gy + 34, 188, 188, 10);
      f.ctx.fillStyle = inner;
      f.ctx.fill();
      f.ctx.strokeStyle = "rgba(8, 13, 26, 0.72)";
      f.ctx.lineWidth = 2;
      f.ctx.stroke();

      // Linhas técnicas aeroespaciais discretas (sem ruído visual)
      f.ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      f.ctx.lineWidth = 1.5;
      f.ctx.beginPath();
      f.ctx.moveTo(gx + 54, gy + 196);
      f.ctx.lineTo(gx + 150, gy + 196);
      f.ctx.stroke();

      if (alt) {
        f.ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
        f.ctx.fillRect(gx + 56, gy + 54, 42, 3);
      } else {
        f.ctx.fillStyle = "rgba(255, 184, 48, 0.14)";
        f.ctx.fillRect(gx + 160, gy + 54, 34, 3);
      }
    }
  }

  // Rebites discretos nos cantos das chapas
  drawComicBolts(
    f.ctx,
    [
      [24, 24],
      [232, 24],
      [24, 232],
      [232, 232],
      [280, 24],
      [488, 24],
      [280, 232],
      [488, 232],
      [24, 280],
      [232, 280],
      [24, 488],
      [232, 488],
      [280, 280],
      [488, 280],
      [280, 488],
      [488, 488],
    ],
    "#475C85",
    "rgba(8, 13, 26, 0.85)"
  );

  // 2. PAREDES AEROESPACIAIS (marfim escovado frio + rodapé titânio + friso ciano)
  const w = makeCanvas(S);
  const wGrad = w.ctx.createLinearGradient(0, 0, 0, 368);
  wGrad.addColorStop(0, "#DCE4F2");
  wGrad.addColorStop(1, "#C8D3E6");
  w.ctx.fillStyle = wGrad;
  w.ctx.fillRect(0, 0, S, 372);

  // Rodapé escuro de titânio
  w.ctx.fillStyle = "#1B2642";
  w.ctx.fillRect(0, 372, S, 140);

  // Friso fino luminoso ciano separando casco e painel superior
  w.ctx.fillStyle = "#0F172A";
  w.ctx.fillRect(0, 362, S, 12);
  w.ctx.fillStyle = "#38BDF8";
  w.ctx.fillRect(0, 366, S, 3.5);

  for (const x of [0, 256]) {
    // Junta vertical limpa
    w.ctx.fillStyle = "#1B2642";
    w.ctx.fillRect(x, 0, 4, S);
    w.ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    w.ctx.fillRect(x + 4, 0, 2, 362);

    // Painel chanfrado modular discreto
    drawChamferedRectPath(w.ctx, x + 22, 62, 212, 264, 12);
    w.ctx.fillStyle = "#E1E8F4";
    w.ctx.fill();
    w.ctx.strokeStyle = "#8B9BB8";
    w.ctx.lineWidth = 2.5;
    w.ctx.stroke();

    // Etiqueta técnica minimalista
    w.ctx.fillStyle = "#1B2642";
    w.ctx.fillRect(x + 38, 84, 96, 20);
    w.ctx.fillStyle = "#7DD3FC";
    w.ctx.font = "700 11px monospace";
    w.ctx.fillText("OBS-04 · A", x + 48, 98);

    // Aletas de ventilação horizontais sutis
    for (let v = 0; v < 5; v++) {
      w.ctx.fillStyle = "#33476E";
      w.ctx.fillRect(x + 40, 248 + v * 11, 138, 4);
    }

    // Indicador LED ciano discreto
    w.ctx.fillStyle = "#38BDF8";
    w.ctx.beginPath();
    w.ctx.arc(x + 206, 94, 5, 0, Math.PI * 2);
    w.ctx.fill();
  }

  // 3. TETO ESTRUTURAL ESCURO COM BAÍAS DE LUZ
  const c = makeCanvas(S);
  c.ctx.fillStyle = "#11192D";
  c.ctx.fillRect(0, 0, S, S);
  for (const gx of [0, 256]) {
    for (const gy of [0, 256]) {
      drawChamferedRectPath(c.ctx, gx + 14, gy + 14, 228, 228, 12);
      c.ctx.fillStyle = "#1D2A47";
      c.ctx.fill();
      c.ctx.strokeStyle = "#0A101E";
      c.ctx.lineWidth = 4;
      c.ctx.stroke();

      drawChamferedRectPath(c.ctx, gx + 68, gy + 108, 120, 40, 8);
      c.ctx.fillStyle = "#E8F1FF";
      c.ctx.fill();
      c.ctx.strokeStyle = "#38BDF8";
      c.ctx.lineWidth = 2;
      c.ctx.stroke();
    }
  }

  // 4. PORTAS BLINDADAS DE TITÂNIO (sem listras amarelas/vermelhas de obra!)
  const d = makeCanvas(S);
  const dGrad = d.ctx.createLinearGradient(0, 0, S, S);
  dGrad.addColorStop(0, "#1A243E");
  dGrad.addColorStop(0.5, "#28375B");
  dGrad.addColorStop(1, "#162038");
  d.ctx.fillStyle = dGrad;
  d.ctx.fillRect(0, 0, S, S);

  // Duas placas chanfradas de aço-titânio
  for (const py of [26, 286]) {
    drawChamferedRectPath(d.ctx, 32, py, S - 64, 200, 14);
    d.ctx.fillStyle = "#223050";
    d.ctx.fill();
    d.ctx.strokeStyle = "#0C1324";
    d.ctx.lineWidth = 4;
    d.ctx.stroke();

    // Linha de realce metálico diagonal suave
    d.ctx.fillStyle = "rgba(186, 218, 255, 0.08)";
    d.ctx.beginPath();
    d.ctx.moveTo(46, py + 188);
    d.ctx.lineTo(136, py + 12);
    d.ctx.lineTo(176, py + 12);
    d.ctx.lineTo(86, py + 188);
    d.ctx.closePath();
    d.ctx.fill();
  }

  // Barra vertical lateral ciano de status da comporta
  d.ctx.fillStyle = "#0D1528";
  d.ctx.fillRect(S - 52, 48, 16, S - 96);
  d.ctx.fillStyle = "#38BDF8";
  d.ctx.fillRect(S - 47, 74, 6, S - 148);

  // Barra central de travamento e emblema minimalista
  d.ctx.fillStyle = "#111A30";
  d.ctx.fillRect(0, 236, S, 40);
  d.ctx.fillStyle = "#FFB830";
  d.ctx.fillRect(36, 254, S - 108, 4);

  // Emblema central compacto de trava orbital
  d.ctx.fillStyle = "#0D1528";
  d.ctx.strokeStyle = "#38BDF8";
  d.ctx.lineWidth = 3;
  d.ctx.beginPath();
  d.ctx.arc(S / 2 - 12, S / 2, 26, 0, Math.PI * 2);
  d.ctx.fill();
  d.ctx.stroke();
  d.ctx.fillStyle = "#7DD3FC";
  d.ctx.beginPath();
  d.ctx.arc(S / 2 - 12, S / 2, 8, 0, Math.PI * 2);
  d.ctx.fill();

  d.ctx.strokeStyle = "#0B1120";
  d.ctx.lineWidth = 6;
  d.ctx.strokeRect(3, 3, S - 6, S - 6);

  // 5. VIGAS E MOLDURAS EM TITÂNIO ESCOVADO
  const r = makeCanvas(256);
  r.ctx.fillStyle = "#141D33";
  r.ctx.fillRect(0, 0, 256, 256);
  r.ctx.fillStyle = "#243356";
  r.ctx.fillRect(10, 10, 236, 236);
  r.ctx.strokeStyle = "rgba(125, 211, 252, 0.25)";
  r.ctx.lineWidth = 2;
  r.ctx.strokeRect(18, 18, 220, 220);
  r.ctx.strokeStyle = "#0A101E";
  r.ctx.lineWidth = 6;
  r.ctx.strokeRect(3, 3, 250, 250);

  return {
    toonGradient: createToonGradientMap(),
    floorMap: configureRepeatedTexture(f.canvas, 4, 4),
    wallMap: configureRepeatedTexture(w.canvas, 6, 1),
    ceilingMap: configureRepeatedTexture(c.canvas, 3, 3),
    doorMap: configureRepeatedTexture(d.canvas, 1, 1),
    ribMap: configureRepeatedTexture(r.canvas, 1, 2),
  };
}

export function disposeShipToonAtlas(atlas: ShipToonAtlas) {
  atlas.toonGradient.dispose();
  atlas.floorMap.dispose();
  atlas.wallMap.dispose();
  atlas.ceilingMap.dispose();
  atlas.doorMap.dispose();
  atlas.ribMap.dispose();
}

export function createStationPlaqueTexture(
  code: string,
  title: string,
  subtitle: string,
  accentColor = "#38BDF8"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Painel HUD de vidro aeroespacial escuro com barra superior luminosa
    ctx.fillStyle = "#080E1D";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0C1428";
    ctx.fillRect(8, 8, canvas.width - 16, canvas.height - 16);
    ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    // Barra fina de acento no topo
    ctx.fillStyle = accentColor;
    ctx.fillRect(10, 10, canvas.width - 20, 7);

    // Código em destaque
    ctx.fillStyle = accentColor;
    ctx.font = "700 22px monospace";
    ctx.fillText(code, 34, 60);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 18px monospace";
    ctx.fillText(subtitle.toUpperCase(), 144, 59);

    ctx.fillStyle = "#F1F5F9";
    ctx.font = "700 48px sans-serif";
    ctx.fillText(title, 34, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createTelemetryScreenTexture(
  variant: "radar" | "solar" | "bridge",
  headline: string,
  metricA: string,
  metricB: string,
  alertColor = "#4ADE80"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#171B3E";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawHalftoneDots(ctx, 0, 0, 512, 320, 20, 1.5, "rgba(125,211,252,0.1)");

    // Barra superior ilustrada
    ctx.fillStyle = "#FFB830";
    ctx.fillRect(8, 8, canvas.width - 16, 44);
    ctx.strokeStyle = "#14102B";
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.fillStyle = "#14102B";
    ctx.font = "800 18px monospace";
    ctx.fillText(headline.toUpperCase(), 22, 37);

    ctx.fillStyle = alertColor;
    ctx.beginPath();
    ctx.arc(canvas.width - 32, 30, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#14102B";
    ctx.lineWidth = 3;
    ctx.stroke();

    if (variant === "radar") {
      const cx = 365;
      const cy = 185;
      ctx.strokeStyle = "#7DD3FC";
      ctx.lineWidth = 3;
      for (const r of [34, 68, 100]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FF6B3D";
      for (const [dx, dy] of [
        [28, -42],
        [-58, 22],
        [72, 48],
        [-30, -76],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (variant === "solar") {
      ctx.strokeStyle = alertColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let x = 24; x < 488; x += 8) {
        const y = 182 + Math.sin(x * 0.05) * 32 + Math.cos(x * 0.13) * 16;
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#FF6B3D";
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(256, 178, 42 + i * 32, 18 + i * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#FFB830";
      ctx.beginPath();
      ctx.arc(256, 178, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#F5EFE4";
    ctx.font = "800 26px sans-serif";
    ctx.fillText(metricA, 24, 244);

    ctx.fillStyle = "#7DD3FC";
    ctx.font = "600 17px monospace";
    ctx.fillText(metricB, 24, 282);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export type SpacePosterTheme = "mars" | "voyager" | "jwst" | "cupula";

/**
 * Pôsteres científicos retrô-cartoon (inspiração NASA JPL Visions + Kurzgesagt)
 * para decorar as paredes internas da Nave Espacial.
 */
export function createSpacePosterTexture(
  theme: SpacePosterTheme
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const bgMap: Record<SpacePosterTheme, string> = {
      mars: "#1B1542",
      voyager: "#14264C",
      jwst: "#1A133D",
      cupula: "#13294B",
    };
    const accentMap: Record<SpacePosterTheme, string> = {
      mars: "#FF6B3D",
      voyager: "#FFB830",
      jwst: "#38BDF8",
      cupula: "#4ADE80",
    };

    // Moldura creme HQ + fundo colorido
    ctx.fillStyle = "#F7F0DF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#09071A";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

    ctx.fillStyle = bgMap[theme];
    ctx.fillRect(24, 24, canvas.width - 48, 344);
    ctx.strokeStyle = "#09071A";
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, canvas.width - 48, 344);

    // Retícula sutil + estrelinhas 4 pontas
    drawHalftoneDots(
      ctx,
      28,
      28,
      canvas.width - 56,
      336,
      22,
      1.4,
      "rgba(255,253,245,0.12)"
    );
    ctx.fillStyle = "#FFFDF5";
    for (const [sx, sy, sr] of [
      [68, 66, 8],
      [310, 82, 10],
      [94, 306, 6],
      [288, 284, 7],
    ]) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.quadraticCurveTo(sx + sr * 0.25, sy - sr * 0.25, sx + sr, sy);
      ctx.quadraticCurveTo(sx + sr * 0.25, sy + sr * 0.25, sx, sy + sr);
      ctx.quadraticCurveTo(sx - sr * 0.25, sy + sr * 0.25, sx - sr, sy);
      ctx.quadraticCurveTo(sx - sr * 0.25, sy - sr * 0.25, sx, sy - sr);
      ctx.fill();
    }

    // Ilustração vetorial central por tema
    if (theme === "mars") {
      // Planeta Marte cartoon + anel de órbita
      ctx.fillStyle = "#FF6B3D";
      ctx.beginPath();
      ctx.arc(192, 196, 88, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#09071A";
      ctx.stroke();
      // Crateras estilizadas
      ctx.fillStyle = "#D94826";
      ctx.beginPath();
      ctx.arc(158, 174, 20, 0, Math.PI * 2);
      ctx.arc(224, 218, 14, 0, Math.PI * 2);
      ctx.arc(196, 142, 11, 0, Math.PI * 2);
      ctx.fill();
      // Brilho crescente
      ctx.strokeStyle = "#FFB830";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(192, 196, 74, Math.PI * 1.15, Math.PI * 1.55);
      ctx.stroke();
    } else if (theme === "voyager") {
      // Disco Dourado + anéis de Saturno
      ctx.strokeStyle = "#7DD3FC";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(192, 196, 126, 40, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#FFB830";
      ctx.beginPath();
      ctx.arc(192, 196, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#09071A";
      ctx.stroke();
      ctx.fillStyle = "#14264C";
      ctx.beginPath();
      ctx.arc(192, 196, 22, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "jwst") {
      // Espelhos hexagonais dourados do James Webb
      const hexR = 30;
      const centers = [
        [192, 196],
        [192, 138],
        [192, 254],
        [142, 167],
        [242, 167],
        [142, 225],
        [242, 225],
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
        ctx.fillStyle = cx === 192 && cy === 196 ? "#1A133D" : "#FFB830";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#09071A";
        ctx.stroke();
      }
    } else {
      // Sol cartoon com raios + órbitas rumo à Cúpula
      ctx.strokeStyle = "#7DD3FC";
      ctx.lineWidth = 4;
      for (const r of [76, 108, 134]) {
        ctx.beginPath();
        ctx.arc(192, 196, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#FFB830";
      ctx.beginPath();
      ctx.arc(192, 196, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#09071A";
      ctx.stroke();
      ctx.fillStyle = "#4ADE80";
      ctx.beginPath();
      ctx.arc(282, 146, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Faixa de legenda HQ embaixo
    const titles: Record<SpacePosterTheme, [string, string]> = {
      mars: ["VISITE MARTE", "PLANETA VERMELHO · 1,52 UA"],
      voyager: ["VOYAGER 1977", "DISCO DOURADO · INTERESTELAR"],
      jwst: ["JAMES WEBB", "INFRAVERMELHO · PONTO L2"],
      cupula: ["RUMO À CÚPULA", "SALTO DE DOBRA · SISTEMA SOLAR"],
    };
    const [headline, sub] = titles[theme];

    ctx.fillStyle = accentMap[theme];
    ctx.fillRect(24, 384, canvas.width - 48, 46);
    ctx.strokeStyle = "#09071A";
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 384, canvas.width - 48, 46);

    ctx.fillStyle = "#09071A";
    ctx.font = "800 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(headline, canvas.width / 2, 416);

    ctx.fillStyle = "#1E1B4B";
    ctx.font = "700 15px monospace";
    ctx.fillText(sub, canvas.width / 2, 464);
    ctx.textAlign = "left";
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Placa arquitetônica de parede em português (Estágio M2 — sinalização por deck e ala).
 */
export function createWingSignTexture(
  deckLabel: string,
  wingTitle: string,
  accentHex = "#7DD3FC"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#080E1D";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0C1428";
    ctx.fillRect(8, 8, canvas.width - 16, canvas.height - 16);
    ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    // Barra superior fina de acento
    ctx.fillStyle = accentHex;
    ctx.fillRect(10, 10, canvas.width - 20, 7);

    // Barra lateral de identificação de ala
    ctx.fillStyle = accentHex;
    ctx.fillRect(28, 36, 12, canvas.height - 72);

    ctx.fillStyle = accentHex;
    ctx.font = "700 26px monospace";
    ctx.fillText(deckLabel.toUpperCase(), 62, 76);

    ctx.fillStyle = "#F1F5F9";
    ctx.font = "700 50px sans-serif";
    ctx.fillText(wingTitle, 62, 138);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
