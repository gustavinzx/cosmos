export interface GlossaryTerm {
  id: string;
  termPt: string;
  aliases: readonly string[];
  shortDefinitionPt: string;
  unitOrNote?: string;
  relatedSlug?: string;
  source: {
    name: string;
    url: string;
  };
}

export type GlossarySegment =
  | { type: "text"; text: string }
  | { type: "term"; text: string; term: GlossaryTerm };

const NASA_GLOSSARY = {
  name: "NASA Science — Glossary",
  url: "https://science.nasa.gov/",
};

const ESA_SOURCE = {
  name: "ESA Space Science",
  url: "https://www.esa.int/Science_Exploration",
};

const IAU_SOURCE = {
  name: "International Astronomical Union (IAU)",
  url: "https://www.iau.org/",
};

const CNPEM_SOURCE = {
  name: "CNPEM / LNLS — Luz Síncrotron",
  url: "https://lnls.cnpem.br/sirius/",
};

const CBPF_SOURCE = {
  name: "CBPF — Física de Partículas",
  url: "https://www.gov.br/cbpf/",
};

const MUSEU_SOURCE = {
  name: "Museu Nacional / UFRJ",
  url: "https://www.museunacional.ufrj.br/",
};

export const GLOSSARY_TERMS: readonly GlossaryTerm[] = [
  {
    id: "ano-luz",
    termPt: "Ano-luz",
    aliases: ["anos-luz", "ano-luz"],
    shortDefinitionPt:
      "Distância percorrida pela luz no vácuo durante um ano juliano (365,25 dias). Mede distância, não tempo.",
    unitOrNote: "1 al = 9,4607 × 10¹² km (exato pela IAU)",
    relatedSlug: "tema-ano-luz",
    source: IAU_SOURCE,
  },
  {
    id: "unidade-astronomica",
    termPt: "Unidade Astronômica (UA)",
    aliases: ["unidade astronômica", "unidades astronômicas"],
    shortDefinitionPt:
      "Unidade padrão de distância dentro do Sistema Solar, equivalente aproximadamente à distância média entre a Terra e o Sol.",
    unitOrNote: "1 UA = 149.597.870,7 km (valor fixado em 2012)",
    relatedSlug: "tema-unidade-astronomica-ua",
    source: IAU_SOURCE,
  },
  {
    id: "parsec",
    termPt: "Parsec",
    aliases: ["parsecs", "parsec"],
    shortDefinitionPt:
      "Distância na qual 1 Unidade Astronômica subentende um ângulo de paralaxe anual de 1 segundo de arco.",
    unitOrNote: "1 pc ≈ 3,2616 anos-luz",
    relatedSlug: "tema-parsec",
    source: IAU_SOURCE,
  },
  {
    id: "perielio",
    termPt: "Periélio",
    aliases: ["periélio", "perihélio"],
    shortDefinitionPt:
      "Ponto de uma órbita heliocêntrica mais próximo do Sol, onde o corpo atinge sua maior velocidade orbital.",
    unitOrNote: "Terra: ~147,1 M km (início de janeiro)",
    source: NASA_GLOSSARY,
  },
  {
    id: "afelio",
    termPt: "Afélio",
    aliases: ["afélio"],
    shortDefinitionPt:
      "Ponto de uma órbita heliocêntrica mais distante do Sol, onde o corpo se desloca mais lentamente.",
    unitOrNote: "Terra: ~152,1 M km (início de julho)",
    source: NASA_GLOSSARY,
  },
  {
    id: "apogeu",
    termPt: "Apogeu",
    aliases: ["apogeu"],
    shortDefinitionPt:
      "Ponto de maior altitude ou distância de um satélite, foguete suborbital ou lua em relação ao centro da Terra.",
    unitOrNote: "Oposto: perigeu",
    source: NASA_GLOSSARY,
  },
  {
    id: "magnitude",
    termPt: "Magnitude aparente",
    aliases: ["magnitude aparente", "magnitude"],
    shortDefinitionPt:
      "Escala logarítmica invertida de brilho observado da Terra: quanto menor o número (inclusive negativo), mais brilhante é o astro.",
    unitOrNote: "Sirius: -1,46 · Limite a olho nu: ~+6,5",
    source: ESA_SOURCE,
  },
  {
    id: "exoplaneta",
    termPt: "Exoplaneta",
    aliases: ["exoplanetas", "exoplaneta"],
    shortDefinitionPt:
      "Planeta que orbita uma estrela diferente do Sol (ou vaga livremente no espaço sem estrela hospedeira).",
    unitOrNote: "Mais de 5.500 confirmados (NASA Archive)",
    source: NASA_GLOSSARY,
  },
  {
    id: "zona-habitavel",
    termPt: "Zona habitável",
    aliases: ["zona habitável"],
    shortDefinitionPt:
      "Faixa orbital ao redor de uma estrela na qual a radiação recebida permitiria água líquida na superfície, dependendo da atmosfera.",
    unitOrNote: "Critério didático — não garante vida",
    source: NASA_GLOSSARY,
  },
  {
    id: "vento-solar",
    termPt: "Vento solar",
    aliases: ["vento solar"],
    shortDefinitionPt:
      "Fluxo contínuo de plasma (prótons, elétrons e íons) emitido pela coroa do Sol através de todo o Sistema Solar.",
    unitOrNote: "Velocidade típica: 300 a 800 km/s",
    source: NASA_GLOSSARY,
  },
  {
    id: "ejecao-de-massa-coronal",
    termPt: "Ejeção de massa coronal",
    aliases: ["ejeções de massa coronal", "ejeção de massa coronal", "CME"],
    shortDefinitionPt:
      "Expulsão massiva de plasma e campo magnético da coroa solar capaz de causar tempestades geomagnéticas e auroras na Terra.",
    unitOrNote: "Trânsito típico até 1 UA: 1 a 4 dias",
    source: NASA_GLOSSARY,
  },
  {
    id: "magnetosfera",
    termPt: "Magnetosfera",
    aliases: ["magnetosfera"],
    shortDefinitionPt:
      "Região ao redor de um planeta dominada pelo seu campo magnético interno, que desvia parte das partículas carregadas do vento solar.",
    source: NASA_GLOSSARY,
  },
  {
    id: "horizonte-de-eventos",
    termPt: "Horizonte de eventos",
    aliases: ["horizonte de eventos"],
    shortDefinitionPt:
      "Fronteira teórica ao redor de um buraco negro a partir da qual nem mesmo a luz atinge velocidade de escape suficiente para sair.",
    source: NASA_GLOSSARY,
  },
  {
    id: "buraco-negro",
    termPt: "Buraco negro",
    aliases: ["buracos negros", "buraco negro"],
    shortDefinitionPt:
      "Região do espaço-tempo onde uma massa extremamente compacta curva a gravidade ao ponto de impedir a fuga de radiação eletromagnética.",
    source: NASA_GLOSSARY,
  },
  {
    id: "supernova",
    termPt: "Supernova",
    aliases: ["supernovas", "supernova"],
    shortDefinitionPt:
      "Explosão estelar de altíssima energia que marca o colapso de estrelas massivas ou a detonação termonuclear de uma anã branca em sistema binário.",
    source: NASA_GLOSSARY,
  },
  {
    id: "nebulosa",
    termPt: "Nebulosa",
    aliases: ["nebulosas", "nebulosa"],
    shortDefinitionPt:
      "Nuvem interestelar de gás (principalmente hidrogênio e hélio) e poeira cósmica, associada ao nascimento ou ao estágio final de estrelas.",
    source: ESA_SOURCE,
  },
  {
    id: "aglomerado-globular",
    termPt: "Aglomerado globular",
    aliases: ["aglomerados globulares", "aglomerado globular"],
    shortDefinitionPt:
      "Grupo esférico e denso contendo dezenas de milhares a milhões de estrelas antigas unidas pela gravidade no halo das galáxias.",
    source: ESA_SOURCE,
  },
  {
    id: "ana-branca",
    termPt: "Anã branca",
    aliases: ["anãs brancas", "anã branca"],
    shortDefinitionPt:
      "Núcleo remanescente e muito denso deixado por estrelas de massa baixa ou intermediária (como o Sol) após ejetar suas camadas externas.",
    source: NASA_GLOSSARY,
  },
  {
    id: "estrela-de-neutrons",
    termPt: "Estrela de nêutrons",
    aliases: ["estrelas de nêutrons", "estrela de nêutrons"],
    shortDefinitionPt:
      "Objeto ultracompacto formado após a supernova de uma estrela massiva, concentrando massa superior à do Sol em cerca de 20 km de diâmetro.",
    source: NASA_GLOSSARY,
  },
  {
    id: "desvio-para-o-vermelho",
    termPt: "Desvio para o vermelho",
    aliases: ["desvio para o vermelho", "redshift"],
    shortDefinitionPt:
      "Alongamento do comprimento de onda da luz de objetos distantes, causado por movimento de afastamento ou pela expansão do universo.",
    source: ESA_SOURCE,
  },
  {
    id: "microgravidade",
    termPt: "Microgravidade",
    aliases: ["microgravidade"],
    shortDefinitionPt:
      "Condição de queda livre contínua em órbita ou voo suborbital, na qual a aceleração residual percebida é uma fração mínima da gravidade terrestre.",
    unitOrNote: "Na ISS: ~90% da gravidade ainda atua (em queda livre)",
    source: NASA_GLOSSARY,
  },
  {
    id: "orbita-heliossincrona",
    termPt: "Órbita heliossíncrona",
    aliases: ["órbita heliossíncrona"],
    shortDefinitionPt:
      "Órbita quase polar em que um satélite passa sobre cada latitude aproximadamente no mesmo horário solar local, mantendo iluminação constante para imagens.",
    source: ESA_SOURCE,
  },
  {
    id: "siderito",
    termPt: "Siderito (meteorito metálico)",
    aliases: ["sideritos", "siderito"],
    shortDefinitionPt:
      "Meteorito composto majoritariamente por liga de ferro e níquel, geralmente originário do núcleo metálico de asteroides diferenciados antigos.",
    source: MUSEU_SOURCE,
  },
  {
    id: "luz-sincrotron",
    termPt: "Luz síncrotron",
    aliases: ["luz síncrotron"],
    shortDefinitionPt:
      "Radiação eletromagnética intensa produzida quando elétrons em velocidade relativística são desviados por campos magnéticos em aceleradores circulares.",
    source: CNPEM_SOURCE,
  },
  {
    id: "raios-cosmicos",
    termPt: "Raios cósmicos",
    aliases: ["raios cósmicos"],
    shortDefinitionPt:
      "Partículas de altíssima energia (prótons e núcleos atômicos) originadas no Sol, em remanescentes de supernovas e em fontes extragalácticas.",
    source: CBPF_SOURCE,
  },
  {
    id: "velocidade-de-escape",
    termPt: "Velocidade de escape",
    aliases: ["velocidade de escape"],
    shortDefinitionPt:
      "Velocidade mínima necessária para que um objeto sem propulsão adicional vença a atração gravitacional de um astro a partir de sua superfície.",
    unitOrNote: "Terra: ~11,19 km/s · Lua: ~2,38 km/s",
    source: NASA_GLOSSARY,
  },
  {
    id: "paralaxe",
    termPt: "Paralaxe",
    aliases: ["paralaxe"],
    shortDefinitionPt:
      "Deslocamento angular aparente de um astro próximo quando observado de dois pontos opostos da órbita terrestre; base direta para medir distâncias estelares.",
    source: ESA_SOURCE,
  },
  {
    id: "forca-de-mare",
    termPt: "Força de maré",
    aliases: ["forças de maré", "força de maré", "marés cósmicas"],
    shortDefinitionPt:
      "Diferença de intensidade gravitacional exercida sobre lados opostos de um corpo extenso, responsável pelas marés oceânicas e pelo aquecimento interno de luas como Io.",
    relatedSlug: "tema-mares-cosmicas",
    source: NASA_GLOSSARY,
  },
  {
    id: "espectroscopia",
    termPt: "Espectroscopia",
    aliases: ["espectroscopia"],
    shortDefinitionPt:
      "Técnica que decompõe a luz de estrelas, planetas e nebulosas em comprimentos de onda para identificar composição química, temperatura e velocidade.",
    source: ESA_SOURCE,
  },
  {
    id: "orbita",
    termPt: "Órbita",
    aliases: ["órbitas", "órbita"],
    shortDefinitionPt:
      "Trajetória curva percorrida por um corpo sob a ação da gravidade ao redor de outro corpo ou do centro de massa comum do sistema.",
    source: NASA_GLOSSARY,
  },
];

interface AliasEntry {
  alias: string;
  term: GlossaryTerm;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SORTED_ALIASES: readonly AliasEntry[] = GLOSSARY_TERMS.flatMap((term) =>
  term.aliases.map((alias) => ({ alias, term }))
).sort((a, b) => b.alias.length - a.alias.length);

const COMBINED_GLOSSARY_PATTERN = new RegExp(
  `(?<![\\p{L}\\p{N}_-])(${SORTED_ALIASES.map((entry) => escapeRegExp(entry.alias)).join("|")})(?![\\p{L}\\p{N}_-])`,
  "giu"
);

const ALIAS_TO_TERM = new Map<string, GlossaryTerm>(
  SORTED_ALIASES.map((entry) => [
    entry.alias.toLocaleLowerCase("pt-BR"),
    entry.term,
  ])
);

/**
 * Segmenta um texto destacando apenas a primeira ocorrência de cada termo do glossário
 * (até `maxHighlights`), preservando grafia original e sem quebrar palavras.
 */
export function segmentTextWithGlossary(
  text: string,
  maxHighlights = 5
): GlossarySegment[] {
  if (!text || maxHighlights <= 0) {
    return [{ type: "text", text }];
  }

  const segments: GlossarySegment[] = [];
  const usedTermIds = new Set<string>();
  let lastIndex = 0;

  COMBINED_GLOSSARY_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null = COMBINED_GLOSSARY_PATTERN.exec(text);

  while (match !== null) {
    const matchedText = match[1];
    const start = match.index;
    const end = start + matchedText.length;
    const term = ALIAS_TO_TERM.get(matchedText.toLocaleLowerCase("pt-BR"));

    if (term && !usedTermIds.has(term.id) && usedTermIds.size < maxHighlights) {
      if (start > lastIndex) {
        segments.push({ type: "text", text: text.slice(lastIndex, start) });
      }
      segments.push({ type: "term", text: matchedText, term });
      usedTermIds.add(term.id);
      lastIndex = end;
    }

    match = COMBINED_GLOSSARY_PATTERN.exec(text);
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", text: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: "text", text }];
}

const DEFAULT_FALLBACK_IDS = [
  "ano-luz",
  "unidade-astronomica",
  "parsec",
] as const;

/**
 * Retorna os termos detectados no texto do verbete; quando o resumo é curto
 * demais e não atinge `fallbackCount`, completa com conceitos fundamentais.
 */
export function findGlossaryTermsForEntry(
  text: string,
  fallbackCount = 3
): GlossaryTerm[] {
  const detected: GlossaryTerm[] = [];
  const seen = new Set<string>();

  for (const seg of segmentTextWithGlossary(text, 8)) {
    if (seg.type === "term" && !seen.has(seg.term.id)) {
      detected.push(seg.term);
      seen.add(seg.term.id);
    }
  }

  if (detected.length < fallbackCount) {
    for (const id of DEFAULT_FALLBACK_IDS) {
      if (detected.length >= fallbackCount) break;
      const candidate = GLOSSARY_TERMS.find((t) => t.id === id);
      if (candidate && !seen.has(candidate.id)) {
        detected.push(candidate);
        seen.add(candidate.id);
      }
    }
  }

  return detected;
}
