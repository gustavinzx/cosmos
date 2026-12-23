import { COSMOS_COLORS } from "../design/tokens.ts";
import { SPEED_OF_LIGHT_KM_S } from "../solar/ephemeris.ts";

export interface ExpeditionLeg {
  id: string;
  titlePt: string;
  distanceFromEarthKm: number;
  summaryPt: string;
  cinematicMomentPt: string;
  sceneTheme: "earthrise" | "mars" | "europa" | "saturn" | "pale-blue-dot";
}

export interface ExpeditionDefinition {
  id: string;
  titlePt: string;
  subtitlePt: string;
  targetNamePt: string;
  missionRefPt: string;
  accentToken: string;
  secondaryToken: string;
  maxDistanceKm: number;
  legs: readonly ExpeditionLeg[];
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
    missionRefPt: "Referência histórica: Apollo 8 (1968)",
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
        summaryPt:
          "Queima de saída da órbita baixa terrestre elevando a velocidade para cerca de 10,8 km/s em direção à gravidade lunar.",
        cinematicMomentPt:
          "A curvatura azul da atmosfera terrestre afasta-se sob o casco da cabine.",
        sceneTheme: "earthrise",
      },
      {
        id: "costa-lunar",
        titlePt: "2. Travessia Cislunar",
        distanceFromEarthKm: 192_200,
        summaryPt:
          "Meio caminho entre a Terra e a Lua. O atraso de rádio já ultrapassa meio segundo em cada sentido.",
        cinematicMomentPt:
          "Silêncio orbital com a Terra encolhendo para cerca de 3,8° de diâmetro aparente.",
        sceneTheme: "earthrise",
      },
      {
        id: "nascer-da-terra",
        titlePt: "3. Nascer da Terra",
        distanceFromEarthKm: 384_400,
        summaryPt:
          "Inserção em órbita lunar baixa; o comando em Houston ouve cada resposta com atraso total de ~2,56 s.",
        cinematicMomentPt:
          "A Terra emerge acima do horizonte cinzento e craterado da Lua — cena inspirada na foto AS08-14-2383.",
        sceneTheme: "earthrise",
      },
    ],
  },
  {
    id: "marte-hohmann",
    titlePt: "Transferência Hohmann até Marte",
    subtitlePt: "Janela sinódica → Cratera Jezero",
    targetNamePt: "Marte",
    missionRefPt: "Referência: NASA Mars Exploration Program",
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
        summaryPt:
          "Nave cruza a distância do ponto de Lagrange L1 em trajetória elíptica mínima de Hohmann.",
        cinematicMomentPt:
          "A Lua torna-se apenas um ponto luminoso próximo à Terra no retrovisor óptico.",
        sceneTheme: "mars",
      },
      {
        id: "cruzeiro-marte",
        titlePt: "2. Cruzeiro no Espaço Profundo",
        distanceFromEarthKm: 112_500_000,
        summaryPt:
          "Metade da distância média até Marte. Cada pergunta e resposta com a Terra leva mais de 12 minutos.",
        cinematicMomentPt:
          "Comunicações passam a ser totalmente assíncronas; manobras exigem autonomia de bordo.",
        sceneTheme: "mars",
      },
      {
        id: "chegada-jezero",
        titlePt: "3. Chegada a Marte",
        distanceFromEarthKm: 225_000_000,
        summaryPt:
          "Na distância média de 225 M km, o sinal só chega ao planeta após ~12,5 min — motivo pelo qual o pouso ocorre em modo autônomo.",
        cinematicMomentPt:
          "Horizonte ocre e atmosfera tênue de CO₂ sobre a região da Cratera Jezero.",
        sceneTheme: "mars",
      },
    ],
  },
  {
    id: "europa-clipper",
    titlePt: "Sobrevoo de Europa (Júpiter)",
    subtitlePt: "Além do cinturão → lua oceânica",
    targetNamePt: "Europa",
    missionRefPt: "Referência: NASA Europa Clipper / Juno",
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
        summaryPt:
          "Apesar da ficção científica, os asteroides reais são separados em média por centenas de milhares de quilômetros.",
        cinematicMomentPt:
          "Passagem silenciosa por um espaço quase vazio rumo ao Sistema Solar exterior.",
        sceneTheme: "europa",
      },
      {
        id: "magnetosfera-jupiter",
        titlePt: "2. Magnetosfera de Júpiter",
        distanceFromEarthKm: 778_000_000,
        summaryPt:
          "A intensa radiação aprisionada pelo campo magnético joviano exige blindagem em cofre de alumínio e titânio.",
        cinematicMomentPt:
          "Faixas equatoriais de Júpiter e a Grande Mancha Vermelha ocupam toda a janela.",
        sceneTheme: "europa",
      },
      {
        id: "rasante-europa",
        titlePt: "3. Rasante sobre Europa",
        distanceFromEarthKm: 778_500_000,
        summaryPt:
          "Fraturas avermelhadas na crosta de gelo indicam um oceano salgado subterrâneo sob aquecimento de maré.",
        cinematicMomentPt:
          "Atraso de rádio de ~43 minutos (só ida) impede qualquer controle manual da Terra.",
        sceneTheme: "europa",
      },
    ],
  },
  {
    id: "saturno-cassini",
    titlePt: "Grande Finale nos Anéis de Saturno",
    subtitlePt: "9,5 UA → mergulho entre os anéis",
    targetNamePt: "Saturno",
    missionRefPt: "Referência: NASA/ESA/ASI Cassini-Huygens",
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
        summaryPt:
          "A maior lua de Saturno curva a trajetória da sonda economizando propelente para a órbita final.",
        cinematicMomentPt:
          "Neblina alaranjada de nitrogênio e metano de Titã atravessa a contraluz solar.",
        sceneTheme: "saturn",
      },
      {
        id: "gap-aneis",
        titlePt: "2. Fenda entre Planeta e Anéis",
        distanceFromEarthKm: 1_434_000_000,
        summaryPt:
          "Mergulho no vão de ~2.000 km entre as nuvens superiores de Saturno e a borda interna do anel D.",
        cinematicMomentPt:
          "A luz leva cerca de 1 h 19 min para percorrer a distância até as antenas da Deep Space Network.",
        sceneTheme: "saturn",
      },
      {
        id: "mergulho-final",
        titlePt: "3. Desintegração Científica",
        distanceFromEarthKm: 1_434_000_000,
        summaryPt:
          "Em 2017 a Cassini entrou na atmosfera saturniana para proteger potenciais ambientes habitáveis em Encélado e Titã.",
        cinematicMomentPt:
          "Últimos pacotes de composição atmosférica transmitidos antes da perda definitiva do sinal.",
        sceneTheme: "saturn",
      },
    ],
  },
  {
    id: "heliopausa-voyager",
    titlePt: "Heliopausa & Pálido Ponto Azul",
    subtitlePt: "40 UA → 122 UA (meio interestelar)",
    targetNamePt: "Espaço Interestelar",
    missionRefPt: "Referência: NASA/JPL Voyager 1",
    accentToken: COSMOS_COLORS.coldData,
    secondaryToken: COSMOS_COLORS.lineStrong,
    maxDistanceKm: 18_250_000_000,
    source: {
      name: "NASA Science — Voyager Interstellar Mission",
      url: "https://science.nasa.gov/mission/voyager/",
    },
    legs: [
      {
        id: "retrato-familia",
        titlePt: "1. Pálido Ponto Azul (40 UA)",
        distanceFromEarthKm: 6_000_000_000,
        summaryPt:
          "Em 14/02/1990 a Voyager 1 girou sua câmera para trás e registrou a Terra com menos de um pixel de largura.",
        cinematicMomentPt:
          "Um único ponto azul-claro suspenso num feixe disperso de luz solar.",
        sceneTheme: "pale-blue-dot",
      },
      {
        id: "choque-terminacao",
        titlePt: "2. Choque de Terminação (~94 UA)",
        distanceFromEarthKm: 14_060_000_000,
        summaryPt:
          "Fronteira onde o vento solar desacelera bruscamente de supersônico para subsônico.",
        cinematicMomentPt:
          "O Sol brilha como uma estrela intensa, mas sem disco perceptível a olho nu.",
        sceneTheme: "pale-blue-dot",
      },
      {
        id: "fronteira-heliopausa",
        titlePt: "3. Heliopausa (122 UA)",
        distanceFromEarthKm: 18_250_000_000,
        summaryPt:
          "Em 2012 a Voyager 1 atravessou a heliopausa e entrou no meio interestelar. O sinal leva quase 17 horas só para ir.",
        cinematicMomentPt:
          "Telemetria de baixa taxa (centenas de bps) e o Disco de Ouro seguindo em deriva cósmica.",
        sceneTheme: "pale-blue-dot",
      },
    ],
  },
];

export function getExpeditionById(id: string): ExpeditionDefinition | null {
  return COSMOS_EXPEDITIONS.find((e) => e.id === id) ?? null;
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
