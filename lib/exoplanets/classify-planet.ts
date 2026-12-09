import type { Exoplanet } from "@/types/nasa";

export type ExoplanetClassId =
  | "rochoso-gelado"
  | "rochoso-temperado"
  | "rochoso-lava"
  | "super-terra"
  | "sub-netuno"
  | "gigante-de-gelo"
  | "gigante-gasoso-frio"
  | "jupiter-quente"
  | "jupiter-ultraquente";

export interface PlanetPalette {
  baseDark: string;
  midTone: string;
  highlight: string;
  accent: string;
  atmosphere: string;
}

export interface PlanetClassification {
  classId: ExoplanetClassId;
  label: string;
  shortDescription: string;
  /** Código numérico passado ao shader GLSL (0 a 8). */
  shaderMode: number;
  /** Semente determinística derivada do nome do planeta. */
  seed: number;
  /** Travamento de maré esperado para órbitas muito próximas da estrela. */
  isTidallyLocked: boolean;
  rotationLabel: string;
  /** Indica se a massa na tabela do Archive é inferida (ex.: M-R relationship ou Msini). */
  massIsEstimated: boolean;
  palette: PlanetPalette;
  starLightHex: string;
  starDiskHex: string;
  starClassLabel: string;
  emissiveStrength: number;
  hazeStrength: number;
  hasPolarCaps: boolean;
}

export type ClassifyPlanetInput = Pick<
  Exoplanet,
  | "name"
  | "radiusEarth"
  | "equilibriumTempK"
  | "orbitalPeriodDays"
  | "semiMajorAxisAu"
  | "starTempK"
  | "starSpectralType"
  | "massProvenance"
>;

/**
 * Hash FNV-1a 32-bit determinístico sobre o nome do exoplaneta.
 * Garante aparência procedural única e idêntica a cada carregamento.
 */
export function hashPlanetNameToSeed(name: string): number {
  const normalized = name.trim().toLowerCase();
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.round(((hash >>> 0) % 100_000) / 10) / 100;
}

/**
 * Cor da iluminação estelar derivada de `st_teff` (mantendo fidelidade de leitura).
 */
export function getHostStarLightHex(starTempK: number | null): string {
  if (starTempK === null || !Number.isFinite(starTempK)) {
    return "#FFFDF7";
  }
  if (starTempK < 3600) return "#FFCCA3"; // Anã vermelha (M)
  if (starTempK < 5100) return "#FFE4BF"; // Anã laranja (K)
  if (starTempK < 6300) return "#FFFBF0"; // Tipo solar (G)
  if (starTempK < 7500) return "#F2F7FF"; // Estrela branco-amarelada (F)
  return "#D4E8FF"; // Estrela quente (A/B)
}

/**
 * Cor saturada para o disco estelar no diagrama de sistema.
 */
export function getHostStarDiskHex(starTempK: number | null): string {
  if (starTempK === null || !Number.isFinite(starTempK)) {
    return "#F6E7C8";
  }
  if (starTempK < 3500) return "#E67B52"; // M
  if (starTempK < 5000) return "#F0AD6B"; // K
  if (starTempK < 6100) return "#F8E5B8"; // G
  if (starTempK < 7500) return "#EDF4FF"; // F
  return "#B8D9FF"; // A/B
}

export function getHostStarClassLabel(
  starTempK: number | null,
  spectralType: string | null
): string {
  if (spectralType && spectralType.trim()) {
    return spectralType.trim();
  }
  if (starTempK === null || !Number.isFinite(starTempK)) {
    return "Tipo não catalogado";
  }
  if (starTempK < 3700) return "Anã vermelha (tipo M)";
  if (starTempK < 5200) return "Anã laranja (tipo K)";
  if (starTempK < 6000) return "Tipo solar (tipo G)";
  if (starTempK < 7500) return "Estrela tipo F";
  return "Estrela quente (tipo A/B)";
}

/**
 * Critério didático de rotação síncrona (travamento de maré):
 * planetas muito próximos da estrela tendem a manter sempre a mesma face voltada para ela.
 */
export function isPlanetTidallyLocked(
  input: Pick<
    ClassifyPlanetInput,
    "orbitalPeriodDays" | "semiMajorAxisAu" | "starTempK"
  >
): boolean {
  const { orbitalPeriodDays, semiMajorAxisAu, starTempK } = input;
  if (orbitalPeriodDays !== null && orbitalPeriodDays <= 25) {
    return true;
  }
  if (semiMajorAxisAu !== null && semiMajorAxisAu <= 0.12) {
    return true;
  }
  if (
    starTempK !== null &&
    starTempK < 3900 &&
    orbitalPeriodDays !== null &&
    orbitalPeriodDays <= 45
  ) {
    return true;
  }
  return false;
}

/**
 * Determina se a massa registrada no NASA Exoplanet Archive é estimada/inferida
 * (ex.: relação massa-raio ou massa mínima M·sin(i)) em vez de massa medida diretamente.
 */
export function isMassEstimated(massProvenance: string | null): boolean {
  if (!massProvenance) return true;
  const lower = massProvenance.trim().toLowerCase();
  if (lower === "mass") return false;
  return (
    lower.includes("m-r") ||
    lower.includes("relationship") ||
    lower.includes("msini") ||
    lower.includes("sin(i)") ||
    lower.includes("est")
  );
}

/**
 * Classificação física pura em 9 classes visuais distintas a partir de raio,
 * temperatura de equilíbrio, período orbital e estrela hospedeira.
 */
export function classifyPlanet(
  planet: ClassifyPlanetInput
): PlanetClassification {
  const r = planet.radiusEarth;
  const t = planet.equilibriumTempK;
  const seed = hashPlanetNameToSeed(planet.name);
  const tidallyLocked = isPlanetTidallyLocked(planet);
  const starLightHex = getHostStarLightHex(planet.starTempK);
  const starDiskHex = getHostStarDiskHex(planet.starTempK);
  const starClassLabel = getHostStarClassLabel(
    planet.starTempK,
    planet.starSpectralType
  );
  const massEstimated = isMassEstimated(planet.massProvenance);
  const rotationLabel = tidallyLocked
    ? "Rotação síncrona provável (hemisfério diurno fixo)"
    : "Rotação lenta (ciclo dia/noite)";

  // 1. Gigantes gasosos (> 6,2 R⊕)
  if (r > 6.2) {
    if (t >= 2000) {
      return {
        classId: "jupiter-ultraquente",
        label: "Júpiter ultraquente",
        shortDescription:
          "Gigante gasoso sob irradiação extrema, com atmosfera escura e ponto quente incandescente voltado à estrela.",
        shaderMode: 8,
        seed,
        isTidallyLocked: tidallyLocked,
        rotationLabel,
        massIsEstimated: massEstimated,
        palette: {
          baseDark: "#1D1318",
          midTone: "#5B2620",
          highlight: "#E66B2E",
          accent: "#FFD188",
          atmosphere: "#F08C43",
        },
        starLightHex,
        starDiskHex,
        starClassLabel,
        emissiveStrength: 0.65,
        hazeStrength: 0.42,
        hasPolarCaps: false,
      };
    }

    if (t >= 900) {
      // Variação determinística entre Júpiteres quentes azul-silicato (ex.: HD 189733 b)
      // e tons cobre/âmbar nebulosos, sempre estável pelo hash do nome
      const isCobaltVariant =
        planet.name.toLowerCase().includes("189733") ||
        Math.floor(seed) % 3 === 0;
      return {
        classId: "jupiter-quente",
        label: "Júpiter quente",
        shortDescription:
          "Gigante gasoso em órbita muito curta, com ventos equatoriais intensos e bandas atmosféricas turbulentas.",
        shaderMode: 7,
        seed,
        isTidallyLocked: tidallyLocked,
        rotationLabel,
        massIsEstimated: massEstimated,
        palette: isCobaltVariant
          ? {
              baseDark: "#1A355E",
              midTone: "#3B6EA8",
              highlight: "#9CC5EC",
              accent: "#D9EBFA",
              atmosphere: "#6FA8E8",
            }
          : {
              baseDark: "#4B2A20",
              midTone: "#9C5A38",
              highlight: "#E2A972",
              accent: "#F5D2A6",
              atmosphere: "#E09752",
            },
        starLightHex,
        starDiskHex,
        starClassLabel,
        emissiveStrength: 0.14,
        hazeStrength: 0.46,
        hasPolarCaps: false,
      };
    }

    return {
      classId: "gigante-gasoso-frio",
      label: "Gigante gasoso frio",
      shortDescription:
        "Gigante gasoso distante ou moderadamente irradiado, com faixas zonais de nuvens e tempestades anticiclônicas.",
      shaderMode: 6,
      seed,
      isTidallyLocked: tidallyLocked,
      rotationLabel,
      massIsEstimated: massEstimated,
      palette: {
        baseDark: "#4A3D34",
        midTone: "#9A7E64",
        highlight: "#DFCEB6",
        accent: "#7D95AB",
        atmosphere: "#B8C7D6",
      },
      starLightHex,
      starDiskHex,
      starClassLabel,
      emissiveStrength: 0,
      hazeStrength: 0.28,
      hasPolarCaps: false,
    };
  }

  // 2. Gigante de gelo (3,5 < R ≤ 6,2 R⊕)
  if (r > 3.5) {
    const isWarmIceGiant = t >= 450;
    return {
      classId: "gigante-de-gelo",
      label: "Gigante de gelo",
      shortDescription: isWarmIceGiant
        ? "Planeta de porte netuniano fortemente aquecido, com manto de voláteis e atmosfera densa de hidrogênio e hélio."
        : "Planeta de porte netuniano rico em voláteis (água, amônia e metano), com bandas suaves em tons ciano e azul.",
      shaderMode: 5,
      seed,
      isTidallyLocked: tidallyLocked,
      rotationLabel,
      massIsEstimated: massEstimated,
      palette: isWarmIceGiant
        ? {
            baseDark: "#294664",
            midTone: "#4D80A3",
            highlight: "#9FD1E6",
            accent: "#DCEEF7",
            atmosphere: "#78B8DC",
          }
        : {
            baseDark: "#1E4B6E",
            midTone: "#4188B2",
            highlight: "#9ADAF2",
            accent: "#DDF4FC",
            atmosphere: "#6FC2EA",
          },
      starLightHex,
      starDiskHex,
      starClassLabel,
      emissiveStrength: 0,
      hazeStrength: 0.45,
      hasPolarCaps: false,
    };
  }

  // 3. Sub-Netuno / mini-Netuno (2,15 < R ≤ 3,5 R⊕)
  if (r > 2.15) {
    const isWarmSubNeptune = t >= 420;
    return {
      classId: "sub-netuno",
      label: "Sub-Netuno / mini-Netuno",
      shortDescription:
        "Mundo intermediário sem análogo no Sistema Solar, envolto por atmosfera espessa e camada persistente de névoa.",
      shaderMode: 4,
      seed,
      isTidallyLocked: tidallyLocked,
      rotationLabel,
      massIsEstimated: massEstimated,
      palette: isWarmSubNeptune
        ? {
            baseDark: "#3F4961",
            midTone: "#7A89A3",
            highlight: "#C7D2E2",
            accent: "#E3C59F",
            atmosphere: "#A7B8D4",
          }
        : {
            baseDark: "#24495E",
            midTone: "#52899E",
            highlight: "#A9D3DF",
            accent: "#D7ECEF",
            atmosphere: "#85C2D6",
          },
      starLightHex,
      starDiskHex,
      starClassLabel,
      emissiveStrength: 0,
      hazeStrength: 0.62,
      hasPolarCaps: false,
    };
  }

  // 4. Rochoso quente / lava (R ≤ 2,15 e T ≥ 900 K, ou terrestre R ≤ 1,55 e T > 340 K)
  if (t >= 900 || (r <= 1.55 && t > 340)) {
    const isMolten = t >= 900;
    return {
      classId: "rochoso-lava",
      label: isMolten ? "Rochoso quente / lava" : "Rochoso quente",
      shortDescription: isMolten
        ? "Mundo rochoso sob calor extremo, com crosta basáltica escura e possíveis regiões de silicato fundido."
        : "Mundo rochoso acima do regime temperado, com superfície árida e alta irradiação estelar.",
      shaderMode: 2,
      seed,
      isTidallyLocked: tidallyLocked,
      rotationLabel,
      massIsEstimated: massEstimated,
      palette: isMolten
        ? {
            baseDark: "#24191A",
            midTone: "#5B2B1E",
            highlight: "#F27D2E",
            accent: "#FFD17A",
            atmosphere: "#EB8B38",
          }
        : {
            baseDark: "#4B3022",
            midTone: "#915B3B",
            highlight: "#D4A374",
            accent: "#E8C79E",
            atmosphere: "#D89A5B",
          },
      starLightHex,
      starDiskHex,
      starClassLabel,
      emissiveStrength: isMolten ? 0.72 : 0.08,
      hazeStrength: 0.25,
      hasPolarCaps: false,
    };
  }

  // 5. Super-Terra (1,55 < R ≤ 2,15 R⊕ e T < 900 K)
  if (r > 1.55) {
    const isColdSuperEarth = t < 215;
    const isWarmSuperEarth = t > 340;
    return {
      classId: "super-terra",
      label: "Super-Terra",
      shortDescription:
        "Planeta mais massivo e maior que a Terra, possivelmente rochoso com atmosfera densa e gravidade superficial elevada.",
      shaderMode: 3,
      seed,
      isTidallyLocked: tidallyLocked,
      rotationLabel,
      massIsEstimated: massEstimated,
      palette: isColdSuperEarth
        ? {
            baseDark: "#2C4359",
            midTone: "#6384A1",
            highlight: "#C9DFEE",
            accent: "#E6F1F8",
            atmosphere: "#8CB9DC",
          }
        : isWarmSuperEarth
          ? {
              baseDark: "#4F3728",
              midTone: "#966948",
              highlight: "#D6B083",
              accent: "#E8D5B7",
              atmosphere: "#CFA173",
            }
          : {
              baseDark: "#1D4A6B",
              midTone: "#457B6E",
              highlight: "#B3A882",
              accent: "#DCE7EE",
              atmosphere: "#7BB5DC",
            },
      starLightHex,
      starDiskHex,
      starClassLabel,
      emissiveStrength: 0,
      hazeStrength: 0.4,
      hasPolarCaps: !isWarmSuperEarth,
    };
  }

  // 6. Rochoso temperado (R ≤ 1,55 R⊕ e 215 ≤ T ≤ 340 K)
  if (t >= 215) {
    return {
      classId: "rochoso-temperado",
      label: "Rochoso temperado",
      shortDescription:
        "Planeta de porte terrestre em faixa térmica compatível com água líquida superficial, dependendo da atmosfera.",
      shaderMode: 1,
      seed,
      isTidallyLocked: tidallyLocked,
      rotationLabel,
      massIsEstimated: massEstimated,
      palette: {
        baseDark: "#1B4E7D",
        midTone: "#3B7E6B",
        highlight: "#A99D73",
        accent: "#E4EEF5",
        atmosphere: "#78B8EB",
      },
      starLightHex,
      starDiskHex,
      starClassLabel,
      emissiveStrength: 0,
      hazeStrength: 0.34,
      hasPolarCaps: true,
    };
  }

  // 7. Rochoso frio / gelado (R ≤ 1,55 R⊕ e T < 215 K)
  return {
    classId: "rochoso-gelado",
    label: "Rochoso frio / gelado",
    shortDescription:
      "Mundo rochoso de baixa temperatura de equilíbrio, dominado por crosta congelada, geleiras e terreno fraturado.",
    shaderMode: 0,
    seed,
    isTidallyLocked: tidallyLocked,
    rotationLabel,
    massIsEstimated: massEstimated,
    palette: {
      baseDark: "#385069",
      midTone: "#7A9BB8",
      highlight: "#D8E8F5",
      accent: "#F2F8FC",
      atmosphere: "#9AC4E8",
    },
    starLightHex,
    starDiskHex,
    starClassLabel,
    emissiveStrength: 0,
    hazeStrength: 0.24,
    hasPolarCaps: true,
  };
}
