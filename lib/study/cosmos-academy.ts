export type StudyTrackId =
  "espaco" | "geografia" | "filosofia" | "astrobiologia";

export interface StudyQuestion {
  id: string;
  track: StudyTrackId;
  prompt: string;
  options: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  source: string;
}

export interface StudyTrackSpec {
  id: StudyTrackId;
  title: string;
  subtitle: string;
  badge: string;
  xpReward: number;
  questions: readonly StudyQuestion[];
}

export interface AlienEasterEggMission {
  id: string;
  alienName: string;
  greeting: string;
  riddle: string;
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  rewardText: string;
  xpReward: number;
}

export interface PlanetFieldChallenge {
  planetId: string;
  sampleLabels: readonly [string, string, string];
  question: string;
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  factReward: string;
}

export interface CosmosAcademyProgress {
  xp: number;
  dailyXp: number;
  streakDays: number;
  lastActiveDate: string | null;
  completedTracks: string[];
  conqueredPlanets: string[];
  alienMissionsDone: string[];
}

export const ACADEMY_STORAGE_KEY = "cosmos:academy-progress-v1";

export const STUDY_RANKS = [
  { minXp: 0, title: "Cadete Estelar" },
  { minXp: 200, title: "Navegador Orbital" },
  { minXp: 500, title: "Astrobiólogo" },
  { minXp: 1000, title: "Comandante Galáctico" },
  { minXp: 2000, title: "Mestre do Cosmos" },
] as const;

export function getAcademyRank(xp: number): {
  title: string;
  nextTitle: string | null;
  progressPct: number;
  xpToNext: number;
} {
  let idx = 0;
  for (let i = 0; i < STUDY_RANKS.length; i++) {
    if (xp >= STUDY_RANKS[i].minXp) idx = i;
  }
  const cur = STUDY_RANKS[idx];
  const next = STUDY_RANKS[idx + 1] ?? null;
  if (!next) {
    return {
      title: cur.title,
      nextTitle: null,
      progressPct: 100,
      xpToNext: 0,
    };
  }
  const span = next.minXp - cur.minXp;
  const pct = Math.min(100, Math.round(((xp - cur.minXp) / span) * 100));
  return {
    title: cur.title,
    nextTitle: next.title,
    progressPct: pct,
    xpToNext: Math.max(0, next.minXp - xp),
  };
}

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function applyXpAndStreak(
  prev: CosmosAcademyProgress,
  gainedXp: number,
  todayKey = getTodayDateKey()
): CosmosAcademyProgress {
  let nextStreak = prev.streakDays;
  let nextDailyXp = prev.dailyXp;

  if (prev.lastActiveDate !== todayKey) {
    nextDailyXp = 0;
    if (prev.lastActiveDate) {
      const prevDate = new Date(`${prev.lastActiveDate}T12:00:00Z`);
      const currDate = new Date(`${todayKey}T12:00:00Z`);
      const diffDays = Math.round(
        (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      nextStreak = diffDays === 1 ? prev.streakDays + 1 : 1;
    } else {
      nextStreak = 1;
    }
  }

  return {
    ...prev,
    xp: prev.xp + gainedXp,
    dailyXp: nextDailyXp + gainedXp,
    streakDays: Math.max(1, nextStreak),
    lastActiveDate: todayKey,
  };
}

export const STUDY_TRACKS: readonly StudyTrackSpec[] = [
  {
    id: "espaco",
    title: "Astronomia & Sistema Solar",
    subtitle: "Planetas, gravidade, luz do Sol e missões reais da NASA",
    badge: "ESPAÇO",
    xpReward: 120,
    questions: [
      {
        id: "esp-1",
        track: "espaco",
        prompt: "Quanto tempo a luz do Sol leva para chegar até a Terra?",
        options: [
          "Cerca de 8 minutos e 20 segundos",
          "É instantânea (0 segundos)",
          "Cerca de 24 horas",
          "Cerca de 1 mês",
        ],
        correctIndex: 0,
        explanation:
          "A Terra fica a ~149,6 milhões de km do Sol (1 UA). Viajando a ~300.000 km/s, a luz leva ~499 segundos (8 min 19 s).",
        source: "NASA Solar System Exploration",
      },
      {
        id: "esp-2",
        track: "espaco",
        prompt:
          "Qual planeta do Sistema Solar gira no sentido contrário ao da maioria (o Sol nasce no oeste)?",
        options: ["Marte", "Vênus", "Júpiter", "Mercúrio"],
        correctIndex: 1,
        explanation:
          "Vênus tem rotação retrógrada bem lenta: um dia solar sideral lá dura 243 dias terrestres, mais longo que seu próprio ano!",
        source: "NASA Planetary Fact Sheet",
      },
      {
        id: "esp-3",
        track: "espaco",
        prompt:
          "Por que os astronautas flutuam dentro da Estação Espacial Internacional (ISS)?",
        options: [
          "Porque não existe nenhuma gravidade a 400 km de altitude",
          "Porque a ISS e os astronautas estão em queda livre contínua ao redor da Terra",
          "Porque o oxigênio da estação anula o peso",
          "Porque os painéis solares geram antigravidade",
        ],
        correctIndex: 1,
        explanation:
          "A 400 km de altura a gravidade terrestre ainda é ~89% da superfície! Eles flutuam porque caem continuamente junto com a estação em órbita a 27.600 km/h.",
        source: "NASA ISS Microgravity",
      },
      {
        id: "esp-4",
        track: "espaco",
        prompt:
          "Qual é o maior vulcão conhecido de todo o Sistema Solar (com ~21 km de altura)?",
        options: [
          "Monte Everest (Terra)",
          "Monte Olimpo (Marte)",
          "Mauna Loa (Terra)",
          "Maxwell Montes (Vênus)",
        ],
        correctIndex: 1,
        explanation:
          "O Monte Olimpo em Marte é um vulcão em escudo quase três vezes mais alto que o Monte Everest!",
        source: "NASA Mars Science",
      },
    ],
  },
  {
    id: "geografia",
    title: "Geografia Planetária & Terra",
    subtitle: "Estações do ano, atmosfera, tectônica e biomas vistos da órbita",
    badge: "GEOGRAFIA",
    xpReward: 120,
    questions: [
      {
        id: "geo-1",
        track: "geografia",
        prompt: "O que realmente causa as estações do ano na Terra?",
        options: [
          "A Terra chegar muito mais perto do Sol no verão",
          "A inclinação do eixo da Terra (~23,4°) durante sua órbita ao redor do Sol",
          "As fases da Lua bloqueando o calor solar",
          "A velocidade de rotação mudar a cada trimestre",
        ],
        correctIndex: 1,
        explanation:
          "A inclinação de 23,4° faz cada hemisfério receber luz solar em ângulos mais diretos ou inclinados ao longo do ano — inclusive a Terra fica mais perto do Sol em janeiro!",
        source: "NASA Space Place — Seasons",
      },
      {
        id: "geo-2",
        track: "geografia",
        prompt:
          "Em qual camada da atmosfera terrestre ocorrem as chuvas, os ventos e quase todo o clima?",
        options: ["Exosfera", "Termosfera", "Troposfera", "Mesosfera"],
        correctIndex: 2,
        explanation:
          "A Troposfera vai da superfície até ~12 km de altitude e concentra cerca de 75% da massa da atmosfera e quase todo o vapor d'água.",
        source: "NOAA / NASA Earth Observatory",
      },
      {
        id: "geo-3",
        track: "geografia",
        prompt:
          "Qual fenômeno geográfico molda continentes, terremotos e cadeias de montanhas como os Andes?",
        options: [
          "Movimento das placas tectônicas sobre o manto",
          "Erosão causada por ventos solares",
          "Atração gravitacional de Júpiter",
          "Derretimento da camada de ozônio",
        ],
        correctIndex: 0,
        explanation:
          "A Terra é o único planeta conhecido com tectônica de placas ativa, renovando a crosta e regulando o ciclo do carbono ao longo de milhões de anos.",
        source: "USGS / NASA Earth Science",
      },
      {
        id: "geo-4",
        track: "geografia",
        prompt:
          "Por que existem fusos horários diferentes ao redor do globo terrestre?",
        options: [
          "Porque cada país escolhe quantas horas tem o dia",
          "Porque a Terra gira 360° em ~24 horas (15° de longitude por hora)",
          "Porque a Lua gira em torno do Equador",
          "Por causa das correntes marítimas",
        ],
        correctIndex: 1,
        explanation:
          "Como 360° ÷ 24 h = 15° por hora, o Sol ilumina meridianos diferentes progressivamente de leste para oeste!",
        source: "IBGE / Geografia Física",
      },
    ],
  },
  {
    id: "filosofia",
    title: "Filosofia Cósmica & Perspectiva",
    subtitle: "Pálido Ponto Azul, Overview Effect, ética espacial e ciência",
    badge: "FILOSOFIA",
    xpReward: 120,
    questions: [
      {
        id: "fil-1",
        track: "filosofia",
        prompt:
          "O que é o 'Efeito Visão Geral' (Overview Effect) relatado por astronautas em órbita?",
        options: [
          "Uma tontura causada pela falta de ar",
          "Uma mudança profunda de perspectiva ao ver a Terra frágil e sem fronteiras no espaço",
          "Um bug nas câmeras de satélites",
          "A sensação de enxergar outras galáxias a olho nu",
        ],
        correctIndex: 1,
        explanation:
          "Cunhado por Frank White em 1987, descreve o sentimento de unidade planetária e responsabilidade ambiental vivido por quem observa a Terra inteira do espaço.",
        source: "NASA / Filosofia da Exploração",
      },
      {
        id: "fil-2",
        track: "filosofia",
        prompt:
          "O que defende o 'Princípio Copernicano' na ciência e filosofia da natureza?",
        options: [
          "Que a Terra é o centro físico absoluto do universo",
          "Que a humanidade não ocupa uma posição privilegiada ou central especial no cosmos",
          "Que apenas o Sistema Solar possui planetas",
          "Que as leis da física mudam em cada galáxia",
        ],
        correctIndex: 1,
        explanation:
          "Iniciado com Copérnico ao tirar a Terra do centro do Sistema Solar, esse princípio nos convida à humildade científica ao estudar bilhões de galáxias.",
        source: "História e Filosofia da Ciência",
      },
      {
        id: "fil-3",
        track: "filosofia",
        prompt:
          "Qual foi a reflexão central de Carl Sagan ao comentar a foto 'Pálido Ponto Azul' da Voyager 1?",
        options: [
          "Que devemos abandonar a Terra imediatamente",
          "Que toda a história humana ocorreu naquele minúsculo pixel, reforçando o dever de cuidar uns dos outros e do nosso lar",
          "Que a foto provava vida em Saturno",
          "Que a ciência não precisa de imaginação",
        ],
        correctIndex: 1,
        explanation:
          "Tirada em 1990 a 6 bilhões de km, a imagem tornou-se um dos maiores marcos filosóficos sobre humildade, empatia e preservação ambiental.",
        source: "Carl Sagan / NASA JPL Voyager",
      },
      {
        id: "fil-4",
        track: "filosofia",
        prompt:
          "Por que o método científico valoriza hipóteses que podem ser testadas e refutadas (Karl Popper)?",
        options: [
          "Para garantir que nenhuma ideia seja questionada",
          "Porque testar previsões contra evidências reais permite corrigir erros e aproximar o conhecimento da realidade",
          "Porque só teorias fáceis podem ser verdadeiras",
          "Para impedir novos experimentos",
        ],
        correctIndex: 1,
        explanation:
          "A falseabilidade é o motor da ciência: quando uma observação contradiz uma teoria, aprendemos algo novo sobre o universo!",
        source: "Filosofia da Ciência (Popper)",
      },
    ],
  },
  {
    id: "astrobiologia",
    title: "Astrobiologia, Aliens & Cinema",
    subtitle: "SETI, vida extrema, Paradoxo de Fermi e ciência nos filmes",
    badge: "ASTROBIOLOGIA",
    xpReward: 120,
    questions: [
      {
        id: "ast-1",
        track: "astrobiologia",
        prompt:
          "Por que os cientistas estudam 'extremófilos' em fontes termais e geleiras da Terra?",
        options: [
          "Para descobrir limites reais em que a vida pode sobreviver em outros mundos como Europa ou Marte",
          "Porque eles vieram de naves alienígenas",
          "Para fabricar combustível de foguete",
          "Apenas por curiosidade sem relação com o espaço",
        ],
        correctIndex: 0,
        explanation:
          "Microrganismos terrestres que vivem sob radiação, frio extremo ou oceanos sem luz mostram que oceanos subterrâneos como o de Europa (lua de Júpiter) merecem investigação!",
        source: "NASA Astrobiology",
      },
      {
        id: "ast-2",
        track: "astrobiologia",
        prompt:
          "Em 'Interestelar', o consultor científico Kip Thorne ajudou a simular qual fenômeno real?",
        options: [
          "Som de explosões no vácuo",
          "A curvatura da luz e a dilatação do tempo perto de um buraco negro giratório",
          "Viajar mais rápido que a luz com motor a vapor",
          "Respirar sem capacete no espaço",
        ],
        correctIndex: 1,
        explanation:
          "As equações de relatividade geral usadas nos efeitos visuais de Gargantua foram tão precisas que geraram publicações científicas reais!",
        source: "Caltech / Relatividade Geral",
      },
      {
        id: "ast-3",
        track: "astrobiologia",
        prompt:
          "Qual lua de Júpiter esconde um vasto oceano salgado sob uma crosta de gelo (alvo da missão Europa Clipper)?",
        options: ["Io", "Europa", "Fobos", "Deimos"],
        correctIndex: 1,
        explanation:
          "Europa possui possivelmente o dobro da água de todos os oceanos da Terra sob sua superfície congelada — um dos locais mais promissores para astrobiologia no Sistema Solar.",
        source: "NASA Europa Clipper",
      },
      {
        id: "ast-4",
        track: "astrobiologia",
        prompt: "O que resume o famoso Paradoxo de Fermi?",
        options: [
          "O contraste entre a enorme quantidade de planetas no universo e a ausência de evidências confirmadas de civilizações alienígenas",
          "A impossibilidade de foguetes saírem da Terra",
          "O fato de o Sol ser maior que a Via Láctea",
          "A velocidade constante da luz no vidro",
        ],
        correctIndex: 0,
        explanation:
          "Enrico Fermi formulou a pergunta 'Onde está todo mundo?' em 1950 — estimulando décadas de pesquisa em astrobiologia e radioastronomia SETI.",
        source: "NASA / SETI Institute",
      },
    ],
  },
];

export const ALIEN_EASTER_EGG_MISSIONS: readonly AlienEasterEggMission[] = [
  {
    id: "zorg-earth-water",
    alienName: "Visitante Zorg (Setor Zeta)",
    greeting:
      "Bip-bop! Saudações, terráqueo! Meu mini disco voador pousou escondido na sua nave para testar seus conhecimentos!",
    riddle:
      "Da minha galáxia vemos seu planeta azul brilhando! Aproximadamente qual porcentagem da superfície da Terra é coberta por água?",
    options: ["Cerca de 20%", "Cerca de 71%", "Exatamente 99%"],
    correctIndex: 1,
    rewardText:
      "Zorg ficou impressionado! 71% da Terra é coberta por oceanos — por isso ela é chamada de Planeta Azul!",
    xpReward: 150,
  },
  {
    id: "zorg-sound-space",
    alienName: "Visitante Zorg (Setor Zeta)",
    greeting:
      "Bip-zuum! Apareci de novo! Os filmes de vocês fazem muito barulho no espaço... será que é verdade?",
    riddle:
      "Se meu disco voador buzinar bem alto no vácuo fora da sua nave, o que você ouviria?",
    options: [
      "Um estrondo ensurdecedor",
      "Absolutamente nada — ondas sonoras precisam de um meio (como ar) para viajar",
      "Apenas um assobio agudo",
    ],
    correctIndex: 1,
    rewardText:
      "Resposta genial! No vácuo quase perfeito do espaço não há moléculas suficientes para propagar som — astronautas usam ondas de rádio!",
    xpReward: 150,
  },
  {
    id: "zorg-jupiter-shields",
    alienName: "Visitante Zorg (Setor Zeta)",
    greeting:
      "Saudações espaciais! Antes de eu dar um salto hiperespacial, resolva este desafio sobre o maior planeta do seu sistema:",
    riddle:
      "A Grande Mancha Vermelha de Júpiter, visível até por telescópios pequenos, é na verdade o quê?",
    options: [
      "Um vulcão gigante de lava",
      "Uma tempestade anticiclônica gigantesca maior que a Terra, ativa há séculos",
      "Um oceano de ferro líquido",
    ],
    correctIndex: 1,
    rewardText:
      "Bip-bop! Você domina a astronomia! A Grande Mancha Vermelha tem ventos acima de 400 km/h!",
    xpReward: 150,
  },
];

export function getPlanetFieldChallenge(
  planetId: string,
  planetName: string
): PlanetFieldChallenge {
  const presets: Record<string, PlanetFieldChallenge> = {
    terra: {
      planetId: "terra",
      sampleLabels: [
        "Amostra de Clorofila & Solo Fértil",
        "Medidor de Pressão Atmosférica (1 atm)",
        "Sensor de Campo Magnético Terrestre",
      ],
      question:
        "Qual escudo invisível da Terra desvia a maior parte das partículas carregadas do vento solar?",
      options: [
        "A magnetosfera gerada pelo núcleo metálico líquido",
        "A gravidade da Lua",
        "As nuvens de chuva da troposfera",
      ],
      correctIndex: 0,
      factReward:
        "Terra estudada! A magnetosfera protege nossa atmosfera e cria as auroras polares!",
    },
    marte: {
      planetId: "marte",
      sampleLabels: [
        "Poeira de Óxido de Ferro (Hematita)",
        "Amostra de Gelo Subterrâneo Polar",
        "Registro Sísmico do Solo Marciano",
      ],
      question:
        "Por que Marte tem sua cor avermelhada característica vista até da Terra a olho nu?",
      options: [
        "Por causa de oceanos de lava ativos",
        "Por causa do óxido de ferro ('ferrugem') abundante na poeira superficial",
        "Porque o Sol brilha em cor vermelha lá",
      ],
      correctIndex: 1,
      factReward:
        "Missão Marte concluída! Os rovers da NASA analisam exatamente essa poeira rica em ferro!",
    },
    "trappist-1-e": {
      planetId: "trappist-1-e",
      sampleLabels: [
        "Espectro Atmosférico (Dados JWST)",
        "Amostra de Cristal de Gelo Oceânico",
        "Sensor de Radiação da Anã Vermelha",
      ],
      question:
        "Quantos planetas do tamanho aproximado da Terra compõem o famoso sistema TRAPPIST-1?",
      options: ["2 planetas", "7 planetas", "20 planetas"],
      correctIndex: 1,
      factReward:
        "Exoplaneta conquistado! TRAPPIST-1 abriga 7 mundos rochosos compactos observados pelo James Webb!",
    },
  };

  if (presets[planetId]) return presets[planetId];

  return {
    planetId,
    sampleLabels: [
      `Amostra Mineral de ${planetName}`,
      `Leitura Espectroscópica de ${planetName}`,
      `Dados de Gravidade Local (${planetName})`,
    ],
    question: `Por que os astronautas precisam de trajes pressurizados e sensores especiais ao explorar ${planetName}?`,
    options: [
      "Para manter pressão, oxigênio respirável, proteção térmica e contra radiação espacial",
      "Apenas para ficarem mais visíveis nas fotos",
      "Porque o traje aumenta a gravidade do planeta",
    ],
    correctIndex: 0,
    factReward: `Exploração de campo em ${planetName} concluída com sucesso!`,
  };
}

/**
 * Gera uma sala determinística estilo Kahoot a partir de um código (ex.: "MARS-74"),
 * garantindo que amigos que entrarem com o mesmo código joguem EXATAMENTE as mesmas perguntas!
 */
export function buildKahootDeck(
  roomCode: string,
  trackFilter: StudyTrackId | "misto"
): StudyQuestion[] {
  const pool =
    trackFilter === "misto"
      ? STUDY_TRACKS.flatMap((t) => [...t.questions])
      : [...(STUDY_TRACKS.find((t) => t.id === trackFilter)?.questions ?? [])];

  let seed = 0;
  for (let i = 0; i < roomCode.length; i++) {
    seed = (seed * 31 + roomCode.charCodeAt(i)) % 100000;
  }

  const deck = [...pool];
  for (let i = deck.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const j = seed % (i + 1);
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck.slice(0, Math.min(6, deck.length));
}

export function generateRoomCode(): string {
  const prefixes = ["MARS", "LUA", "NOVA", "SOL", "ORION", "VEGA"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${prefix}-${num}`;
}
