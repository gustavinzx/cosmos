/**
 * Contrato único do Kit de 10 Mini-Jogos 2D (Estágio S3):
 * - Ciclo de vida padronizado: iniciar, pausar, terminar({ pontos, acertos, aprendizado })
 * - Teclado + toque, texto alternativo, versão sem animação, duração 30–90 s, tutorial 10 s.
 */

export type S3MinigameId =
  | "ordenar-planetas"
  | "ligar-constelacoes"
  | "classificar-galaxia"
  | "pouso-lunar"
  | "satelite-orbita"
  | "qual-e-maior"
  | "linha-do-tempo"
  | "radar-asteroides"
  | "memoria-cosmica"
  | "fato-ou-fake";

export type MinigameLifecycleState =
  "tutorial" | "playing" | "paused" | "finished";

export type MinigameCategory =
  "sistema-solar" | "fisica-orbital" | "universo-profundo" | "historia-ciencia";

export interface MinigameMetadata {
  id: S3MinigameId;
  title: string;
  shortTitle: string;
  category: MinigameCategory;
  categoryLabel: string;
  durationRangeLabel: string;
  targetDurationSec: number;
  tutorial10s: string;
  controlsHint: string;
  altTextSummary: string;
  xpReward: number;
}

export interface MinigameResult {
  gameId: S3MinigameId;
  pontos: number;
  acertos: number;
  total: number;
  won: boolean;
  durationSec: number;
  aprendizado: string;
  sourceLabel: string;
  xpSuggested: number;
}

export interface MinigameControllerProps {
  /** Ciclo de vida controlado pelo shell comum */
  lifecycle: MinigameLifecycleState;
  noAnimation: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onFinish: (result: MinigameResult) => void;
}

export const S3_MINIGAMES_CATALOG: readonly MinigameMetadata[] = [
  {
    id: "ordenar-planetas",
    title: "Ordene os Planetas",
    shortTitle: "Ordene os Planetas",
    category: "sistema-solar",
    categoryLabel: "Sistema Solar",
    durationRangeLabel: "30–60 s",
    targetDurationSec: 45,
    tutorial10s:
      "Arraste os 8 planetas (ou use as setas ↑ / ↓) para ordená-los do mais próximo ao mais distante do Sol.",
    controlsHint: "Arrastar e soltar, ou botões ↑ / ↓ no teclado e toque.",
    altTextSummary:
      "Atividade de ordenação dos oito planetas por semieixo maior em unidades astronômicas.",
    xpReward: 40,
  },
  {
    id: "ligar-constelacoes",
    title: "Ligue as Constelações",
    shortTitle: "Constelações",
    category: "universo-profundo",
    categoryLabel: "Céu & Estrelas",
    durationRangeLabel: "40–75 s",
    targetDurationSec: 55,
    tutorial10s:
      "Selecione duas estrelas em sequência para traçar as linhas oficiais da constelação real (Cruzeiro do Sul, Órion ou Cassiopeia).",
    controlsHint: "Clique/toque nas estrelas ou Tab + Enter.",
    altTextSummary:
      "Diagrama 2D com coordenadas J2000 reais para reproduzir asterismos oficiais da IAU.",
    xpReward: 45,
  },
  {
    id: "classificar-galaxia",
    title: "Classifique a Galáxia (Hubble)",
    shortTitle: "Galáxias",
    category: "universo-profundo",
    categoryLabel: "Galáxias",
    durationRangeLabel: "35–60 s",
    targetDurationSec: 50,
    tutorial10s:
      "Observe cada fotografia real da NASA/Hubble e classifique em Espiral, Elíptica ou Irregular no diagrama de Hubble.",
    controlsHint: "Teclas 1, 2, 3 ou toque nas opções.",
    altTextSummary:
      "Classificação morfológica de galáxias documentadas com crédito e licença verificada.",
    xpReward: 45,
  },
  {
    id: "pouso-lunar",
    title: "Pouso Lunar 2D",
    shortTitle: "Pouso Lunar",
    category: "fisica-orbital",
    categoryLabel: "Física Orbital",
    durationRangeLabel: "30–70 s",
    targetDurationSec: 55,
    tutorial10s:
      "Controle inclinação e empuxo na gravidade lunar (1,62 m/s² — 1/6 da Terra) para pousar na zona segura sem virar nem bater forte.",
    controlsHint:
      "Espaço = empuxo · Setas ←/→ = inclinar · botões táteis no celular.",
    altTextSummary:
      "Simulação 2D simplificada de módulo lunar com controle de inclinação e velocidade vertical/horizontal.",
    xpReward: 50,
  },
  {
    id: "satelite-orbita",
    title: "Satélite em Órbita",
    shortTitle: "Órbita",
    category: "fisica-orbital",
    categoryLabel: "Física Orbital",
    durationRangeLabel: "30–60 s",
    targetDurationSec: 45,
    tutorial10s:
      "Ajuste a altitude e a velocidade tangencial para fechar uma órbita estável ao redor da Terra (sem reentrar nem escapar).",
    controlsHint: "Controles deslizantes ou setas ←/→.",
    altTextSummary:
      "Cálculo gravitacional real com constante GM da Terra para velocidade circular e de escape.",
    xpReward: 50,
  },
  {
    id: "qual-e-maior",
    title: "Qual é Maior?",
    shortTitle: "Qual é Maior?",
    category: "sistema-solar",
    categoryLabel: "Escalas",
    durationRangeLabel: "30–45 s",
    targetDurationSec: 35,
    tutorial10s:
      "Em cada dupla, escolha qual corpo celeste tem maior diâmetro real e veja a comparação proporcional em seguida.",
    controlsHint: "Teclas 1 / 2 ou clique/toque no card.",
    altTextSummary:
      "Comparativo de diâmetros medidos em quilômetros e anos-luz entre luas, planetas, estrelas e galáxias.",
    xpReward: 35,
  },
  {
    id: "linha-do-tempo",
    title: "Linha do Tempo Espacial",
    shortTitle: "Linha do Tempo",
    category: "historia-ciencia",
    categoryLabel: "História",
    durationRangeLabel: "35–65 s",
    targetDurationSec: 50,
    tutorial10s:
      "Ordene 6 marcos históricos reais da exploração espacial do mais antigo ao mais recente.",
    controlsHint: "Arrastar e soltar, ou botões ↑ / ↓.",
    altTextSummary:
      "Sequência cronológica de missões como Sputnik 1, Apollo 11, Voyager 1, Hubble e James Webb.",
    xpReward: 40,
  },
  {
    id: "radar-asteroides",
    title: "Radar de Asteroides",
    shortTitle: "Radar NEOs",
    category: "sistema-solar",
    categoryLabel: "Defesa Planetária",
    durationRangeLabel: "30–50 s",
    targetDurationSec: 40,
    tutorial10s:
      "Em 3 varreduras de radar, identifique qual asteroide próximo da Terra está passando mais perto (menor distância lunar, LD).",
    controlsHint: "Clique no ponto no radar ou escolha na lista abaixo.",
    altTextSummary:
      "Varredura didática em 2D usando distâncias lunares (1 LD ≈ 384.400 km) como referência.",
    xpReward: 40,
  },
  {
    id: "memoria-cosmica",
    title: "Memória Cósmica",
    shortTitle: "Memória",
    category: "universo-profundo",
    categoryLabel: "Conceitos",
    durationRangeLabel: "45–90 s",
    targetDurationSec: 65,
    tutorial10s:
      "Vire duas cartas por vez e forme os 6 pares que ligam cada objeto espacial à sua característica científica.",
    controlsHint: "Clique/toque ou Tab + Enter nas cartas.",
    altTextSummary:
      "Jogo de pares com 12 cartas acessíveis por teclado associando astros e propriedades reais.",
    xpReward: 40,
  },
  {
    id: "fato-ou-fake",
    title: "Fato ou Fake em Deslize",
    shortTitle: "Fato ou Fake",
    category: "historia-ciencia",
    categoryLabel: "Checagem Científica",
    durationRangeLabel: "35–60 s",
    targetDurationSec: 45,
    tutorial10s:
      "Deslize o cartão para a direita (FATO) ou para a esquerda (FAKE) para checar 8 afirmações baseadas nos Arquivos Classificados.",
    controlsHint: "Arrastar horizontalmente, teclas ← / → ou botões.",
    altTextSummary:
      "Verificação rápida de ciência vs. mitos populares com fontes verificadas NASA/ESA/IAU.",
    xpReward: 45,
  },
];

export const ALL_S3_MINIGAME_IDS: readonly S3MinigameId[] =
  S3_MINIGAMES_CATALOG.map((m) => m.id);

export function isS3MinigameId(value: string): value is S3MinigameId {
  return ALL_S3_MINIGAME_IDS.includes(value as S3MinigameId);
}

export function getMinigameMetadata(id: S3MinigameId): MinigameMetadata {
  return (
    S3_MINIGAMES_CATALOG.find((m) => m.id === id) ?? S3_MINIGAMES_CATALOG[0]
  );
}

const DESTINATION_MINIGAME_MAP: Record<string, S3MinigameId> = {
  sol: "qual-e-maior",
  mercurio: "ordenar-planetas",
  venus: "fato-ou-fake",
  terra: "satelite-orbita",
  lua: "pouso-lunar",
  marte: "radar-asteroides",
  jupiter: "qual-e-maior",
  saturno: "ordenar-planetas",
  urano: "memoria-cosmica",
  netuno: "ordenar-planetas",
  plutao: "linha-do-tempo",
  "proxima-cen-b": "ligar-constelacoes",
  "trappist-1-e": "qual-e-maior",
  "kepler-186-f": "memoria-cosmica",
  "55-cancri-e": "memoria-cosmica",
  "hd-189733-b": "fato-ou-fake",
  "via-lactea": "classificar-galaxia",
  "nuvem-magalhaes": "classificar-galaxia",
  "pequena-nuvem-de-magalhaes": "classificar-galaxia",
  "andromeda-m31": "classificar-galaxia",
  andromeda: "classificar-galaxia",
  "triangulo-m33": "classificar-galaxia",
  "bode-m81": "classificar-galaxia",
  "centaurus-a": "classificar-galaxia",
  "m101-cata-vento": "classificar-galaxia",
};

export function getRecommendedMinigameForDestination(
  destinationId: string
): S3MinigameId {
  return DESTINATION_MINIGAME_MAP[destinationId] ?? "ordenar-planetas";
}
