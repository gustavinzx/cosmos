import type { ApodData } from "@/types/nasa";
import { formatIsoDatePtBr } from "@/lib/dashboard/format";

interface TopicRule {
  pattern: RegExp;
  ptSummary: string;
}

const TOPIC_RULES: readonly TopicRule[] = [
  {
    pattern: /\b(nebula|nebulae|molecular cloud|dust cloud|pillar)/i,
    ptSummary:
      "O registro mostra uma nebulosa — uma imensa nuvem de gás e poeira interestelar onde estrelas podem se formar ou onde estrelas antigas liberaram suas camadas externas.",
  },
  {
    pattern: /\b(galax(y|ies)|spiral|milky way|andromeda|local group)/i,
    ptSummary:
      "A cena destaca uma galáxia, um sistema gravitacional que reúne bilhões de estrelas, gás, poeira e matéria escura separados por vastas distâncias cósmicas.",
  },
  {
    pattern: /\b(aurora|aurorae|northern lights|southern lights|geomagnetic)/i,
    ptSummary:
      "O fenômeno retratado é uma aurora, causada pela interação de partículas carregadas do vento solar com gases da alta atmosfera da Terra.",
  },
  {
    pattern: /\b(eclipse|lunar eclipse|solar eclipse|totality|corona)/i,
    ptSummary:
      "A observação registra um eclipse, alinhamento entre Sol, Terra e Lua que permite estudar sombras celestes ou a atmosfera externa solar.",
  },
  {
    pattern: /\b(comet|meteor|perseid|geminid|leonid|bolide)/i,
    ptSummary:
      "O destaque envolve pequenos corpos do Sistema Solar (cometas ou meteoros), fragmentos de gelo e poeira remanescentes da formação planetária.",
  },
  {
    pattern: /\b(supernova|pulsar|neutron star|black hole|remnant)/i,
    ptSummary:
      "O objeto observado está ligado aos estágios finais da evolução de estrelas massivas, que devolvem elementos pesados ao espaço ao redor.",
  },
  {
    pattern:
      /\b(planet|mars|jupiter|saturn|venus|mercury|moon|lunar|sun|solar)/i,
    ptSummary:
      "A imagem foca corpos do nosso próprio Sistema Solar, ajudando a observar sua superfície, atmosfera ou movimento aparente no céu.",
  },
  {
    pattern: /\b(star cluster|globular|open cluster|constellation|stars?)\b/i,
    ptSummary:
      "O campo estelar mostra estrelas e aglomerados observados a partir da luz que viajou por anos ou milhares de anos até chegar aos instrumentos.",
  },
];

const INSTRUMENT_RULES: readonly TopicRule[] = [
  {
    pattern: /\b(james webb|jwst)\b/i,
    ptSummary:
      "Os dados envolvem o Telescópio Espacial James Webb (JWST), que observa principalmente no infravermelho para enxergar através da poeira cósmica.",
  },
  {
    pattern: /\b(hubble)\b/i,
    ptSummary:
      "A observação conta com o Telescópio Espacial Hubble, operando acima da atmosfera terrestre para obter nitidez elevada.",
  },
  {
    pattern: /\b(chandra|x-ray)\b/i,
    ptSummary:
      "Parte da imagem utiliza observações em raios X, revelando regiões de gás extremamente quente invisíveis ao olho humano.",
  },
];

export interface ApodSummaryResult {
  sentences: string[];
  isEnglishOriginal: boolean;
}

function detectEnglish(text: string): boolean {
  const sample = text.toLowerCase();
  const englishHits = (
    sample.match(/\b(the|and|of|with|from|this|that|light|stars?|image)\b/g) ??
    []
  ).length;
  return englishHits >= 3;
}

/**
 * Gera 2 a 3 frases didáticas em português a partir dos metadados e do campo
 * `explanation` da NASA, sem depender de IA externa e sem inventar medidas.
 */
export function buildApodSimpleSummary(apod: ApodData): ApodSummaryResult {
  const combined = `${apod.title} ${apod.explanation}`;
  const sentences: string[] = [];

  const mediaLabel =
    apod.mediaType === "video"
      ? "um vídeo astronômico"
      : "uma imagem astronômica";

  sentences.push(
    `Em ${formatIsoDatePtBr(apod.date)}, a NASA destacou "${apod.title}", ${mediaLabel} selecionada para o arquivo diário APOD.`
  );

  const topic = TOPIC_RULES.find((rule) => rule.pattern.test(combined));
  if (topic) {
    sentences.push(topic.ptSummary);
  } else {
    sentences.push(
      "O registro documenta um fenômeno ou região do céu selecionada por astrônomos profissionais pelo seu valor científico e visual."
    );
  }

  const instrument = INSTRUMENT_RULES.find((rule) =>
    rule.pattern.test(combined)
  );
  if (instrument) {
    sentences.push(instrument.ptSummary);
  } else {
    sentences.push(
      "A descrição técnica completa publicada pela NASA permanece disponível abaixo para aprofundamento."
    );
  }

  return {
    sentences,
    isEnglishOriginal: detectEnglish(apod.explanation),
  };
}
