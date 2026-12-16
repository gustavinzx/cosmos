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
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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
  const INK = "#14102B";

  // 1. PISO ARDÓSIA ILUSTRADO
  const f = makeCanvas(S);
  f.ctx.fillStyle = "#2A3F68";
  f.ctx.fillRect(0, 0, S, S);

  for (const gx of [0, 256]) {
    for (const gy of [0, 256]) {
      // Base da placa com leve variação tonal
      f.ctx.fillStyle = (gx + gy) % 512 === 0 ? "#2E4570" : "#273B62";
      f.ctx.fillRect(gx + 6, gy + 6, 244, 244);

      // Centro antiderrapante ilustrado com grade suave
      f.ctx.fillStyle = "#213356";
      f.ctx.fillRect(gx + 34, gy + 34, 188, 188);
      f.ctx.strokeStyle = INK;
      f.ctx.lineWidth = 4;
      f.ctx.strokeRect(gx + 34, gy + 34, 188, 188);

      // Barras desenhadas na grade
      f.ctx.fillStyle = "#3E5D94";
      for (let t = 52; t < 210; t += 24) {
        f.ctx.fillRect(gx + 52, gy + t, 152, 8);
      }

      // Contorno nanquim da placa + brilho superior
      f.ctx.strokeStyle = "#4F71AE";
      f.ctx.lineWidth = 3;
      f.ctx.beginPath();
      f.ctx.moveTo(gx + 10, gy + 246);
      f.ctx.lineTo(gx + 10, gy + 10);
      f.ctx.lineTo(gx + 246, gy + 10);
      f.ctx.stroke();

      f.ctx.strokeStyle = INK;
      f.ctx.lineWidth = 7;
      f.ctx.strokeRect(gx + 3, gy + 3, 250, 250);
    }
  }
  drawComicBolts(
    f.ctx,
    [
      [20, 20],
      [236, 20],
      [20, 236],
      [236, 236],
      [276, 20],
      [492, 20],
      [276, 236],
      [492, 236],
      [20, 276],
      [236, 276],
      [20, 492],
      [236, 492],
      [276, 276],
      [492, 276],
      [276, 492],
      [492, 492],
    ],
    "#7DD3FC"
  );

  // 2. PAREDES EM CERÂMICA CREME/MARFIM ILUSTRADA (luminosa e legível!)
  const w = makeCanvas(S);
  w.ctx.fillStyle = "#EAE3D4";
  w.ctx.fillRect(0, 0, S, S);
  drawHalftoneDots(w.ctx, 0, 0, S, 370, 24, 2, "rgba(38, 56, 102, 0.08)");

  // Rodapé azul-cobalto desenhado
  w.ctx.fillStyle = "#2A4A85";
  w.ctx.fillRect(0, 382, S, 130);
  // Faixa coral Ignição no topo do rodapé
  w.ctx.fillStyle = "#FF6B3D";
  w.ctx.fillRect(0, 368, S, 14);
  w.ctx.strokeStyle = INK;
  w.ctx.lineWidth = 5;
  w.ctx.beginPath();
  w.ctx.moveTo(0, 368);
  w.ctx.lineTo(S, 368);
  w.ctx.moveTo(0, 382);
  w.ctx.lineTo(S, 382);
  w.ctx.stroke();

  // Painéis modulares desenhados
  for (const x of [0, 256]) {
    w.ctx.strokeStyle = INK;
    w.ctx.lineWidth = 6;
    w.ctx.beginPath();
    w.ctx.moveTo(x, 0);
    w.ctx.lineTo(x, S);
    w.ctx.stroke();

    // Quadro chanfrado creme claro com sombra deslocada estilo HQ
    w.ctx.fillStyle = "rgba(20, 16, 43, 0.14)";
    w.ctx.fillRect(x + 30, 88, 206, 244);

    w.ctx.fillStyle = "#F5EFE4";
    w.ctx.fillRect(x + 22, 80, 206, 244);
    w.ctx.strokeStyle = INK;
    w.ctx.lineWidth = 4.5;
    w.ctx.strokeRect(x + 22, 80, 206, 244);

    // Etiqueta turquesa + código
    w.ctx.fillStyle = "#38BDF8";
    w.ctx.fillRect(x + 38, 100, 92, 22);
    w.ctx.strokeStyle = INK;
    w.ctx.lineWidth = 2.5;
    w.ctx.strokeRect(x + 38, 100, 92, 22);

    w.ctx.fillStyle = INK;
    w.ctx.font = "700 13px monospace";
    w.ctx.fillText("COSMOS-04", x + 46, 116);

    // Grade de ventilação desenhada
    for (let v = 0; v < 4; v++) {
      w.ctx.fillStyle = "#2A4A85";
      w.ctx.fillRect(x + 42, 258 + v * 12, 112, 5);
    }

    // Luzinha amarela redonda estilo cartoon
    w.ctx.fillStyle = "#FFB830";
    w.ctx.beginPath();
    w.ctx.arc(x + 196, 111, 8, 0, Math.PI * 2);
    w.ctx.fill();
    w.ctx.strokeStyle = INK;
    w.ctx.lineWidth = 2.5;
    w.ctx.stroke();
  }

  // 3. TETO CLARO ILUSTRADO
  const c = makeCanvas(S);
  c.ctx.fillStyle = "#D8D3E6";
  c.ctx.fillRect(0, 0, S, S);
  for (let gx = 16; gx < S; gx += 128) {
    for (let gy = 16; gy < S; gy += 128) {
      c.ctx.fillStyle = "#EAE6F5";
      c.ctx.fillRect(gx, gy, 96, 96);
      c.ctx.strokeStyle = INK;
      c.ctx.lineWidth = 4;
      c.ctx.strokeRect(gx, gy, 96, 96);
    }
  }

  // 4. PORTAS BLINDADAS ESTILO DESENHO (amarelo-âmbar + azul-cobalto + listras HQ)
  const d = makeCanvas(S);
  d.ctx.fillStyle = "#2C4D8C";
  d.ctx.fillRect(0, 0, S, S);
  drawHalftoneDots(d.ctx, 0, 0, S, S, 20, 2, "rgba(255,255,255,0.08)");

  // Painéis superior e inferior em amarelo-solar ilustrado
  for (const py of [28, 304]) {
    d.ctx.fillStyle = "#FFB830";
    d.ctx.fillRect(28, py, S - 56, 178);
    d.ctx.strokeStyle = INK;
    d.ctx.lineWidth = 6;
    d.ctx.strokeRect(28, py, S - 56, 178);

    // Brilho diagonal branco estilo desenho animado
    d.ctx.fillStyle = "rgba(255,255,255,0.34)";
    d.ctx.beginPath();
    d.ctx.moveTo(46, py + 160);
    d.ctx.lineTo(116, py + 16);
    d.ctx.lineTo(148, py + 16);
    d.ctx.lineTo(78, py + 160);
    d.ctx.closePath();
    d.ctx.fill();
  }

  // Barra central de travamento com listras diagonais pretas e coral
  d.ctx.fillStyle = "#FF6B3D";
  d.ctx.fillRect(0, 224, S, 64);
  d.ctx.fillStyle = INK;
  for (let sx = -40; sx < S + 60; sx += 52) {
    d.ctx.beginPath();
    d.ctx.moveTo(sx, 288);
    d.ctx.lineTo(sx + 26, 224);
    d.ctx.lineTo(sx + 48, 224);
    d.ctx.lineTo(sx + 22, 288);
    d.ctx.closePath();
    d.ctx.fill();
  }
  d.ctx.strokeStyle = INK;
  d.ctx.lineWidth = 7;
  d.ctx.strokeRect(4, 4, S - 8, S - 8);

  // 5. VIGAS E MOLDURAS EM AZUL-COBALTO ILUSTRADO
  const r = makeCanvas(256);
  r.ctx.fillStyle = "#2E4E8E";
  r.ctx.fillRect(0, 0, 256, 256);
  r.ctx.fillStyle = "#3D62AB";
  r.ctx.fillRect(14, 14, 228, 228);
  r.ctx.strokeStyle = INK;
  r.ctx.lineWidth = 8;
  r.ctx.strokeRect(4, 4, 248, 248);

  return {
    toonGradient: createToonGradientMap(),
    floorMap: configureRepeatedTexture(f.canvas, 3.2, 32),
    wallMap: configureRepeatedTexture(w.canvas, 22, 1),
    ceilingMap: configureRepeatedTexture(c.canvas, 3.2, 32),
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
  accentColor = "#FF6B3D"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Cartaz estilo HQ espacial: fundo creme, sombra sólida deslocada e borda grossa nanquim
    ctx.fillStyle = "#14102B";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#F5EFE4";
    ctx.fillRect(10, 10, canvas.width - 28, canvas.height - 28);
    ctx.strokeStyle = "#14102B";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, canvas.width - 28, canvas.height - 28);

    // Pílula de setor colorida
    ctx.fillStyle = accentColor;
    ctx.fillRect(30, 28, 128, 38);
    ctx.strokeStyle = "#14102B";
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 28, 128, 38);

    ctx.fillStyle = "#14102B";
    ctx.font = "800 22px monospace";
    ctx.fillText(code, 48, 55);

    ctx.fillStyle = "#2C4D8C";
    ctx.font = "700 20px monospace";
    ctx.fillText(subtitle.toUpperCase(), 176, 54);

    ctx.fillStyle = "#14102B";
    ctx.font = "800 46px sans-serif";
    ctx.fillText(title, 32, 134);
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
