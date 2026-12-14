import {
  getUniverseObjectById,
  type UniverseFact,
  type UniverseKeyDatum,
} from "../universe/index.ts";

export type NaveStationId = "ponte" | "hoje";
export type NaveViewMode = "hall" | "warp" | "solar";
export type CupolaBodyId = "sol" | "terra" | "marte" | "saturno";
export type SolarAlertSeverity = "calm" | "elevated" | "storm";

export const CORRIDOR_BOUNDS = {
  minX: -2.5,
  maxX: 2.5,
  minZ: -14.3,
  maxZ: 4.5,
  eyeHeight: 1.65,
  minPitch: -0.6,
  maxPitch: 0.6,
  walkSpeed: 3.4,
  sprintSpeed: 6.2,
  turnSpeed: 1.9,
} as const;

export interface NaveDoorSpec {
  id: "eclusa" | "cupula";
  label: string;
  z: number;
  triggerDistance: number;
  blockDistance: number;
  blockThreshold: number;
  isFinalDoor: boolean;
}

export const N1_DOORS: readonly NaveDoorSpec[] = [
  {
    id: "eclusa",
    label: "Eclusa da Ponte",
    z: -2.0,
    triggerDistance: 3.2,
    blockDistance: 0.55,
    blockThreshold: 0.8,
    isFinalDoor: false,
  },
  {
    id: "cupula",
    label: "Cúpula · Sistema Solar",
    z: -15.0,
    triggerDistance: 3.4,
    blockDistance: 0.65,
    blockThreshold: 0.8,
    isFinalDoor: true,
  },
];

export interface NaveStationSpec {
  id: NaveStationId;
  route: "/" | "/hoje";
  label: string;
  subtitle: string;
  side: "center" | "left";
  stationPos: { x: number; y: number; z: number };
  stopPos: { x: number; y: number; z: number };
  stopYaw: number;
  triggerRadius: number;
}

export const N1_STATIONS: readonly NaveStationSpec[] = [
  {
    id: "ponte",
    route: "/",
    label: "Ponte de Comando",
    subtitle: "Início da travessia · corte vertical N1",
    side: "center",
    stationPos: { x: 0, y: 1.65, z: 2.0 },
    stopPos: { x: 0, y: 1.65, z: 3.4 },
    stopYaw: 0,
    triggerRadius: 2.4,
  },
  {
    id: "hoje",
    route: "/hoje",
    label: "Hoje no espaço",
    subtitle: "APOD · Asteroides próximos · Clima solar · ISS",
    side: "left",
    stationPos: { x: -3.2, y: 1.75, z: -7.0 },
    stopPos: { x: 0.9, y: 1.65, z: -5.6 },
    stopYaw: 1.1,
    triggerRadius: 3.5,
  },
];

export interface CupolaBodyVisualConfig {
  id: CupolaBodyId;
  radiusVisual: number;
  orbitRadiusVisual: number;
  orbitalSpeed: number;
  rotationSpeed: number;
  axialTiltDeg: number;
  initialAngleRad: number;
  textureUrl: string;
  cloudTextureUrl?: string;
  ringTextureUrl?: string;
  scaleNote: string;
}

const CUPOLA_VISUAL_CONFIGS: readonly CupolaBodyVisualConfig[] = [
  {
    id: "sol",
    radiusVisual: 4.4,
    orbitRadiusVisual: 0,
    orbitalSpeed: 0,
    rotationSpeed: 0.04,
    axialTiltDeg: 7.25,
    initialAngleRad: 0,
    textureUrl: "/textures/sun.jpg",
    scaleNote: "Escala visual ilustrativa da estrela central.",
  },
  {
    id: "terra",
    radiusVisual: 1.55,
    orbitRadiusVisual: 12.0,
    orbitalSpeed: 0.22,
    rotationSpeed: 0.24,
    axialTiltDeg: 23.44,
    initialAngleRad: 0.65,
    textureUrl: "/textures/earth.jpg",
    cloudTextureUrl: "/textures/earth_clouds.jpg",
    scaleNote: "Órbita comprimida para inspeção na Cúpula.",
  },
  {
    id: "marte",
    radiusVisual: 1.12,
    orbitRadiusVisual: 18.5,
    orbitalSpeed: 0.14,
    rotationSpeed: 0.23,
    axialTiltDeg: 25.19,
    initialAngleRad: 2.35,
    textureUrl: "/textures/mars.jpg",
    scaleNote: "Órbita comprimida para inspeção na Cúpula.",
  },
  {
    id: "saturno",
    radiusVisual: 2.65,
    orbitRadiusVisual: 27.5,
    orbitalSpeed: 0.075,
    rotationSpeed: 0.42,
    axialTiltDeg: 26.73,
    initialAngleRad: 4.15,
    textureUrl: "/textures/saturn.jpg",
    ringTextureUrl: "/textures/saturn_ring_alpha.png",
    scaleNote: "Anéis com textura alfa; proporções comprimidas.",
  },
];

export interface CupolaBodySpec extends CupolaBodyVisualConfig {
  namePt: string;
  slug: string;
  classificationLabel: string;
  summary: string;
  keyData: readonly UniverseKeyDatum[];
  facts: readonly UniverseFact[];
}

function buildCupolaBodies(): readonly CupolaBodySpec[] {
  return CUPOLA_VISUAL_CONFIGS.map((cfg) => {
    const obj = getUniverseObjectById(cfg.id);
    if (!obj) {
      throw new Error(
        `Corpo "${cfg.id}" não encontrado na base verificada lib/universe.`
      );
    }
    return {
      ...cfg,
      namePt: obj.namePt,
      slug: obj.slug,
      classificationLabel: obj.classificationLabel,
      summary: obj.summary,
      keyData: obj.keyData,
      facts: obj.facts,
    };
  });
}

export const N1_CUPOLA_BODIES: readonly CupolaBodySpec[] = buildCupolaBodies();

export function getCupolaBodyById(id: CupolaBodyId): CupolaBodySpec {
  const found = N1_CUPOLA_BODIES.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Corpo da Cúpula desconhecido: ${id}`);
  }
  return found;
}

export interface SimpleModeRouteLink {
  href: string;
  label: string;
  description: string;
  inN1?: boolean;
}

export const SIMPLE_MODE_LINKS: readonly SimpleModeRouteLink[] = [
  {
    href: "/hoje",
    label: "Hoje no espaço",
    description:
      "APOD da NASA, asteroides próximos, clima espacial (DONKI/NOAA) e ISS.",
    inN1: true,
  },
  {
    href: "/sistema-solar",
    label: "Cúpula · Sistema Solar",
    description:
      "Vista panorâmica com Sol, Terra, Marte e Saturno e fichas científicas.",
    inN1: true,
  },
  {
    href: "/universo",
    label: "Universo",
    description:
      "Enciclopédia com 46 objetos verificados: planetas, luas, galáxias e missões.",
  },
  {
    href: "/universo/orrery",
    label: "Orrery em data real",
    description:
      "Posições heliocêntricas reais entre 1800 e 2050 e tempo-luz até a Terra.",
  },
  {
    href: "/universo/missoes",
    label: "Missões 3D",
    description:
      "Modelos GLB oficiais da NASA Science 3D Resources para inspeção.",
  },
  {
    href: "/universo/vizinhanca",
    label: "Vizinhança estelar",
    description:
      "Estrelas próximas até 500 anos-luz com coordenadas ICRS do Hipparcos/Gaia.",
  },
  {
    href: "/universo/galaxias",
    label: "Galáxias e Grupo Local",
    description:
      "Via Láctea, Andrômeda e estruturas cósmicas em diagrama logarítmico.",
  },
  {
    href: "/exoplanetas",
    label: "Exoplanetas",
    description:
      "Catálogo ao vivo do NASA Exoplanet Archive TAP e visualização procedural.",
  },
  {
    href: "/quiz",
    label: "Quiz espacial",
    description:
      "Treino de habitabilidade e conhecimentos astronômicos com cálculo no servidor.",
  },
  {
    href: "/explorar",
    label: "Laboratório 3D clássico",
    description:
      "Sistema Solar, camadas internas e atmosféricas da Terra e constelações.",
  },
  {
    href: "/sobre",
    label: "Sobre e fontes",
    description:
      "APIs consultadas, créditos de licenças CC BY 4.0 / CC0 e transparência.",
  },
];

export interface ClampResult {
  x: number;
  z: number;
  blockedByDoorId: "eclusa" | "cupula" | null;
}

/**
 * Aplica limites físicos simples do corredor N1 e bloqueia passagem por portas
 * cuja abertura esteja abaixo do limiar seguro (`blockThreshold`).
 */
export function clampCorridorPosition(
  prevZ: number,
  nextX: number,
  nextZ: number,
  doorOpenings: Record<"eclusa" | "cupula", number>,
  allowFinalPass = false
): ClampResult {
  const clampedX = Math.max(
    CORRIDOR_BOUNDS.minX,
    Math.min(CORRIDOR_BOUNDS.maxX, nextX)
  );
  const minZLimit = allowFinalPass ? -16.2 : CORRIDOR_BOUNDS.minZ;
  let clampedZ = Math.max(minZLimit, Math.min(CORRIDOR_BOUNDS.maxZ, nextZ));
  let blockedByDoorId: "eclusa" | "cupula" | null = null;

  for (const door of N1_DOORS) {
    if (door.isFinalDoor && allowFinalPass) continue;
    const opening = doorOpenings[door.id] ?? 0;
    if (opening >= door.blockThreshold) continue;

    if (Math.abs(clampedZ - door.z) < door.blockDistance) {
      const side = prevZ >= door.z ? 1 : -1;
      clampedZ = door.z + side * door.blockDistance;
      blockedByDoorId = door.id;
    }
  }

  return { x: clampedX, z: clampedZ, blockedByDoorId };
}

export function computeDoorTarget(
  playerZ: number,
  door: NaveDoorSpec,
  forcedOpen = false
): number {
  if (forcedOpen) return 1;
  return Math.abs(playerZ - door.z) < door.triggerDistance ? 1 : 0;
}

export function findActiveStation(
  x: number,
  z: number
): NaveStationSpec | null {
  let closest: NaveStationSpec | null = null;
  let closestDist = Infinity;

  for (const station of N1_STATIONS) {
    const dx = x - station.stationPos.x;
    const dz = z - station.stationPos.z;
    const dist = Math.hypot(dx, dz);
    const compareDist =
      station.id === "ponte" ? dist : Math.abs(z - station.stationPos.z);

    if (compareDist < station.triggerRadius && compareDist < closestDist) {
      closest = station;
      closestDist = compareDist;
    }
  }

  return closest;
}

export interface SolarAlertState {
  severity: SolarAlertSeverity;
  intensity: number;
  label: string;
}

/**
 * Converte dados reais de erupções e CMEs em nível discreto de alerta da estação "Hoje".
 */
export function computeSolarAlertLevel(
  strongestFlareClass: string | null | undefined,
  earthDirectedCmeCount: number
): SolarAlertState {
  const normalized = (strongestFlareClass ?? "").trim().toUpperCase();
  if (normalized.startsWith("X") || earthDirectedCmeCount > 0) {
    return {
      severity: "storm",
      intensity: 1,
      label:
        earthDirectedCmeCount > 0
          ? `Alerta solar · ${earthDirectedCmeCount} CME direcionada`
          : `Alerta solar · Erupção ${normalized}`,
    };
  }
  if (normalized.startsWith("M")) {
    return {
      severity: "elevated",
      intensity: 0.55,
      label: `Atividade solar moderada · Classe ${normalized}`,
    };
  }
  return {
    severity: "calm",
    intensity: 0.12,
    label: normalized
      ? `Sol estável · Classe ${normalized}`
      : "Sol em regime estável",
  };
}
