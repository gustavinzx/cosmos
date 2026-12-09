import { getUniverseObjectById, type UniverseObject } from "@/lib/universe";

export type PlanetId =
  | "mercurio"
  | "venus"
  | "terra"
  | "marte"
  | "jupiter"
  | "saturno"
  | "urano"
  | "netuno";

export type PlanetClassification =
  "Planeta rochoso" | "Gigante gasoso" | "Gigante de gelo";

export interface PlanetRingConfig {
  innerRadius: number;
  outerRadius: number;
  texture: string;
}

interface PlanetVisualConfig {
  id: PlanetId;
  order: string;
  classification: PlanetClassification;
  /** Raio visual comprimido (unidades de cena 3D, fora de escala real). */
  visualRadius: number;
  /** Distância orbital visual ao Sol (unidades de cena 3D, fora de escala real). */
  visualDistance: number;
  /** Velocidade orbital relativa (radianos por segundo em tempo base). */
  orbitalSpeed: number;
  /** Velocidade de rotação própria relativa (negativa para rotação retrógrada). */
  rotationSpeed: number;
  /** Inclinação axial real em graus (NASA Planetary Fact Sheet). */
  axialTiltDeg: number;
  /** Ângulo inicial em radianos para composição equilibrada na abertura. */
  initialAngle: number;
  texture: string;
  cloudsTexture?: string;
  ring?: PlanetRingConfig;
  fallbackColor: string;
}

export interface PlanetData extends PlanetVisualConfig {
  name: string;
  universeSlug: string;
  /** Dados-chave lidos diretamente da fonte única em `lib/universe`. */
  facts: {
    diameter: string;
    dayLength: string;
    yearLength: string;
    distanceFromSun: string;
  };
  /** Primeiros fatos verificados lidos diretamente de `lib/universe` (sem duplicação). */
  curiosities: readonly string[];
}

export const SUN_CONFIG = {
  visualRadius: 1.9,
  texture: "/textures/sun.jpg",
  fallbackColor: "#E5953A",
} as const;

const PLANET_VISUAL_CONFIGS: readonly PlanetVisualConfig[] = [
  {
    id: "mercurio",
    order: "01",
    classification: "Planeta rochoso",
    visualRadius: 0.25,
    visualDistance: 3.35,
    orbitalSpeed: 0.42,
    rotationSpeed: 0.08,
    axialTiltDeg: 0.03,
    initialAngle: 0.85,
    texture: "/textures/mercury.jpg",
    fallbackColor: "#9A9A9A",
  },
  {
    id: "venus",
    order: "02",
    classification: "Planeta rochoso",
    visualRadius: 0.42,
    visualDistance: 4.65,
    orbitalSpeed: 0.3,
    rotationSpeed: -0.05,
    axialTiltDeg: 177.4,
    initialAngle: 2.55,
    texture: "/textures/venus.jpg",
    fallbackColor: "#D6B07B",
  },
  {
    id: "terra",
    order: "03",
    classification: "Planeta rochoso",
    visualRadius: 0.47,
    visualDistance: 6.2,
    orbitalSpeed: 0.22,
    rotationSpeed: 0.35,
    axialTiltDeg: 23.4,
    initialAngle: 4.15,
    texture: "/textures/earth.jpg",
    cloudsTexture: "/textures/earth_clouds.jpg",
    fallbackColor: "#4A86B8",
  },
  {
    id: "marte",
    order: "04",
    classification: "Planeta rochoso",
    visualRadius: 0.34,
    visualDistance: 7.85,
    orbitalSpeed: 0.165,
    rotationSpeed: 0.33,
    axialTiltDeg: 25.2,
    initialAngle: 5.55,
    texture: "/textures/mars.jpg",
    fallbackColor: "#C56B45",
  },
  {
    id: "jupiter",
    order: "05",
    classification: "Gigante gasoso",
    visualRadius: 1.04,
    visualDistance: 10.4,
    orbitalSpeed: 0.092,
    rotationSpeed: 0.65,
    axialTiltDeg: 3.1,
    initialAngle: 1.35,
    texture: "/textures/jupiter.jpg",
    fallbackColor: "#C9A57C",
  },
  {
    id: "saturno",
    order: "06",
    classification: "Gigante gasoso",
    visualRadius: 0.88,
    visualDistance: 13.6,
    orbitalSpeed: 0.064,
    rotationSpeed: 0.58,
    axialTiltDeg: 26.7,
    initialAngle: 3.45,
    texture: "/textures/saturn.jpg",
    ring: {
      innerRadius: 1.18,
      outerRadius: 2.08,
      texture: "/textures/saturn_ring_alpha.png",
    },
    fallbackColor: "#D8C18D",
  },
  {
    id: "urano",
    order: "07",
    classification: "Gigante de gelo",
    visualRadius: 0.6,
    visualDistance: 16.4,
    orbitalSpeed: 0.046,
    rotationSpeed: -0.4,
    axialTiltDeg: 97.8,
    initialAngle: 5.1,
    texture: "/textures/uranus.jpg",
    fallbackColor: "#8CC6CF",
  },
  {
    id: "netuno",
    order: "08",
    classification: "Gigante de gelo",
    visualRadius: 0.58,
    visualDistance: 18.8,
    orbitalSpeed: 0.035,
    rotationSpeed: 0.42,
    axialTiltDeg: 28.3,
    initialAngle: 0.25,
    texture: "/textures/neptune.jpg",
    fallbackColor: "#4D73C9",
  },
] as const;

function readKeyDatum(obj: UniverseObject, key: string): string {
  const found = obj.keyData.find((item) => item.key === key);
  if (!found) return "—";
  return found.unit ? `${found.value} ${found.unit}` : found.value;
}

export const PLANETS: readonly PlanetData[] = PLANET_VISUAL_CONFIGS.map(
  (config) => {
    const entry = getUniverseObjectById(config.id);
    if (!entry) {
      throw new Error(
        `Planeta "${config.id}" não encontrado na base de conhecimento (lib/universe).`
      );
    }

    return {
      ...config,
      name: entry.namePt,
      universeSlug: entry.slug,
      facts: {
        diameter: readKeyDatum(entry, "diameter"),
        dayLength: readKeyDatum(entry, "dayLength"),
        yearLength: readKeyDatum(entry, "yearLength"),
        distanceFromSun: readKeyDatum(entry, "distanceFromSun"),
      },
      curiosities: entry.facts.slice(0, 3).map((fact) => fact.text),
    };
  }
);

export function getPlanetById(id: PlanetId | null): PlanetData | null {
  if (!id) return null;
  return PLANETS.find((planet) => planet.id === id) ?? null;
}
