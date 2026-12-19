export interface NasaSpaceProbeSpec {
  id: string;
  namePt: string;
  launchYear: number;
  agency: string;
  /** Distância heliocêntrica aproximada de referência em Unidades Astronômicas (UA) */
  distanceAu: number;
  /** Velocidade aproximada em km/s em relação ao Sol */
  speedKmS: number;
  /** Ângulo orbital/azimutal de posicionamento ilustrativo na cena (rad) */
  azimuthRad: number;
  elevationY: number;
  visualOrbitRadius: number;
  statusLabel: string;
  summaryPt: string;
  sourceName: string;
  sourceUrl: string;
}

/**
 * 5 sondas reais da NASA com posições ilustrativas baseadas em distâncias
 * heliocêntricas aproximadas de referência (NASA/JPL Deep Space Network / Horizons).
 * Nota: valores de referência estáticos até integração direta ao Horizons.
 */
export const NASA_SPACE_PROBES: readonly NasaSpaceProbeSpec[] = [
  {
    id: "parker-solar-probe",
    namePt: "Parker Solar Probe",
    launchYear: 2018,
    agency: "NASA / APL",
    distanceAu: 0.45,
    speedKmS: 170,
    azimuthRad: 0.4,
    elevationY: 0.8,
    visualOrbitRadius: 7.2,
    statusLabel: "Ativa · Coroa Solar",
    summaryPt:
      "A sonda mais rápida já construída, projetada para atravessar a atmosfera externa do Sol protegida por um escudo térmico de carbono.",
    sourceName: "NASA Parker Solar Probe",
    sourceUrl: "https://science.nasa.gov/mission/parker-solar-probe/",
  },
  {
    id: "juno",
    namePt: "Juno",
    launchYear: 2011,
    agency: "NASA / JPL",
    distanceAu: 5.2,
    speedKmS: 13.1,
    azimuthRad: 1.9,
    elevationY: 1.6,
    visualOrbitRadius: 23.5,
    statusLabel: "Ativa · Órbita de Júpiter",
    summaryPt:
      "Orbita Júpiter estudando seu campo gravitacional, tempestades profundas e auroras polares intensas.",
    sourceName: "NASA Juno Mission",
    sourceUrl: "https://science.nasa.gov/mission/juno/",
  },
  {
    id: "new-horizons",
    namePt: "New Horizons",
    launchYear: 2006,
    agency: "NASA / APL",
    distanceAu: 60.5,
    speedKmS: 13.6,
    azimuthRad: 3.1,
    elevationY: -1.4,
    visualOrbitRadius: 43.0,
    statusLabel: "Ativa · Cinturão de Kuiper",
    summaryPt:
      "Realizou o primeiro sobrevoo próximo de Plutão (2015) e de Arrokoth (2019), seguindo hoje pelo Cinturão de Kuiper.",
    sourceName: "NASA New Horizons",
    sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
  },
  {
    id: "voyager-2",
    namePt: "Voyager 2",
    launchYear: 1977,
    agency: "NASA / JPL",
    distanceAu: 137.0,
    speedKmS: 15.4,
    azimuthRad: 4.5,
    elevationY: -3.2,
    visualOrbitRadius: 51.0,
    statusLabel: "Ativa · Espaço Interestelar",
    summaryPt:
      "Única sonda que visitou Júpiter, Saturno, Urano e Netuno; cruzou a heliopausa em novembro de 2018.",
    sourceName: "NASA/JPL Voyager Mission Status",
    sourceUrl: "https://science.nasa.gov/mission/voyager/where-are-they-now/",
  },
  {
    id: "voyager-1",
    namePt: "Voyager 1",
    launchYear: 1977,
    agency: "NASA / JPL",
    distanceAu: 165.0,
    speedKmS: 17.0,
    azimuthRad: 5.5,
    elevationY: 3.5,
    visualOrbitRadius: 56.0,
    statusLabel: "Ativa · Objeto Humano Mais Distante",
    summaryPt:
      "Objeto construído por humanos mais distante da Terra; carrega o Disco de Ouro com sons e imagens da humanidade.",
    sourceName: "NASA/JPL Voyager Mission Status",
    sourceUrl: "https://science.nasa.gov/mission/voyager/where-are-they-now/",
  },
];

const SECONDS_PER_AU = 499.00478; // 1 UA / c (IAU/SI)

export function formatProbeLightTime(distanceAu: number): string {
  const totalSec = Math.max(0, distanceAu) * SECONDS_PER_AU;
  if (totalSec < 60) {
    return `${Math.round(totalSec)} s de luz`;
  }
  const totalMin = totalSec / 60;
  if (totalMin < 60) {
    return `${totalMin.toFixed(1).replace(".", ",")} min de luz`;
  }
  const hours = Math.floor(totalMin / 60);
  const mins = Math.round(totalMin % 60);
  return `${hours} h ${String(mins).padStart(2, "0")} min de luz`;
}

export function computeProbeWorldPosition(
  probe: NasaSpaceProbeSpec,
  realScaleMode: boolean
): [number, number, number] {
  // Em escala real, mantém as sondas dentro do alcance visível da cena comprimindo UA > 30 logaritmicamente
  const realRadius =
    probe.distanceAu <= 30
      ? 4.6 + probe.distanceAu * 2.1
      : 4.6 + 30 * 2.1 + Math.log10(probe.distanceAu - 29) * 18;
  const r = realScaleMode ? Math.min(realRadius, 118) : probe.visualOrbitRadius;
  return [
    Math.cos(probe.azimuthRad) * r,
    probe.elevationY,
    Math.sin(probe.azimuthRad) * r,
  ];
}
