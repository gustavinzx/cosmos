/**
 * Máquina de estados finitos (FSM) de animação do Comandante Astro (Estágio S2).
 * Pura, determinística e livre de Three.js para testes unitários diretos.
 */

export type AstronautAnimState =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "fall"
  | "land"
  | "jetpack"
  | "zero-g-float"
  | "interact"
  | "wave"
  | "celebrate";

export type AstronautEmoteKind = "wave" | "celebrate";

export type FloorMaterialKind =
  | "deck-metal"
  | "plaza-ring"
  | "greenhouse-grate"
  | "hangar-steel"
  | "planet-regolith";

export interface AstronautFsmRuntime {
  state: AstronautAnimState;
  stridePhase: number;
  landTimer: number;
  prevGrounded: boolean;
  prevVy: number;
  lastStepIndex: number;
}

export interface AstronautFsmInput {
  speed: number;
  vy: number;
  isGrounded: boolean;
  isJetpacking: boolean;
  isSprinting: boolean;
  zeroG: boolean;
  nowMs: number;
  interactUntilMs: number;
  celebrateUntilMs: number;
  emote: AstronautEmoteKind | null;
  emoteUntilMs: number;
}

export interface AstronautFsmOutput {
  state: AstronautAnimState;
  stridePhase: number;
  stepTriggered: boolean;
  squashY: number;
  squashXZ: number;
  landProgress: number;
}

export function createInitialAstronautFsm(): AstronautFsmRuntime {
  return {
    state: "idle",
    stridePhase: 0,
    landTimer: 0,
    prevGrounded: true,
    prevVy: 0,
    lastStepIndex: 0,
  };
}

/**
 * Identifica o tipo de piso sob (x, z) para variar o timbre procedural dos passos.
 */
export function detectFloorMaterialAt(
  x: number,
  z: number,
  viewMode: "hall" | "surface" = "hall"
): FloorMaterialKind {
  if (viewMode === "surface") return "planet-regolith";
  if (x > 10.8) return "greenhouse-grate";
  if (x < -10.8) return "hangar-steel";
  const r = Math.hypot(x, z);
  if ((r >= 3.2 && r <= 4.4) || (r >= 6.8 && r <= 7.6)) {
    return "plaza-ring";
  }
  return "deck-metal";
}

/**
 * Calcula o ângulo relativo (yaw) da cabeça em direção ao alvo mais próximo,
 * limitado a `[-maxRad, +maxRad]` para evitar torções não naturais.
 */
export function computeHeadLookYaw(
  playerX: number,
  playerZ: number,
  playerYaw: number,
  targetPos: readonly [number, number] | null | undefined,
  maxRad = 0.58
): number {
  if (!targetPos) return 0;
  const dx = targetPos[0] - playerX;
  const dz = targetPos[1] - playerZ;
  if (Math.hypot(dx, dz) < 0.25) return 0;
  const desiredWorldYaw = Math.atan2(-dx, -dz);
  let delta = desiredWorldYaw - playerYaw;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return Math.max(-maxRad, Math.min(maxRad, delta));
}

/**
 * Avança a FSM em `dt` segundos:
 * - Passada proporcional à velocidade real deslocada (elimina deslizamento de pés)
 * - Detecta aterrissagem com amassado elástico (squash & stretch)
 * - Prioridade clara entre estados de ar, pouso, interação, emote e locomoção
 */
export function stepAstronautFsm(
  runtime: AstronautFsmRuntime,
  input: AstronautFsmInput,
  dtRaw: number
): AstronautFsmOutput {
  const dt = Number.isFinite(dtRaw) ? Math.max(0, Math.min(dtRaw, 0.05)) : 0;

  // Detecta toque no solo após queda
  const justLanded =
    !runtime.prevGrounded && input.isGrounded && runtime.prevVy < -1.5;
  if (justLanded) {
    runtime.landTimer = 0.24;
  } else if (runtime.landTimer > 0) {
    runtime.landTimer = Math.max(0, runtime.landTimer - dt);
  }

  // Avança fase da passada estritamente proporcional ao deslocamento real (0 speed -> 0 delta)
  let stepTriggered = false;
  const actualSpeed = Number.isFinite(input.speed)
    ? Math.max(0, input.speed)
    : 0;
  if (input.isGrounded && actualSpeed > 0.35 && dt > 0) {
    const strideLength = input.isSprinting ? 1.15 : 0.92;
    const radPerMeter = Math.PI / strideLength;
    runtime.stridePhase += actualSpeed * dt * radPerMeter;
    const stepIndex = Math.floor(runtime.stridePhase / Math.PI);
    if (stepIndex > runtime.lastStepIndex) {
      runtime.lastStepIndex = stepIndex;
      stepTriggered = true;
    }
  }

  // Prioridade dos estados da máquina
  let nextState: AstronautAnimState = "idle";
  if (input.isJetpacking) {
    nextState = "jetpack";
  } else if (input.zeroG && !input.isGrounded) {
    nextState = "zero-g-float";
  } else if (!input.isGrounded && input.vy > 0.4) {
    nextState = "jump";
  } else if (!input.isGrounded) {
    nextState = "fall";
  } else if (runtime.landTimer > 0) {
    nextState = "land";
  } else if (input.nowMs < input.interactUntilMs) {
    nextState = "interact";
  } else if (input.nowMs < input.celebrateUntilMs) {
    nextState = "celebrate";
  } else if (input.emote && input.nowMs < input.emoteUntilMs) {
    nextState = input.emote;
  } else if (actualSpeed > 8.5) {
    nextState = "run";
  } else if (actualSpeed > 0.35) {
    nextState = "walk";
  } else {
    nextState = "idle";
  }

  // Curva suave de amassado (squash & stretch) durante o pouso
  const landProgress = runtime.landTimer > 0 ? runtime.landTimer / 0.24 : 0;
  const squashStrength = Math.sin(landProgress * Math.PI);
  const squashY = nextState === "land" ? 1 - squashStrength * 0.16 : 1;
  const squashXZ = nextState === "land" ? 1 + squashStrength * 0.1 : 1;

  runtime.state = nextState;
  runtime.prevGrounded = input.isGrounded;
  runtime.prevVy = input.vy;

  return {
    state: nextState,
    stridePhase: runtime.stridePhase,
    stepTriggered,
    squashY,
    squashXZ,
    landProgress,
  };
}
