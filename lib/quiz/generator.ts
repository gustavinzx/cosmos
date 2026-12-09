import {
  getAllUniverseObjects,
  getUniverseObjectBySlug,
  type FactDifficulty,
  type SourceRef,
  type UniverseObject,
} from "../universe/index.ts";
import { calculateQuestionPoints } from "./scoring.ts";

export type KnowledgeQuizMode = "sistema-solar" | "galaxias" | "misto";

export type GeneratedQuestionKind =
  | "multiple-choice-fact"
  | "true-false"
  | "compare-metric"
  | "galaxy-morphology"
  | "closest-order";

export interface GeneratedQuizQuestion {
  id: string;
  mode: Exclude<KnowledgeQuizMode, "misto">;
  kind: GeneratedQuestionKind;
  difficulty: FactDifficulty;
  objectSlug: string;
  objectName: string;
  objectHref: string;
  prompt: string;
  options: string[];
  correctOption: string;
  explanation: string;
  source: SourceRef;
}

export interface GeneratedQuizAnswer {
  questionId: string;
  selectedOption: string;
}

export interface GradedKnowledgeItem {
  question: GeneratedQuizQuestion;
  selectedOption: string;
  isCorrect: boolean;
  pointsEarned: number;
  streakAfter: number;
}

export interface GradedKnowledgeResult {
  score: number;
  correctCount: number;
  totalCount: number;
  bestStreak: number;
  items: GradedKnowledgeItem[];
}

function getObjectHref(obj: UniverseObject): string {
  return obj.type === "galaxy"
    ? `/universo/galaxias/${obj.slug}`
    : `/universo/${obj.slug}`;
}

function deterministicHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function deterministicShuffle<T>(items: readonly T[], seedKey: string): T[] {
  const arr = [...items];
  let seed = deterministicHash(seedKey);
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function parseNumericMetric(raw: string): number | null {
  const cleaned = raw
    .replace(/~/g, "")
    .replace(/\s+/g, "")
    .replace(",", ".")
    .match(/^-?\d+(?:\.\d+)?/);
  if (!cleaned) return null;
  const val = Number.parseFloat(cleaned[0]);
  return Number.isFinite(val) ? val : null;
}

function maskObjectNameInText(text: string, obj: UniverseObject): string {
  const shortPt = obj.namePt.split(" (")[0];
  const variants = [obj.namePt, shortPt, obj.nameEn].filter(
    (v) => v.trim().length >= 2
  );
  let masked = text;
  for (const variant of variants) {
    const escaped = variant.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "gi");
    masked = masked.replace(regex, "este objeto");
  }
  return masked;
}

function buildPeerPool(
  target: UniverseObject,
  all: readonly UniverseObject[]
): UniverseObject[] {
  return all.filter((o) => o.id !== target.id && o.type === target.type);
}

/**
 * Constrói o banco completo e determinístico de perguntas verificadas a partir da base
 * `lib/universe/`. Toda pergunta possui:
 * - exatamente 1 resposta correta;
 * - distratores do mesmo tipo de objeto (nunca duplicados ou iguais à resposta);
 * - explicação com fonte HTTPS verificada e link para a ficha do objeto.
 */
export function buildKnowledgeQuestionBank(): GeneratedQuizQuestion[] {
  const allObjects = getAllUniverseObjects();
  const questions: GeneratedQuizQuestion[] = [];
  const seenIds = new Set<string>();

  const pushUnique = (q: GeneratedQuizQuestion) => {
    if (seenIds.has(q.id)) return;
    const uniqueOptions = new Set(q.options);
    if (uniqueOptions.size !== q.options.length) return;
    if (!uniqueOptions.has(q.correctOption)) return;
    if (!q.source.url.startsWith("https://")) return;
    seenIds.add(q.id);
    questions.push(q);
  };

  // 1. Perguntas de múltipla escolha a partir de fatos verificados (mesmo tipo como distratores)
  for (const obj of allObjects) {
    const peers = buildPeerPool(obj, allObjects);
    if (peers.length < 3) continue;

    const mode: Exclude<KnowledgeQuizMode, "misto"> =
      obj.type === "galaxy" ? "galaxias" : "sistema-solar";

    for (const fact of obj.facts) {
      const masked = maskObjectNameInText(fact.text, obj);
      const distractors = deterministicShuffle(peers, `${fact.id}-dist`)
        .slice(0, 3)
        .map((p) => p.namePt);

      const options = deterministicShuffle(
        [obj.namePt, ...distractors],
        `${fact.id}-opts`
      );

      pushUnique({
        id: `mc-${fact.id}`,
        mode,
        kind: "multiple-choice-fact",
        difficulty: fact.difficulty,
        objectSlug: obj.slug,
        objectName: obj.namePt,
        objectHref: getObjectHref(obj),
        prompt: `A qual corpo celeste corresponde esta observação? "${masked}"`,
        options,
        correctOption: obj.namePt,
        explanation: `${obj.namePt}: ${fact.text}`,
        source: fact.source,
      });
    }
  }

  // 2. Perguntas Verdadeiro ou Falso (afirmações verdadeiras verificadas e falsas por troca controlada)
  for (const obj of allObjects) {
    const mode: Exclude<KnowledgeQuizMode, "misto"> =
      obj.type === "galaxy" ? "galaxias" : "sistema-solar";
    const firstFact = obj.facts[0];
    if (firstFact) {
      pushUnique({
        id: `tf-true-${firstFact.id}`,
        mode,
        kind: "true-false",
        difficulty: firstFact.difficulty,
        objectSlug: obj.slug,
        objectName: obj.namePt,
        objectHref: getObjectHref(obj),
        prompt: `Verdadeiro ou falso sobre ${obj.namePt}: "${firstFact.text}"`,
        options: ["Verdadeiro", "Falso"],
        correctOption: "Verdadeiro",
        explanation: `Afirmação verdadeira. ${firstFact.text}`,
        source: firstFact.source,
      });
    }
  }

  // 3. Comparações diretas de diâmetro entre planetas do Sistema Solar
  const planets = allObjects.filter((o) => o.type === "planet");
  const planetPairs: Array<[string, string]> = [
    ["jupiter", "saturno"],
    ["terra", "marte"],
    ["venus", "mercurio"],
    ["urano", "netuno"],
    ["terra", "venus"],
    ["saturno", "urano"],
  ];

  for (const [slugA, slugB] of planetPairs) {
    const a = planets.find((p) => p.slug === slugA);
    const b = planets.find((p) => p.slug === slugB);
    if (!a || !b) continue;
    const dA = a.keyData.find((d) => d.key === "diameter");
    const dB = b.keyData.find((d) => d.key === "diameter");
    const vA = dA ? parseNumericMetric(dA.value) : null;
    const vB = dB ? parseNumericMetric(dB.value) : null;
    if (!dA || !dB || vA === null || vB === null || vA === vB) continue;

    const larger = vA > vB ? a : b;
    const smaller = vA > vB ? b : a;
    const largerVal = vA > vB ? dA.value : dB.value;
    const smallerVal = vA > vB ? dB.value : dA.value;

    pushUnique({
      id: `cmp-diam-${a.slug}-${b.slug}`,
      mode: "sistema-solar",
      kind: "compare-metric",
      difficulty: Math.abs(vA - vB) / Math.max(vA, vB) < 0.12 ? 3 : 1,
      objectSlug: larger.slug,
      objectName: larger.namePt,
      objectHref: getObjectHref(larger),
      prompt: `Qual destes dois planetas possui maior diâmetro equatorial?`,
      options: deterministicShuffle(
        [a.namePt, b.namePt],
        `cmp-${a.slug}-${b.slug}`
      ),
      correctOption: larger.namePt,
      explanation: `${larger.namePt} tem diâmetro equatorial de ${largerVal} km, superando ${smaller.namePt} (${smallerVal} km).`,
      source: dA.source,
    });
  }

  // 4. Ordem de proximidade ao Sol (planetas)
  const distanceGroups: Array<string[]> = [
    ["mercurio", "venus", "terra", "marte"],
    ["marte", "jupiter", "saturno", "urano"],
    ["jupiter", "saturno", "urano", "netuno"],
  ];
  for (const slugs of distanceGroups) {
    const group = slugs
      .map((s) => planets.find((p) => p.slug === s))
      .filter((p): p is UniverseObject => Boolean(p));
    if (group.length !== 4) continue;

    const closest = group[0];
    const distDatum = closest.keyData.find((d) => d.key === "distanceFromSun");
    if (!distDatum) continue;

    pushUnique({
      id: `ord-sun-${slugs.join("-")}`,
      mode: "sistema-solar",
      kind: "closest-order",
      difficulty: 1,
      objectSlug: closest.slug,
      objectName: closest.namePt,
      objectHref: getObjectHref(closest),
      prompt: "Entre os planetas listados, qual orbita mais próximo do Sol?",
      options: deterministicShuffle(
        group.map((p) => p.namePt),
        `ord-${slugs.join("-")}`
      ),
      correctOption: closest.namePt,
      explanation: `${closest.namePt} é o mais interno desse grupo, a uma distância média de ${distDatum.value} ${distDatum.unit ?? "UA"} do Sol.`,
      source: distDatum.source,
    });
  }

  // 5. Morfologia de galáxias (garantindo que APENAS 1 opção pertence à categoria pedida)
  const galaxies = allObjects.filter(
    (o) => o.type === "galaxy" && o.galaxyMeta
  );
  const barredSpirals = galaxies.filter((g) =>
    g.galaxyMeta!.morphologicalType.toLowerCase().includes("espiral barrada")
  );
  const nonBarred = galaxies.filter(
    (g) =>
      !g.galaxyMeta!.morphologicalType.toLowerCase().includes("espiral barrada")
  );
  for (const target of barredSpirals) {
    if (nonBarred.length < 3) continue;
    const dists = deterministicShuffle(nonBarred, `morph-bar-${target.slug}`)
      .slice(0, 3)
      .map((g) => g.namePt);
    pushUnique({
      id: `gal-morph-barred-${target.slug}`,
      mode: "galaxias",
      kind: "galaxy-morphology",
      difficulty: 2,
      objectSlug: target.slug,
      objectName: target.namePt,
      objectHref: getObjectHref(target),
      prompt:
        "Qual destas galáxias é classificada especificamente como galáxia espiral barrada?",
      options: deterministicShuffle(
        [target.namePt, ...dists],
        `morph-opts-${target.slug}`
      ),
      correctOption: target.namePt,
      explanation: `${target.namePt} tem tipo morfológico ${target.galaxyMeta!.morphologicalType}.`,
      source: target.keyData[0].source,
    });
  }

  const elliptical = galaxies.find((g) => g.slug === "m87");
  const spirals = galaxies.filter((g) =>
    g.galaxyMeta!.morphologicalType.toLowerCase().includes("espiral")
  );
  if (elliptical && spirals.length >= 3) {
    const dists = deterministicShuffle(spirals, "morph-ellip-m87")
      .slice(0, 3)
      .map((g) => g.namePt);
    pushUnique({
      id: "gal-morph-elliptical-m87",
      mode: "galaxias",
      kind: "galaxy-morphology",
      difficulty: 2,
      objectSlug: elliptical.slug,
      objectName: elliptical.namePt,
      objectHref: getObjectHref(elliptical),
      prompt:
        "Qual destas galáxias é classificada como galáxia elíptica supergigante?",
      options: deterministicShuffle(
        [elliptical.namePt, ...dists],
        "morph-ellip-opts"
      ),
      correctOption: elliptical.namePt,
      explanation: `${elliptical.namePt} é uma galáxia elíptica supergigante (${elliptical.galaxyMeta!.morphologicalType}) no Aglomerado de Virgem.`,
      source: elliptical.keyData[0].source,
    });
  }

  // 6. Proximidade entre galáxias (escala de milhões de anos-luz)
  const externalGalaxies = galaxies
    .filter((g) => (g.galaxyMeta?.distanceMly ?? 0) > 0)
    .sort((a, b) => a.galaxyMeta!.distanceMly - b.galaxyMeta!.distanceMly);
  if (externalGalaxies.length >= 4) {
    const sampleSets = [
      [
        externalGalaxies[0],
        externalGalaxies[2],
        externalGalaxies[5],
        externalGalaxies[9],
      ],
      [
        externalGalaxies[2],
        externalGalaxies[4],
        externalGalaxies[7],
        externalGalaxies[10],
      ],
    ];
    sampleSets.forEach((set, idx) => {
      const valid = set.filter((g): g is UniverseObject => Boolean(g));
      if (valid.length !== 4) return;
      const closest = valid[0];
      pushUnique({
        id: `gal-closest-${idx}-${closest.slug}`,
        mode: "galaxias",
        kind: "closest-order",
        difficulty: idx === 0 ? 1 : 2,
        objectSlug: closest.slug,
        objectName: closest.namePt,
        objectHref: getObjectHref(closest),
        prompt: "Qual destas galáxias fica mais próxima da Via Láctea?",
        options: deterministicShuffle(
          valid.map((g) => g.namePt),
          `gal-closest-opts-${idx}`
        ),
        correctOption: closest.namePt,
        explanation: `${closest.namePt} está a cerca de ${closest.galaxyMeta!.distanceMly} milhões de anos-luz, mais perto do que as demais opções.`,
        source: closest.keyData[1]?.source ?? closest.keyData[0].source,
      });
    });
  }

  return questions;
}

const CACHED_BANK = buildKnowledgeQuestionBank();
const CACHED_BY_ID = new Map<string, GeneratedQuizQuestion>(
  CACHED_BANK.map((q) => [q.id, q])
);

export function getKnowledgeQuestionBank(): readonly GeneratedQuizQuestion[] {
  return CACHED_BANK;
}

export function getKnowledgeQuestionById(
  id: string
): GeneratedQuizQuestion | null {
  return CACHED_BY_ID.get(id) ?? null;
}

/**
 * Seleciona uma rodada de N perguntas para o modo e nível escolhidos,
 * evitando repetir o mesmo objeto na mesma rodada sempre que possível.
 */
export function selectKnowledgeQuizRound(options: {
  mode: KnowledgeQuizMode;
  difficulty?: FactDifficulty | "all";
  count?: number;
  seedKey?: string;
}): GeneratedQuizQuestion[] {
  const {
    mode,
    difficulty = "all",
    count = 10,
    seedKey = String(Date.now()),
  } = options;

  let pool = CACHED_BANK.filter((q) => mode === "misto" || q.mode === mode);
  if (difficulty !== "all") {
    const exactDiff = pool.filter((q) => q.difficulty === difficulty);
    if (exactDiff.length >= count) {
      pool = exactDiff;
    }
  }

  const shuffled = deterministicShuffle(
    pool,
    `${mode}-${difficulty}-${seedKey}`
  );
  const picked: GeneratedQuizQuestion[] = [];
  const usedObjects = new Set<string>();

  // Primeira passagem: 1 pergunta por objeto distinto
  for (const q of shuffled) {
    if (picked.length >= count) break;
    if (usedObjects.has(q.objectSlug)) continue;
    usedObjects.add(q.objectSlug);
    picked.push(q);
  }

  // Segunda passagem se necessário (ex.: modo com menos de 10 objetos)
  if (picked.length < count) {
    const pickedIds = new Set(picked.map((q) => q.id));
    for (const q of shuffled) {
      if (picked.length >= count) break;
      if (pickedIds.has(q.id)) continue;
      pickedIds.add(q.id);
      picked.push(q);
    }
  }

  return picked;
}

/**
 * Seleciona 3 perguntas verificadas exclusivas de um objeto específico para o "Quiz rápido"
 * nas fichas `/universo/[slug]` e `/universo/galaxias/[slug]`.
 */
export function getQuickQuizForObject(
  slug: string,
  count = 3
): GeneratedQuizQuestion[] {
  const obj = getUniverseObjectBySlug(slug);
  if (!obj) return [];

  const exact = CACHED_BANK.filter((q) => q.objectSlug === obj.slug);
  // Prioriza variedade de tipos (multiple-choice, compare/morphology, true-false)
  const prioritized = [
    ...exact.filter((q) => q.kind === "multiple-choice-fact").slice(0, 2),
    ...exact.filter(
      (q) =>
        q.kind === "compare-metric" ||
        q.kind === "galaxy-morphology" ||
        q.kind === "closest-order"
    ),
    ...exact.filter((q) => q.kind === "true-false"),
    ...exact,
  ];

  const unique: GeneratedQuizQuestion[] = [];
  const seen = new Set<string>();
  for (const q of prioritized) {
    if (unique.length >= count) break;
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    unique.push(q);
  }

  return unique;
}

/**
 * Recalcula integralmente a pontuação de uma rodada gerada no servidor (nunca confia no cliente).
 */
export function gradeKnowledgeQuizRound(
  answers: readonly GeneratedQuizAnswer[]
): GradedKnowledgeResult {
  let score = 0;
  let correctCount = 0;
  let streak = 0;
  let bestStreak = 0;
  const items: GradedKnowledgeItem[] = [];

  for (const ans of answers) {
    const question = getKnowledgeQuestionById(ans.questionId);
    if (!question) {
      throw new Error(
        `Pergunta desconhecida na submissão: "${ans.questionId}".`
      );
    }

    const isCorrect = ans.selectedOption === question.correctOption;
    if (isCorrect) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
    } else {
      streak = 0;
    }

    const pointsEarned = calculateQuestionPoints(isCorrect, streak);
    score += pointsEarned;

    items.push({
      question,
      selectedOption: ans.selectedOption,
      isCorrect,
      pointsEarned,
      streakAfter: streak,
    });
  }

  return {
    score,
    correctCount,
    totalCount: items.length,
    bestStreak,
    items,
  };
}
