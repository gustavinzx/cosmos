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
 * Mapa de gradiente suave mantido para compatibilidade com subcomponentes 3D.
 */
export function createToonGradientMap(): THREE.DataTexture {
  const levels = [110, 168, 218, 255];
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
  repeatY: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 16;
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

/**
 * Gera texturas aeroespaciais escuras e minimalistas (Design v6):
 * - Piso em placas de titânio acetinado escuro sem moiré
 * - Paredes em aço-azulado modular escuro com friso fino ciano
 * - Teto técnico grafite com difusores de luz fria
 * - Comportas em titânio grafite sem listras infantis
 */
export function createShipToonAtlas(): ShipToonAtlas {
  const S = 512;

  // 1. PISO TITÂNIO ESCURO ACETINADO 1024×1024 (baixa frequência, zero moiré)
  const FS = 1024;
  const f = makeCanvas(FS);
  f.ctx.fillStyle = "#080E1A";
  f.ctx.fillRect(0, 0, FS, FS);

  for (const gx of [0, 512]) {
    for (const gy of [0, 512]) {
      const alt = (gx + gy) % 1024 === 0;
      const base = alt ? "#0E1729" : "#0B1322";

      drawChamferedRectPath(f.ctx, gx + 10, gy + 10, 492, 492, 22);
      f.ctx.fillStyle = base;
      f.ctx.fill();
      f.ctx.strokeStyle = "rgba(3, 6, 14, 0.85)";
      f.ctx.lineWidth = 6;
      f.ctx.stroke();

      // Brilho sutil de titânio acetinado
      const grad = f.ctx.createLinearGradient(gx, gy, gx + 512, gy + 512);
      grad.addColorStop(0, "rgba(115, 191, 255, 0.045)");
      grad.addColorStop(0.5, "rgba(255, 255, 255, 0.015)");
      grad.addColorStop(1, "rgba(2, 5, 12, 0.14)");
      f.ctx.fillStyle = grad;
      f.ctx.fill();

      // Friso interno discreto
      drawChamferedRectPath(f.ctx, gx + 34, gy + 34, 444, 444, 16);
      f.ctx.strokeStyle = "rgba(66, 217, 232, 0.07)";
      f.ctx.lineWidth = 2;
      f.ctx.stroke();

      // Risco técnico ultrafino
      f.ctx.fillStyle = "rgba(148, 163, 184, 0.06)";
      f.ctx.fillRect(gx + 86, gy + 252, 340, 4);
    }
  }

  // 2. PAREDES MODULARES AEROESPACIAIS (aço-azulado escuro fosco)
  const w = makeCanvas(S);
  const wGrad = w.ctx.createLinearGradient(0, 0, 0, S);
  wGrad.addColorStop(0, "#101A2E");
  wGrad.addColorStop(0.7, "#131F36");
  wGrad.addColorStop(1, "#09101F");
  w.ctx.fillStyle = wGrad;
  w.ctx.fillRect(0, 0, S, S);

  // Rodapé anodizado escuro
  w.ctx.fillStyle = "#080E1B";
  w.ctx.fillRect(0, 382, S, 130);

  // Filete horizontal fino em ciano
  w.ctx.fillStyle = "rgba(66, 217, 232, 0.65)";
  w.ctx.fillRect(0, 378, S, 3);

  for (const x of [0, 256]) {
    w.ctx.fillStyle = "#070C17";
    w.ctx.fillRect(x, 0, 4, S);
    w.ctx.fillStyle = "rgba(148, 163, 184, 0.12)";
    w.ctx.fillRect(x + 4, 0, 1.5, 378);

    // Painel rebaixado elegante
    drawChamferedRectPath(w.ctx, x + 20, 48, 216, 294, 10);
    w.ctx.fillStyle = "#0F182B";
    w.ctx.fill();
    w.ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    w.ctx.lineWidth = 2;
    w.ctx.stroke();

    // Ventilação horizontal fina
    for (let v = 0; v < 4; v++) {
      w.ctx.fillStyle = "rgba(148, 163, 184, 0.12)";
      w.ctx.fillRect(x + 40, 280 + v * 11, 144, 3);
    }

    // Indicador mínimo de status
    w.ctx.fillStyle = "#42D9E8";
    w.ctx.beginPath();
    w.ctx.arc(x + 210, 74, 3.5, 0, Math.PI * 2);
    w.ctx.fill();
  }

  // 3. TETO TÉCNICO ESCURO COM DIFUSORES SUAVES
  const c = makeCanvas(S);
  c.ctx.fillStyle = "#070C17";
  c.ctx.fillRect(0, 0, S, S);
  for (const gx of [0, 256]) {
    for (const gy of [0, 256]) {
      drawChamferedRectPath(c.ctx, gx + 12, gy + 12, 232, 232, 10);
      c.ctx.fillStyle = "#0D1527";
      c.ctx.fill();
      c.ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      c.ctx.lineWidth = 2;
      c.ctx.stroke();

      drawChamferedRectPath(c.ctx, gx + 76, gy + 114, 104, 28, 6);
      c.ctx.fillStyle = "rgba(226, 236, 248, 0.18)";
      c.ctx.fill();
      c.ctx.strokeStyle = "rgba(66, 217, 232, 0.35)";
      c.ctx.lineWidth = 1.5;
      c.ctx.stroke();
    }
  }

  // 4. COMPORTAS EM TITÂNIO GRAFITE (clean, minimalista)
  const d = makeCanvas(S);
  const dGrad = d.ctx.createLinearGradient(0, 0, S, S);
  dGrad.addColorStop(0, "#0F182A");
  dGrad.addColorStop(0.5, "#192742");
  dGrad.addColorStop(1, "#0B1322");
  d.ctx.fillStyle = dGrad;
  d.ctx.fillRect(0, 0, S, S);

  for (const py of [28, 284]) {
    drawChamferedRectPath(d.ctx, 28, py, S - 56, 200, 12);
    d.ctx.fillStyle = "#121E36";
    d.ctx.fill();
    d.ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    d.ctx.lineWidth = 2.5;
    d.ctx.stroke();
  }

  // Visor estreito translúcido azul-ciano
  d.ctx.fillStyle = "#081224";
  d.ctx.fillRect(S - 54, 52, 16, S - 104);
  d.ctx.fillStyle = "rgba(66, 217, 232, 0.68)";
  d.ctx.fillRect(S - 49, 78, 5, S - 156);

  // Linha horizontal de travamento
  d.ctx.fillStyle = "#09101E";
  d.ctx.fillRect(0, 240, S, 32);
  d.ctx.fillStyle = "rgba(86, 180, 255, 0.72)";
  d.ctx.fillRect(36, 255, S - 112, 2.5);

  d.ctx.strokeStyle = "#050912";
  d.ctx.lineWidth = 5;
  d.ctx.strokeRect(2, 2, S - 4, S - 4);

  // 5. ESTRUTURA E MOLDURAS DE TITÂNIO
  const r = makeCanvas(256);
  r.ctx.fillStyle = "#0B1221";
  r.ctx.fillRect(0, 0, 256, 256);
  r.ctx.fillStyle = "#131E34";
  r.ctx.fillRect(10, 10, 236, 236);
  r.ctx.strokeStyle = "rgba(66, 217, 232, 0.16)";
  r.ctx.lineWidth = 2;
  r.ctx.strokeRect(18, 18, 220, 220);

  return {
    toonGradient: createToonGradientMap(),
    floorMap: configureRepeatedTexture(f.canvas, 3, 3),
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
  accentColor = "#42D9E8"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#060C18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0A1324";
    ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = accentColor;
    ctx.fillRect(8, 8, canvas.width - 16, 4);

    ctx.fillStyle = accentColor;
    ctx.font = "600 20px monospace";
    ctx.fillText(code, 34, 56);

    ctx.fillStyle = "#9AAAC0";
    ctx.font = "500 17px monospace";
    ctx.fillText(subtitle.toUpperCase(), 142, 55);

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "600 44px sans-serif";
    ctx.fillText(title, 34, 122);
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
  alertColor = "#42D9E8"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#060D1A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grade sutil de telemetria
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 32; x < 512; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 320);
      ctx.stroke();
    }
    for (let y = 32; y < 320; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(66, 217, 232, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    ctx.fillStyle = "rgba(18, 30, 54, 0.9)";
    ctx.fillRect(6, 6, canvas.width - 12, 42);
    ctx.fillStyle = alertColor;
    ctx.fillRect(6, 46, canvas.width - 12, 2);

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "600 15px monospace";
    ctx.fillText(headline.toUpperCase(), 20, 32);

    ctx.fillStyle = alertColor;
    ctx.beginPath();
    ctx.arc(canvas.width - 26, 27, 6, 0, Math.PI * 2);
    ctx.fill();

    if (variant === "radar") {
      const cx = 370;
      const cy = 186;
      ctx.strokeStyle = "rgba(66, 217, 232, 0.45)";
      ctx.lineWidth = 1.5;
      for (const r of [32, 64, 96]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#56B4FF";
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F5B84B";
      for (const [dx, dy] of [
        [28, -40],
        [-52, 20],
        [68, 44],
        [-28, -70],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (variant === "solar") {
      ctx.strokeStyle = alertColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 24; x < 488; x += 8) {
        const y = 182 + Math.sin(x * 0.05) * 28 + Math.cos(x * 0.13) * 14;
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      ctx.strokeStyle = "rgba(86, 180, 255, 0.45)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(256, 178, 42 + i * 32, 18 + i * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#F5B84B";
      ctx.beginPath();
      ctx.arc(256, 178, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "600 24px sans-serif";
    ctx.fillText(metricA, 22, 248);

    ctx.fillStyle = "#42D9E8";
    ctx.font = "500 15px monospace";
    ctx.fillText(metricB, 22, 282);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export type SpacePosterTheme = "mars" | "voyager" | "jwst" | "cupula";

/**
 * Painéis visuais científicos escuros e minimalistas para as paredes da Nave.
 */
export function createSpacePosterTexture(
  theme: SpacePosterTheme
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const accentMap: Record<SpacePosterTheme, string> = {
      mars: "#F5B84B",
      voyager: "#56B4FF",
      jwst: "#42D9E8",
      cupula: "#34D399",
    };
    const accent = accentMap[theme];

    ctx.fillStyle = "#070E1C";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = accent;
    ctx.fillRect(10, 10, canvas.width - 20, 6);

    const glow = ctx.createRadialGradient(192, 196, 20, 192, 196, 160);
    glow.addColorStop(0, "rgba(86, 180, 255, 0.22)");
    glow.addColorStop(1, "rgba(7, 14, 28, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(20, 30, 344, 330);

    if (theme === "mars") {
      const pGrad = ctx.createRadialGradient(160, 168, 16, 192, 196, 86);
      pGrad.addColorStop(0, "#E08E62");
      pGrad.addColorStop(1, "#4A2218");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(192, 196, 84, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "voyager") {
      ctx.strokeStyle = "rgba(66, 217, 232, 0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(192, 196, 126, 36, -0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#F5B84B";
      ctx.beginPath();
      ctx.arc(192, 196, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#070E1C";
      ctx.beginPath();
      ctx.arc(192, 196, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "jwst") {
      const hexR = 28;
      const centers = [
        [192, 196],
        [192, 140],
        [192, 252],
        [144, 168],
        [240, 168],
        [144, 224],
        [240, 224],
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
          cx === 192 && cy === 196 ? "#070E1C" : "rgba(245, 184, 75, 0.85)";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#050912";
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "rgba(66, 217, 232, 0.5)";
      ctx.lineWidth = 2;
      for (const r of [64, 96, 128]) {
        ctx.beginPath();
        ctx.arc(192, 196, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#F5B84B";
      ctx.beginPath();
      ctx.arc(192, 196, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#56B4FF";
      ctx.beginPath();
      ctx.arc(280, 152, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    const titles: Record<SpacePosterTheme, [string, string]> = {
      mars: ["MARTE", "PLANETA ROCHOSO · 1,52 UA"],
      voyager: ["VOYAGER 1977", "DISCO DOURADO · INTERESTELAR"],
      jwst: ["JAMES WEBB", "INFRAVERMELHO · PONTO L2"],
      cupula: ["SISTEMA SOLAR", "OBSERVATÓRIO · ÓRBITAS 3D"],
    };
    const [headline, sub] = titles[theme];

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "700 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(headline, canvas.width / 2, 418);

    ctx.fillStyle = accent;
    ctx.font = "500 14px monospace";
    ctx.fillText(sub, canvas.width / 2, 452);
    ctx.textAlign = "left";
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Placa arquitetônica minimalista em português para cada deck e ala.
 */
export function createWingSignTexture(
  deckLabel: string,
  wingTitle: string,
  accentHex = "#42D9E8"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#060C18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0A1324";
    ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = accentHex;
    ctx.fillRect(8, 8, canvas.width - 16, 4);
    ctx.fillRect(28, 34, 6, canvas.height - 68);

    ctx.fillStyle = accentHex;
    ctx.font = "600 22px monospace";
    ctx.fillText(deckLabel.toUpperCase(), 54, 70);

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "600 46px sans-serif";
    ctx.fillText(wingTitle, 54, 130);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
