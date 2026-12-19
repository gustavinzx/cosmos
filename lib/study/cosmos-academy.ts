export type StudyTrackId =
  "sistema-solar" | "cosmologia" | "mitos-fakes" | "astrobiologia";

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
    id: "sistema-solar",
    title: "Sistema Solar & Planetas",
    subtitle:
      "Planetas, órbitas, gravidade, luz do Sol e missões reais da NASA",
    badge: "SISTEMA SOLAR",
    xpReward: 120,
    questions: [
      {
        id: "sol-1",
        track: "sistema-solar",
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
        id: "sol-2",
        track: "sistema-solar",
        prompt:
          "Qual planeta do Sistema Solar gira no sentido contrário ao da maioria (o Sol nasce no oeste)?",
        options: ["Marte", "Vênus", "Júpiter", "Mercúrio"],
        correctIndex: 1,
        explanation:
          "Vênus tem rotação retrógrada lenta: um dia sideral lá dura 243 dias terrestres, mais longo que seu próprio ano de 224,7 dias.",
        source: "NASA Planetary Fact Sheet",
      },
      {
        id: "sol-3",
        track: "sistema-solar",
        prompt:
          "Por que os astronautas flutuam dentro da Estação Espacial Internacional (ISS)?",
        options: [
          "Porque não existe nenhuma gravidade a 400 km de altitude",
          "Porque a ISS e os astronautas estão em queda livre contínua em órbita ao redor da Terra",
          "Porque o oxigênio da estação anula o peso",
          "Porque os painéis solares geram antigravidade",
        ],
        correctIndex: 1,
        explanation:
          "A 400 km de altura a gravidade terrestre ainda é ~89% da superfície. Eles flutuam porque caem continuamente junto com a estação a 27.600 km/h.",
        source: "NASA ISS Microgravity",
      },
      {
        id: "sol-4",
        track: "sistema-solar",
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
          "O Monte Olimpo em Marte é um vulcão em escudo quase três vezes mais alto que o Monte Everest.",
        source: "NASA Mars Science",
      },
    ],
  },
  {
    id: "cosmologia",
    title: "Estrelas, Buracos Negros & Galáxias",
    subtitle:
      "Supernovas, Sagitário A*, Via Láctea e observações do James Webb",
    badge: "COSMOLOGIA",
    xpReward: 120,
    questions: [
      {
        id: "cos-1",
        track: "cosmologia",
        prompt:
          "Qual é o nome do buraco negro supermassivo no centro da nossa galáxia, a Via Láctea?",
        options: [
          "Sagitário A*",
          "Andrômeda Zero",
          "Gargantua",
          "Alpha Centauri B",
        ],
        correctIndex: 0,
        explanation:
          "Sagitário A* (Sgr A*) tem cerca de 4,3 milhões de massas solares e teve a sombra do seu entorno fotografada pelo consórcio Event Horizon Telescope em 2022.",
        source: "NASA / Event Horizon Telescope",
      },
      {
        id: "cos-2",
        track: "cosmologia",
        prompt:
          "Por que observar galáxias a bilhões de anos-luz com o telescópio James Webb é como olhar para o passado?",
        options: [
          "Porque o telescópio viaja no tempo",
          "Porque a luz tem velocidade finita e levou bilhões de anos viajando até chegar aos espelhos do telescópio",
          "Porque a gravidade inverte o relógio espacial",
          "Porque galáxias distantes giram ao contrário",
        ],
        correctIndex: 1,
        explanation:
          "A luz viaja a 299.792 km/s. Quando captamos luz emitida há 13 bilhões de anos, estamos vendo aquela galáxia exatamente como era na infância do Universo.",
        source: "NASA JWST Science",
      },
      {
        id: "cos-3",
        track: "cosmologia",
        prompt:
          "Qual é a grande galáxia espiral mais próxima da Via Láctea (a ~2,5 milhões de anos-luz)?",
        options: [
          "Galáxia do Sombreiro (M104)",
          "Galáxia de Andrômeda (M31)",
          "Galáxia do Redemoinho (M51)",
          "Centaurus A",
        ],
        correctIndex: 1,
        explanation:
          "Andrômeda (M31) é a maior galáxia do Grupo Local, visível a olho nu em céus escuros, e está se aproximando da Via Láctea para uma fusão daqui a ~4,5 bilhões de anos.",
        source: "NASA / ESA Hubble",
      },
      {
        id: "cos-4",
        track: "cosmologia",
        prompt:
          "Qual é a estrela mais próxima do Sistema Solar (depois do próprio Sol)?",
        options: ["Sirius", "Betelgeuse", "Proxima Centauri", "Vega"],
        correctIndex: 2,
        explanation:
          "Proxima Centauri é uma anã vermelha a 4,24 anos-luz da Terra e abriga o exoplaneta confirmado Proxima Centauri b.",
        source: "NASA Exoplanet Archive",
      },
    ],
  },
  {
    id: "mitos-fakes",
    title: "Fato ou Fake? Mitos do Espaço",
    subtitle:
      "Desmascare lendas espaciais com provas científicas reais da NASA",
    badge: "FATO OU FAKE",
    xpReward: 120,
    questions: [
      {
        id: "mit-1",
        track: "mitos-fakes",
        prompt:
          "MITO OU FATO: 'A Grande Muralha da China é a única construção humana visível do espaço a olho nu.'",
        options: [
          "FAKE — ela é estreita demais para ver a olho nu da órbita, enquanto cidades iluminadas e rodovias largas aparecem facilmente",
          "FATO — astronautas na Lua enxergam a muralha sem telescópio",
          "FATO — ela brilha no infravermelho",
          "FAKE — nenhuma obra humana aparece em fotos da ISS",
        ],
        correctIndex: 0,
        explanation:
          "É FAKE! A própria NASA confirmou que a Grande Muralha tem apenas alguns metros de largura e a mesma cor do solo ao redor; da ISS vê-se cidades à noite, aeroportos e barragens, mas não a muralha a olho nu.",
        source: "NASA Earth Observatory",
      },
      {
        id: "mit-2",
        track: "mitos-fakes",
        prompt:
          "MITO OU FATO: 'Existe um lado permanentemente escuro da Lua que nunca recebe luz do Sol.'",
        options: [
          "FATO — a face oculta vive em escuridão eterna",
          "FAKE — a face oculta recebe exatamente a mesma quantidade de luz solar (14 dias de dia e 14 de noite); apenas não fica voltada para a Terra",
          "FATO — a sombra da Terra cobre metade da Lua o ano todo",
          "FAKE — a Lua brilha com luz própria",
        ],
        correctIndex: 1,
        explanation:
          "É FAKE! Quando temos Lua Nova na Terra, o Sol está iluminando em cheio a face oculta da Lua. O termo correto é 'face oculta', não 'lado escuro'.",
        source: "NASA Moon Exploration",
      },
      {
        id: "mit-3",
        track: "mitos-fakes",
        prompt:
          "MITO OU FATO: 'Se uma nave explodir no vácuo do espaço, quem está fora ouve um estrondo ensurdecedor como nos filmes.'",
        options: [
          "FATO — o vácuo amplifica o som das explosões",
          "FAKE — no vácuo não há ar nem meio material suficiente para propagar ondas sonoras",
          "FATO — o som viaja mais rápido que a luz no espaço",
          "FAKE — explosões não produzem luz no espaço",
        ],
        correctIndex: 1,
        explanation:
          "É FAKE! O som precisa de moléculas (ar, água ou sólido) para vibrar e se propagar. No vácuo espacial você veria o clarão da explosão em silêncio absoluto.",
        source: "NASA Space Place",
      },
      {
        id: "mit-4",
        track: "mitos-fakes",
        prompt:
          "MITO OU FATO: 'Não há estrelas nas fotos das missões Apollo na Lua porque tudo foi filmado em estúdio.'",
        options: [
          "FATO — a Lua não tem céu estrelado",
          "FAKE — era dia lunar (solo super iluminado pelo Sol) e as câmeras usaram exposição rápida, deixando estrelas fracas invisíveis na foto",
          "FATO — o capacete bloqueava a luz das estrelas",
          "FAKE — as estrelas só aparecem no polo sul da Lua",
        ],
        correctIndex: 1,
        explanation:
          "É FAKE! O mesmo acontece na Terra hoje: se você tirar foto de alguém sob um poste forte à noite, o céu sai preto sem estrelas. Além disso, espelhos retrorefletores deixados pela Apollo ainda refletem lasers da Terra até hoje.",
        source: "NASA Apollo Lunar Surface Journal",
      },
    ],
  },
  {
    id: "astrobiologia",
    title: "Missões, Exoplanetas & Astrobiologia",
    subtitle: "SETI, vida extrema, Europa, TRAPPIST-1 e ciência nos filmes",
    badge: "EXPLORAÇÃO",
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
          "Microrganismos terrestres que vivem sob radiação, frio extremo ou oceanos sem luz mostram que oceanos subterrâneos como o de Europa (lua de Júpiter) merecem investigação.",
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
          "As equações de relatividade geral usadas nos efeitos visuais de Gargantua foram tão precisas que geraram publicações científicas reais.",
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
          "Europa possui possivelmente o dobro da água de todos os oceanos da Terra sob sua superfície congelada — um dos alvos mais promissores para astrobiologia.",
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
