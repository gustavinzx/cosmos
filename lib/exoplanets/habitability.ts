import type { Exoplanet } from "@/types/nasa";

export type HabitabilityVerdict = "candidate" | "unlikely" | "indeterminate";

export interface HabitabilityAssessment {
  verdict: HabitabilityVerdict;
  label: string;
  shortLabel: string;
  reasons: string[];
  didacticNotice: string;
}

export type HabitabilityInput = Pick<
  Exoplanet,
  "radiusEarth" | "equilibriumTempK" | "massEarth" | "starTempK"
>;

/**
 * Faixas conservadoras de referência (critério didático):
 * - Raio compatível com planeta rochoso / super-Terra potencialmente sólida: 0,5 a 1,8 R⊕.
 * - Transição incerta (mini-Netuno ou corpo muito pequeno): 1,8 a 2,4 R⊕ ou < 0,5 R⊕.
 * - Acima de 2,4 R⊕: provavelmente envoltório gasoso espesso sem superfície sólida.
 * - Temperatura de equilíbrio da Terra: ~255 K (-18 °C); com efeito estufa real chega a ~288 K (+15 °C).
 * - Faixa didática candidata a água líquida (com margem para efeito estufa moderado): 180 K a 310 K.
 * - Faixas limítrofes (dependem fortemente de atmosfera/albedo): 150–179 K ou 311–350 K.
 */
export const HABITABILITY_THRESHOLDS = {
  minRockyRadius: 0.5,
  maxRockyRadius: 1.8,
  maxTransitionalRadius: 2.4,
  minExtremeTempK: 150,
  minCandidateTempK: 180,
  maxCandidateTempK: 310,
  maxExtremeTempK: 350,
} as const;

export const HABITABILITY_DIDACTIC_NOTICE =
  "Critério didático baseado apenas em raio e temperatura de equilíbrio — não é um veredito científico definitivo, pois não conhecemos a atmosfera, a pressão nem a composição real do planeta.";

/**
 * Classifica um exoplaneta em "possível candidato a água líquida", "improvável"
 * ou "indeterminado" para fins educativos e para a correção do quiz.
 *
 * IMPORTANTE: trata-se de um critério didático conservador, não de confirmação científica.
 */
export function classifyExoplanetHabitability(
  planet: HabitabilityInput
): HabitabilityAssessment {
  const { radiusEarth, equilibriumTempK } = planet;
  const reasons: string[] = [];

  if (
    !Number.isFinite(radiusEarth) ||
    radiusEarth <= 0 ||
    !Number.isFinite(equilibriumTempK) ||
    equilibriumTempK <= 0
  ) {
    return {
      verdict: "indeterminate",
      label: "Indeterminado",
      shortLabel: "Indeterminado",
      reasons: [
        "Os dados de raio ou temperatura de equilíbrio são insuficientes para aplicar o critério didático.",
      ],
      didacticNotice: HABITABILITY_DIDACTIC_NOTICE,
    };
  }

  const tempC = Math.round(equilibriumTempK - 273.15);
  const t = HABITABILITY_THRESHOLDS;

  const isGasOrIceGiant = radiusEarth > t.maxTransitionalRadius;
  const isBorderlineRadius =
    !isGasOrIceGiant &&
    (radiusEarth < t.minRockyRadius || radiusEarth > t.maxRockyRadius);

  const isTooCold = equilibriumTempK < t.minExtremeTempK;
  const isTooHot = equilibriumTempK > t.maxExtremeTempK;
  const isBorderlineTemp =
    !isTooCold &&
    !isTooHot &&
    (equilibriumTempK < t.minCandidateTempK ||
      equilibriumTempK > t.maxCandidateTempK);

  // Justificativa do raio
  if (isGasOrIceGiant) {
    reasons.push(
      `Raio de ${radiusEarth.toFixed(2)} R⊕ indica um planeta gasoso ou rico em voláteis (acima de ${t.maxTransitionalRadius} R⊕), provavelmente sem superfície rochosa para manter oceanos.`
    );
  } else if (radiusEarth < t.minRockyRadius) {
    reasons.push(
      `Raio pequeno (${radiusEarth.toFixed(2)} R⊕, abaixo de ${t.minRockyRadius} R⊕) torna incerta a capacidade de reter uma atmosfera densa por bilhões de anos.`
    );
  } else if (radiusEarth > t.maxRockyRadius) {
    reasons.push(
      `Raio de ${radiusEarth.toFixed(2)} R⊕ fica na zona de transição entre super-Terra rochosa e mini-Netuno gasoso (${t.maxRockyRadius} a ${t.maxTransitionalRadius} R⊕).`
    );
  } else {
    reasons.push(
      `Raio de ${radiusEarth.toFixed(2)} R⊕ está na faixa compatível com planetas rochosos (${t.minRockyRadius} a ${t.maxRockyRadius} R⊕).`
    );
  }

  // Justificativa da temperatura de equilíbrio
  if (isTooCold) {
    reasons.push(
      `Temperatura de equilíbrio muito baixa (${equilibriumTempK} K / ${tempC} °C, abaixo de ${t.minExtremeTempK} K), onde a água tenderia a permanecer congelada.`
    );
  } else if (isTooHot) {
    reasons.push(
      `Temperatura de equilíbrio muito alta (${equilibriumTempK} K / ${tempC} °C, acima de ${t.maxExtremeTempK} K), favorecendo a evaporação da água.`
    );
  } else if (equilibriumTempK < t.minCandidateTempK) {
    reasons.push(
      `Temperatura de equilíbrio fria (${equilibriumTempK} K / ${tempC} °C): água líquida só seria viável com um efeito estufa bastante intenso.`
    );
  } else if (equilibriumTempK > t.maxCandidateTempK) {
    reasons.push(
      `Temperatura de equilíbrio elevada (${equilibriumTempK} K / ${tempC} °C): próximo ao limite em que um efeito estufa descontrolado pode evaporar oceanos.`
    );
  } else {
    reasons.push(
      `Temperatura de equilíbrio de ${equilibriumTempK} K (${tempC} °C) fica na janela compatível com água líquida caso exista atmosfera adequada (a Terra tem ~255 K de equilíbrio).`
    );
  }

  if (isGasOrIceGiant || isTooCold || isTooHot) {
    return {
      verdict: "unlikely",
      label: "Improvável",
      shortLabel: "Improvável",
      reasons,
      didacticNotice: HABITABILITY_DIDACTIC_NOTICE,
    };
  }

  if (isBorderlineRadius || isBorderlineTemp) {
    return {
      verdict: "indeterminate",
      label: "Indeterminado",
      shortLabel: "Indeterminado",
      reasons,
      didacticNotice: HABITABILITY_DIDACTIC_NOTICE,
    };
  }

  return {
    verdict: "candidate",
    label: "Possível candidato a água líquida",
    shortLabel: "Candidato",
    reasons,
    didacticNotice: HABITABILITY_DIDACTIC_NOTICE,
  };
}
