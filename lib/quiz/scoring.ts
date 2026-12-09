import {
  classifyExoplanetHabitability,
  type HabitabilityAssessment,
  type HabitabilityInput,
  type HabitabilityVerdict,
} from "../exoplanets/habitability.ts";

export type QuizChoice = HabitabilityVerdict;

export type QuizLevel = "Iniciante" | "Explorador" | "Astrônomo";

export interface QuizChoiceOption {
  value: QuizChoice;
  label: string;
  shortcut: string;
}

export const QUIZ_CHOICE_OPTIONS: readonly QuizChoiceOption[] = [
  { value: "candidate", label: "Provavelmente sim", shortcut: "1" },
  { value: "unlikely", label: "Provavelmente não", shortcut: "2" },
  {
    value: "indeterminate",
    label: "Dados insuficientes para afirmar",
    shortcut: "3",
  },
] as const;

export const QUIZ_SCORING_RULES = {
  roundSize: 10,
  basePointsPerCorrect: 100,
  streakStepBonus: 20,
  maxStreakBonusPerQuestion: 80,
  exploradorMinPoints: 800,
  astronomoMinPoints: 2500,
} as const;

export interface QuizSubmissionAnswer {
  slug: string;
  choice: QuizChoice;
}

export interface QuizGradedItem {
  slug: string;
  planetName: string;
  choice: QuizChoice;
  expectedVerdict: HabitabilityVerdict;
  isCorrect: boolean;
  pointsEarned: number;
  streakAfter: number;
  assessment: HabitabilityAssessment;
}

export interface QuizRoundResult {
  score: number;
  correctCount: number;
  totalCount: number;
  bestStreak: number;
  items: QuizGradedItem[];
}

export interface QuizLevelInfo {
  level: QuizLevel;
  nextLevel: QuizLevel | null;
  pointsToNextLevel: number;
}

/**
 * Calcula pontos ganhos em uma única resposta com base na sequência atual de acertos.
 */
export function calculateQuestionPoints(
  isCorrect: boolean,
  streakAfterAnswer: number
): number {
  if (!isCorrect || streakAfterAnswer <= 0) return 0;
  const streakBonus = Math.min(
    (streakAfterAnswer - 1) * QUIZ_SCORING_RULES.streakStepBonus,
    QUIZ_SCORING_RULES.maxStreakBonusPerQuestion
  );
  return QUIZ_SCORING_RULES.basePointsPerCorrect + streakBonus;
}

/**
 * Determina o nível do usuário a partir da pontuação total acumulada.
 */
export function getQuizLevel(totalPoints: number): QuizLevel {
  const safePoints = Number.isFinite(totalPoints)
    ? Math.max(0, Math.floor(totalPoints))
    : 0;
  if (safePoints >= QUIZ_SCORING_RULES.astronomoMinPoints) {
    return "Astrônomo";
  }
  if (safePoints >= QUIZ_SCORING_RULES.exploradorMinPoints) {
    return "Explorador";
  }
  return "Iniciante";
}

export function getQuizLevelInfo(totalPoints: number): QuizLevelInfo {
  const safePoints = Number.isFinite(totalPoints)
    ? Math.max(0, Math.floor(totalPoints))
    : 0;
  const level = getQuizLevel(safePoints);
  if (level === "Iniciante") {
    return {
      level,
      nextLevel: "Explorador",
      pointsToNextLevel: QUIZ_SCORING_RULES.exploradorMinPoints - safePoints,
    };
  }
  if (level === "Explorador") {
    return {
      level,
      nextLevel: "Astrônomo",
      pointsToNextLevel: QUIZ_SCORING_RULES.astronomoMinPoints - safePoints,
    };
  }
  return {
    level,
    nextLevel: null,
    pointsToNextLevel: 0,
  };
}

export function getChoiceLabel(choice: QuizChoice): string {
  const found = QUIZ_CHOICE_OPTIONS.find((opt) => opt.value === choice);
  return found ? found.label : choice;
}

export interface PlanetForGrading extends HabitabilityInput {
  slug: string;
  name: string;
}

/**
 * Recalcula integralmente acertos, sequência e pontuação de uma rodada usando
 * `classifyExoplanetHabitability`. Executada no servidor antes de persistir no Supabase.
 */
export function gradeQuizRound(
  answers: readonly QuizSubmissionAnswer[],
  resolvePlanet: (slug: string) => PlanetForGrading | null
): QuizRoundResult {
  let score = 0;
  let correctCount = 0;
  let currentStreak = 0;
  let bestStreak = 0;
  const items: QuizGradedItem[] = [];

  for (const answer of answers) {
    const planet = resolvePlanet(answer.slug);
    if (!planet) {
      throw new Error(
        `Exoplaneta desconhecido na submissão: "${answer.slug}".`
      );
    }

    const assessment = classifyExoplanetHabitability(planet);
    const isCorrect = answer.choice === assessment.verdict;

    if (isCorrect) {
      correctCount += 1;
      currentStreak += 1;
      if (currentStreak > bestStreak) {
        bestStreak = currentStreak;
      }
    } else {
      currentStreak = 0;
    }

    const pointsEarned = calculateQuestionPoints(isCorrect, currentStreak);
    score += pointsEarned;

    items.push({
      slug: planet.slug,
      planetName: planet.name,
      choice: answer.choice,
      expectedVerdict: assessment.verdict,
      isCorrect,
      pointsEarned,
      streakAfter: currentStreak,
      assessment,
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
