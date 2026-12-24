/**
 * Motor matemático puro de viewport, zoom semântico (7 faixas logarítmicas),
 * régua dinâmica em anos-luz e telemetria de viagem simulada do Mapa Galáctico 2D.
 * Zero dependências externas.
 */

export const ZOOM_MIN_LOG = -4; // ~0,0001 al (~6,3 UA)
export const ZOOM_MAX_LOG = 10.97; // ~93 bilhões de al (diâmetro do Universo Observável)
export const AU_PER_LIGHT_YEAR = 63241.077;
export const LIGHT_MINUTES_PER_AU = 8.3167;

export type UniverseScaleBandId =
  | "sistema-solar"
  | "heliopausa-oort"
  | "estrelas-proximas"
  | "via-lactea"
  | "grupo-local"
  | "galaxias-famosas"
  | "universo-observavel";

export interface UniverseScaleBandSpec {
  id: UniverseScaleBandId;
  order: number;
  labelPt: string;
  shortLabelPt: string;
  minLog: number;
  maxLog: number;
  focusLog: number;
  rangeLabelPt: string;
  descriptionPt: string;
  isSchematic: boolean;
  schematicNoticePt?: string;
}

export const UNIVERSE_SCALE_BANDS: readonly UniverseScaleBandSpec[] = [
  {
    id: "sistema-solar",
    order: 1,
    labelPt: "Sistema Solar",
    shortLabelPt: "Solar",
    minLog: ZOOM_MIN_LOG,
    maxLog: -2,
    focusLog: -3.05,
    rangeLabelPt: "< 0,01 al (~630 UA)",
    descriptionPt:
      "Sol, planetas rochosos, gigantes gasosos, Plutão e Cinturão de Kuiper.",
    isSchematic: true,
    schematicNoticePt:
      "Ilustração esquemática — tamanhos e raios orbitais comprimidos para leitura.",
  },
  {
    id: "heliopausa-oort",
    order: 2,
    labelPt: "Heliopausa & Nuvem de Oort",
    shortLabelPt: "Oort",
    minLog: -2,
    maxLog: Math.log10(3),
    focusLog: -0.35,
    rangeLabelPt: "0,01 – 3 al",
    descriptionPt:
      "Fronteira da heliosfera alcançada pelas Voyagers e região hipotética dos cometas de longo período.",
    isSchematic: true,
    schematicNoticePt:
      "Ilustração esquemática — a Nuvem de Oort é deduzida por órbitas de cometas, ainda sem observação direta.",
  },
  {
    id: "estrelas-proximas",
    order: 3,
    labelPt: "Estrelas Próximas",
    shortLabelPt: "Estrelas",
    minLog: Math.log10(3),
    maxLog: 3,
    focusLog: 1.75,
    rangeLabelPt: "3 – 1.000 al",
    descriptionPt:
      "Vizinhança solar com estrelas hospedeiras e exoplanetas confirmados do NASA Exoplanet Archive.",
    isSchematic: true,
    schematicNoticePt:
      "Ilustração esquemática 2D — projeção radial logarítmica de distâncias medidas.",
  },
  {
    id: "via-lactea",
    order: 4,
    labelPt: "Via Láctea",
    shortLabelPt: "Via Láctea",
    minLog: 3,
    maxLog: Math.log10(150_000),
    focusLog: 4.55,
    rangeLabelPt: "1.000 – 150 mil al",
    descriptionPt:
      "Nossa galáxia espiral barrada com o Sol no Braço de Órion, nebulosas e o núcleo Sagitário A*.",
    isSchematic: true,
    schematicNoticePt:
      "Ilustração esquemática — como estamos dentro da Via Láctea, não existe fotografia externa real dela.",
  },
  {
    id: "grupo-local",
    order: 5,
    labelPt: "Grupo Local",
    shortLabelPt: "Grupo Local",
    minLog: Math.log10(150_000),
    maxLog: Math.log10(6_000_000),
    focusLog: 6.42,
    rangeLabelPt: "150 mil – 6 M al",
    descriptionPt:
      "Via Láctea, Nuvens de Magalhães, Andrômeda (M31) e Triângulo (M33).",
    isSchematic: true,
    schematicNoticePt:
      "Posições aproximadas em mapa 2D. Sem exoplanetas confirmados fora da Via Láctea.",
  },
  {
    id: "galaxias-famosas",
    order: 6,
    labelPt: "Galáxias Famosas",
    shortLabelPt: "Galáxias",
    minLog: Math.log10(6_000_000),
    maxLog: 8,
    focusLog: 7.45,
    rangeLabelPt: "6 M – 100 M al",
    descriptionPt:
      "Vizinhança extragaláctica fotografada por Hubble, Spitzer e JWST até o Aglomerado de Virgem.",
    isSchematic: true,
    schematicNoticePt:
      "Mapa esquemático em escala logarítmica. Fotos reais exibidas na ficha de cada galáxia.",
  },
  {
    id: "universo-observavel",
    order: 7,
    labelPt: "Universo Observável",
    shortLabelPt: "Observável",
    minLog: 8,
    maxLog: ZOOM_MAX_LOG,
    focusLog: 9.85,
    rangeLabelPt: "> 100 M al (até ~93 B al)",
    descriptionPt:
      "Superaglomerados, muralhas cósmicas, campos profundos do JWST e horizonte cósmico.",
    isSchematic: true,
    schematicNoticePt:
      "Ilustração esquemática em escala logarítmica do volume observável (~93 bilhões de al de diâmetro).",
  },
];

export function clampZoomLog(zoomLog: number): number {
  if (!Number.isFinite(zoomLog)) return UNIVERSE_SCALE_BANDS[0].focusLog;
  return Math.max(ZOOM_MIN_LOG, Math.min(ZOOM_MAX_LOG, zoomLog));
}

export function getScaleBandForLog(zoomLog: number): UniverseScaleBandSpec {
  const clamped = clampZoomLog(zoomLog);
  for (const band of UNIVERSE_SCALE_BANDS) {
    if (clamped < band.maxLog) return band;
  }
  return UNIVERSE_SCALE_BANDS[UNIVERSE_SCALE_BANDS.length - 1];
}

export function getScaleBandById(
  id: UniverseScaleBandId
): UniverseScaleBandSpec {
  return (
    UNIVERSE_SCALE_BANDS.find((b) => b.id === id) ?? UNIVERSE_SCALE_BANDS[0]
  );
}

function niceNumber(value: number): number {
  if (value <= 0 || !Number.isFinite(value)) return 1;
  const exp = Math.floor(Math.log10(value));
  const frac = value / Math.pow(10, exp);
  let niceFrac = 1;
  if (frac <= 1.2) niceFrac = 1;
  else if (frac <= 2.5) niceFrac = 2;
  else if (frac <= 5.5) niceFrac = 5;
  else niceFrac = 10;
  return niceFrac * Math.pow(10, exp);
}

export function formatLightYearsValue(ly: number): string {
  if (!Number.isFinite(ly) || ly <= 0) return "0 al";
  if (ly >= 1_000_000_000) {
    return `${(ly / 1_000_000_000).toLocaleString("pt-BR", {
      maximumFractionDigits: 2,
    })} B al`;
  }
  if (ly >= 1_000_000) {
    return `${(ly / 1_000_000).toLocaleString("pt-BR", {
      maximumFractionDigits: 2,
    })} M al`;
  }
  if (ly >= 1_000) {
    return `${Math.round(ly).toLocaleString("pt-BR")} al`;
  }
  if (ly >= 1) {
    return `${ly.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} al`;
  }
  if (ly >= 0.001) {
    return `${ly.toLocaleString("pt-BR", { maximumFractionDigits: 4 })} al`;
  }
  return `${ly.toExponential(1).replace(".", ",")} al`;
}

export interface ScaleBarSpec {
  barWidthPx: number;
  lightYearsValue: number;
  lightYearsLabel: string;
  secondaryUnitLabel: string | null;
}

/**
 * Calcula uma barra de escala dinâmica sempre expressa em anos-luz
 * (e em UA / horas-luz quando em escalas do Sistema Solar ou Heliopausa).
 */
export function computeScaleBar(
  zoomLog: number,
  viewportWidthPx: number
): ScaleBarSpec {
  const safeWidth = Math.max(240, viewportWidthPx);
  const fullSpanLy = Math.pow(10, clampZoomLog(zoomLog));
  const lyPerPx = fullSpanLy / safeWidth;
  const targetPx = Math.min(160, Math.max(78, safeWidth * 0.17));
  const rawLy = lyPerPx * targetPx;
  const lightYearsValue = niceNumber(rawLy);
  const barWidthPx = Math.max(
    48,
    Math.min(200, Math.round(lightYearsValue / lyPerPx))
  );

  let secondaryUnitLabel: string | null = null;
  if (fullSpanLy < 0.05) {
    const au = lightYearsValue * AU_PER_LIGHT_YEAR;
    if (au >= 1) {
      secondaryUnitLabel = `≈ ${au.toLocaleString("pt-BR", {
        maximumFractionDigits: au < 10 ? 1 : 0,
      })} UA`;
    } else {
      const lightMin = au * LIGHT_MINUTES_PER_AU;
      secondaryUnitLabel = `≈ ${lightMin.toLocaleString("pt-BR", {
        maximumFractionDigits: 0,
      })} min-luz`;
    }
  }

  return {
    barWidthPx,
    lightYearsValue,
    lightYearsLabel: formatLightYearsValue(lightYearsValue),
    secondaryUnitLabel,
  };
}

export function formatLightTravelTime(distanceLy: number): string {
  if (!Number.isFinite(distanceLy) || distanceLy <= 0) {
    return "0 s (origem)";
  }
  const totalSeconds = distanceLy * 365.25 * 86_400;
  if (totalSeconds < 60) {
    return `${Math.max(1, Math.round(totalSeconds))} s`;
  }
  const totalMinutes = totalSeconds / 60;
  if (totalMinutes < 60) {
    let mins = Math.floor(totalMinutes);
    let secs = Math.round((totalMinutes - mins) * 60);
    if (secs >= 60) {
      mins += 1;
      secs = 0;
    }
    if (mins >= 60) {
      return `${(mins / 60).toLocaleString("pt-BR", {
        maximumFractionDigits: 1,
      })} h`;
    }
    return secs > 0 ? `${mins} min ${secs} s` : `${mins} min`;
  }
  const totalHours = totalMinutes / 60;
  if (totalHours < 48) {
    return `${totalHours.toLocaleString("pt-BR", {
      maximumFractionDigits: 1,
    })} h`;
  }
  const totalDays = totalHours / 24;
  if (totalDays < 365.25) {
    return `${Math.round(totalDays).toLocaleString("pt-BR")} dias`;
  }
  if (distanceLy >= 1_000_000_000) {
    return `${(distanceLy / 1_000_000_000).toLocaleString("pt-BR", {
      maximumFractionDigits: 2,
    })} bilhões de anos`;
  }
  if (distanceLy >= 1_000_000) {
    return `${(distanceLy / 1_000_000).toLocaleString("pt-BR", {
      maximumFractionDigits: 2,
    })} milhões de anos`;
  }
  if (distanceLy >= 1_000) {
    return `${Math.round(distanceLy).toLocaleString("pt-BR")} anos`;
  }
  return `${distanceLy.toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
  })} anos`;
}

export function projectNodeToSvg(
  nodeX: number,
  nodeY: number,
  panX: number,
  panY: number,
  zoomFactor: number,
  width: number,
  height: number
): { sx: number; sy: number } {
  return {
    sx: width / 2 + (nodeX + panX) * zoomFactor,
    sy: height / 2 + (nodeY + panY) * zoomFactor,
  };
}

export function applyWheelZoomAtPoint(params: {
  currentZoomLog: number;
  deltaY: number;
  panX: number;
  panY: number;
  pointerX: number;
  pointerY: number;
  width: number;
  height: number;
}): { nextZoomLog: number; nextPanX: number; nextPanY: number } {
  const step = params.deltaY > 0 ? 0.28 : -0.28;
  const nextZoomLog = clampZoomLog(params.currentZoomLog + step);
  const oldBand = getScaleBandForLog(params.currentZoomLog);
  const newBand = getScaleBandForLog(nextZoomLog);

  // Ao trocar de faixa semântica pelo scroll, centraliza suavemente na nova escala
  if (oldBand.id !== newBand.id) {
    return { nextZoomLog, nextPanX: 0, nextPanY: 0 };
  }

  const oldScale = Math.pow(2, oldBand.focusLog - params.currentZoomLog);
  const newScale = Math.pow(2, newBand.focusLog - nextZoomLog);
  const cx = params.pointerX - params.width / 2;
  const cy = params.pointerY - params.height / 2;
  const worldX = cx / oldScale - params.panX;
  const worldY = cy / oldScale - params.panY;
  const nextPanX = Math.max(-360, Math.min(360, cx / newScale - worldX));
  const nextPanY = Math.max(-220, Math.min(220, cy / newScale - worldY));

  return { nextZoomLog, nextPanX, nextPanY };
}

export function computeSimulatedJumpTelemetry(
  fromDistLy: number,
  toDistLy: number
): {
  distanceLy: number;
  distanceLabel: string;
  lightTimeLabel: string;
  simulatedDurationMs: number;
} {
  const distanceLy = Math.max(0.000001, Math.abs(toDistLy - fromDistLy));
  const order = Math.max(0, Math.log10(distanceLy + 1));
  const simulatedDurationMs = Math.round(900 + Math.min(600, order * 55));
  return {
    distanceLy,
    distanceLabel: formatLightYearsValue(distanceLy),
    lightTimeLabel: formatLightTravelTime(distanceLy),
    simulatedDurationMs,
  };
}
