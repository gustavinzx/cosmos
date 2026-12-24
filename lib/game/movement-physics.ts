/**
 * Motor puro de física de movimento e regressão (Estágio S0 — Sala de Testes).
 * Testa rampas, degraus escaláveis vs. bloqueados, bordas com queda, resgate
 * anti-void, Zero-G com descida controlada e teto físico.
 */

export type FloorSurfaceKind = "flat" | "ramp" | "step";

export interface FloorSurface {
  id: string;
  label: string;
  kind: FloorSurfaceKind;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Altura base (para `flat` e `step`) ou altura inicial da rampa */
  yStart: number;
  /** Altura final da rampa (igual a `yStart` em `flat` e `step`) */
  yEnd: number;
  /** Eixo de subida da rampa */
  slopeAxis?: "x" | "z";
  /** Direção do gradiente (`+1` sobe no sentido positivo, `-1` no negativo) */
  slopeDir?: 1 | -1;
}

export interface SandboxPhysicsState {
  x: number;
  y: number;
  z: number;
  vy: number;
  yaw: number;
  isGrounded: boolean;
  zeroG: boolean;
  rescuedFromVoid: boolean;
  blockedByStep: boolean;
  lastSurfaceId: string | null;
}

export interface SandboxPhysicsInput {
  moveX: number;
  moveZ: number;
  sprint: boolean;
  jump: boolean;
  descend: boolean;
}

export interface SandboxPhysicsOptions {
  surfaces: readonly FloorSurface[];
  spawnPos: readonly [number, number, number];
  maxStepHeight?: number;
  voidThresholdY?: number;
  ceilingY?: number;
  walkSpeed?: number;
  sprintSpeed?: number;
  gravity?: number;
  zeroGGravity?: number;
  jumpVelocity?: number;
  jetpackThrust?: number;
}

export const SANDBOX_DEFAULT_SURFACES: readonly FloorSurface[] = [
  // Plataforma principal (spawn em 0, 0, 0)
  {
    id: "main-deck",
    label: "Deck Principal",
    kind: "flat",
    minX: -6,
    maxX: 6,
    minZ: -5,
    maxZ: 5,
    yStart: 0,
    yEnd: 0,
  },
  // Rampa suave subindo para o Leste (+X), de y=0 até y=1.6
  {
    id: "ramp-east",
    label: "Rampa Suave (0 → 1,6 m)",
    kind: "ramp",
    minX: 6,
    maxX: 12,
    minZ: -2.2,
    maxZ: 2.2,
    yStart: 0,
    yEnd: 1.6,
    slopeAxis: "x",
    slopeDir: 1,
  },
  // Plataforma elevada no topo da rampa
  {
    id: "high-deck",
    label: "Mezanino (1,6 m)",
    kind: "flat",
    minX: 12,
    maxX: 17,
    minZ: -3.5,
    maxZ: 3.5,
    yStart: 1.6,
    yEnd: 1.6,
  },
  // Escada de degraus baixos escaláveis (0.35 m cada <= 0.48 m) ao Norte (-Z)
  {
    id: "step-ok-1",
    label: "Degrau Baixo 1 (0,35 m)",
    kind: "step",
    minX: -4.2,
    maxX: -0.6,
    minZ: -7.0,
    maxZ: -5.0,
    yStart: 0.35,
    yEnd: 0.35,
  },
  {
    id: "step-ok-2",
    label: "Degrau Baixo 2 (0,70 m)",
    kind: "step",
    minX: -4.2,
    maxX: -0.6,
    minZ: -9.0,
    maxZ: -7.0,
    yStart: 0.7,
    yEnd: 0.7,
  },
  {
    id: "step-ok-3",
    label: "Degrau Baixo 3 (1,05 m)",
    kind: "step",
    minX: -4.2,
    maxX: -0.6,
    minZ: -11.0,
    maxZ: -9.0,
    yStart: 1.05,
    yEnd: 1.05,
  },
  // Degrau alto bloqueante (1.2 m > 0.48 m) ao Norte (+X)
  {
    id: "step-tall-block",
    label: "Bloco Alto (1,20 m — bloqueia caminhada)",
    kind: "step",
    minX: 0.8,
    maxX: 4.4,
    minZ: -8.5,
    maxZ: -5.0,
    yStart: 1.2,
    yEnd: 1.2,
  },
  // Plataforma de retorno via borda (ao Oeste, separada por vão de queda em x = -6..-9)
  {
    id: "island-west",
    label: "Ilha de Teste (após vão)",
    kind: "flat",
    minX: -14,
    maxX: -9,
    minZ: -3.2,
    maxZ: 3.2,
    yStart: 0,
    yEnd: 0,
  },
];

export const SANDBOX_SPAWN_POS: readonly [number, number, number] = [0, 0, 0];

/**
 * Calcula a altura do piso suportado exatamente sob (x, z).
 * Retorna `null` se não houver piso (vazio).
 */
export function computeFloorHeightAt(
  x: number,
  z: number,
  surfaces: readonly FloorSurface[],
  maxReachableY = Infinity
): { y: number; surfaceId: string } | null {
  let bestY = -Infinity;
  let bestId: string | null = null;

  for (const s of surfaces) {
    if (x < s.minX || x > s.maxX || z < s.minZ || z > s.maxZ) continue;
    let h = s.yStart;
    if (s.kind === "ramp") {
      const axis = s.slopeAxis ?? "x";
      const dir = s.slopeDir ?? 1;
      const rawT =
        axis === "x"
          ? (x - s.minX) / Math.max(0.001, s.maxX - s.minX)
          : (z - s.minZ) / Math.max(0.001, s.maxZ - s.minZ);
      const t = Math.max(0, Math.min(1, dir === 1 ? rawT : 1 - rawT));
      h = s.yStart + (s.yEnd - s.yStart) * t;
    }
    if (h <= maxReachableY && h > bestY) {
      bestY = h;
      bestId = s.id;
    }
  }

  if (bestId === null) return null;
  return { y: bestY, surfaceId: bestId };
}

/**
 * Avança um passo fixo determinístico de física para a sala de testes de movimento.
 */
export function stepSandboxPlayer(
  prev: SandboxPhysicsState,
  input: SandboxPhysicsInput,
  dtRaw: number,
  opts: SandboxPhysicsOptions
): SandboxPhysicsState {
  const dt = Number.isFinite(dtRaw) ? Math.max(0, Math.min(dtRaw, 0.05)) : 0;
  const maxStepHeight = opts.maxStepHeight ?? 0.48;
  const voidThresholdY = opts.voidThresholdY ?? -2.0;
  const ceilingY = opts.ceilingY ?? 5.5;
  const walkSpeed = opts.walkSpeed ?? 7.0;
  const sprintSpeed = opts.sprintSpeed ?? 11.2;
  const gravity = opts.gravity ?? 15.0;
  const zeroGGravity = opts.zeroGGravity ?? 2.2;
  const jumpVelocity = opts.jumpVelocity ?? 7.2;
  const jetpackThrust = opts.jetpackThrust ?? 18.0;

  // Proteção contra NaN
  let x = Number.isFinite(prev.x) ? prev.x : opts.spawnPos[0];
  let y = Number.isFinite(prev.y) ? prev.y : opts.spawnPos[1];
  let z = Number.isFinite(prev.z) ? prev.z : opts.spawnPos[2];
  let vy = Number.isFinite(prev.vy) ? prev.vy : 0;
  let yaw = Number.isFinite(prev.yaw) ? prev.yaw : 0;
  let isGrounded = prev.isGrounded;
  let blockedByStep = false;
  let rescuedFromVoid = false;

  const mag = Math.hypot(input.moveX, input.moveZ);
  if (mag > 0.001 && dt > 0) {
    const nx = input.moveX / Math.max(1, mag);
    const nz = input.moveZ / Math.max(1, mag);
    const spd = input.sprint ? sprintSpeed : walkSpeed;
    const targetX = x + nx * spd * dt;
    const targetZ = z + nz * spd * dt;

    // Checa altura do piso no destino sem ignorar degraus mais altos
    const currentFloor = computeFloorHeightAt(x, z, opts.surfaces, y + 0.6);
    const groundRefY = currentFloor ? Math.max(y, currentFloor.y) : y;

    const targetAny = computeFloorHeightAt(targetX, targetZ, opts.surfaces);
    if (targetAny && targetAny.y - groundRefY > maxStepHeight) {
      // Degrau alto bloqueia caminhada horizontal
      blockedByStep = true;
    } else {
      x = targetX;
      z = targetZ;
    }
    yaw = Math.atan2(-nx, -nz);
  }

  // Movimento vertical (gravidade normal ou Zero-G com descida controlada)
  if (prev.zeroG) {
    if (input.jump) {
      vy = Math.min(5.2, vy + jetpackThrust * dt);
      isGrounded = false;
    } else if (input.descend) {
      vy = Math.max(-5.2, vy - jetpackThrust * dt);
      isGrounded = false;
    } else {
      vy -= zeroGGravity * dt * 0.35;
      vy *= Math.max(0, 1 - dt * 2.4);
    }
  } else {
    if (input.jump && isGrounded) {
      vy = jumpVelocity;
      isGrounded = false;
    } else if (input.jump && !isGrounded && vy < 4.0 && y < ceilingY) {
      vy += jetpackThrust * 0.65 * dt;
    }
    vy -= gravity * dt;
  }

  y += vy * dt;

  // Resolve contato com piso (permite subir rampa/degrau baixo automaticamente)
  const floorHit = computeFloorHeightAt(
    x,
    z,
    opts.surfaces,
    y + maxStepHeight + 0.05
  );
  let lastSurfaceId: string | null = floorHit?.surfaceId ?? null;

  if (floorHit && y <= floorHit.y + 0.04 && vy <= 0.1) {
    y = floorHit.y;
    vy = 0;
    isGrounded = true;
  } else if (
    floorHit &&
    prev.isGrounded &&
    floorHit.y < y &&
    y - floorHit.y <= maxStepHeight &&
    vy <= 0
  ) {
    // Mantém os pés colados ao descer rampa suave sem micro-quiques
    y = floorHit.y;
    vy = 0;
    isGrounded = true;
  } else {
    isGrounded = false;
  }

  // Limite de teto
  if (y > ceilingY) {
    y = ceilingY;
    if (vy > 0) vy = 0;
  }

  // Resgate anti-void
  if (y < voidThresholdY) {
    x = opts.spawnPos[0];
    y = opts.spawnPos[1];
    z = opts.spawnPos[2];
    vy = 0;
    isGrounded = true;
    rescuedFromVoid = true;
    lastSurfaceId =
      computeFloorHeightAt(x, z, opts.surfaces)?.surfaceId ?? null;
  }

  return {
    x,
    y,
    z,
    vy,
    yaw,
    isGrounded,
    zeroG: prev.zeroG,
    rescuedFromVoid,
    blockedByStep,
    lastSurfaceId,
  };
}
