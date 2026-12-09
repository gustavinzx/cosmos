import { classifyExoplanetHabitability } from "@/lib/exoplanets/habitability";
import type { Exoplanet } from "@/types/nasa";

function shuffleInPlace<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Sorteia uma rodada balanceada de 10 exoplanetas reais com dados suficientes
 * (raio, temperatura e estrela), misturando candidatos, improváveis e casos limítrofes.
 */
export function selectBalancedQuizRound(
  catalog: readonly Exoplanet[],
  roundSize = 10
): Exoplanet[] {
  const eligible = catalog.filter(
    (p) =>
      Number.isFinite(p.radiusEarth) &&
      p.radiusEarth > 0 &&
      Number.isFinite(p.equilibriumTempK) &&
      p.equilibriumTempK > 0 &&
      Boolean(p.hostStar)
  );

  const candidates: Exoplanet[] = [];
  const unlikely: Exoplanet[] = [];
  const indeterminate: Exoplanet[] = [];

  for (const planet of eligible) {
    const verdict = classifyExoplanetHabitability(planet).verdict;
    if (verdict === "candidate") candidates.push(planet);
    else if (verdict === "unlikely") unlikely.push(planet);
    else indeterminate.push(planet);
  }

  shuffleInPlace(candidates);
  shuffleInPlace(unlikely);
  shuffleInPlace(indeterminate);

  const selected: Exoplanet[] = [
    ...candidates.slice(0, 3),
    ...indeterminate.slice(0, 3),
    ...unlikely.slice(0, 4),
  ];

  // Se alguma faixa tiver menos itens do que o alvo, completa com o restante elegível
  if (selected.length < roundSize) {
    const pickedSlugs = new Set(selected.map((p) => p.slug));
    const extras = shuffleInPlace(
      eligible.filter((p) => !pickedSlugs.has(p.slug))
    );
    selected.push(...extras.slice(0, roundSize - selected.length));
  }

  return shuffleInPlace(selected.slice(0, roundSize));
}
