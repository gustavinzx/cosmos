/**
 * Catálogo oficial dos 20 Easter Eggs do Cosmos (Estágio M7).
 * Sem assets ou textos protegidos de terceiros: apenas fatos históricos verificáveis
 * da NASA/SETI, uma citação curta atribuída e piscadelas autorais em texto.
 */

export const EASTER_EGGS_STORAGE_KEY = "cosmos:easter-eggs-v1";
export const EASTER_EGG_FOUND_EVENT = "cosmos:easter-egg-found";

export interface EasterEggSpec {
  id: string;
  number: number;
  title: string;
  location: string;
  hint: string;
  revealText: string;
  source: string;
  xpReward: number;
}

export interface DiscoverEasterEggResult {
  newlyFound: boolean;
  egg: EasterEggSpec | null;
  totalFound: number;
}

export const KONAMI_SEQUENCE = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
] as const;

export const ROCKET_CONSOLE_ASCII = [
  "      /\\       COSMOS · COMPUTADOR DE BORDO",
  "     /  \\      ------------------------------",
  "    |    |     Você encontrou o porão secreto!",
  "    | [] |     Execute: window.__cosmosSecret()",
  "   /|    |\\    para registrar o Easter Egg #3",
  "  /_|____|_\\   no seu Códice de Exploração.",
  "     ||||",
].join("\n");

export const EASTER_EGGS: readonly EasterEggSpec[] = [
  {
    id: "konami-code",
    number: 1,
    title: "Código Konami em Órbita",
    location: "Qualquer lugar na nave",
    hint: "Um código clássico de fliperama: duas vezes acima, duas abaixo, lados alternados e duas letras.",
    revealText:
      "Sequência clássica reconhecida! Até astronautas em missão merecem um tributo à cultura de exploração digital.",
    source: "Cultura gamer · Piscadela autoral Cosmos",
    xpReward: 25,
  },
  {
    id: "logo-10-clicks",
    number: 2,
    title: "Protocolo dos 10 Cliques",
    location: "Topo do HUD (marca Cosmos)",
    hint: "Insista na marca Cosmos no canto superior esquerdo dez vezes.",
    revealText:
      "Calibração secreta concluída: você testou a resiliência do botão de retorno à Praça Central dez vezes seguidas.",
    source: "Computador de bordo Cosmos",
    xpReward: 25,
  },
  {
    id: "console-rocket-ascii",
    number: 3,
    title: "Foguete no Console",
    location: "DevTools do navegador",
    hint: "Astronautas curiosos abrem o console do navegador para ler os registros do computador de bordo.",
    revealText:
      "Você inspecionou o console, viu o foguete ASCII e acionou window.__cosmosSecret() como um verdadeiro engenheiro de voo.",
    source: "Engenharia de software Cosmos",
    xpReward: 25,
  },
  {
    id: "coord-42",
    number: 4,
    title: "Coordenada 42",
    location: "Mapa → Console de Coordenadas",
    hint: "Qual é o número célebre para a pergunta fundamental sobre o universo? Digite-o no Mapa.",
    revealText:
      "Coordenada 42 aceita! Piscadela literária ao clássico da ficção científica bem-humorada sobre o universo.",
    source: "Piscadela cultural · Sem citação protegida",
    xpReward: 25,
  },
  {
    id: "apollo-1202-alarm",
    number: 5,
    title: "Alarme 1202 da Apollo 11",
    location: "Praça Central (sinalizador âmbar) ou Mapa (1202)",
    hint: "Um pequeno sinalizador pisca na ponte lembrando o pouso lunar de julho de 1969.",
    revealText:
      "A poucos minutos do pouso da Apollo 11, o computador AGC disparou o alarme 1202 (sobrecarga). O software liderado por Margaret Hamilton priorizou o pouso e descartou tarefas secundárias — salvando a missão.",
    source: "NASA History — Apollo 11 Flight Journal",
    xpReward: 25,
  },
  {
    id: "page-404-apollo-13",
    number: 6,
    title: "Sinal Perdido (Apollo 13)",
    location: "Página 404 (qualquer endereço inexistente)",
    hint: "Tente acessar uma rota que não existe no mapa estelar do Cosmos.",
    revealText:
      '"Houston, we\'ve had a problem." — Jack Swigert e Jim Lovell (13 de abril de 1970). Mesmo após a explosão do tanque de oxigênio, a tripulação e o controle trouxeram a nave de volta em segurança.',
    source: "NASA Apollo 13 Transcripts",
    xpReward: 25,
  },
  {
    id: "voyager-golden-record",
    number: 7,
    title: "Disco de Ouro da Voyager",
    location: "Ala Oeste (toca-discos Voyager)",
    hint: "Procure o disco dourado lançado em 1977 carregando sons e saudações da Terra.",
    revealText:
      "As sondas Voyager 1 e 2 carregam discos de cobre banhados a ouro com 55 idiomas, música e imagens da Terra como uma mensagem interestelar.",
    source: "NASA JPL — Voyager Golden Record",
    xpReward: 25,
  },
  {
    id: "signal-6equj5",
    number: 8,
    title: "Sinal 6EQUJ5 (Wow!)",
    location: "Ala Norte (terminal do rádio 1420 MHz)",
    hint: "Encontre o terminal que guarda seis caracteres enigmáticos captados em 1977.",
    revealText:
      'Em 15 de agosto de 1977, o radiotelescópio Big Ear registrou um pico de 72 segundos próximo à linha do hidrogênio (1420 MHz). Jerry Ehman circulou 6EQUJ5 e escreveu "Wow!". Nunca se repetiu.',
    source: "Ohio State Big Ear / SETI Institute",
    xpReward: 25,
  },
  {
    id: "iss-espresso-cup",
    number: 9,
    title: "Café Zero-G da ISS",
    location: "Ala Sul (xícara capilar)",
    hint: "Como se bebe café quente quando não existe gravidade para mantê-lo no fundo da xícara?",
    revealText:
      "A xícara capilar da Estação Espacial Internacional usa ângulos estreitos e tensão superficial para guiar o líquido até a borda — permitindo beber café sem canudo.",
    source: "NASA ISS Space Cup Experiment",
    xpReward: 25,
  },
  {
    id: "sputnik-laika-memorial",
    number: 10,
    title: "Memorial Sputnik & Laika",
    location: "Ala Oeste (memorial 1957)",
    hint: "Um pequeno monumento lembra o primeiro bipe orbital da história humana.",
    revealText:
      "O Sputnik 1 inaugurou a era espacial em 4 de outubro de 1957 transmitindo pulsos em 20,005 MHz. Semanas depois, a cadela Laika se tornou o primeiro ser vivo a orbitar a Terra.",
    source: "NASA NSSDCA — Sputnik 1 & 2",
    xpReward: 25,
  },
  {
    id: "pale-blue-dot",
    number: 11,
    title: "Pálido Ponto Azul",
    location: "Praça Central (quadro orbital) ou Mapa (SAGAN)",
    hint: "Um quadro discreto mostra um planeta minúsculo visto a 6 bilhões de quilômetros.",
    revealText:
      '"Olhe novamente para esse ponto." — Carl Sagan (1994), sobre a foto feita pela Voyager 1 em 1990 em que a Terra ocupa menos de um pixel no brilho solar.',
    source: "NASA JPL — Pale Blue Dot (Voyager 1)",
    xpReward: 25,
  },
  {
    id: "zero-g-rubber-duck",
    number: 12,
    title: "Patinho de Borracha em Zero-G",
    location: "Praça Central (flutuando perto da ponte) ou Mapa (PATO)",
    hint: "Um mascote amarelo nada silenciosamente na microgravidade da ponte.",
    revealText:
      "Em missões reais, astronautas levam pequenos indicadores de gravidade zero (como bonecos leves) para visualizar o exato instante em que entram em órbita.",
    source: "NASA — Zero-G Indicators Tradition",
    xpReward: 25,
  },
  {
    id: "rare-comet-1pct",
    number: 13,
    title: "Cometa Raro (1% por visita)",
    location: "Banner efêmero na nave",
    hint: "Apenas 1 em cada 100 visitas desperta a passagem deste cometa visitante.",
    revealText:
      "Avistamento raro confirmado! Cometas de longo período podem levar milhares ou milhões de anos entre uma passagem pelo Sistema Solar interno e a próxima.",
    source: "NASA JPL — Small-Body Database",
    xpReward: 25,
  },
  {
    id: "zorg-visitor",
    number: 14,
    title: "Visitante Zorg do Setor Zeta",
    location: "Praça Central (mini disco voador)",
    hint: "Converse com o pequeno visitante verde e responda ao seu enigma científico.",
    revealText:
      "Você decodificou o enigma do Visitante Zorg! Um lembrete divertido de que a astrobiologia busca evidências reais e rigorosas de vida além da Terra.",
    source: "NASA Astrobiology Program",
    xpReward: 25,
  },
  {
    id: "suit-secret-tint",
    number: 15,
    title: "Sintonizador de Traje",
    location: "Academia → Códice & Emblemas",
    hint: "Experimente trocar a cor do seu traje espacial desbloqueado por aprendizado.",
    revealText:
      "Na vida real, trajes extraveiculares são brancos para refletir a luz solar, mas recebem faixas coloridas (vermelhas ou amarelas) para identificar quem é quem no espaço.",
    source: "NASA Spacesuit Identification Stripes",
    xpReward: 25,
  },
  {
    id: "zero-g-flip",
    number: 16,
    title: "Microgravidade Ligada",
    location: "Nave (Zero-G / Configurações)",
    hint: "Ative o modo de microgravidade dentro do observatório.",
    revealText:
      "A 400 km de altitude (ISS), a gravidade da Terra ainda vale ~89% da superfície. A flutuação acontece porque a estação e a tripulação caem juntas ao redor do planeta.",
    source: "NASA ISS Microgravity",
    xpReward: 25,
  },
  {
    id: "meteor-shower-wish",
    number: 17,
    title: "Chuva de Meteoros Holográfica",
    location: "Experimento de meteoros na nave",
    hint: "Acione a simulação de entrada atmosférica no laboratório.",
    revealText:
      "Grãos de poeira deixados por cometas entram na atmosfera terrestre entre 17 e 70 km/s, criando rastros luminosos — as chamadas estrelas cadentes.",
    source: "NASA Science — Meteors & Meteorites",
    xpReward: 25,
  },
  {
    id: "black-hole-echo",
    number: 18,
    title: "Eco do Horizonte de Eventos",
    location: "Simulador de Buraco Negro",
    hint: "Dispare um pulso gravitacional no simulador dedicado a Sagitário A*.",
    revealText:
      "Sagitário A* concentra cerca de 4,3 milhões de massas solares no centro da Via Láctea. Sua sombra foi fotografada pelo consórcio Event Horizon Telescope em 2022.",
    source: "Event Horizon Telescope / NASA",
    xpReward: 25,
  },
  {
    id: "space-jukebox-vinyl",
    number: 19,
    title: "Sintetizador de Plasma",
    location: "Jukebox Cósmica na nave",
    hint: "Ouça como ondas de plasma viram música através da sonificação.",
    revealText:
      "No vácuo não há som audível, mas cientistas convertem ondas eletromagnéticas e dados de telescópios em áudio — técnica chamada sonificação de dados.",
    source: "NASA Chandra — Data Sonification",
    xpReward: 25,
  },
  {
    id: "moon-rock-apollo",
    number: 20,
    title: "Amostra Basalto Apollo",
    location: "Bancada de Rocha Lunar",
    hint: "Passe o scanner espectroscópico sobre a amostra lunar na nave.",
    revealText:
      "As seis missões Apollo que pousaram na Lua trouxeram 382 kg de rochas e solo lunar — material que ainda hoje ajuda a datar a idade do Sistema Solar.",
    source: "NASA Astromaterials — Apollo Samples",
    xpReward: 25,
  },
] as const;

const EASTER_EGG_MAP = new Map<string, EasterEggSpec>(
  EASTER_EGGS.map((egg) => [egg.id, egg])
);

export function getEasterEggById(id: string): EasterEggSpec | null {
  return EASTER_EGG_MAP.get(id) ?? null;
}

export function isKonamiMatch(keys: readonly string[]): boolean {
  if (keys.length < KONAMI_SEQUENCE.length) return false;
  const tail = keys.slice(-KONAMI_SEQUENCE.length);
  return KONAMI_SEQUENCE.every((expected, idx) => tail[idx] === expected);
}

export function rollRareCometAppearance(
  rng: () => number = Math.random
): boolean {
  return rng() < 0.01;
}

export function loadDiscoveredEasterEggs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(EASTER_EGGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (id): id is string => typeof id === "string" && EASTER_EGG_MAP.has(id)
    );
  } catch {
    return [];
  }
}

export function discoverEasterEgg(id: string): DiscoverEasterEggResult {
  const egg = getEasterEggById(id);
  if (!egg || typeof window === "undefined") {
    return { newlyFound: false, egg: null, totalFound: 0 };
  }

  const current = new Set(loadDiscoveredEasterEggs());
  const newlyFound = !current.has(egg.id);
  current.add(egg.id);
  const nextList = Array.from(current);

  try {
    window.localStorage.setItem(
      EASTER_EGGS_STORAGE_KEY,
      JSON.stringify(nextList)
    );
  } catch {
    // storage indisponível
  }

  const result: DiscoverEasterEggResult = {
    newlyFound,
    egg,
    totalFound: nextList.length,
  };

  if (newlyFound) {
    window.dispatchEvent(
      new CustomEvent<DiscoverEasterEggResult>(EASTER_EGG_FOUND_EVENT, {
        detail: result,
      })
    );
  }

  return result;
}
