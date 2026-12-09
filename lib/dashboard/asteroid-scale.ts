/**
 * Comparativos cotidianos de tamanho para diâmetro estimado de asteroides (em metros).
 * Referências conservadoras revisadas:
 * - Carro médio: ~4,5 m
 * - Ônibus urbano: ~12 m
 * - Quadra de tênis: ~24 m
 * - Prédio residencial: ~3 m por andar
 * - Campo de futebol: ~105 m
 * - Estádio grande: ~250 m
 * - Pão de Açúcar (RJ): ~396 m de altura
 */
export interface SizeComparison {
  label: string;
  detail: string;
}

export function getAsteroidSizeComparison(
  avgDiameterMeters: number
): SizeComparison {
  if (!Number.isFinite(avgDiameterMeters) || avgDiameterMeters <= 0) {
    return {
      label: "tamanho não estimado",
      detail: "Sem medição de diâmetro suficiente.",
    };
  }

  if (avgDiameterMeters < 6) {
    return {
      label: "do tamanho de um carro",
      detail: "Referência aproximada: ~4,5 m.",
    };
  }

  if (avgDiameterMeters < 15) {
    return {
      label: "do tamanho de um ônibus",
      detail: "Referência aproximada: ~12 m.",
    };
  }

  if (avgDiameterMeters < 30) {
    return {
      label: "do tamanho de uma quadra de tênis",
      detail: "Referência aproximada: ~24 m.",
    };
  }

  if (avgDiameterMeters < 85) {
    const floors = Math.max(10, Math.round(avgDiameterMeters / 3));
    return {
      label: `de um prédio de ~${floors} andares`,
      detail: "Estimativa considerando ~3 m por andar.",
    };
  }

  if (avgDiameterMeters < 150) {
    return {
      label: "do tamanho de um campo de futebol",
      detail: "Referência aproximada: ~105 m.",
    };
  }

  if (avgDiameterMeters < 350) {
    return {
      label: "do tamanho de um estádio",
      detail: "Referência aproximada: ~250 m.",
    };
  }

  if (avgDiameterMeters < 700) {
    return {
      label: "próximo à altura do Pão de Açúcar",
      detail: "Referência aproximada: ~396 m.",
    };
  }

  return {
    label: "equivalente a uma pequena montanha",
    detail: "Objetos acima de 700 m de diâmetro estimado.",
  };
}
