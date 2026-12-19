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
