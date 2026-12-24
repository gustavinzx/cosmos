import {
  CLASSIFIED_CLASS_META,
  CLASSIFIED_FILES,
  type ClassifiedVerdictClass,
} from "../culture/classified-files.ts";
import { CONSTELLATIONS } from "../solar/constellations.ts";

// ============================================================
// 1. ORDENE OS PLANETAS (do mais próximo ao mais distante do Sol)
// ============================================================
export interface PlanetOrderItem {
  id: string;
  namePt: string;
  distanceAu: number;
  clue: string;
}

export const PLANET_ORDER_CORRECT: readonly PlanetOrderItem[] = [
  {
    id: "mercurio",
    namePt: "Mercúrio",
    distanceAu: 0.39,
    clue: "Rochoso, ano de 88 dias",
  },
  {
    id: "venus",
    namePt: "Vênus",
    distanceAu: 0.72,
    clue: "Efeito estufa extremo",
  },
  { id: "terra", namePt: "Terra", distanceAu: 1.0, clue: "Define 1 UA" },
  { id: "marte", namePt: "Marte", distanceAu: 1.52, clue: "Planeta vermelho" },
  { id: "jupiter", namePt: "Júpiter", distanceAu: 5.2, clue: "Maior planeta" },
  {
    id: "saturno",
    namePt: "Saturno",
    distanceAu: 9.58,
    clue: "Anéis extensos",
  },
  {
    id: "urano",
    namePt: "Urano",
    distanceAu: 19.2,
    clue: "Eixo inclinado ~98°",
  },
  {
    id: "netuno",
    namePt: "Netuno",
    distanceAu: 30.1,
    clue: "Ventos mais rápidos",
  },
];

export const PLANET_ORDER_INITIAL_SHUFFLE: readonly string[] = [
  "terra",
  "jupiter",
  "mercurio",
  "netuno",
  "venus",
  "saturno",
  "marte",
  "urano",
];

export function evaluatePlanetOrder(submittedIds: readonly string[]) {
  const correctIds = PLANET_ORDER_CORRECT.map((p) => p.id);
  let acertos = 0;
  const feedback = correctIds.map((expected, idx) => {
    const ok = submittedIds[idx] === expected;
    if (ok) acertos += 1;
    return {
      index: idx,
      expectedId: expected,
      submittedId: submittedIds[idx],
      ok,
    };
  });
  const total = correctIds.length;
  const pontos = Math.round((acertos / total) * 800);
  return {
    acertos,
    total,
    pontos,
    won: acertos >= 6,
    perfect: acertos === total,
    feedback,
    aprendizado:
      "A ordem oficial a partir do Sol separa os 4 planetas rochosos internos (Mercúrio a Marte) dos 4 gigantes externos (Júpiter a Netuno).",
    sourceLabel: "NASA NSSDC Planetary Fact Sheet",
  };
}

// ============================================================
// 2. LIGUE AS CONSTELAÇÕES (IAU / J2000)
// ============================================================
export interface ProjectedStar2D {
  index: number;
  id: string;
  name: string;
  x: number; // 10..90
  y: number; // 10..90
  mag: number;
}

export interface ConstellationPuzzle {
  id: string;
  namePt: string;
  latinName: string;
  hemisphere: string;
  stars: ProjectedStar2D[];
  requiredEdges: string[];
}

export function normalizeEdgeKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function buildConstellationPuzzles(): ConstellationPuzzle[] {
  const ids = ["cruzeiro-do-sul", "cassiopeia", "cao-maior"];
  return ids
    .map((targetId) => CONSTELLATIONS.find((c) => c.id === targetId))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => {
      const ras = c.stars.map((s) => s.raHours);
      const decs = c.stars.map((s) => s.decDeg);
      const minRa = Math.min(...ras);
      const maxRa = Math.max(...ras);
      const minDec = Math.min(...decs);
      const maxDec = Math.max(...decs);
      const spanRa = Math.max(0.05, maxRa - minRa);
      const spanDec = Math.max(0.5, maxDec - minDec);

      const stars: ProjectedStar2D[] = c.stars.map((s, index) => ({
        index,
        id: s.id,
        name: s.name,
        // RA cresce para leste (esquerda no céu)
        x: Math.round(86 - ((s.raHours - minRa) / spanRa) * 72),
        y: Math.round(84 - ((s.decDeg - minDec) / spanDec) * 68),
        mag: s.mag,
      }));

      const requiredEdges = c.lines.map(([a, b]) => normalizeEdgeKey(a, b));
      return {
        id: c.id,
        namePt: c.namePt,
        latinName: c.latinName,
        hemisphere: c.hemisphere,
        stars,
        requiredEdges,
      };
    });
}

export function evaluateConstellationEdges(
  drawnEdges: readonly string[],
  requiredEdges: readonly string[]
) {
  const requiredSet = new Set(requiredEdges);
  const drawnUnique = Array.from(new Set(drawnEdges));
  const matched = drawnUnique.filter((e) => requiredSet.has(e)).length;
  const wrong = drawnUnique.filter((e) => !requiredSet.has(e)).length;
  const complete = matched === requiredEdges.length && wrong === 0;
  const score = Math.max(0, matched * 180 - wrong * 40);
  return {
    matched,
    wrong,
    total: requiredEdges.length,
    complete,
    score,
  };
}

// ============================================================
// 3. CLASSIFIQUE A GALÁXIA (Diagrama de Hubble)
// ============================================================
export type HubbleMorphologyClass = "espiral" | "eliptica" | "irregular";

export interface GalaxyClassificationItem {
  id: string;
  namePt: string;
  expectedClass: HubbleMorphologyClass;
  imageUrl: string;
  credit: string;
  license: string;
  sourceUrl: string;
  explanationPt: string;
}

export const GALAXY_CLASSIFICATION_DECK: readonly GalaxyClassificationItem[] = [
  {
    id: "andromeda",
    namePt: "Andrômeda (M31)",
    expectedClass: "espiral",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA15416/PIA15416~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: "Domínio público (NASA Media Guidelines)",
    sourceUrl: "https://images.nasa.gov/details/PIA15416",
    explanationPt:
      "M31 possui bojo brilhante e braços enrolados em disco — uma galáxia espiral clássica (SA(s)b).",
  },
  {
    id: "m87",
    namePt: "Messier 87 (Virgo A)",
    expectedClass: "eliptica",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA23122/PIA23122~medium.jpg",
    credit: "NASA/JPL-Caltech/IPAC/EHT Collaboration",
    license: "Domínio público (NASA/EHT)",
    sourceUrl: "https://images.nasa.gov/details/PIA23122",
    explanationPt:
      "M87 é uma galáxia elíptica supergigante (E0/E1), sem braços espirais e com forma quase esférica.",
  },
  {
    id: "lmc",
    namePt: "Grande Nuvem de Magalhães",
    expectedClass: "irregular",
    imageUrl:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001642/GSFC_20171208_Archive_e001642~small.jpg",
    credit: "NASA/ESA/Hubble (GSFC Archive)",
    license: "Domínio público (NASA Media Guidelines)",
    sourceUrl: "https://images.nasa.gov/details/GSFC_20171208_Archive_e001642",
    explanationPt:
      "Galáxia anã satélite com formato assimétrico moldado pela gravidade da Via Láctea.",
  },
  {
    id: "m101",
    namePt: "M101 (Cata-vento)",
    expectedClass: "espiral",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA15630/PIA15630~medium.jpg",
    credit: "NASA/JPL-Caltech/ESA/STScI/CXC",
    license: "Domínio público (NASA Media Guidelines)",
    sourceUrl: "https://images.nasa.gov/details/PIA15630",
    explanationPt:
      "Espiral vista de frente com braços amplos e berçários de estrelas jovens.",
  },
  {
    id: "smc",
    namePt: "Pequena Nuvem de Magalhães",
    expectedClass: "irregular",
    imageUrl:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
    credit: "NASA/ESA/Hubble (GSFC Archive)",
    license: "Domínio público (NASA Media Guidelines)",
    sourceUrl: "https://images.nasa.gov/details/GSFC_20171208_Archive_e002039",
    explanationPt:
      "Galáxia anã irregular rica em gás e estrelas recém-formadas na constelação de Tucano.",
  },
  {
    id: "ngc-1300",
    namePt: "NGC 1300",
    expectedClass: "espiral",
    imageUrl:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002154/GSFC_20171208_Archive_e002154~medium.jpg",
    credit: "NASA/ESA/The Hubble Heritage Team (STScI/AURA)",
    license: "Domínio público (NASA Media Guidelines)",
    sourceUrl: "https://images.nasa.gov/details/GSFC_20171208_Archive_e002154",
    explanationPt:
      "Protótipo de galáxia espiral barrada, semelhante à estrutura inferida para a Via Láctea.",
  },
];

export function evaluateGalaxyClassification(
  itemId: string,
  chosenClass: HubbleMorphologyClass
) {
  const item = GALAXY_CLASSIFICATION_DECK.find((g) => g.id === itemId);
  if (!item)
    return {
      correct: false,
      expected: "espiral" as HubbleMorphologyClass,
      explanationPt: "",
    };
  return {
    correct: item.expectedClass === chosenClass,
    expected: item.expectedClass,
    explanationPt: item.explanationPt,
  };
}

// ============================================================
// 4. QUAL É MAIOR? (diâmetros reais comparados)
// ============================================================
export interface SizeComparisonPair {
  id: string;
  unitLabel: string;
  left: { name: string; diameterValue: number; formatted: string };
  right: { name: string; diameterValue: number; formatted: string };
  factPt: string;
  sourceLabel: string;
}

export const SIZE_COMPARISON_PAIRS: readonly SizeComparisonPair[] = [
  {
    id: "lua-mercurio",
    unitLabel: "km",
    left: { name: "Lua", diameterValue: 3474, formatted: "3.474 km" },
    right: { name: "Mercúrio", diameterValue: 4879, formatted: "4.879 km" },
    factPt: "Mercúrio é ~40% mais largo que a Lua.",
    sourceLabel: "NASA NSSDC",
  },
  {
    id: "terra-venus",
    unitLabel: "km",
    left: { name: "Terra", diameterValue: 12742, formatted: "12.742 km" },
    right: { name: "Vênus", diameterValue: 12104, formatted: "12.104 km" },
    factPt:
      "A Terra é cerca de 638 km mais larga que Vênus — por isso são chamados de 'planetas irmãos' em tamanho.",
    sourceLabel: "NASA NSSDC",
  },
  {
    id: "tita-mercurio",
    unitLabel: "km",
    left: {
      name: "Titã (lua de Saturno)",
      diameterValue: 5150,
      formatted: "5.150 km",
    },
    right: { name: "Mercúrio", diameterValue: 4879, formatted: "4.879 km" },
    factPt:
      "Titã é uma lua maior em diâmetro do que o planeta Mercúrio (embora tenha menos massa).",
    sourceLabel: "NASA Science — Titan",
  },
  {
    id: "jupiter-sol",
    unitLabel: "km",
    left: { name: "Júpiter", diameterValue: 139820, formatted: "139.820 km" },
    right: { name: "Sol", diameterValue: 1392700, formatted: "1.392.700 km" },
    factPt:
      "O Sol tem cerca de 10 vezes o diâmetro de Júpiter (~1.000 Júpiteres caberiam em volume).",
    sourceLabel: "NASA Science — Sun",
  },
  {
    id: "marte-terra",
    unitLabel: "km",
    left: { name: "Marte", diameterValue: 6779, formatted: "6.779 km" },
    right: { name: "Terra", diameterValue: 12742, formatted: "12.742 km" },
    factPt: "O diâmetro de Marte é pouco mais da metade do diâmetro terrestre.",
    sourceLabel: "NASA NSSDC",
  },
  {
    id: "via-lactea-andromeda",
    unitLabel: "anos-luz",
    left: {
      name: "Via Láctea",
      diameterValue: 105000,
      formatted: "~105.000 al",
    },
    right: {
      name: "Andrômeda (M31)",
      diameterValue: 152000,
      formatted: "~152.000 al",
    },
    factPt:
      "Andrômeda é a maior galáxia espiral do Grupo Local em diâmetro e em número de estrelas.",
    sourceLabel: "NASA Messier 31",
  },
];

export function evaluateSizeComparison(pairId: string, pick: "left" | "right") {
  const pair = SIZE_COMPARISON_PAIRS.find((p) => p.id === pairId);
  if (!pair) return { correct: false, winner: "left" as const, ratio: 1 };
  const winner: "left" | "right" =
    pair.left.diameterValue >= pair.right.diameterValue ? "left" : "right";
  const maxV = Math.max(pair.left.diameterValue, pair.right.diameterValue);
  const minV = Math.max(
    1,
    Math.min(pair.left.diameterValue, pair.right.diameterValue)
  );
  return {
    correct: pick === winner,
    winner,
    ratio: Math.round((maxV / minV) * 10) / 10,
  };
}

// ============================================================
// 5. LINHA DO TEMPO ESPACIAL
// ============================================================
export interface SpaceTimelineEvent {
  id: string;
  year: number;
  title: string;
  agency: string;
}

export const TIMELINE_EVENTS_CORRECT: readonly SpaceTimelineEvent[] = [
  {
    id: "sputnik",
    year: 1957,
    title: "Sputnik 1 (1º satélite artificial)",
    agency: "URSS",
  },
  {
    id: "gagarin",
    year: 1961,
    title: "Yuri Gagarin em órbita",
    agency: "URSS",
  },
  {
    id: "apollo11",
    year: 1969,
    title: "Apollo 11 pousa na Lua",
    agency: "NASA",
  },
  {
    id: "voyager1",
    year: 1977,
    title: "Lançamento da Voyager 1",
    agency: "NASA/JPL",
  },
  {
    id: "hubble",
    year: 1990,
    title: "Telescópio Espacial Hubble",
    agency: "NASA/ESA",
  },
  {
    id: "jwst",
    year: 2021,
    title: "Lançamento do James Webb (JWST)",
    agency: "NASA/ESA/CSA",
  },
];

export const TIMELINE_INITIAL_SHUFFLE: readonly string[] = [
  "hubble",
  "apollo11",
  "jwst",
  "sputnik",
  "voyager1",
  "gagarin",
];

export function evaluateTimelineOrder(submittedIds: readonly string[]) {
  const expectedIds = TIMELINE_EVENTS_CORRECT.map((e) => e.id);
  let acertos = 0;
  for (let i = 0; i < expectedIds.length; i++) {
    if (submittedIds[i] === expectedIds[i]) acertos += 1;
  }
  const total = expectedIds.length;
  return {
    acertos,
    total,
    pontos: Math.round((acertos / total) * 800),
    won: acertos >= 4,
    perfect: acertos === total,
    aprendizado:
      "Da corrida espacial dos anos 1950–60 aos telescópios infravermelhos de hoje, cada missão expandiu nosso alcance de observação.",
    sourceLabel: "NASA History Division / ESA",
  };
}

// ============================================================
// 6. RADAR DE ASTEROIDES (NEOs em distâncias lunares — LD)
// ============================================================
export interface AsteroidRadarTarget {
  id: string;
  label: string;
  distanceLd: number;
  diameterM: number;
  angleDeg: number;
}

export interface AsteroidRadarRound {
  id: string;
  title: string;
  targets: readonly AsteroidRadarTarget[];
}

export const ASTEROID_RADAR_ROUNDS: readonly AsteroidRadarRound[] = [
  {
    id: "scan-1",
    title: "Varredura 1/3 · Órbita Próxima",
    targets: [
      {
        id: "neo-a",
        label: "2024 XA",
        distanceLd: 4.8,
        diameterM: 38,
        angleDeg: 35,
      },
      {
        id: "neo-b",
        label: "2025 QB",
        distanceLd: 1.9,
        diameterM: 22,
        angleDeg: 145,
      },
      {
        id: "neo-c",
        label: "2023 MK",
        distanceLd: 6.2,
        diameterM: 74,
        angleDeg: 250,
      },
      {
        id: "neo-d",
        label: "2024 TR",
        distanceLd: 3.4,
        diameterM: 49,
        angleDeg: 315,
      },
    ],
  },
  {
    id: "scan-2",
    title: "Varredura 2/3 · Cinturão Interno",
    targets: [
      {
        id: "neo-e",
        label: "2025 CD",
        distanceLd: 2.7,
        diameterM: 30,
        angleDeg: 75,
      },
      {
        id: "neo-f",
        label: "2024 LP",
        distanceLd: 5.5,
        diameterM: 92,
        angleDeg: 195,
      },
      {
        id: "neo-g",
        label: "2026 HV",
        distanceLd: 1.2,
        diameterM: 18,
        angleDeg: 285,
      },
      {
        id: "neo-h",
        label: "2023 NN",
        distanceLd: 4.1,
        diameterM: 56,
        angleDeg: 15,
      },
    ],
  },
  {
    id: "scan-3",
    title: "Varredura 3/3 · Alerta de Passagem",
    targets: [
      {
        id: "neo-i",
        label: "2026 KR",
        distanceLd: 3.9,
        diameterM: 45,
        angleDeg: 120,
      },
      {
        id: "neo-j",
        label: "2025 ZR",
        distanceLd: 2.3,
        diameterM: 61,
        angleDeg: 225,
      },
      {
        id: "neo-k",
        label: "2024 VF",
        distanceLd: 5.0,
        diameterM: 88,
        angleDeg: 335,
      },
      {
        id: "neo-l",
        label: "2026 BM",
        distanceLd: 1.5,
        diameterM: 27,
        angleDeg: 50,
      },
    ],
  },
];

export function evaluateAsteroidRadarPick(roundId: string, targetId: string) {
  const round = ASTEROID_RADAR_ROUNDS.find((r) => r.id === roundId);
  if (!round) return { correct: false, closestId: "", closestLd: 0 };
  const closest = round.targets.reduce((min, cur) =>
    cur.distanceLd < min.distanceLd ? cur : min
  );
  return {
    correct: targetId === closest.id,
    closestId: closest.id,
    closestLabel: closest.label,
    closestLd: closest.distanceLd,
  };
}

// ============================================================
// 7. MEMÓRIA CÓSMICA (6 pares = 12 cartas)
// ============================================================
export interface MemoryPairSpec {
  pairId: string;
  cardA: string;
  cardB: string;
}

export const MEMORY_COSMIC_PAIRS: readonly MemoryPairSpec[] = [
  { pairId: "venus", cardA: "Vênus", cardB: "Efeito estufa ~464 °C" },
  { pairId: "marte", cardA: "Marte", cardB: "Olympus Mons" },
  { pairId: "saturno", cardA: "Saturno", cardB: "Densidade < água" },
  { pairId: "lua", cardA: "Lua", cardB: "Gravidade 1,62 m/s²" },
  { pairId: "trappist", cardA: "TRAPPIST-1", cardB: "7 planetas rochosos" },
  { pairId: "m87", cardA: "M87*", cardB: "1ª foto de sombra (EHT)" },
];

export interface MemoryCardItem {
  uid: string;
  pairId: string;
  label: string;
}

export function createMemoryDeck(): MemoryCardItem[] {
  const raw: MemoryCardItem[] = [];
  for (const p of MEMORY_COSMIC_PAIRS) {
    raw.push({ uid: `${p.pairId}-a`, pairId: p.pairId, label: p.cardA });
    raw.push({ uid: `${p.pairId}-b`, pairId: p.pairId, label: p.cardB });
  }
  // Embaralhamento determinístico (seguro para SSR/prerender)
  const order = [0, 7, 3, 10, 5, 1, 8, 11, 2, 6, 4, 9];
  return order.map((idx) => raw[idx]);
}

export function evaluateMemoryMatch(
  deck: readonly MemoryCardItem[],
  firstIdx: number,
  secondIdx: number
): boolean {
  if (firstIdx === secondIdx) return false;
  const a = deck[firstIdx];
  const b = deck[secondIdx];
  if (!a || !b) return false;
  return a.pairId === b.pairId;
}

// ============================================================
// 8. FATO OU FAKE EM DESLIZE (derivado dos Arquivos Classificados)
// ============================================================
export interface SwipeFactCard {
  id: string;
  title: string;
  claim: string;
  expected: "fato" | "fake";
  verdictLabel: string;
  evidence: string;
  sourceLabel: string;
}

const FACT_CLASSES = new Set<ClassifiedVerdictClass>([
  "fato",
  "teoria-cientifica",
]);
const FAKE_CLASSES = new Set<ClassifiedVerdictClass>([
  "mito-popular",
  "boato-desmentido",
  "ilusao",
  "imagem-falsa",
]);

export function buildSwipeFactDeck(limit = 8): SwipeFactCard[] {
  const facts: SwipeFactCard[] = [];
  const fakes: SwipeFactCard[] = [];

  for (const dossier of CLASSIFIED_FILES) {
    const meta = CLASSIFIED_CLASS_META[dossier.verdictClass];
    const card: SwipeFactCard = {
      id: dossier.id,
      title: dossier.title,
      claim: dossier.claim,
      expected: FACT_CLASSES.has(dossier.verdictClass) ? "fato" : "fake",
      verdictLabel: meta.label,
      evidence: dossier.evidence,
      sourceLabel: dossier.sources[0]?.name ?? "NASA / ESA",
    };
    if (FACT_CLASSES.has(dossier.verdictClass)) facts.push(card);
    else if (FAKE_CLASSES.has(dossier.verdictClass)) fakes.push(card);
  }

  const deck: SwipeFactCard[] = [];
  const half = Math.ceil(limit / 2);
  for (let i = 0; i < half; i++) {
    if (fakes[i]) deck.push(fakes[i]);
    if (facts[i] && deck.length < limit) deck.push(facts[i]);
  }
  return deck.slice(0, limit);
}

export function evaluateSwipeVerdict(
  card: SwipeFactCard,
  verdict: "fato" | "fake"
): boolean {
  return card.expected === verdict;
}

// ============================================================
// 9. EXERCÍCIOS MISTOS DA ACADEMIA (5 formatos)
// ============================================================
export type AcademyExerciseType =
  "multipla-escolha" | "ordenar" | "ligar-pares" | "completar" | "mini-jogo";

export interface AcademyMixedExerciseSpec {
  id: string;
  type: AcademyExerciseType;
  typeLabel: string;
  prompt: string;
  sourceLabel: string;
}

export const ACADEMY_MIXED_EXERCISES: readonly AcademyMixedExerciseSpec[] = [
  {
    id: "ex-mc",
    type: "multipla-escolha",
    typeLabel: "Múltipla escolha",
    prompt:
      "Qual telescópio espacial foi projetado para operar no ponto L2 em infravermelho?",
    sourceLabel: "NASA JWST",
  },
  {
    id: "ex-ord",
    type: "ordenar",
    typeLabel: "Arrastar para ordenar",
    prompt: "Coloque os planetas rochosos internos em ordem a partir do Sol.",
    sourceLabel: "NASA NSSDC",
  },
  {
    id: "ex-par",
    type: "ligar-pares",
    typeLabel: "Ligar pares",
    prompt: "Associe cada missão histórica ao seu principal marco científico.",
    sourceLabel: "NASA / ESA History",
  },
  {
    id: "ex-comp",
    type: "completar",
    typeLabel: "Completar frase",
    prompt:
      "A unidade astronômica (1 UA) equivale à distância média entre a Terra e o ____.",
    sourceLabel: "IAU / NASA",
  },
  {
    id: "ex-mg",
    type: "mini-jogo",
    typeLabel: "Mini-jogo 2D",
    prompt: "Pratique gravidade lunar (1,62 m/s²) no desafio Pouso Lunar 2D.",
    sourceLabel: "Cosmos · Física 2D",
  },
];
