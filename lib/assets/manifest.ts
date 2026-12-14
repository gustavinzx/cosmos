import { z } from "zod";

/**
 * Manifesto tipado e validado por Zod de todos os modelos 3D e texturas do Cosmos.
 * Regra inegociável: apenas licenças livres compatíveis (CC0, CC BY 4.0 ou NASA Public Domain)
 * são aceitas no build via `lib/assets/manifest.test.ts`.
 */

export const ALLOWED_ASSET_LICENSES = [
  "CC0",
  "CC BY 4.0",
  "NASA Public Domain",
] as const;

export type AllowedAssetLicense = (typeof ALLOWED_ASSET_LICENSES)[number];

export const ASSET_BUDGET_KB = {
  planeta: 2048,
  lua: 2048,
  missao: 3072,
  nave: 3072,
  textura: 1024,
} as const;

export const AssetManifestEntrySchema = z
  .object({
    id: z.string().min(2),
    arquivo: z.string().min(4),
    fonte: z.string().min(3),
    autor: z.string().min(2),
    url: z.string().url().startsWith("https://"),
    licenca: z.enum(ALLOWED_ASSET_LICENSES),
    credito: z.string().min(4),
    rotulo: z.enum(["ilustração", "modelo oficial"]),
    categoria: z.enum(["planeta", "lua", "missao", "nave", "textura"]),
    pesoKB: z.number().positive(),
    status: z.enum(["ativo", "aguardando-download"]),
  })
  .superRefine((entry, ctx) => {
    const maxKb = ASSET_BUDGET_KB[entry.categoria];
    if (entry.pesoKB > maxKb) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pesoKB"],
        message: `Asset "${entry.id}" excede o limite de ${maxKb} KB para categoria "${entry.categoria}" (${entry.pesoKB} KB).`,
      });
    }
  });

export type AssetManifestEntry = z.infer<typeof AssetManifestEntrySchema>;

/**
 * Assets atualmente ativos no projeto (modelos locais + modelos oficiais NASA 3D + texturas CC BY 4.0).
 */
export const ASSET_MANIFEST: readonly AssetManifestEntry[] = [
  // Modelos locais em public/models/ (NASA Science 3D Resources)
  {
    id: "nasa-astronaut",
    arquivo: "/models/nasa-astronaut.glb",
    fonte: "NASA Science 3D Resources",
    autor: "DigitalSpace Corporation / NASA",
    url: "https://science.nasa.gov/3d-resources/astronaut/",
    licenca: "NASA Public Domain",
    credito: "DigitalSpace Corporation / NASA Science 3D Resources",
    rotulo: "modelo oficial",
    categoria: "nave",
    pesoKB: 745,
    status: "ativo",
  },
  {
    id: "nasa-iss",
    arquivo: "/models/nasa-iss.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / Michael D. Carbajal",
    url: "https://science.nasa.gov/3d-resources/international-space-station-iss-b/",
    licenca: "NASA Public Domain",
    credito: "NASA / Michael D. Carbajal (NASA 3D Resources)",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 466,
    status: "ativo",
  },
  {
    id: "nasa-saturn-v",
    arquivo: "/models/nasa-saturn-v.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / Michael D. Carbajal",
    url: "https://science.nasa.gov/3d-resources/saturn-v/",
    licenca: "NASA Public Domain",
    credito: "NASA / Michael D. Carbajal (NASA 3D Resources)",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 905,
    status: "ativo",
  },

  // Missões oficiais NASA Science 3D Resources (carregadas sob demanda no Hangar)
  {
    id: "missao-parker-solar-probe",
    arquivo:
      "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / Matthew J. Garcia",
    url: "https://science.nasa.gov/3d-resources/parker-solar-probe/",
    licenca: "NASA Public Domain",
    credito: "NASA/Matthew J. Garcia",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 433,
    status: "ativo",
  },
  {
    id: "missao-apollo-lunar-module",
    arquivo:
      "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/apollo-lunar-module/Apollo%20Lunar%20Module.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / Michael D. Carbajal",
    url: "https://science.nasa.gov/3d-resources/apollo-lunar-module/",
    licenca: "NASA Public Domain",
    credito: "NASA/Michael D. Carbajal",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 700,
    status: "ativo",
  },
  {
    id: "missao-ingenuity",
    arquivo:
      "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/ingenuity-mars-helicopter/Ingenuity%20Mars%20Helicopter.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / Brian E. Kumanchik",
    url: "https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/",
    licenca: "NASA Public Domain",
    credito: "NASA/Brian E. Kumanchik",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 1972,
    status: "ativo",
  },
  {
    id: "missao-galileo",
    arquivo:
      "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/galileo/Galileo.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / JPL / Solar System Simulator",
    url: "https://science.nasa.gov/3d-resources/galileo/",
    licenca: "NASA Public Domain",
    credito: "NASA/JPL/Solar System Simulator",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 243,
    status: "ativo",
  },
  {
    id: "missao-pioneer-10",
    arquivo:
      "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/pioneer/Pioneer.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / JPL / Eyes on the Solar System",
    url: "https://science.nasa.gov/3d-resources/pioneer/",
    licenca: "NASA Public Domain",
    credito: "NASA/JPL/Eyes on the Solar System",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 2002,
    status: "ativo",
  },
  {
    id: "missao-spitzer",
    arquivo:
      "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/spitzer-space-telescope/Spitzer%20Space%20Telescope.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / Janice C. Lee; Robert L. Hurt",
    url: "https://science.nasa.gov/3d-resources/spitzer-space-telescope/",
    licenca: "NASA Public Domain",
    credito: "NASA/Janice C. Lee; NASA/Robert L. Hurt",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 246,
    status: "ativo",
  },
  {
    id: "missao-chandra",
    arquivo:
      "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/chandra-x-ray-observatory/Chandra%20X-ray%20Observatory.glb",
    fonte: "NASA Science 3D Resources",
    autor: "NASA / Brian E. Kumanchik",
    url: "https://science.nasa.gov/3d-resources/chandra-x-ray-observatory/",
    licenca: "NASA Public Domain",
    credito: "NASA/Brian E. Kumanchik",
    rotulo: "modelo oficial",
    categoria: "missao",
    pesoKB: 975,
    status: "ativo",
  },

  // Texturas Solar System Scope (CC BY 4.0) usadas como shader/fallback planetário
  {
    id: "tex-sun",
    arquivo: "/textures/sun.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 278,
    status: "ativo",
  },
  {
    id: "tex-mercury",
    arquivo: "/textures/mercury.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 92,
    status: "ativo",
  },
  {
    id: "tex-venus",
    arquivo: "/textures/venus.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 90,
    status: "ativo",
  },
  {
    id: "tex-earth",
    arquivo: "/textures/earth.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 180,
    status: "ativo",
  },
  {
    id: "tex-earth-clouds",
    arquivo: "/textures/earth_clouds.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 501,
    status: "ativo",
  },
  {
    id: "tex-mars",
    arquivo: "/textures/mars.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 72,
    status: "ativo",
  },
  {
    id: "tex-jupiter",
    arquivo: "/textures/jupiter.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 186,
    status: "ativo",
  },
  {
    id: "tex-saturn",
    arquivo: "/textures/saturn.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 85,
    status: "ativo",
  },
  {
    id: "tex-saturn-ring",
    arquivo: "/textures/saturn_ring_alpha.png",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 12,
    status: "ativo",
  },
  {
    id: "tex-uranus",
    arquivo: "/textures/uranus.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 14,
    status: "ativo",
  },
  {
    id: "tex-neptune",
    arquivo: "/textures/neptune.jpg",
    fonte: "Solar System Scope / NASA",
    autor: "Solar System Scope (INOVE)",
    url: "https://www.solarsystemscope.com/textures/",
    licenca: "CC BY 4.0",
    credito: "Solar System Scope (CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "textura",
    pesoKB: 18,
    status: "ativo",
  },
] as const;

/**
 * Candidatos aprovados da coleção Sketchfab (`baxterbaxter/planets`) aguardando download manual
 * em `assets-brutos/` e processamento via `npm run assets:optimize`.
 */
export const SKETCHFAB_APPROVED_CANDIDATES: readonly AssetManifestEntry[] = [
  {
    id: "sf-sol",
    arquivo: "/models/sol.glb",
    fonte: "Sketchfab · Planets Collection",
    autor: "SebastianSosnowski",
    url: "https://sketchfab.com/3d-models/sun-9ef1c68fbb944147bcfcc891d3912645",
    licenca: "CC BY 4.0",
    credito: "Sun por SebastianSosnowski (Sketchfab, CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "planeta",
    pesoKB: 1500,
    status: "aguardando-download",
  },
  {
    id: "sf-mercurio",
    arquivo: "/models/mercurio.glb",
    fonte: "Sketchfab · Planets Collection",
    autor: "Mieke Roth",
    url: "https://sketchfab.com/3d-models/mercury-0930a4f0405243f6a9f93a4da79c66b6",
    licenca: "CC BY 4.0",
    credito: "Mercury por Mieke Roth (Sketchfab, CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "planeta",
    pesoKB: 1200,
    status: "aguardando-download",
  },
  {
    id: "sf-marte",
    arquivo: "/models/marte.glb",
    fonte: "Sketchfab · Planets Collection",
    autor: "Thomas Flynn",
    url: "https://sketchfab.com/3d-models/planet-mars-nasa-mars-landing-2021-f735027736264c41b980193ee0aaf651",
    licenca: "CC0",
    credito:
      "Planet Mars - NASA Mars Landing 2021 por Thomas Flynn (Sketchfab, CC0)",
    rotulo: "ilustração",
    categoria: "planeta",
    pesoKB: 1400,
    status: "aguardando-download",
  },
  {
    id: "sf-jupiter",
    arquivo: "/models/jupiter.glb",
    fonte: "Sketchfab · Planets Collection",
    autor: "Akshat",
    url: "https://sketchfab.com/3d-models/jupiter-d252c96ae3de48d7968b1206522ba9f5",
    licenca: "CC BY 4.0",
    credito: "Jupiter por Akshat (Sketchfab, CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "planeta",
    pesoKB: 1600,
    status: "aguardando-download",
  },
  {
    id: "sf-saturno",
    arquivo: "/models/saturno.glb",
    fonte: "Sketchfab · Planets Collection",
    autor: "SebastianSosnowski",
    url: "https://sketchfab.com/3d-models/saturn-planet-9ab1eb3bb97f4e4a9305c0aae2d280a6",
    licenca: "CC BY 4.0",
    credito: "Saturn (planet) por SebastianSosnowski (Sketchfab, CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "planeta",
    pesoKB: 1800,
    status: "aguardando-download",
  },
  {
    id: "sf-urano",
    arquivo: "/models/urano.glb",
    fonte: "Sketchfab · Planets Collection",
    autor: "SebastianSosnowski",
    url: "https://sketchfab.com/3d-models/uranus-c71db869b65945879eaa653307c3a329",
    licenca: "CC BY 4.0",
    credito: "Uranus por SebastianSosnowski (Sketchfab, CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "planeta",
    pesoKB: 1400,
    status: "aguardando-download",
  },
  {
    id: "sf-netuno",
    arquivo: "/models/netuno.glb",
    fonte: "Sketchfab · Planets Collection",
    autor: "SebastianSosnowski",
    url: "https://sketchfab.com/3d-models/neptune-v2-786dd3c5c00e4f6dba6b74ac35ff486a",
    licenca: "CC BY 4.0",
    credito: "Neptune (v2) por SebastianSosnowski (Sketchfab, CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "planeta",
    pesoKB: 1500,
    status: "aguardando-download",
  },
  {
    id: "sf-lua",
    arquivo: "/models/lua.glb",
    fonte: "Sketchfab · Planets Collection",
    autor: "SebastianSosnowski",
    url: "https://sketchfab.com/3d-models/the-moon-9916fcec59f04b07b3e8d7f077dc3ded",
    licenca: "CC BY 4.0",
    credito: "The Moon por SebastianSosnowski (Sketchfab, CC BY 4.0)",
    rotulo: "ilustração",
    categoria: "lua",
    pesoKB: 1300,
    status: "aguardando-download",
  },
] as const;

export function validateAssetManifest(
  entries: readonly unknown[]
): AssetManifestEntry[] {
  const seenIds = new Set<string>();
  const validated: AssetManifestEntry[] = [];

  for (const raw of entries) {
    const parsed = AssetManifestEntrySchema.parse(raw);
    if (seenIds.has(parsed.id)) {
      throw new Error(`ID duplicado no manifesto de assets: "${parsed.id}"`);
    }
    seenIds.add(parsed.id);
    validated.push(parsed);
  }

  return validated;
}
