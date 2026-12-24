import {
  computeLightTimeSeconds,
  formatLightTimePt,
} from "../solar/ephemeris.ts";
import {
  getUniverseObjectById,
  type UniverseFact,
  type UniverseKeyDatum,
  type UniverseObject,
} from "../universe/index.ts";

export type NaveStationId =
  | "ponte"
  | "hoje"
  | "universo"
  | "orrery"
  | "missoes"
  | "vizinhanca"
  | "galaxias"
  | "exoplanetas"
  | "quiz"
  | "sobre";

export type NaveViewMode = "hall" | "warp" | "solar";

export type CupolaBodyId =
  | "sol"
  | "mercurio"
  | "venus"
  | "terra"
  | "marte"
  | "jupiter"
  | "saturno"
  | "urano"
  | "netuno";

export type SolarAlertSeverity = "calm" | "elevated" | "storm";

export const CORRIDOR_BOUNDS = {
  minX: -2.5,
  maxX: 2.5,
  minZ: -76.2,
  maxZ: 4.5,
  eyeHeight: 1.65,
  minPitch: -0.6,
  maxPitch: 0.6,
  walkSpeed: 3.8,
  sprintSpeed: 7.4,
  turnSpeed: 2.0,
} as const;

export type ShipDoorId = "eclusa" | "setor-profundo" | "cupula";

export interface NaveDoorSpec {
  id: ShipDoorId;
  label: string;
  z: number;
  triggerDistance: number;
  blockDistance: number;
  blockThreshold: number;
  isFinalDoor: boolean;
}

export const SHIP_DOORS: readonly NaveDoorSpec[] = [
  {
    id: "eclusa",
    label: "Eclusa da Ponte · Setor 01",
    z: -2.0,
    triggerDistance: 3.4,
    blockDistance: 0.55,
    blockThreshold: 0.8,
    isFinalDoor: false,
  },
  {
    id: "setor-profundo",
    label: "Comporta · Espaço Profundo",
    z: -35.0,
    triggerDistance: 3.6,
    blockDistance: 0.55,
    blockThreshold: 0.8,
    isFinalDoor: false,
  },
  {
    id: "cupula",
    label: "Cúpula · Sistema Solar",
    z: -77.0,
    triggerDistance: 3.8,
    blockDistance: 0.65,
    blockThreshold: 0.8,
    isFinalDoor: true,
  },
];

export type ShipSectorLabel =
  | "Convés 00 · Ponte"
  | "Setor Interno (01–04)"
  | "Espaço Profundo (05–09)"
  | "Cúpula";

export interface NaveStationSpec {
  id: NaveStationId;
  index: number;
  route: string;
  label: string;
  subtitle: string;
  sector: ShipSectorLabel;
  side: "center" | "left" | "right";
  stationPos: { x: number; y: number; z: number };
  stopPos: { x: number; y: number; z: number };
  stopYaw: number;
  triggerRadius: number;
  windowBodyName: string;
  windowTextureUrl: string;
  windowTintHex: string;
  windowHasRing?: boolean;
  windowEmissive?: boolean;
}

export const SHIP_STATIONS: readonly NaveStationSpec[] = [
  {
    id: "ponte",
    index: 0,
    route: "/",
    label: "Ponte de Comando",
    subtitle: "Mascote Cosmos · Sonda NASA Voyager 3D",
    sector: "Convés 00 · Ponte",
    side: "center",
    stationPos: { x: 0, y: 1.65, z: 2.0 },
    stopPos: { x: 0, y: 1.65, z: 3.4 },
    stopYaw: 0,
    triggerRadius: 2.4,
    windowBodyName: "Terra em órbita",
    windowTextureUrl: "/textures/earth.jpg",
    windowTintHex: "#7DD3FC",
  },
  {
    id: "hoje",
    index: 1,
    route: "/hoje",
    label: "Hoje no espaço",
    subtitle: "Asteroide Bennu 3D · APOD · Clima solar · ISS",
    sector: "Setor Interno (01–04)",
    side: "left",
    stationPos: { x: -3.2, y: 1.75, z: -7.0 },
    stopPos: { x: 0.9, y: 1.65, z: -5.8 },
    stopYaw: 1.15,
    triggerRadius: 3.5,
    windowBodyName: "Terra · Telemetria",
    windowTextureUrl: "/textures/earth.jpg",
    windowTintHex: "#6CC6FF",
  },
  {
    id: "universo",
    index: 2,
    route: "/universo",
    label: "Universo",
    subtitle: "Sonda Juno 3D · 46 objetos verificados",
    sector: "Setor Interno (01–04)",
    side: "right",
    stationPos: { x: 3.2, y: 1.75, z: -15.0 },
    stopPos: { x: -0.9, y: 1.65, z: -13.8 },
    stopYaw: -1.15,
    triggerRadius: 3.5,
    windowBodyName: "Júpiter",
    windowTextureUrl: "/textures/jupiter.jpg",
    windowTintHex: "#E8B986",
  },
  {
    id: "orrery",
    index: 3,
    route: "/universo/orrery",
    label: "Orrery (Data Real)",
    subtitle: "Cassini 3D · Efemérides NASA/JPL 1800–2050",
    sector: "Setor Interno (01–04)",
    side: "left",
    stationPos: { x: -3.2, y: 1.75, z: -23.0 },
    stopPos: { x: 0.9, y: 1.65, z: -21.8 },
    stopYaw: 1.15,
    triggerRadius: 3.5,
    windowBodyName: "Saturno",
    windowTextureUrl: "/textures/saturn.jpg",
    windowTintHex: "#EAD6AA",
    windowHasRing: true,
  },
  {
    id: "missoes",
    index: 4,
    route: "/universo/missoes",
    label: "Hangar · Missões 3D",
    subtitle: "James Webb · ISS · Saturn V · Apollo LM",
    sector: "Setor Interno (01–04)",
    side: "right",
    stationPos: { x: 3.2, y: 1.75, z: -31.0 },
    stopPos: { x: -0.9, y: 1.65, z: -29.8 },
    stopYaw: -1.15,
    triggerRadius: 3.5,
    windowBodyName: "Marte",
    windowTextureUrl: "/textures/mars.jpg",
    windowTintHex: "#E2835B",
  },
  {
    id: "vizinhanca",
    index: 5,
    route: "/universo/vizinhanca",
    label: "Vizinhança estelar",
    subtitle: "Telescópio Hubble 3D · Estrelas até 500 al",
    sector: "Espaço Profundo (05–09)",
    side: "left",
    stationPos: { x: -3.2, y: 1.75, z: -39.0 },
    stopPos: { x: 0.9, y: 1.65, z: -37.8 },
    stopYaw: 1.15,
    triggerRadius: 3.5,
    windowBodyName: "Estrela tipo G2V",
    windowTextureUrl: "/textures/sun.jpg",
    windowTintHex: "#FFB86C",
    windowEmissive: true,
  },
  {
    id: "galaxias",
    index: 6,
    route: "/universo/galaxias",
    label: "Galáxias",
    subtitle: "Supernova G292 3D · Via Láctea & Grupo Local",
    sector: "Espaço Profundo (05–09)",
    side: "right",
    stationPos: { x: 3.2, y: 1.75, z: -47.0 },
    stopPos: { x: -0.9, y: 1.65, z: -45.8 },
    stopYaw: -1.15,
    triggerRadius: 3.5,
    windowBodyName: "Urano",
    windowTextureUrl: "/textures/uranus.jpg",
    windowTintHex: "#9BE6EE",
  },
  {
    id: "exoplanetas",
    index: 7,
    route: "/exoplanetas",
    label: "Exoplanetas",
    subtitle: "Satélite NASA TESS 3D · Catálogo ao vivo",
    sector: "Espaço Profundo (05–09)",
    side: "left",
    stationPos: { x: -3.2, y: 1.75, z: -55.0 },
    stopPos: { x: 0.9, y: 1.65, z: -53.8 },
    stopYaw: 1.15,
    triggerRadius: 3.5,
    windowBodyName: "Vênus",
    windowTextureUrl: "/textures/venus.jpg",
    windowTintHex: "#E6C188",
  },
  {
    id: "quiz",
    index: 8,
    route: "/quiz",
    label: "Simulador (Quiz)",
    subtitle: "Treino de bordo · Pontuação no servidor",
    sector: "Espaço Profundo (05–09)",
    side: "right",
    stationPos: { x: 3.2, y: 1.75, z: -63.0 },
    stopPos: { x: -0.9, y: 1.65, z: -61.8 },
    stopYaw: -1.15,
    triggerRadius: 3.5,
    windowBodyName: "Netuno",
    windowTextureUrl: "/textures/neptune.jpg",
    windowTintHex: "#5C89FF",
  },
  {
    id: "sobre",
    index: 9,
    route: "/sobre",
    label: "Diário de bordo (Sobre)",
    subtitle: "Fontes NASA/JPL, licenças e independência",
    sector: "Espaço Profundo (05–09)",
    side: "left",
    stationPos: { x: -3.2, y: 1.75, z: -71.0 },
    stopPos: { x: 0.9, y: 1.65, z: -69.8 },
    stopYaw: 1.15,
    triggerRadius: 3.5,
    windowBodyName: "Mercúrio",
    windowTextureUrl: "/textures/mercury.jpg",
    windowTintHex: "#B5B2C4",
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
  distanceAuApprox: number;
  textureUrl: string;
  cloudTextureUrl?: string;
  ringTextureUrl?: string;
  atmoColorHex?: string;
  atmoIntensity?: number;
  scaleNote: string;
}

const CUPOLA_VISUAL_CONFIGS: readonly CupolaBodyVisualConfig[] = [
  {
    id: "sol",
    radiusVisual: 4.5,
    orbitRadiusVisual: 0,
    orbitalSpeed: 0,
    rotationSpeed: 0.04,
    axialTiltDeg: 7.25,
    initialAngleRad: 0,
    distanceAuApprox: 0,
    textureUrl: "/textures/sun.jpg",
    scaleNote: "Estrela central em escala ilustrativa.",
  },
  {
    id: "mercurio",
    radiusVisual: 0.72,
    orbitRadiusVisual: 7.6,
    orbitalSpeed: 0.42,
    rotationSpeed: 0.05,
    axialTiltDeg: 0.03,
    initialAngleRad: 3.9,
    distanceAuApprox: 0.39,
    textureUrl: "/textures/mercury.jpg",
    scaleNote: "Órbita e tamanho comprimidos para inspeção na Cúpula.",
  },
  {
    id: "venus",
    radiusVisual: 1.28,
    orbitRadiusVisual: 10.6,
    orbitalSpeed: 0.31,
    rotationSpeed: -0.03,
    axialTiltDeg: 177.36,
    initialAngleRad: 1.7,
    distanceAuApprox: 0.72,
    textureUrl: "/textures/venus.jpg",
    atmoColorHex: "#F4C26B",
    atmoIntensity: 0.55,
    scaleNote: "Rotação retrógrada; escala ilustrativa.",
  },
  {
    id: "terra",
    radiusVisual: 1.48,
    orbitRadiusVisual: 14.2,
    orbitalSpeed: 0.24,
    rotationSpeed: 0.24,
    axialTiltDeg: 23.44,
    initialAngleRad: 5.55,
    distanceAuApprox: 1.0,
    textureUrl: "/textures/earth.jpg",
    cloudTextureUrl: "/textures/earth_clouds.jpg",
    atmoColorHex: "#52C5FF",
    atmoIntensity: 0.85,
    scaleNote: "Inclui a Lua em órbita visual; proporções comprimidas.",
  },
  {
    id: "marte",
    radiusVisual: 1.02,
    orbitRadiusVisual: 18.2,
    orbitalSpeed: 0.18,
    rotationSpeed: 0.23,
    axialTiltDeg: 25.19,
    initialAngleRad: 2.55,
    distanceAuApprox: 1.52,
    textureUrl: "/textures/mars.jpg",
    atmoColorHex: "#F4A27E",
    atmoIntensity: 0.44,
    scaleNote: "Órbita e tamanho comprimidos para inspeção na Cúpula.",
  },
  {
    id: "jupiter",
    radiusVisual: 3.15,
    orbitRadiusVisual: 24.4,
    orbitalSpeed: 0.1,
    rotationSpeed: 0.52,
    axialTiltDeg: 3.13,
    initialAngleRad: 4.9,
    distanceAuApprox: 5.2,
    textureUrl: "/textures/jupiter.jpg",
    atmoColorHex: "#F3D3AC",
    atmoIntensity: 0.32,
    scaleNote: "Maior planeta; raio comprimido em relação às distâncias.",
  },
  {
    id: "saturno",
    radiusVisual: 2.58,
    orbitRadiusVisual: 32.8,
    orbitalSpeed: 0.068,
    rotationSpeed: 0.44,
    axialTiltDeg: 26.73,
    initialAngleRad: 3.7,
    distanceAuApprox: 9.58,
    textureUrl: "/textures/saturn.jpg",
    ringTextureUrl: "/textures/saturn_ring_alpha.png",
    atmoColorHex: "#EED6A3",
    atmoIntensity: 0.28,
    scaleNote: "Anéis com textura alfa; proporções comprimidas.",
  },
  {
    id: "urano",
    radiusVisual: 1.82,
    orbitRadiusVisual: 41.2,
    orbitalSpeed: 0.044,
    rotationSpeed: -0.34,
    axialTiltDeg: 97.77,
    initialAngleRad: 5.6,
    distanceAuApprox: 19.22,
    textureUrl: "/textures/uranus.jpg",
    atmoColorHex: "#87E8F5",
    atmoIntensity: 0.45,
    scaleNote: "Inclinação extrema de 97,8°; escala ilustrativa.",
  },
  {
    id: "netuno",
    radiusVisual: 1.76,
    orbitRadiusVisual: 48.0,
    orbitalSpeed: 0.032,
    rotationSpeed: 0.36,
    axialTiltDeg: 28.32,
    initialAngleRad: 4.15,
    distanceAuApprox: 30.05,
    textureUrl: "/textures/neptune.jpg",
    atmoColorHex: "#5C8EFF",
    atmoIntensity: 0.52,
    scaleNote: "Planeta mais distante; escala ilustrativa.",
  },
];

export interface CupolaBodySpec extends CupolaBodyVisualConfig {
  namePt: string;
  slug: string;
  classificationLabel: string;
  summary: string;
  keyData: readonly UniverseKeyDatum[];
  facts: readonly UniverseFact[];
  lightTimeFromSunLabel: string;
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
      lightTimeFromSunLabel:
        cfg.distanceAuApprox === 0
          ? "Origem (0 s)"
          : formatLightTimePt(computeLightTimeSeconds(cfg.distanceAuApprox)),
    };
  });
}

export const CUPOLA_BODIES: readonly CupolaBodySpec[] = buildCupolaBodies();

export function getCupolaMoonMetadata(): UniverseObject {
  const moon = getUniverseObjectById("lua");
  if (!moon) {
    throw new Error('Lua ("lua") não encontrada em lib/universe.');
  }
  return moon;
}

export function getCupolaBodyById(id: CupolaBodyId): CupolaBodySpec {
  const found = CUPOLA_BODIES.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Corpo da Cúpula desconhecido: ${id}`);
  }
  return found;
}

export function getStationById(
  id: string | null | undefined
): NaveStationSpec | null {
  if (!id) return null;
  const clean = id.trim().toLowerCase();
  return SHIP_STATIONS.find((s) => s.id === clean) ?? null;
}

export function getStationByRoute(pathname: string): NaveStationSpec | null {
  const clean = pathname.trim().toLowerCase();
  return SHIP_STATIONS.find((s) => s.route === clean) ?? null;
}

export function formatCupolaTelemetry(body: CupolaBodySpec): string {
  if (body.id === "sol") {
    return "Destino: Sol · Centro do Sistema Solar · 1,00 UA da Terra (~8 min 19 s luz)";
  }
  return `Destino: ${body.namePt} · ${body.distanceAuApprox.toFixed(2).replace(".", ",")} UA do Sol · tempo-luz ${body.lightTimeFromSunLabel}`;
}

export interface SimpleModeRouteLink {
  href: string;
  label: string;
  description: string;
  stationNumber?: string;
}

export const SIMPLE_MODE_LINKS: readonly SimpleModeRouteLink[] = [
  {
    href: "/sistema-solar",
    label: "Cúpula · Sistema Solar",
    description:
      "Sol + 8 planetas + Lua interativos em 3D com fichas da NASA e tempo-luz.",
    stationNumber: "★",
  },
  {
    href: "/hoje",
    label: "Hoje no espaço",
    description:
      "APOD da NASA, asteroides próximos, clima espacial (DONKI/NOAA) e ISS.",
    stationNumber: "01",
  },
  {
    href: "/universo",
    label: "Universo",
    description:
      "Enciclopédia com 46 objetos verificados: planetas, luas, galáxias e missões.",
    stationNumber: "02",
  },
  {
    href: "/universo/orrery",
    label: "Orrery em data real",
    description:
      "Posições heliocêntricas reais entre 1800 e 2050 e tempo-luz até a Terra.",
    stationNumber: "03",
  },
  {
    href: "/universo/missoes",
    label: "Hangar · Missões 3D",
    description:
      "Modelos GLB oficiais da NASA Science 3D Resources para inspeção.",
    stationNumber: "04",
  },
  {
    href: "/universo/vizinhanca",
    label: "Vizinhança estelar",
    description:
      "Estrelas próximas até 500 anos-luz com coordenadas ICRS do Hipparcos/Gaia.",
    stationNumber: "05",
  },
  {
    href: "/universo/galaxias",
    label: "Galáxias e Grupo Local",
    description:
      "Via Láctea, Andrômeda e estruturas cósmicas em diagrama logarítmico.",
    stationNumber: "06",
  },
  {
    href: "/exoplanetas",
    label: "Exoplanetas",
    description:
      "Catálogo ao vivo do NASA Exoplanet Archive TAP e visualização procedural.",
    stationNumber: "07",
  },
  {
    href: "/quiz",
    label: "Simulador (Quiz)",
    description:
      "Treino de habitabilidade e conhecimentos astronômicos com cálculo no servidor.",
    stationNumber: "08",
  },
  {
    href: "/sobre",
    label: "Diário de bordo (Sobre)",
    description:
      "APIs consultadas, créditos de licenças CC BY 4.0 / CC0 e transparência.",
    stationNumber: "09",
  },
  {
    href: "/cultura",
    label: "Cultura, Teorias & Enigmas",
    description:
      "Livros, filmes vs. ciência real, teorias sobre aliens, notícias ao vivo e 5 enigmas espaciais.",
    stationNumber: "10",
  },
  {
    href: "/mapa-universo",
    label: "Mapa Galáctico 2D",
    description:
      "Escala contínua do Sistema Solar ao universo observável com viagem simulada e lista acessível.",
    stationNumber: "02B",
  },
  {
    href: "/sistema-solar?modo=orbital",
    label: "Sistema Solar · Visão Orbital",
    description:
      "Motor 3D único com visão orbital, voo de foguete e Orrery em data real.",
  },
];

export interface ClampResult {
  x: number;
  z: number;
  blockedByDoorId: ShipDoorId | null;
}

/**
 * Aplica limites físicos simples do corredor completo e bloqueia passagem por portas
 * cuja abertura esteja abaixo do limiar seguro (`blockThreshold`).
 */
export function clampCorridorPosition(
  prevZ: number,
  nextX: number,
  nextZ: number,
  doorOpenings: Record<ShipDoorId, number>,
  allowFinalPass = false
): ClampResult {
  const clampedX = Math.max(
    CORRIDOR_BOUNDS.minX,
    Math.min(CORRIDOR_BOUNDS.maxX, nextX)
  );
  const minZLimit = allowFinalPass ? -78.4 : CORRIDOR_BOUNDS.minZ;
  let clampedZ = Math.max(minZLimit, Math.min(CORRIDOR_BOUNDS.maxZ, nextZ));
  let blockedByDoorId: ShipDoorId | null = null;

  for (const door of SHIP_DOORS) {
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

  for (const station of SHIP_STATIONS) {
    const compareDist =
      station.id === "ponte"
        ? Math.hypot(x - station.stationPos.x, z - station.stationPos.z)
        : Math.abs(z - station.stationPos.z);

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
