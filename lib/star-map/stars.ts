import { getHostStarDiskHex } from "@/lib/exoplanets/classify-planet";
import { getExoplanetsCatalog } from "@/lib/nasa/services";
import { convertStarPosition } from "@/lib/star-map/coordinates";
import type { Exoplanet } from "@/types/nasa";

export type StarSpectralGroup = "M" | "K" | "G" | "F" | "AB" | "Outro";

export interface StarPlanetBrief {
  name: string;
  slug: string;
  radiusEarth: number;
  equilibriumTempK: number;
  orbitalPeriodDays: number | null;
}

export interface HostStarNode {
  id: string;
  name: string;
  spectralType: string | null;
  spectralGroup: StarSpectralGroup;
  starTempK: number | null;
  starRadiusSolar: number | null;
  ra: number;
  dec: number;
  distanceParsecs: number;
  distanceLightYears: number;
  /** Coordenadas cartesianas na cena Three.js (em anos-luz, Sol na origem). */
  x: number;
  y: number;
  z: number;
  colorHex: string;
  planetCount: number;
  planets: StarPlanetBrief[];
}

export interface StarNeighborhoodDataset {
  stars: HostStarNode[];
  totalCatalogExoplanets: number;
  mappedExoplanets: number;
  fetchedAtIso: string;
}

export function classifySpectralGroup(
  spectralType: string | null,
  starTempK: number | null
): StarSpectralGroup {
  const first = spectralType?.trim().toUpperCase().charAt(0);
  if (first === "M") return "M";
  if (first === "K") return "K";
  if (first === "G") return "G";
  if (first === "F") return "F";
  if (first === "A" || first === "B" || first === "O") return "AB";

  if (starTempK !== null && Number.isFinite(starTempK)) {
    if (starTempK < 3700) return "M";
    if (starTempK < 5200) return "K";
    if (starTempK < 6000) return "G";
    if (starTempK < 7500) return "F";
    return "AB";
  }

  return "Outro";
}

export function aggregateHostStars(catalog: readonly Exoplanet[]): {
  stars: HostStarNode[];
  mappedExoplanets: number;
} {
  const byStar = new Map<
    string,
    {
      rep: Exoplanet;
      planets: StarPlanetBrief[];
    }
  >();

  let mappedExoplanets = 0;

  for (const planet of catalog) {
    if (
      planet.ra === null ||
      planet.dec === null ||
      planet.distanceParsecs === null ||
      planet.distanceParsecs <= 0
    ) {
      continue;
    }

    mappedExoplanets += 1;
    const key = planet.hostStar.toLowerCase();
    const existing = byStar.get(key);

    const brief: StarPlanetBrief = {
      name: planet.name,
      slug: planet.slug,
      radiusEarth: planet.radiusEarth,
      equilibriumTempK: planet.equilibriumTempK,
      orbitalPeriodDays: planet.orbitalPeriodDays,
    };

    if (!existing) {
      byStar.set(key, { rep: planet, planets: [brief] });
    } else {
      existing.planets.push(brief);
    }
  }

  const stars: HostStarNode[] = [];

  for (const [key, group] of byStar) {
    const rep = group.rep;
    if (rep.ra === null || rep.dec === null || rep.distanceParsecs === null) {
      continue;
    }

    const pos = convertStarPosition({
      raDeg: rep.ra,
      decDeg: rep.dec,
      distanceParsecs: rep.distanceParsecs,
    });

    group.planets.sort((a, b) => {
      const pa = a.orbitalPeriodDays ?? Number.POSITIVE_INFINITY;
      const pb = b.orbitalPeriodDays ?? Number.POSITIVE_INFINITY;
      if (pa !== pb) return pa - pb;
      return a.name.localeCompare(b.name);
    });

    stars.push({
      id: key,
      name: rep.hostStar,
      spectralType: rep.starSpectralType,
      spectralGroup: classifySpectralGroup(rep.starSpectralType, rep.starTempK),
      starTempK: rep.starTempK,
      starRadiusSolar: rep.starRadiusSolar,
      ra: rep.ra,
      dec: rep.dec,
      distanceParsecs: rep.distanceParsecs,
      distanceLightYears: Math.round(pos.distanceLightYears * 10) / 10,
      x: Math.round(pos.sceneLy.x * 100) / 100,
      y: Math.round(pos.sceneLy.y * 100) / 100,
      z: Math.round(pos.sceneLy.z * 100) / 100,
      colorHex: getHostStarDiskHex(rep.starTempK),
      planetCount: Math.max(rep.systemPlanetCount ?? 0, group.planets.length),
      planets: group.planets,
    });
  }

  stars.sort((a, b) => a.distanceLightYears - b.distanceLightYears);
  return { stars, mappedExoplanets };
}

export async function getStarNeighborhoodDataset(): Promise<StarNeighborhoodDataset> {
  const catalog = await getExoplanetsCatalog();
  const { stars, mappedExoplanets } = aggregateHostStars(catalog);
  return {
    stars,
    totalCatalogExoplanets: catalog.length,
    mappedExoplanets,
    fetchedAtIso: new Date().toISOString(),
  };
}
