export const MOON_GRAVITY_MS2 = 1.62;
export const EARTH_GRAVITY_MS2 = 9.81;

// 1. Pouso Lunar
export interface LunarLanderState {
  altitudeM: number;
  velocityYMs: number;
  fuelPct: number;
  status: "flying" | "landed" | "crashed";
}

export function createInitialLanderState(): LunarLanderState {
  return {
    altitudeM: 60,
    velocityYMs: -2.0,
    fuelPct: 100,
    status: "flying",
  };
}

export function stepLunarLander(
  state: LunarLanderState,
  thrustOn: boolean,
  dtSec: number
): LunarLanderState {
  if (state.status !== "flying") return state;
  const dt = Math.min(Math.max(dtSec, 0), 0.1);
  const canThrust = thrustOn && state.fuelPct > 0;
  const thrustAccel = canThrust ? 4.2 : 0;
  const nextFuel = canThrust
    ? Math.max(0, state.fuelPct - dt * 24)
    : state.fuelPct;
  const nextVy = state.velocityYMs + (thrustAccel - MOON_GRAVITY_MS2) * dt;
  const nextAlt = state.altitudeM + nextVy * dt;

  if (nextAlt <= 0) {
    return {
      altitudeM: 0,
      velocityYMs: nextVy,
      fuelPct: nextFuel,
      status: Math.abs(nextVy) <= 3.2 ? "landed" : "crashed",
    };
  }
  return {
    altitudeM: Math.min(120, nextAlt),
    velocityYMs: nextVy,
    fuelPct: nextFuel,
    status: "flying",
  };
}

// 2. Golfe Lunar (1/6 g)
export interface GolfShotResult {
  moonRangeM: number;
  earthRangeM: number;
  hitTarget: boolean;
  points: Array<{ x: number; y: number }>;
}

export function simulateGolfShot(
  angleDeg: number,
  powerPct: number,
  targetRangeM = 120
): GolfShotResult {
  const rad = (Math.max(10, Math.min(80, angleDeg)) * Math.PI) / 180;
  const v0 = 6 + (Math.max(10, Math.min(100, powerPct)) / 100) * 14; // 7.4..20 m/s
  const moonRangeM = (v0 * v0 * Math.sin(2 * rad)) / MOON_GRAVITY_MS2;
  const earthRangeM = (v0 * v0 * Math.sin(2 * rad)) / EARTH_GRAVITY_MS2;
  const flightTime = (2 * v0 * Math.sin(rad)) / MOON_GRAVITY_MS2;

  const points: Array<{ x: number; y: number }> = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = (flightTime * i) / steps;
    points.push({
      x: v0 * Math.cos(rad) * t,
      y: Math.max(0, v0 * Math.sin(rad) * t - 0.5 * MOON_GRAVITY_MS2 * t * t),
    });
  }

  return {
    moonRangeM,
    earthRangeM,
    hitTarget: Math.abs(moonRangeM - targetRangeM) <= 18,
    points,
  };
}

// 3. Janela de transferência orbital (Hohmann) até Marte (~44° ideal)
export interface MarsWindowResult {
  success: boolean;
  errorDeg: number;
  message: string;
}

export function evaluateMarsLaunchWindow(
  phaseAngleDeg: number
): MarsWindowResult {
  const normalized = ((phaseAngleDeg % 360) + 360) % 360;
  const ideal = 44;
  const diff = Math.abs(normalized - ideal);
  const errorDeg = Math.min(diff, 360 - diff);
  if (errorDeg <= 8) {
    return {
      success: true,
      errorDeg,
      message:
        "Interceptação perfeita! Na janela de ~44° a nave economiza combustível e alcança Marte em ~7–9 meses.",
    };
  }
  return {
    success: false,
    errorDeg,
    message:
      normalized < ideal
        ? "Marte ainda está muito perto da Terra no ângulo de fase — avance mais até ~44°."
        : "Você passou da janela ideal (~44°) — a próxima abertura ocorreria cerca de 26 meses depois.",
  };
}

// 4. Rádio Espacial (frequências educativas inspiradas em emissões reais)
export interface SpaceRadioSignal {
  id: string;
  label: string;
  freqMhz: number;
  description: string;
  sourceLabel: string;
}

export const SPACE_RADIO_SIGNALS: readonly SpaceRadioSignal[] = [
  {
    id: "pulsar",
    label: "Pulsar PSR B1919+21",
    freqMhz: 81.5,
    description:
      "Primeiro pulsar descoberto (1967, Jocelyn Bell Burnell): pulsos regulares a cada 1,33 s.",
    sourceLabel: "ESA / Radio Astronomy Archive",
  },
  {
    id: "jupiter",
    label: "Emissão de Rádio de Júpiter",
    freqMhz: 20.1,
    description:
      "Tempestades e auroras no campo magnético de Júpiter geram rajadas de rádio intensas.",
    sourceLabel: "NASA Radio JOVE",
  },
  {
    id: "voyager",
    label: "Portadora da Voyager 1",
    freqMhz: 142.0,
    description:
      "Referência didática inspirada no sinal fraco captado pela Deep Space Network a >160 UA.",
    sourceLabel: "NASA/JPL Deep Space Network",
  },
  {
    id: "solar-wind",
    label: "Vento Solar (Heliosfera)",
    freqMhz: 108.5,
    description:
      "Sonificação didática de partículas carregadas emitidas continuamente pelo Sol.",
    sourceLabel: "NASA Heliophysics",
  },
];

export function evaluateRadioTuning(freqMhz: number, targetFreqMhz: number) {
  const delta = Math.abs(freqMhz - targetFreqMhz);
  return {
    locked: delta <= 1.2,
    strengthPct: Math.max(0, Math.min(100, Math.round(100 - delta * 6.5))),
  };
}

// 5. Pouso Lunar 2D (Estágio S3: empuxo vetorizado + inclinação)
export interface LunarLander2DState {
  xM: number; // -40..+40 m
  altitudeM: number; // 0..100 m
  vxMs: number;
  vyMs: number;
  tiltDeg: number; // -45..+45°
  fuelPct: number;
  padCenterM: number;
  padHalfWidthM: number;
  status: "flying" | "landed" | "crashed";
  failReason: string | null;
}

export interface LunarLander2DInput {
  thrustOn: boolean;
  /** -1 inclina esquerda, 0 mantém, +1 inclina direita */
  tiltInput: -1 | 0 | 1;
}

export function createInitialLander2DState(): LunarLander2DState {
  return {
    xM: -10,
    altitudeM: 58,
    vxMs: 1.0,
    vyMs: -1.8,
    tiltDeg: 0,
    fuelPct: 100,
    padCenterM: 0,
    padHalfWidthM: 12,
    status: "flying",
    failReason: null,
  };
}

export function stepLunarLander2D(
  state: LunarLander2DState,
  input: LunarLander2DInput,
  dtSec: number
): LunarLander2DState {
  if (state.status !== "flying") return state;
  const dt = Math.min(Math.max(dtSec, 0), 0.15);
  const nextTilt = Math.max(
    -45,
    Math.min(45, state.tiltDeg + input.tiltInput * 52 * dt)
  );
  const rad = (nextTilt * Math.PI) / 180;
  const canThrust = input.thrustOn && state.fuelPct > 0;
  const thrustAccel = canThrust ? 4.4 : 0;
  const nextFuel = canThrust
    ? Math.max(0, state.fuelPct - dt * 19)
    : state.fuelPct;

  const ax = thrustAccel * Math.sin(rad);
  const ay = thrustAccel * Math.cos(rad) - MOON_GRAVITY_MS2;

  const nextVx = Math.max(-20, Math.min(20, state.vxMs + ax * dt));
  const nextVy = state.vyMs + ay * dt;
  const nextX = Math.max(-42, Math.min(42, state.xM + nextVx * dt));
  const nextAlt = state.altitudeM + nextVy * dt;

  if (nextAlt <= 0) {
    const insidePad = Math.abs(nextX - state.padCenterM) <= state.padHalfWidthM;
    const verticalOk = Math.abs(nextVy) <= 3.2;
    const horizontalOk = Math.abs(nextVx) <= 2.2;
    const tiltOk = Math.abs(nextTilt) <= 15;

    if (insidePad && verticalOk && horizontalOk && tiltOk) {
      return {
        ...state,
        xM: nextX,
        altitudeM: 0,
        vxMs: nextVx,
        vyMs: nextVy,
        tiltDeg: nextTilt,
        fuelPct: nextFuel,
        status: "landed",
        failReason: null,
      };
    }

    let failReason = "Impacto vertical forte demais (> 3,2 m/s).";
    if (!tiltOk) failReason = "Módulo inclinado demais (> 15°) no toque.";
    else if (!horizontalOk)
      failReason = "Velocidade lateral alta demais (> 2,2 m/s).";
    else if (!insidePad)
      failReason = "Pousou fora da área segura da base lunar.";

    return {
      ...state,
      xM: nextX,
      altitudeM: 0,
      vxMs: nextVx,
      vyMs: nextVy,
      tiltDeg: nextTilt,
      fuelPct: nextFuel,
      status: "crashed",
      failReason,
    };
  }

  return {
    ...state,
    xM: nextX,
    altitudeM: Math.min(100, nextAlt),
    vxMs: nextVx,
    vyMs: nextVy,
    tiltDeg: nextTilt,
    fuelPct: nextFuel,
    status: "flying",
    failReason: null,
  };
}

// 6. Satélite em Órbita (GM da Terra real)
export const EARTH_RADIUS_KM = 6371;
export const EARTH_GM_KM3_S2 = 398600.4418;

export type SatelliteOrbitOutcome =
  "reentry" | "closed-orbit" | "elliptical-high" | "escape";

export interface SatelliteOrbitEval {
  altitudeKm: number;
  speedKms: number;
  circularSpeedKms: number;
  escapeSpeedKms: number;
  ratioToCircular: number;
  outcome: SatelliteOrbitOutcome;
  labelPt: string;
  explanationPt: string;
  isSuccess: boolean;
}

export function evaluateSatelliteOrbit(
  altitudeKm: number,
  speedKms: number
): SatelliteOrbitEval {
  const safeAlt = Math.max(150, Math.min(36000, altitudeKm));
  const safeSpeed = Math.max(3, Math.min(14, speedKms));
  const rKm = EARTH_RADIUS_KM + safeAlt;
  const circularSpeedKms = Math.sqrt(EARTH_GM_KM3_S2 / rKm);
  const escapeSpeedKms = Math.SQRT2 * circularSpeedKms;
  const ratioToCircular = safeSpeed / circularSpeedKms;

  let outcome: SatelliteOrbitOutcome = "closed-orbit";
  let labelPt = "Órbita fechada estável";
  let explanationPt = `Excelente! Perto de ${circularSpeedKms.toFixed(2).replace(".", ",")} km/s a gravidade curva a trajetória na medida exata para uma órbita estável.`;
  let isSuccess = true;

  if (ratioToCircular < 0.94) {
    outcome = "reentry";
    labelPt = "Reentrada atmosférica";
    explanationPt = `Velocidade baixa demais para ${safeAlt} km: a gravidade puxa o satélite de volta à atmosfera (precisa de ~${circularSpeedKms.toFixed(2).replace(".", ",")} km/s).`;
    isSuccess = false;
  } else if (safeSpeed >= escapeSpeedKms) {
    outcome = "escape";
    labelPt = "Escape gravitacional";
    explanationPt = `Acima de ${escapeSpeedKms.toFixed(2).replace(".", ",")} km/s (velocidade de escape), o satélite deixa de orbitar a Terra e parte para o espaço interplanetário.`;
    isSuccess = false;
  } else if (ratioToCircular > 1.07) {
    outcome = "elliptical-high";
    labelPt = "Órbita muito elíptica";
    explanationPt = `Acima da velocidade circular (${circularSpeedKms.toFixed(2).replace(".", ",")} km/s): o satélite entra em elipse alongada. Reduza um pouco para estabilizar.`;
    isSuccess = false;
  }

  return {
    altitudeKm: safeAlt,
    speedKms: safeSpeed,
    circularSpeedKms,
    escapeSpeedKms,
    ratioToCircular,
    outcome,
    labelPt,
    explanationPt,
    isSuccess,
  };
}
