import * as THREE from "three";

export interface ShipPbrAtlas {
  floorMap: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  wallMap: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  wallRoughness: THREE.CanvasTexture;
  ceilingMap: THREE.CanvasTexture;
  ceilingBump: THREE.CanvasTexture;
  doorMap: THREE.CanvasTexture;
  doorBump: THREE.CanvasTexture;
  doorRoughness: THREE.CanvasTexture;
  ribMap: THREE.CanvasTexture;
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
    throw new Error("Contexto 2D indisponível para atlas PBR da nave.");
  }
  return { canvas, ctx };
}

function configureRepeatedTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawBrushedNoise(
  ctx: CanvasRenderingContext2D,
  size: number,
  alphaLight: number,
  alphaDark: number
) {
  for (let i = 0; i < 420; i++) {
    const y = (i * 197) % size;
    const x = (i * 313) % size;
    const len = 36 + ((i * 47) % 110);
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(255,255,255,${alphaLight})`
        : `rgba(6,8,20,${alphaDark})`;
    ctx.fillRect(x, y, len, 1);
  }
}

function drawRivets(
  ctx: CanvasRenderingContext2D,
  points: readonly [number, number][],
  fill: string,
  radius = 3
) {
  ctx.fillStyle = fill;
  for (const [x, y] of points) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Gera mapas PBR completos (albedo, bump, roughness) para piso, anteparas,
 * teto técnico, vigas e portas blindadas da Nave Cosmos sem dependências externas.
 */
export function createShipPbrAtlas(): ShipPbrAtlas {
  const S = 512;

  // 1. PISO DO CONVÉS (placas modulares em titânio azul-noite + grade antiderrapante + rebites)
  const fCol = makeCanvas(S);
  const fBmp = makeCanvas(S);
  const fRgh = makeCanvas(S);

  fCol.ctx.fillStyle = "#191B3A";
  fCol.ctx.fillRect(0, 0, S, S);
  fBmp.ctx.fillStyle = "#888888";
  fBmp.ctx.fillRect(0, 0, S, S);
  fRgh.ctx.fillStyle = "#525252"; // ~0.32 semi-brilho polido nas placas externas
  fRgh.ctx.fillRect(0, 0, S, S);

  // Juntas de placas 2x2
  fCol.ctx.strokeStyle = "#090A1C";
  fCol.ctx.lineWidth = 8;
  fBmp.ctx.strokeStyle = "#1C1C1C";
  fBmp.ctx.lineWidth = 8;
  fRgh.ctx.strokeStyle = "#DCDCDC";
  fRgh.ctx.lineWidth = 8;
  for (const pos of [0, 256, 512]) {
    for (const c of [fCol.ctx, fBmp.ctx, fRgh.ctx]) {
      c.beginPath();
      c.moveTo(pos, 0);
      c.lineTo(pos, S);
      c.moveTo(0, pos);
      c.lineTo(S, pos);
      c.stroke();
    }
  }

  // Chanfros iluminados nas bordas de placa
  fCol.ctx.strokeStyle = "#2C3064";
  fCol.ctx.lineWidth = 2;
  fBmp.ctx.strokeStyle = "#D4D4D4";
  fBmp.ctx.lineWidth = 2;
  for (const gx of [10, 266]) {
    for (const gy of [10, 266]) {
      fCol.ctx.strokeRect(gx, gy, 236, 236);
      fBmp.ctx.strokeRect(gx, gy, 236, 236);
    }
  }

  // Grade antiderrapante no centro de cada painel
  for (const gx of [40, 296]) {
    for (const gy of [40, 296]) {
      fCol.ctx.fillStyle = "#141631";
      fCol.ctx.fillRect(gx, gy, 176, 176);
      fRgh.ctx.fillStyle = "#B8B8B8"; // centro mais fosco
      fRgh.ctx.fillRect(gx, gy, 176, 176);
      for (let t = 8; t < 172; t += 18) {
        fCol.ctx.fillStyle = "#262A56";
        fCol.ctx.fillRect(gx + 10, gy + t, 156, 5);
        fBmp.ctx.fillStyle = "#EAEAEA";
        fBmp.ctx.fillRect(gx + 10, gy + t, 156, 5);
      }
    }
  }

  drawBrushedNoise(fCol.ctx, S, 0.04, 0.06);
  const floorRivets: [number, number][] = [
    [22, 22],
    [234, 22],
    [22, 234],
    [234, 234],
    [278, 22],
    [490, 22],
    [278, 234],
    [490, 234],
    [22, 278],
    [234, 278],
    [22, 490],
    [234, 490],
    [278, 278],
    [490, 278],
    [278, 490],
    [490, 490],
  ];
  drawRivets(fCol.ctx, floorRivets, "#3B407D", 3.5);
  drawRivets(fBmp.ctx, floorRivets, "#FFFFFF", 3.5);

  // 2. ANTEPARAS / PAREDES (painéis estruturais chanfrados + aletas + estênceis)
  const wCol = makeCanvas(S);
  const wBmp = makeCanvas(S);
  const wRgh = makeCanvas(S);

  wCol.ctx.fillStyle = "#1E2148";
  wCol.ctx.fillRect(0, 0, S, S);
  wBmp.ctx.fillStyle = "#8C8C8C";
  wBmp.ctx.fillRect(0, 0, S, S);
  wRgh.ctx.fillStyle = "#6E6E6E";
  wRgh.ctx.fillRect(0, 0, S, S);

  // Faixa inferior mais escura e robusta (rodapé técnico)
  wCol.ctx.fillStyle = "#13142E";
  wCol.ctx.fillRect(0, 390, S, 122);
  wBmp.ctx.fillStyle = "#B6B6B6";
  wBmp.ctx.fillRect(0, 390, S, 122);
  wRgh.ctx.fillStyle = "#454545";
  wRgh.ctx.fillRect(0, 390, S, 122);

  // Linha divisória horizontal + filete metálico
  wCol.ctx.fillStyle = "#363C7A";
  wCol.ctx.fillRect(0, 384, S, 8);
  wCol.ctx.fillStyle = "#2E336A";
  wCol.ctx.fillRect(0, 92, S, 6);

  // Divisórias verticais de módulos + recessos chanfrados
  for (const x of [0, 256]) {
    wCol.ctx.fillStyle = "#0B0C20";
    wCol.ctx.fillRect(x, 0, 8, S);
    wBmp.ctx.fillStyle = "#1A1A1A";
    wBmp.ctx.fillRect(x, 0, 8, S);

    // Painel chanfrado principal
    wCol.ctx.fillStyle = "#242856";
    wCol.ctx.fillRect(x + 22, 114, 212, 248);
    wBmp.ctx.fillStyle = "#BEBEBE";
    wBmp.ctx.fillRect(x + 22, 114, 212, 248);
    wRgh.ctx.fillStyle = "#4C4C4C";
    wRgh.ctx.fillRect(x + 22, 114, 212, 248);

    wCol.ctx.strokeStyle = "#3C4282";
    wCol.ctx.lineWidth = 2;
    wCol.ctx.strokeRect(x + 22, 114, 212, 248);

    // Aletas de ventilação no módulo
    for (let v = 0; v < 5; v++) {
      const vy = 304 + v * 10;
      wCol.ctx.fillStyle = "#0F1028";
      wCol.ctx.fillRect(x + 40, vy, 96, 4);
      wBmp.ctx.fillStyle = "#202020";
      wBmp.ctx.fillRect(x + 40, vy, 96, 4);
    }

    // Estêncil técnico sutil + LED discreto ciano
    wCol.ctx.fillStyle = "#6F78B8";
    wCol.ctx.font = "600 13px monospace";
    wCol.ctx.fillText("SEC-04 // TITANIUM", x + 38, 146);
    wCol.ctx.fillStyle = "#7DD3FC";
    wCol.ctx.fillRect(x + 196, 134, 18, 6);
  }
  drawBrushedNoise(wCol.ctx, S, 0.045, 0.055);
  drawRivets(
    wCol.ctx,
    [
      [34, 126],
      [220, 126],
      [34, 348],
      [220, 348],
      [290, 126],
      [476, 126],
      [290, 348],
      [476, 348],
    ],
    "#4B5299",
    2.8
  );

  // 3. TETO TÉCNICO (caixotões + canaletas de cabos)
  const cCol = makeCanvas(S);
  const cBmp = makeCanvas(S);
  cCol.ctx.fillStyle = "#11122C";
  cCol.ctx.fillRect(0, 0, S, S);
  cBmp.ctx.fillStyle = "#6E6E6E";
  cBmp.ctx.fillRect(0, 0, S, S);
  for (let gx = 20; gx < S; gx += 128) {
    for (let gy = 20; gy < S; gy += 128) {
      cCol.ctx.fillStyle = "#1A1C42";
      cCol.ctx.fillRect(gx, gy, 88, 88);
      cCol.ctx.strokeStyle = "#2D3166";
      cCol.ctx.lineWidth = 2;
      cCol.ctx.strokeRect(gx, gy, 88, 88);
      cBmp.ctx.fillStyle = "#C8C8C8";
      cBmp.ctx.fillRect(gx, gy, 88, 88);
    }
  }
  drawBrushedNoise(cCol.ctx, S, 0.03, 0.04);

  // 4. PORTAS BLINDADAS (escovado contrastado + chanfro central + detalhe Ignição)
  const dCol = makeCanvas(S);
  const dBmp = makeCanvas(S);
  const dRgh = makeCanvas(S);
  dCol.ctx.fillStyle = "#22254E";
  dCol.ctx.fillRect(0, 0, S, S);
  dBmp.ctx.fillStyle = "#888888";
  dBmp.ctx.fillRect(0, 0, S, S);
  dRgh.ctx.fillStyle = "#484848";
  dRgh.ctx.fillRect(0, 0, S, S);

  // Painéis superior e inferior da folha
  dCol.ctx.fillStyle = "#2B2F61";
  dCol.ctx.fillRect(28, 28, S - 56, 190);
  dCol.ctx.fillRect(28, 294, S - 56, 190);
  dBmp.ctx.fillStyle = "#D6D6D6";
  dBmp.ctx.fillRect(28, 28, S - 56, 190);
  dBmp.ctx.fillRect(28, 294, S - 56, 190);

  // Faixa de segurança discreta em Ignição (#FF7A4D) na barra central
  dCol.ctx.fillStyle = "#13142E";
  dCol.ctx.fillRect(0, 232, S, 48);
  dCol.ctx.fillStyle = "#FF7A4D";
  for (let sx = 24; sx < S - 40; sx += 56) {
    dCol.ctx.fillRect(sx, 248, 32, 14);
  }
  dRgh.ctx.fillStyle = "#303030";
  dRgh.ctx.fillRect(0, 232, S, 48);
  drawBrushedNoise(dCol.ctx, S, 0.06, 0.06);

  // 5. VIGAS ESTRUTURAIS (textura metálica polida)
  const rCol = makeCanvas(256);
  rCol.ctx.fillStyle = "#262958";
  rCol.ctx.fillRect(0, 0, 256, 256);
  rCol.ctx.strokeStyle = "#3F4588";
  rCol.ctx.lineWidth = 4;
  rCol.ctx.strokeRect(8, 8, 240, 240);
  drawBrushedNoise(rCol.ctx, 256, 0.05, 0.05);

  return {
    floorMap: configureRepeatedTexture(fCol.canvas, 3.2, 32, true),
    floorBump: configureRepeatedTexture(fBmp.canvas, 3.2, 32, false),
    floorRoughness: configureRepeatedTexture(fRgh.canvas, 3.2, 32, false),
    wallMap: configureRepeatedTexture(wCol.canvas, 22, 1, true),
    wallBump: configureRepeatedTexture(wBmp.canvas, 22, 1, false),
    wallRoughness: configureRepeatedTexture(wRgh.canvas, 22, 1, false),
    ceilingMap: configureRepeatedTexture(cCol.canvas, 3.2, 32, true),
    ceilingBump: configureRepeatedTexture(cBmp.canvas, 3.2, 32, false),
    doorMap: configureRepeatedTexture(dCol.canvas, 1, 1, true),
    doorBump: configureRepeatedTexture(dBmp.canvas, 1, 1, false),
    doorRoughness: configureRepeatedTexture(dRgh.canvas, 1, 1, false),
    ribMap: configureRepeatedTexture(rCol.canvas, 1, 2, true),
  };
}

export function disposeShipPbrAtlas(atlas: ShipPbrAtlas) {
  atlas.floorMap.dispose();
  atlas.floorBump.dispose();
  atlas.floorRoughness.dispose();
  atlas.wallMap.dispose();
  atlas.wallBump.dispose();
  atlas.wallRoughness.dispose();
  atlas.ceilingMap.dispose();
  atlas.ceilingBump.dispose();
  atlas.doorMap.dispose();
  atlas.doorBump.dispose();
  atlas.doorRoughness.dispose();
  atlas.ribMap.dispose();
}

export function createStationPlaqueTexture(
  code: string,
  title: string,
  subtitle: string,
  accentColor = "#FF7A4D"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#10112A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(214, 212, 236, 0.28)";
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = accentColor;
    ctx.fillRect(28, 32, 10, canvas.height - 64);

    ctx.fillStyle = "#7DD3FC";
    ctx.font = "700 22px monospace";
    ctx.fillText(`${code} · ${subtitle.toUpperCase()}`, 56, 70);

    ctx.fillStyle = "#F4F3FF";
    ctx.font = "700 42px sans-serif";
    ctx.fillText(title, 56, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tela de parede diegética da Estação 01 (radar de asteroides + onda solar + status)
 * ou da Ponte de Comando.
 */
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
    ctx.fillStyle = "#0A0B20";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(125, 211, 252, 0.36)";
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.fillStyle = "#7DD3FC";
    ctx.font = "700 18px monospace";
    ctx.fillText(headline.toUpperCase(), 24, 38);

    ctx.fillStyle = alertColor;
    ctx.beginPath();
    ctx.arc(canvas.width - 30, 32, 7, 0, Math.PI * 2);
    ctx.fill();

    if (variant === "radar") {
      const cx = 370;
      const cy = 180;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.25)";
      ctx.lineWidth = 1.5;
      for (const r of [35, 70, 105]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#7DD3FC";
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FF7A4D";
      for (const [dx, dy] of [
        [28, -42],
        [-58, 22],
        [72, 48],
        [-30, -78],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (variant === "solar") {
      ctx.strokeStyle = alertColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 24; x < 488; x += 8) {
        const y = 180 + Math.sin(x * 0.05) * 32 + Math.cos(x * 0.13) * 16;
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      ctx.strokeStyle = "rgba(255, 122, 77, 0.55)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(256, 175, 42 + i * 28, 18 + i * 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = "#F4F3FF";
    ctx.font = "700 26px sans-serif";
    ctx.fillText(metricA, 24, 240);

    ctx.fillStyle = "#A9A6CA";
    ctx.font = "500 18px monospace";
    ctx.fillText(metricB, 24, 278);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
