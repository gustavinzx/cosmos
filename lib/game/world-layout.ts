import type { NaveStationId } from "@/lib/nave/ship-graph";

export type GameWingId = "central" | "norte" | "leste" | "oeste" | "sul";

export type GameCameraMode = "third-person" | "first-person" | "top-down";

export type GameToyId =
  "toy-zerog" | "toy-rocket" | "toy-beacon" | "toy-jukebox";

export interface ObservatoryStationNode {
  id: NaveStationId;
  wing: GameWingId;
  code: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  route: string;
  accentHex: string;
  /** Posição do pedestal/console 3D no mapa */
  pos: [number, number];
  /** Raio de proximidade para exibir o prompt [E] */
  interactRadius: number;
  /** Ponto seguro onde o teleporte/autopiloto para */
  spawnPos: [number, number];
  /** Direção (rad) que o astronauta olha ao chegar */
  spawnYaw: number;
}

export interface ObservatoryToyNode {
  id: GameToyId;
  wing: GameWingId;
  label: string;
  actionHint: string;
  pos: [number, number];
  accentHex: string;
  interactRadius: number;
}

export interface CosmicStarCollectible {
  id: string;
  location: "ship" | "space";
  wingLabel: string;
  title: string;
  pos: [number, number, number];
}

export interface WingDoorSpec {
  id: "door-norte" | "door-leste" | "door-oeste" | "door-sul";
  wing: Exclude<GameWingId, "central">;
  label: string;
  accentHex: string;
  pos: [number, number];
  /** "z" = atravessa ao longo do eixo Z (Norte/Sul); "x" = eixo X (Leste/Oeste) */
  axis: "x" | "z";
}

/**
 * Planta em Cruz (+) do Observatório Estelar Cosmos:
 * - Praça Central Circular: raio caminhável 10.6
 * - 4 Alas temáticas largas conectadas sem gargalos
 */
export const OBSERVATORY_BOUNDS = {
  plazaRadius: 10.6,
  north: { minX: -6.4, maxX: 6.4, minZ: -25.2, maxZ: -8.0 },
  south: { minX: -6.8, maxX: 6.8, minZ: 8.0, maxZ: 27.2 },
  east: { minX: 8.0, maxX: 28.8, minZ: -6.8, maxZ: 6.8 },
  west: { minX: -28.8, maxX: -8.0, minZ: -6.8, maxZ: 6.8 },
  warpGatePos: [0, -23.4] as readonly [number, number],
  warpGateRadius: 3.1,
  walkSpeed: 7.4,
  sprintSpeed: 12.2,
  jumpVelocity: 7.8,
  zeroGJumpVelocity: 9.8,
  gravity: 21.5,
  zeroGGravity: 7.2,
  jetpackThrust: 26.0,
  maxJumpHeight: 5.2,
} as const;

export const WING_META: Record<
  GameWingId,
  { name: string; badge: string; accentHex: string }
> = {
  central: {
    name: "Praça Central · Ponte",
    badge: "CONVÉS 00",
    accentHex: "#FFB830",
  },
  norte: {
    name: "Ala Norte · Portal de Dobra",
    badge: "ALA NORTE",
    accentHex: "#FFB830",
  },
  leste: {
    name: "Ala Leste · Lab Terra & Hoje",
    badge: "ALA LESTE",
    accentHex: "#FF7A4D",
  },
  oeste: {
    name: "Ala Oeste · Hangar NASA 3D",
    badge: "ALA OESTE",
    accentHex: "#38BDF8",
  },
  sul: {
    name: "Ala Sul · Exoplanetas & Quiz",
    badge: "ALA SUL",
    accentHex: "#4ADE80",
  },
};

export const WING_DOORS: readonly WingDoorSpec[] = [
  {
    id: "door-norte",
    wing: "norte",
    label: "Portal · Sistema Solar",
    accentHex: "#FFB830",
    pos: [0, -10.9],
    axis: "z",
  },
  {
    id: "door-leste",
    wing: "leste",
    label: "Lab Terra & Hoje",
    accentHex: "#FF7A4D",
    pos: [10.9, 0],
    axis: "x",
  },
  {
    id: "door-oeste",
    wing: "oeste",
    label: "Hangar NASA 3D",
    accentHex: "#38BDF8",
    pos: [-10.9, 0],
    axis: "x",
  },
  {
    id: "door-sul",
    wing: "sul",
    label: "Observatório & Quiz",
    accentHex: "#4ADE80",
    pos: [0, 10.9],
    axis: "z",
  },
];

export const OBSERVATORY_STATIONS: readonly ObservatoryStationNode[] = [
  {
    id: "ponte",
    wing: "central",
    code: "00",
    label: "Ponte Central",
    shortLabel: "Ponte",
    subtitle: "Mesa Holográfica · Sonda Voyager NASA",
    route: "/",
    accentHex: "#FFB830",
    pos: [0, -2.2],
    interactRadius: 3.8,
    spawnPos: [0, 2.6],
    spawnYaw: 0,
  },
  {
    id: "hoje",
    wing: "leste",
    code: "01",
    label: "Hoje no Espaço",
    shortLabel: "Hoje",
    subtitle: "APOD, NeoWs, Clima Solar + Asteroide Bennu GLB",
    route: "/hoje",
    accentHex: "#FF7A4D",
    pos: [18.5, -4.4],
    interactRadius: 3.8,
    spawnPos: [18.5, -1.2],
    spawnYaw: 0,
  },
  {
    id: "universo",
    wing: "leste",
    code: "02",
    label: "Enciclopédia do Universo",
    shortLabel: "Universo",
    subtitle: "46 objetos verificados + Sonda Juno GLB",
    route: "/universo",
    accentHex: "#FF7A4D",
    pos: [18.5, 4.4],
    interactRadius: 3.8,
    spawnPos: [18.5, 1.2],
    spawnYaw: Math.PI,
  },
  {
    id: "orrery",
    wing: "leste",
    code: "03",
    label: "Orrery · Data Real",
    shortLabel: "Orrery",
    subtitle: "Órbitas JPL 1800–2050 + Sonda Cassini GLB",
    route: "/universo/orrery",
    accentHex: "#FFB830",
    pos: [26.2, 0],
    interactRadius: 4.0,
    spawnPos: [22.6, 0],
    spawnYaw: -Math.PI / 2,
  },
  {
    id: "missoes",
    wing: "oeste",
    code: "04",
    label: "Hangar · Missões 3D",
    shortLabel: "Hangar NASA",
    subtitle: "JWST, ISS, Saturn V e Apollo LM em 3D real",
    route: "/universo/missoes",
    accentHex: "#38BDF8",
    pos: [-25.6, 0],
    interactRadius: 4.4,
    spawnPos: [-21.4, 0],
    spawnYaw: Math.PI / 2,
  },
  {
    id: "vizinhanca",
    wing: "oeste",
    code: "05",
    label: "Vizinhança Estelar",
    shortLabel: "Estrelas",
    subtitle: "Mapa 3D ICRS + Telescópio Hubble GLB",
    route: "/universo/vizinhanca",
    accentHex: "#38BDF8",
    pos: [-18.2, -4.4],
    interactRadius: 3.8,
    spawnPos: [-18.2, -1.2],
    spawnYaw: 0,
  },
  {
    id: "galaxias",
    wing: "oeste",
    code: "06",
    label: "Galáxias & Grupo Local",
    shortLabel: "Galáxias",
    subtitle: "12 galáxias reais + Supernova Cas A GLB",
    route: "/universo/galaxias",
    accentHex: "#A78BFA",
    pos: [-18.2, 4.4],
    interactRadius: 3.8,
    spawnPos: [-18.2, 1.2],
    spawnYaw: Math.PI,
  },
  {
    id: "exoplanetas",
    wing: "sul",
    code: "07",
    label: "Exoplanetas",
    shortLabel: "Exoplanetas",
    subtitle: "Catálogo NASA 5.896 mundos + TESS GLB",
    route: "/exoplanetas",
    accentHex: "#4ADE80",
    pos: [-4.4, 18.4],
    interactRadius: 3.8,
    spawnPos: [-1.4, 18.4],
    spawnYaw: Math.PI / 2,
  },
  {
    id: "quiz",
    wing: "sul",
    code: "08",
    label: "Arena Quiz 3D",
    shortLabel: "Quiz 3D",
    subtitle: "Desafio interativo com ranking Supabase",
    route: "/quiz",
    accentHex: "#FFB830",
    pos: [4.4, 18.4],
    interactRadius: 3.8,
    spawnPos: [1.4, 18.4],
    spawnYaw: -Math.PI / 2,
  },
  {
    id: "sobre",
    wing: "sul",
    code: "09",
    label: "Diário de Bordo",
    shortLabel: "Sobre",
    subtitle: "Traje NASA EMU GLB · Fontes e licenças",
    route: "/sobre",
    accentHex: "#7DD3FC",
    pos: [0, 25.0],
    interactRadius: 3.8,
    spawnPos: [0, 21.6],
    spawnYaw: Math.PI,
  },
];

export const OBSERVATORY_TOYS: readonly ObservatoryToyNode[] = [
  {
    id: "toy-zerog",
    wing: "central",
    label: "Alavanca Gravidade Zero",
    actionHint: "Alternar Gravidade Zero",
    pos: [6.4, -4.4],
    accentHex: "#38BDF8",
    interactRadius: 2.8,
  },
  {
    id: "toy-rocket",
    wing: "central",
    label: "Mini-Foguete de Bancada",
    actionHint: "Lançar Mini-Foguete!",
    pos: [-6.4, -4.4],
    accentHex: "#FF7A4D",
    interactRadius: 2.8,
  },
  {
    id: "toy-beacon",
    wing: "leste",
    label: "Botão de Alerta Solar",
    actionHint: "Testar Sirene Solar",
    pos: [14.2, -4.6],
    accentHex: "#FFB830",
    interactRadius: 2.6,
  },
  {
    id: "toy-jukebox",
    wing: "sul",
    label: "Sintetizador Cósmico",
    actionHint: "Tocar Melodia Espacial",
    pos: [0, 14.4],
    accentHex: "#4ADE80",
    interactRadius: 2.6,
  },
];

export const COSMIC_STARS: readonly CosmicStarCollectible[] = [
  {
    id: "star-plaza-dome",
    location: "ship",
    wingLabel: "Praça Central",
    title: "Estrela da Ponte (use o Jetpack!)",
    pos: [0, 2.75, 1.8],
  },
  {
    id: "star-plaza-east",
    location: "ship",
    wingLabel: "Praça Central",
    title: "Estrela do Capitão",
    pos: [7.6, 1.35, 4.2],
  },
  {
    id: "star-north-gate",
    location: "ship",
    wingLabel: "Ala Norte",
    title: "Estrela do Portal de Dobra",
    pos: [0, 2.3, -17.2],
  },
  {
    id: "star-east-bennu",
    location: "ship",
    wingLabel: "Ala Leste",
    title: "Estrela do Asteroide Bennu",
    pos: [22.5, 1.5, -4.2],
  },
  {
    id: "star-east-orrery",
    location: "ship",
    wingLabel: "Ala Leste",
    title: "Estrela de Cassini (use o Jetpack!)",
    pos: [25.6, 2.85, 3.6],
  },
  {
    id: "star-west-hangar",
    location: "ship",
    wingLabel: "Ala Oeste",
    title: "Estrela do Hangar James Webb",
    pos: [-23.4, 2.55, -3.6],
  },
  {
    id: "star-west-hubble",
    location: "ship",
    wingLabel: "Ala Oeste",
    title: "Estrela do Telescópio Hubble",
    pos: [-15.2, 1.4, 4.2],
  },
  {
    id: "star-south-quiz",
    location: "ship",
    wingLabel: "Ala Sul",
    title: "Estrela da Arena Quiz",
    pos: [0, 2.4, 20.6],
  },
  {
    id: "star-space-earth",
    location: "space",
    wingLabel: "Sistema Solar",
    title: "Estrela da Órbita Terrestre",
    pos: [12.5, 2.2, -9.5],
  },
  {
    id: "star-space-saturn",
    location: "space",
    wingLabel: "Sistema Solar",
    title: "Estrela dos Anéis de Saturno",
    pos: [-26.5, 2.8, -19.0],
  },
];

function isInsideRect(
  x: number,
  z: number,
  r: { minX: number; maxX: number; minZ: number; maxZ: number }
): boolean {
  return x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ;
}

/**
 * Garante que o astronauta caminhe livremente por toda a Praça Central e as 4 Alas
 * com deslizamento suave nas paredes (sem travar nem atravessar o casco).
 */
export function clampObservatoryPosition(
  x: number,
  z: number
): { x: number; z: number } {
  const { plazaRadius, north, south, east, west } = OBSERVATORY_BOUNDS;

  // 1. Verifica se já está em uma das 5 regiões caminháveis
  if (x * x + z * z <= plazaRadius * plazaRadius) return { x, z };
  if (isInsideRect(x, z, north)) return { x, z };
  if (isInsideRect(x, z, south)) return { x, z };
  if (isInsideRect(x, z, east)) return { x, z };
  if (isInsideRect(x, z, west)) return { x, z };

  // 2. Projeta para o ponto mais próximo dentre as 5 regiões válidas
  const candidates: Array<{ x: number; z: number }> = [];

  // Projeção no círculo central
  const dist = Math.hypot(x, z) || 1;
  candidates.push({
    x: (x / dist) * plazaRadius,
    z: (z / dist) * plazaRadius,
  });

  // Projeção em cada uma das 4 alas
  for (const rect of [north, south, east, west]) {
    candidates.push({
      x: Math.max(rect.minX, Math.min(rect.maxX, x)),
      z: Math.max(rect.minZ, Math.min(rect.maxZ, z)),
    });
  }

  let best = candidates[0];
  let bestD2 = Infinity;
  for (const c of candidates) {
    const dx = c.x - x;
    const dz = c.z - z;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      best = c;
    }
  }
  return best;
}

export function detectCurrentWing(x: number, z: number): GameWingId {
  if (z < -10.8) return "norte";
  if (z > 10.8) return "sul";
  if (x > 10.8) return "leste";
  if (x < -10.8) return "oeste";
  return "central";
}

export type NearbyInteractable =
  | { kind: "station"; station: ObservatoryStationNode; distance: number }
  | { kind: "toy"; toy: ObservatoryToyNode; distance: number }
  | { kind: "warp"; distance: number }
  | null;

export function findNearestInteractable(
  x: number,
  z: number
): NearbyInteractable {
  let best: NearbyInteractable = null;

  const warpDist = Math.hypot(
    x - OBSERVATORY_BOUNDS.warpGatePos[0],
    z - OBSERVATORY_BOUNDS.warpGatePos[1]
  );
  if (warpDist <= OBSERVATORY_BOUNDS.warpGateRadius) {
    best = { kind: "warp", distance: warpDist };
  }

  for (const station of OBSERVATORY_STATIONS) {
    const d = Math.hypot(x - station.pos[0], z - station.pos[1]);
    if (d <= station.interactRadius && (!best || d < best.distance)) {
      best = { kind: "station", station, distance: d };
    }
  }

  for (const toy of OBSERVATORY_TOYS) {
    const d = Math.hypot(x - toy.pos[0], z - toy.pos[1]);
    if (d <= toy.interactRadius && (!best || d < best.distance)) {
      best = { kind: "toy", toy, distance: d };
    }
  }

  return best;
}

export function computeWingDoorOpening(
  door: WingDoorSpec,
  playerX: number,
  playerZ: number
): number {
  const dist = Math.hypot(playerX - door.pos[0], playerZ - door.pos[1]);
  if (dist < 4.6) return 1;
  if (dist > 6.8) return 0;
  return 1 - (dist - 4.6) / 2.2;
}
