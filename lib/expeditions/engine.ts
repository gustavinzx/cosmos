import { COSMOS_COLORS } from "../design/tokens.ts";
import { SPEED_OF_LIGHT_KM_S } from "../solar/ephemeris.ts";

export interface ExpeditionLeg {
  id: string;
  titlePt: string;
  distanceFromEarthKm: number;
  durationSec: number;
  cruiseSpeedKmS: number;
  summaryPt: string;
  cinematicMomentPt: string;
  checkpointFactPt: string;
  sceneTheme: "earthrise" | "mars" | "europa" | "saturn" | "pale-blue-dot";
}

export interface ExpeditionBeyondSolarHandoff {
  mapNodeId: string;
  mapBandId:
    "heliopausa-oort" | "estrelas-proximas" | "via-lactea" | "grupo-local";
  labelPt: string;
  notePt: string;
}

export interface ExpeditionDefinition {
  id: string;
  titlePt: string;
  subtitlePt: string;
  targetNamePt: string;
  solarTargetId: "terra" | "marte" | "jupiter" | "saturno" | "netuno";
  missionRefPt: string;
  spacecraftModelPath: string;
  spacecraftLabelPt: string;
  accentToken: string;
  secondaryToken: string;
  maxDistanceKm: number;
  beyondSolarHandoff?: ExpeditionBeyondSolarHandoff;
  legs: readonly ExpeditionLeg[];
  source: {
    name: string;
    url: string;
  };
}

export interface DeepSpace2DExpedition {
  id: string;
  mapNodeId: string;
  titlePt: string;
  subtitlePt: string;
  distanceLy: number;
  oneWayLightLabel: string;
  isSimulated: true;
  source: {
    name: string;
    url: string;
  };
}

export interface LiveSpaceInput {
  cmeCount: number;
  maxFlareClass: string | null;
  closestAsteroidName: string | null;
  closestAsteroidLd: number | null;
  liveDataAvailable: boolean;
}

export interface ExpeditionEventOption {
  id: string;
  labelPt: string;
  outcomePt: string;
  isOptimal: boolean;
}

export interface ExpeditionLiveEvent {
  id: string;
  kind: "clima-solar" | "asteroide";
  sourceLabelPt: string;
  titlePt: string;
  telemetryPt: string;
  isSimulated: boolean;
  options: readonly ExpeditionEventOption[];
}

export function computeOneWayLightDelaySec(distanceKm: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return 0;
  return distanceKm / SPEED_OF_LIGHT_KM_S;
}

export function computeRoundTripLightDelaySec(distanceKm: number): number {
  return computeOneWayLightDelaySec(distanceKm) * 2;
}

export function formatRadioDelay(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0 s";
  if (seconds < 60) {
    return `${seconds.toLocaleString("pt-BR", { minimumFractionDigits: seconds < 10 ? 2 : 1, maximumFractionDigits: seconds < 10 ? 2 : 1 })} s`;
  }
  const totalSec = Math.round(seconds);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (hours > 0) {
    return `${hours} h ${minutes.toString().padStart(2, "0")} min`;
  }
  return `${minutes} min ${secs.toString().padStart(2, "0")} s`;
}

export const COSMOS_EXPEDITIONS: readonly ExpeditionDefinition[] = [
  {
    id: "terra-lua",
    titlePt: "Operação Nascer da Terra",
    subtitlePt: "Órbita terrestre → inserção lunar",
    targetNamePt: "Lua",
    solarTargetId: "terra",
    missionRefPt: "Referência histórica: Apollo 8 (1968)",
    spacecraftModelPath: "/models/nasa-apollo-lm.glb",
    spacecraftLabelPt: "Módulo Lunar Apollo (modelo NASA 3D)",
    accentToken: COSMOS_COLORS.coldData,
    secondaryToken: COSMOS_COLORS.cream,
    maxDistanceKm: 384_400,
    source: {
      name: "NASA — Apollo 8 & Earthrise",
      url: "https://www.nasa.gov/mission/apollo-8/",
    },
    legs: [
      {
        id: "leo-tli",
        titlePt: "1. Injeção Translunar (TLI)",
        distanceFromEarthKm: 420,
        durationSec: 24,
        cruiseSpeedKmS: 10.8,
        summaryPt:
          "Queima de saída da órbita baixa terrestre elevando a velocidade para cerca de 10,8 km/s em direção à gravidade lunar.",
        cinematicMomentPt:
          "A curvatura azul da atmosfera terrestre afasta-se sob o casco da cabine.",
        checkpointFactPt:
          "O terceiro estágio S-IVB do Saturno V reacendeu em órbita para lançar a Apollo 8 rumo à Lua.",
        sceneTheme: "earthrise",
      },
      {
        id: "costa-lunar",
        titlePt: "2. Travessia Cislunar",
        distanceFromEarthKm: 192_200,
        durationSec: 26,
        cruiseSpeedKmS: 1.5,
        summaryPt:
          "Meio caminho entre a Terra e a Lua. O atraso de rádio já ultrapassa meio segundo em cada sentido.",
        cinematicMomentPt:
          "Silêncio orbital com a Terra encolhendo para cerca de 3,8° de diâmetro aparente.",
        checkpointFactPt:
          "Durante o cruzeiro, a nave desacelerou continuamente sob a atração gravitacional da Terra até cruzar o ponto de equilíbrio.",
        sceneTheme: "earthrise",
      },
      {
        id: "nascer-da-terra",
        titlePt: "3. Nascer da Terra",
        distanceFromEarthKm: 384_400,
        durationSec: 28,
        cruiseSpeedKmS: 1.6,
        summaryPt:
          "Inserção em órbita lunar baixa; o comando em Houston ouve cada resposta com atraso total de ~2,56 s.",
        cinematicMomentPt:
          "A Terra emerge acima do horizonte cinzento e craterado da Lua — cena inspirada na foto AS08-14-2383.",
        checkpointFactPt:
          "A icônica fotografia Earthrise foi registrada por William Anders na véspera de Natal de 1968.",
        sceneTheme: "earthrise",
      },
    ],
  },
  {
    id: "marte-hohmann",
    titlePt: "Transferência Hohmann até Marte",
    subtitlePt: "Janela sinódica → Cratera Jezero",
    targetNamePt: "Marte",
    solarTargetId: "marte",
    missionRefPt: "Referência: NASA Mars Exploration Program",
    spacecraftModelPath: "/models/nasa-mars-rover.glb",
    spacecraftLabelPt: "Conjunto Marte (modelo NASA 3D)",
    accentToken: COSMOS_COLORS.ignition,
    secondaryToken: COSMOS_COLORS.sunGold,
    maxDistanceKm: 225_000_000,
    source: {
      name: "NASA Science — Mars Exploration",
      url: "https://science.nasa.gov/mars/",
    },
    legs: [
      {
        id: "escape-terra",
        titlePt: "1. Saída Interplanetária",
        distanceFromEarthKm: 1_500_000,
        durationSec: 26,
        cruiseSpeedKmS: 32.7,
        summaryPt:
          "Nave cruza a distância do ponto de Lagrange L1 em trajetória elíptica mínima de Hohmann.",
        cinematicMomentPt:
          "A Lua torna-se apenas um ponto luminoso próximo à Terra no retrovisor óptico.",
        checkpointFactPt:
          "A janela de transferência mínima entre Terra e Marte abre aproximadamente a cada 26 meses.",
        sceneTheme: "mars",
      },
      {
        id: "cruzeiro-marte",
        titlePt: "2. Cruzeiro no Espaço Profundo",
        distanceFromEarthKm: 112_500_000,
        durationSec: 30,
        cruiseSpeedKmS: 27.4,
        summaryPt:
          "Metade da distância média até Marte. Cada pergunta e resposta com a Terra leva mais de 12 minutos.",
        cinematicMomentPt:
          "Comunicações passam a ser totalmente assíncronas; manobras exigem autonomia de bordo.",
        checkpointFactPt:
          "O atraso de ida e volta impede pilotar pousos ou desvios em tempo real a partir de centros terrestres.",
        sceneTheme: "mars",
      },
      {
        id: "chegada-jezero",
        titlePt: "3. Chegada a Marte",
        distanceFromEarthKm: 225_000_000,
        durationSec: 32,
        cruiseSpeedKmS: 24.1,
        summaryPt:
          "Na distância média de 225 M km, o sinal só chega ao planeta após ~12,5 min — motivo pelo qual o pouso ocorre em modo autônomo.",
        cinematicMomentPt:
          "Horizonte ocre e atmosfera tênue de CO₂ sobre a região da Cratera Jezero.",
        checkpointFactPt:
          "Os 'sete minutos de terror' da entrada atmosférica acontecem integralmente sob computador de bordo.",
        sceneTheme: "mars",
      },
    ],
  },
  {
    id: "europa-clipper",
    titlePt: "Sobrevoo de Europa (Júpiter)",
    subtitlePt: "Além do cinturão → lua oceânica",
    targetNamePt: "Europa",
    solarTargetId: "jupiter",
    missionRefPt: "Referência: NASA Europa Clipper / Juno",
    spacecraftModelPath: "/models/nasa-juno.glb",
    spacecraftLabelPt: "Sonda Joviana Juno (modelo NASA 3D)",
    accentToken: COSMOS_COLORS.sunGold,
    secondaryToken: COSMOS_COLORS.coldData,
    maxDistanceKm: 778_500_000,
    source: {
      name: "NASA Science — Europa Clipper",
      url: "https://science.nasa.gov/mission/europa-clipper/",
    },
    legs: [
      {
        id: "cinturao-asteroides",
        titlePt: "1. Cinturão de Asteroides",
        distanceFromEarthKm: 400_000_000,
        durationSec: 28,
        cruiseSpeedKmS: 20.5,
        summaryPt:
          "Apesar da ficção científica, os asteroides reais são separados em média por centenas de milhares de quilômetros.",
        cinematicMomentPt:
          "Passagem silenciosa por um espaço quase vazio rumo ao Sistema Solar exterior.",
        checkpointFactPt:
          "A probabilidade de uma sonda colidir acidentalmente ao cruzar o cinturão principal é extremamente baixa.",
        sceneTheme: "europa",
      },
      {
        id: "magnetosfera-jupiter",
        titlePt: "2. Magnetosfera de Júpiter",
        distanceFromEarthKm: 778_000_000,
        durationSec: 32,
        cruiseSpeedKmS: 13.1,
        summaryPt:
          "A intensa radiação aprisionada pelo campo magnético joviano exige blindagem em cofre de alumínio e titânio.",
        cinematicMomentPt:
          "Faixas equatoriais de Júpiter e a Grande Mancha Vermelha ocupam toda a janela.",
        checkpointFactPt:
          "Por isso a Europa Clipper realiza dezenas de sobrevoos rápidos em vez de permanecer em órbita fixa baixa de Europa.",
        sceneTheme: "europa",
      },
      {
        id: "rasante-europa",
        titlePt: "3. Rasante sobre Europa",
        distanceFromEarthKm: 778_500_000,
        durationSec: 30,
        cruiseSpeedKmS: 13.7,
        summaryPt:
          "Fraturas avermelhadas na crosta de gelo indicam um oceano salgado subterrâneo sob aquecimento de maré.",
        cinematicMomentPt:
          "Atraso de rádio de ~43 minutos (só ida) impede qualquer controle manual da Terra.",
        checkpointFactPt:
          "Estima-se que o oceano subsuperficial de Europa possa conter cerca do dobro de água líquida de todos os oceanos da Terra.",
        sceneTheme: "europa",
      },
    ],
  },
  {
    id: "saturno-cassini",
    titlePt: "Grande Finale nos Anéis de Saturno",
    subtitlePt: "9,5 UA → mergulho entre os anéis",
    targetNamePt: "Saturno",
    solarTargetId: "saturno",
    missionRefPt: "Referência: NASA/ESA/ASI Cassini-Huygens",
    spacecraftModelPath: "/models/nasa-cassini.glb",
    spacecraftLabelPt: "Sonda Cassini-Huygens (modelo NASA 3D)",
    accentToken: COSMOS_COLORS.cream,
    secondaryToken: COSMOS_COLORS.sunGold,
    maxDistanceKm: 1_434_000_000,
    source: {
      name: "NASA Science — Cassini-Huygens",
      url: "https://science.nasa.gov/mission/cassini/",
    },
    legs: [
      {
        id: "aproximacao-tita",
        titlePt: "1. Assistência Gravitacional em Titã",
        distanceFromEarthKm: 1_432_000_000,
        durationSec: 28,
        cruiseSpeedKmS: 9.6,
        summaryPt:
          "A maior lua de Saturno curva a trajetória da sonda economizando propelente para a órbita final.",
        cinematicMomentPt:
          "Neblina alaranjada de nitrogênio e metano de Titã atravessa a contraluz solar.",
        checkpointFactPt:
          "Ao longo de 13 anos em Saturno, a Cassini usou sobrevoos em Titã como 'estilingue' gravitacional mais de cem vezes.",
        sceneTheme: "saturn",
      },
      {
        id: "gap-aneis",
        titlePt: "2. Fenda entre Planeta e Anéis",
        distanceFromEarthKm: 1_434_000_000,
        durationSec: 34,
        cruiseSpeedKmS: 34.4,
        summaryPt:
          "Mergulho no vão de ~2.000 km entre as nuvens superiores de Saturno e a borda interna do anel D.",
        cinematicMomentPt:
          "A luz leva cerca de 1 h 19 min para percorrer a distância até as antenas da Deep Space Network.",
        checkpointFactPt:
          "Os anéis principais de Saturno se estendem por centenas de milhares de quilômetros, mas têm espessura média de apenas dezenas de metros.",
        sceneTheme: "saturn",
      },
      {
        id: "mergulho-final",
        titlePt: "3. Desintegração Científica",
        distanceFromEarthKm: 1_434_000_000,
        durationSec: 30,
        cruiseSpeedKmS: 31.0,
        summaryPt:
          "Em 2017 a Cassini entrou na atmosfera saturniana para proteger potenciais ambientes habitáveis em Encélado e Titã.",
        cinematicMomentPt:
          "Últimos pacotes de composição atmosférica transmitidos antes da perda definitiva do sinal.",
        checkpointFactPt:
          "Até perder contato em 15/09/2017, a sonda manteve sua antena apontada para a Terra transmitindo dados em tempo real.",
        sceneTheme: "saturn",
      },
    ],
  },
  {
    id: "heliopausa-voyager",
    titlePt: "Heliopausa & Pálido Ponto Azul",
    subtitlePt: "40 UA → 122 UA (meio interestelar)",
    targetNamePt: "Espaço Interestelar",
    solarTargetId: "netuno",
    missionRefPt: "Referência: NASA/JPL Voyager 1",
    spacecraftModelPath: "/models/nasa-voyager.glb",
    spacecraftLabelPt: "Sonda Voyager 1 (modelo NASA 3D)",
    accentToken: COSMOS_COLORS.coldData,
    secondaryToken: COSMOS_COLORS.lineStrong,
    maxDistanceKm: 18_250_000_000,
    beyondSolarHandoff: {
      mapNodeId: "heliopausa-voyager-1",
      mapBandId: "heliopausa-oort",
      labelPt: "Continuar além da Heliopausa no Mapa 2D (Viagem simulada)",
      notePt:
        "Acima de 122 UA, a jornada interestelar segue no Mapa do Universo 2D em escala logarítmica.",
    },
    source: {
      name: "NASA Science — Voyager Interstellar Mission",
      url: "https://science.nasa.gov/mission/voyager/",
    },
    legs: [
      {
        id: "retrato-familia",
        titlePt: "1. Pálido Ponto Azul (40 UA)",
        distanceFromEarthKm: 6_000_000_000,
        durationSec: 30,
        cruiseSpeedKmS: 17.0,
        summaryPt:
          "Em 14/02/1990 a Voyager 1 girou sua câmera para trás e registrou a Terra com menos de um pixel de largura.",
        cinematicMomentPt:
          "Um único ponto azul-claro suspenso num feixe disperso de luz solar.",
        checkpointFactPt:
          "O retrato 'Pálido Ponto Azul' foi tirado a cerca de 40 UA (6 bilhões de km) — bem antes de a sonda cruzar a heliopausa.",
        sceneTheme: "pale-blue-dot",
      },
      {
        id: "choque-terminacao",
        titlePt: "2. Choque de Terminação (~94 UA)",
        distanceFromEarthKm: 14_060_000_000,
        durationSec: 32,
        cruiseSpeedKmS: 17.0,
        summaryPt:
          "Fronteira onde o vento solar desacelera bruscamente de supersônico para subsônico.",
        cinematicMomentPt:
          "O Sol brilha como uma estrela intensa, mas sem disco perceptível a olho nu.",
        checkpointFactPt:
          "A Voyager 1 cruzou o choque de terminação em dezembro de 2004, detectando queda súbita na velocidade do plasma solar.",
        sceneTheme: "pale-blue-dot",
      },
      {
        id: "fronteira-heliopausa",
        titlePt: "3. Heliopausa (122 UA)",
        distanceFromEarthKm: 18_250_000_000,
        durationSec: 35,
        cruiseSpeedKmS: 16.9,
        summaryPt:
          "Em 2012 a Voyager 1 atravessou a heliopausa e entrou no meio interestelar. O sinal leva quase 17 horas só para ir.",
        cinematicMomentPt:
          "Telemetria de baixa taxa (centenas de bps) e o Disco de Ouro seguindo em deriva cósmica.",
        checkpointFactPt:
          "A 122 UA, um comando enviado hoje e sua resposta levam quase 34 horas para completar ida e volta à velocidade da luz.",
        sceneTheme: "pale-blue-dot",
      },
    ],
  },
];

export const DEEP_SPACE_2D_EXPEDITIONS: readonly DeepSpace2DExpedition[] = [
  {
    id: "proxima-centauri-2d",
    mapNodeId: "proxima-centauri",
    titlePt: "Salto a Proxima Centauri",
    subtitlePt: "Estrela mais próxima do Sol · Proxima b",
    distanceLy: 4.24,
    oneWayLightLabel: "4,24 anos",
    isSimulated: true,
    source: {
      name: "NASA Exoplanet Catalog",
      url: "https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/",
    },
  },
  {
    id: "trappist-1-2d",
    mapNodeId: "trappist-1",
    titlePt: "Sistema TRAPPIST-1",
    subtitlePt: "7 planetas rochosos ao redor de anã ultrafria",
    distanceLy: 40.7,
    oneWayLightLabel: "40,7 anos",
    isSimulated: true,
    source: {
      name: "NASA Science — TRAPPIST-1",
      url: "https://science.nasa.gov/exoplanet-catalog/trappist-1-e/",
    },
  },
  {
    id: "centro-galactico-2d",
    mapNodeId: "sagitario-a",
    titlePt: "Centro da Via Láctea · Sagitário A*",
    subtitlePt: "Buraco negro supermassivo no núcleo galáctico",
    distanceLy: 26_000,
    oneWayLightLabel: "~26.000 anos",
    isSimulated: true,
    source: {
      name: "Event Horizon Telescope / ESO",
      url: "https://www.eso.org/public/news/eso2208-eht-mw/",
    },
  },
  {
    id: "andromeda-2d",
    mapNodeId: "andromeda",
    titlePt: "Galáxia de Andrômeda (M31)",
    subtitlePt:
      "Vizinha espiral do Grupo Local · Sem planetas confirmados fora da Via Láctea",
    distanceLy: 2_537_000,
    oneWayLightLabel: "~2,54 milhões de anos",
    isSimulated: true,
    source: {
      name: "NASA Science — Andromeda",
      url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/",
    },
  },
];

export interface ExpeditionRocketTarget {
  targetBodyId: ExpeditionDefinition["solarTargetId"];
  throttleTier: number;
  suggest2DMapHandoff: boolean;
  mapNodeId: string | null;
}

export function resolveExpeditionRocketTarget(
  expeditionId: string,
  legIdx: number
): ExpeditionRocketTarget {
  const exp = getExpeditionById(expeditionId) ?? COSMOS_EXPEDITIONS[0];
  const safeLeg = Math.max(0, Math.min(exp.legs.length - 1, legIdx));
  const throttleTier =
    exp.id === "terra-lua" ? 1 : exp.id === "heliopausa-voyager" ? 3 : 2;
  const handoff = exp.beyondSolarHandoff;
  return {
    targetBodyId: exp.solarTargetId,
    throttleTier,
    suggest2DMapHandoff: Boolean(handoff) && safeLeg >= exp.legs.length - 1,
    mapNodeId: handoff?.mapNodeId ?? null,
  };
}

export function parseExpeditionQueryParam(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  const match = COSMOS_EXPEDITIONS.find((e) => e.id === normalized);
  return match ? match.id : null;
}

export function mapLiveTelemetryToLiveSpaceInput(
  weather:
    | {
        cmes?: unknown[];
        flares?: Array<{ classType?: string }>;
      }
    | null
    | undefined,
  asteroids:
    | {
        closestAsteroid?: {
          name?: string;
          missDistanceLunar?: number;
        } | null;
        asteroids?: Array<{
          name?: string;
          missDistanceLunar?: number;
        }>;
      }
    | null
    | undefined
): LiveSpaceInput {
  const hasWeather = Boolean(weather);
  const firstAst = asteroids?.closestAsteroid ?? asteroids?.asteroids?.[0];
  const hasAst = Boolean(firstAst);
  if (!hasWeather && !hasAst) {
    return {
      cmeCount: 0,
      maxFlareClass: null,
      closestAsteroidName: null,
      closestAsteroidLd: null,
      liveDataAvailable: false,
    };
  }
  return {
    cmeCount: weather?.cmes?.length ?? 0,
    maxFlareClass: weather?.flares?.[0]?.classType ?? null,
    closestAsteroidName: firstAst?.name ?? null,
    closestAsteroidLd:
      typeof firstAst?.missDistanceLunar === "number"
        ? firstAst.missDistanceLunar
        : null,
    liveDataAvailable: true,
  };
}

export function getExpeditionById(id: string): ExpeditionDefinition | null {
  return COSMOS_EXPEDITIONS.find((e) => e.id === id) ?? null;
}

export function interpolateExpeditionDistanceKm(
  expedition: ExpeditionDefinition,
  legIdx: number,
  legProgress: number
): number {
  const safeIdx = Math.max(0, Math.min(expedition.legs.length - 1, legIdx));
  const clamped = Math.max(0, Math.min(1, legProgress));
  const target = expedition.legs[safeIdx].distanceFromEarthKm;
  if (safeIdx === 0) {
    const startKm = Math.min(420, target);
    return Math.round(startKm + (target - startKm) * clamped);
  }
  const prev = expedition.legs[safeIdx - 1].distanceFromEarthKm;
  return Math.round(prev + (target - prev) * clamped);
}

export function computeOverallExpeditionProgress(
  expedition: ExpeditionDefinition,
  legIdx: number,
  legProgress: number
): number {
  const totalLegs = expedition.legs.length;
  if (totalLegs === 0) return 0;
  const safeIdx = Math.max(0, Math.min(totalLegs - 1, legIdx));
  const clamped = Math.max(0, Math.min(1, legProgress));
  return Math.round(((safeIdx + clamped) / totalLegs) * 100);
}

export interface FlightAdvanceResult {
  legIdx: number;
  legProgress: number;
  legChanged: boolean;
  checkpointReached: boolean;
  completed: boolean;
}

export function advanceFlightState(
  expedition: ExpeditionDefinition,
  legIdx: number,
  legProgress: number,
  deltaSec: number,
  speedMultiplier: number
): FlightAdvanceResult {
  const safeIdx = Math.max(0, Math.min(expedition.legs.length - 1, legIdx));
  const currentLeg = expedition.legs[safeIdx];
  const duration = Math.max(1, currentLeg.durationSec);
  const step = Math.max(0, deltaSec) * Math.max(0.25, speedMultiplier);
  const rawNext = Math.max(0, legProgress) + step / duration;

  if (rawNext < 1) {
    const checkpointReached = legProgress < 0.5 && rawNext >= 0.5;
    return {
      legIdx: safeIdx,
      legProgress: rawNext,
      legChanged: false,
      checkpointReached,
      completed: false,
    };
  }

  if (safeIdx + 1 < expedition.legs.length) {
    return {
      legIdx: safeIdx + 1,
      legProgress: 0,
      legChanged: true,
      checkpointReached: legProgress < 0.5,
      completed: false,
    };
  }

  return {
    legIdx: safeIdx,
    legProgress: 1,
    legChanged: false,
    checkpointReached: legProgress < 0.5,
    completed: true,
  };
}

/**
 * Gera decisões de bordo conectadas aos dados reais de clima solar e asteroides.
 * Quando a API não estiver disponível, rotula claramente como simulação educativa.
 */
export function buildLiveMissionEvents(
  expeditionId: string,
  live: LiveSpaceInput
): ExpeditionLiveEvent[] {
  const isSimulated = !live.liveDataAvailable;
  const target = getExpeditionById(expeditionId)?.targetNamePt ?? "destino";

  const hasSolarStorm =
    live.cmeCount > 0 ||
    (live.maxFlareClass !== null &&
      (live.maxFlareClass.startsWith("M") ||
        live.maxFlareClass.startsWith("X")));

  const solarEvent: ExpeditionLiveEvent = {
    id: `ev-solar-${expeditionId}`,
    kind: "clima-solar",
    sourceLabelPt: isSimulated
      ? "Evento simulado (dados ao vivo indisponíveis)"
      : "Dados reais · NASA DONKI / NOAA SWPC",
    titlePt: hasSolarStorm
      ? `Atividade solar detectada rumo a ${target}`
      : `Monitoramento de rotina do vento solar`,
    telemetryPt: isSimulated
      ? "Simulação didática: CME moderada hipotética · classe M1.2"
      : `${live.cmeCount} CME(s) nos últimos 30 dias · Maior erupção: ${live.maxFlareClass ?? "sem registro"}`,
    isSimulated,
    options: [
      {
        id: "shield-safe",
        labelPt: "Orientar escudo frontal e pausar instrumentos sensíveis",
        outcomePt:
          "Decisão nominal: reduz a dose de partículas carregadas na eletrônica de bordo e preserva a comunicação.",
        isOptimal: true,
      },
      {
        id: "ignore-storm",
        labelPt: "Manter sensores expostos e ignorar alerta de plasma",
        outcomePt:
          "Risco elevado: prótons energéticos podem gerar ruído de memória (bit-flips) e degradação dos painéis solares.",
        isOptimal: false,
      },
    ],
  };

  const asteroidText =
    !isSimulated && live.closestAsteroidName
      ? `${live.closestAsteroidName} · ${live.closestAsteroidLd?.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) ?? "—"} distâncias lunares`
      : "Simulação didática: objeto próximo hipotético a 12,4 distâncias lunares";

  const asteroidEvent: ExpeditionLiveEvent = {
    id: `ev-ast-${expeditionId}`,
    kind: "asteroide",
    sourceLabelPt: isSimulated
      ? "Evento simulado (dados ao vivo indisponíveis)"
      : "Dados reais · NASA NeoWs",
    titlePt: "Verificação de conjunção com asteroide próximo",
    telemetryPt: asteroidText,
    isSimulated,
    options: [
      {
        id: "radar-check",
        labelPt: "Recalcular efeméride e manter margem de segurança",
        outcomePt:
          "Correto: mesmo objetos rotulados como PHA passam quase sempre muito além da Lua; a conferência evita desvios desnecessários.",
        isOptimal: true,
      },
      {
        id: "burn-all",
        labelPt: "Executar queima máxima de emergência sem conferir órbita",
        outcomePt:
          "Desperdício crítico de propelente (Δv): alterar a trajetória sem confirmar a solução orbital compromete o restante da expedição.",
        isOptimal: false,
      },
    ],
  };

  return [solarEvent, asteroidEvent];
}
