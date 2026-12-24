export interface CodexCountsInput {
  xp: number;
  starsCount: number;
  toysCount: number;
  conqueredPlanetsCount: number;
  classifiedCount: number;
  enigmasCount: number;
  minigamesCount: number;
  photosCount: number;
  easterEggsCount?: number;
}

export interface CodexCategoryRow {
  id: string;
  label: string;
  done: number;
  total: number;
  pct: number;
}

export interface MissionBadgeSpec {
  id: string;
  title: string;
  criteria: string;
  unlocked: boolean;
  motif: "star" | "shield" | "orbit" | "moon" | "radio" | "camera";
}

export interface SuitUnlockSpec {
  id: "classic" | "apollo-gold" | "europa-cyan" | "mars-coral";
  label: string;
  requiredXp: number;
  unlocked: boolean;
  accentTokenClass: string;
}

export const CODEX_TOTALS = {
  stars: 10,
  toys: 15,
  conqueredPlanets: 13,
  classified: 30,
  enigmas: 5,
  minigames: 10,
  photos: 12,
  easterEggs: 20,
} as const;

export const SUIT_UNLOCK_CATALOG: readonly Omit<SuitUnlockSpec, "unlocked">[] =
  [
    {
      id: "classic",
      label: "Clássico NASA",
      requiredXp: 0,
      accentTokenClass: "bg-cosmos-cream text-cosmos-ink",
    },
    {
      id: "apollo-gold",
      label: "Ouro Apollo",
      requiredXp: 150,
      accentTokenClass: "bg-cosmos-gold text-cosmos-ink",
    },
    {
      id: "europa-cyan",
      label: "Ciano Europa",
      requiredXp: 350,
      accentTokenClass: "bg-cosmos-cold text-cosmos-ink",
    },
    {
      id: "mars-coral",
      label: "Coral Marte",
      requiredXp: 600,
      accentTokenClass: "bg-cosmos-ignition text-cosmos-ink",
    },
  ];

export function getCodexRank(xp: number): string {
  if (xp >= 1000) return "Astrônomo-Chefe";
  if (xp >= 600) return "Comandante";
  if (xp >= 350) return "Navegador Estelar";
  if (xp >= 150) return "Piloto Orbital";
  return "Cadete";
}

function clampCount(val: number, max: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(max, Math.round(val)));
}

export function computeCodexSummary(input: CodexCountsInput) {
  const stars = clampCount(input.starsCount, CODEX_TOTALS.stars);
  const toys = clampCount(input.toysCount, CODEX_TOTALS.toys);
  const planets = clampCount(
    input.conqueredPlanetsCount,
    CODEX_TOTALS.conqueredPlanets
  );
  const classified = clampCount(input.classifiedCount, CODEX_TOTALS.classified);
  const enigmas = clampCount(input.enigmasCount, CODEX_TOTALS.enigmas);
  const minigames = clampCount(input.minigamesCount, CODEX_TOTALS.minigames);
  const photos = clampCount(input.photosCount, CODEX_TOTALS.photos);
  const easterEggs = clampCount(
    input.easterEggsCount ?? 0,
    CODEX_TOTALS.easterEggs
  );

  const categories: CodexCategoryRow[] = [
    {
      id: "stars",
      label: "Estrelas coletadas",
      done: stars,
      total: CODEX_TOTALS.stars,
      pct: Math.round((stars / CODEX_TOTALS.stars) * 100),
    },
    {
      id: "toys",
      label: "Experimentos & segredos",
      done: toys,
      total: CODEX_TOTALS.toys,
      pct: Math.round((toys / CODEX_TOTALS.toys) * 100),
    },
    {
      id: "planets",
      label: "Mundos conquistados",
      done: planets,
      total: CODEX_TOTALS.conqueredPlanets,
      pct: Math.round((planets / CODEX_TOTALS.conqueredPlanets) * 100),
    },
    {
      id: "classified",
      label: "Arquivos Classificados",
      done: classified,
      total: CODEX_TOTALS.classified,
      pct: Math.round((classified / CODEX_TOTALS.classified) * 100),
    },
    {
      id: "enigmas",
      label: "Enigmas alienígenas",
      done: enigmas,
      total: CODEX_TOTALS.enigmas,
      pct: Math.round((enigmas / CODEX_TOTALS.enigmas) * 100),
    },
    {
      id: "minigames",
      label: "Mini-jogos concluídos",
      done: minigames,
      total: CODEX_TOTALS.minigames,
      pct: Math.round((minigames / CODEX_TOTALS.minigames) * 100),
    },
    {
      id: "photos",
      label: "Fotos do telescópio",
      done: photos,
      total: CODEX_TOTALS.photos,
      pct: Math.round((photos / CODEX_TOTALS.photos) * 100),
    },
    {
      id: "easter-eggs",
      label: "Easter eggs descobertos",
      done: easterEggs,
      total: CODEX_TOTALS.easterEggs,
      pct: Math.round((easterEggs / CODEX_TOTALS.easterEggs) * 100),
    },
  ];

  const totalDone = categories.reduce((acc, c) => acc + c.done, 0);
  const totalItems = categories.reduce((acc, c) => acc + c.total, 0);
  const overallPct = Math.round((totalDone / totalItems) * 100);

  const badges: MissionBadgeSpec[] = [
    {
      id: "first-light",
      title: "Primeira Luz",
      criteria: "Coletar ao menos 3 estrelas ou 100 XP",
      unlocked: stars >= 3 || input.xp >= 100,
      motif: "star",
    },
    {
      id: "detective",
      title: "Detetive Científico",
      criteria: "Analisar 5 Arquivos Classificados",
      unlocked: classified >= 5,
      motif: "shield",
    },
    {
      id: "pilot",
      title: "Piloto de Missão",
      criteria: "Concluir 2 mini-jogos espaciais",
      unlocked: minigames >= 2,
      motif: "moon",
    },
    {
      id: "explorer",
      title: "Explorador de Mundos",
      criteria: "Conquistar 1 planeta ou testar 5 experimentos",
      unlocked: planets >= 1 || toys >= 5,
      motif: "orbit",
    },
    {
      id: "signal-hunter",
      title: "Escuta Cósmica",
      criteria: "Resolver 2 enigmas ou sintonizar o Rádio",
      unlocked: enigmas >= 2,
      motif: "radio",
    },
    {
      id: "astro-photo",
      title: "Astrofotógrafo",
      criteria: "Salvar 1 foto no Álbum do Telescópio",
      unlocked: photos >= 1,
      motif: "camera",
    },
    {
      id: "secret-hunter",
      title: "Caçador de Segredos",
      criteria: "Descobrir 5 easter eggs na nave",
      unlocked: easterEggs >= 5,
      motif: "star",
    },
  ];

  const suits: SuitUnlockSpec[] = SUIT_UNLOCK_CATALOG.map((s) => ({
    ...s,
    unlocked: input.xp >= s.requiredXp,
  }));

  return {
    overallPct,
    totalDone,
    totalItems,
    rank: getCodexRank(input.xp),
    categories,
    badges,
    suits,
  };
}
