/**
 * Utilitários de segurança, moderação infantil e votação de tripulação para o multiplayer do Cosmos (M6).
 * Sem chat de texto livre: apenas apelidos sanitizados, emotes pré-definidos e votação de destino.
 */

export interface SquadPresetEmote {
  id: string;
  symbol: string;
  label: string;
  shortText: string;
}

export const SQUAD_PRESET_EMOTES: readonly SquadPresetEmote[] = [
  {
    id: "oi",
    symbol: "✦",
    label: "Olá, tripulação!",
    shortText: "Olá, tripulação!",
  },
  { id: "olha", symbol: "◈", label: "Olha isso!", shortText: "Olha isso!" },
  {
    id: "decolar",
    symbol: "▲",
    label: "Vamos decolar!",
    shortText: "Vamos decolar!",
  },
  {
    id: "pouso",
    symbol: "▼",
    label: "Pronto para pousar",
    shortText: "Pronto para pousar",
  },
  {
    id: "descoberta",
    symbol: "◉",
    label: "Boa descoberta!",
    shortText: "Boa descoberta!",
  },
  {
    id: "quiz",
    symbol: "?",
    label: "Vamos ao Quiz?",
    shortText: "Vamos ao Quiz?",
  },
  {
    id: "pausa",
    symbol: "∥",
    label: "Aguardem um instante",
    shortText: "Aguardem um instante",
  },
  {
    id: "obrigado",
    symbol: "✓",
    label: "Valeu, equipe!",
    shortText: "Valeu, equipe!",
  },
] as const;

export const SQUAD_EMOTE_MAP = new Map<string, SquadPresetEmote>(
  SQUAD_PRESET_EMOTES.map((emote) => [emote.id, emote])
);

export function getSquadEmoteById(emoteId: string): SquadPresetEmote | null {
  return SQUAD_EMOTE_MAP.get(emoteId) ?? null;
}

export interface CrewVoteDestination {
  id: string;
  label: string;
  sectorLabel: string;
  simulated?: boolean;
}

export const CREW_VOTE_DESTINATIONS: readonly CrewVoteDestination[] = [
  { id: "terra", label: "Terra", sectorLabel: "Sistema Solar" },
  { id: "marte", label: "Marte", sectorLabel: "Sistema Solar" },
  { id: "saturno", label: "Saturno", sectorLabel: "Sistema Solar" },
  {
    id: "via-lactea",
    label: "Via Láctea",
    sectorLabel: "Galáxias",
    simulated: true,
  },
  {
    id: "andromeda-m31",
    label: "Andrômeda (M31)",
    sectorLabel: "Galáxias",
    simulated: true,
  },
  {
    id: "messier-87",
    label: "Messier 87",
    sectorLabel: "Galáxias",
    simulated: true,
  },
] as const;

const VALID_CREW_DEST_IDS = new Set(CREW_VOTE_DESTINATIONS.map((d) => d.id));

export function isValidCrewDestination(destId: string): boolean {
  return VALID_CREW_DEST_IDS.has(destId);
}

const BLOCKED_TERMS = [
  "idiota",
  "burro",
  "merda",
  "porra",
  "caralho",
  "puta",
  "bosta",
  "fdp",
  "vsf",
  "otario",
  "otário",
  "lixo",
  "desgraça",
  "desgraca",
  "fuck",
  "shit",
  "bitch",
  "asshole",
] as const;

const EMAIL_PATTERN = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const PHONE_PATTERN = /(?:\+?\d[\s\-().]*){8,}/g;
const URL_PATTERN = /(?:https?:\/\/|www\.)\S+/gi;

/**
 * Sanitiza apelidos para proteger crianças e cumprir LGPD:
 * - remove e-mails, telefones, links e caracteres de controle/HTML;
 * - bloqueia termos ofensivos básicos;
 * - limita a 16 caracteres e retorna "Astronauta" como fallback seguro.
 */
export function sanitizeNickname(raw: string): string {
  const withoutPii = raw
    .replace(EMAIL_PATTERN, "")
    .replace(URL_PATTERN, "")
    .replace(PHONE_PATTERN, "");

  // Remove caracteres de controle e símbolos que poderiam quebrar layout/HTML
  const cleaned = withoutPii
    .replace(/[<>"'`\\/{}[\]|~^]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 16)
    .trim();

  if (cleaned.length < 2) {
    return "Astronauta";
  }

  const normalized = cleaned
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const hasBlocked = BLOCKED_TERMS.some((term) => {
    const cleanTerm = term
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return (
      normalized === cleanTerm ||
      normalized.split(/\s+/).includes(cleanTerm) ||
      (cleanTerm.length >= 4 && normalized.includes(cleanTerm))
    );
  });

  if (hasBlocked) {
    return "Astronauta";
  }

  return cleaned;
}

export interface CrewVoteResult {
  counts: Record<string, number>;
  winnerId: string | null;
  winnerCount: number;
  totalVotes: number;
  isTie: boolean;
}

/**
 * Calcula a contagem e o destino vencedor a partir de um mapa `{ clientId: destId }`.
 * Em empate, desempata pela ordem determinística de `CREW_VOTE_DESTINATIONS` e sinaliza `isTie: true`.
 */
export function computeCrewVoteWinner(
  votesByClient: Record<string, string>
): CrewVoteResult {
  const counts: Record<string, number> = {};
  let totalVotes = 0;

  for (const destId of Object.values(votesByClient)) {
    if (!isValidCrewDestination(destId)) continue;
    counts[destId] = (counts[destId] ?? 0) + 1;
    totalVotes += 1;
  }

  if (totalVotes === 0) {
    return {
      counts,
      winnerId: null,
      winnerCount: 0,
      totalVotes: 0,
      isTie: false,
    };
  }

  let winnerId: string | null = null;
  let winnerCount = 0;
  let tiedTopCount = 0;

  for (const dest of CREW_VOTE_DESTINATIONS) {
    const count = counts[dest.id] ?? 0;
    if (count > winnerCount) {
      winnerCount = count;
      winnerId = dest.id;
      tiedTopCount = 1;
    } else if (count === winnerCount && count > 0) {
      tiedTopCount += 1;
    }
  }

  return {
    counts,
    winnerId,
    winnerCount,
    totalVotes,
    isTie: tiedTopCount > 1,
  };
}

/**
 * Limitador de taxa por janela deslizante para evitar spam em canais Realtime.
 */
export function createRateLimiter(maxEvents: number, windowMs: number) {
  const timestamps: number[] = [];

  return {
    allow(nowMs = Date.now()): boolean {
      const cutoff = nowMs - windowMs;
      while (timestamps.length > 0 && timestamps[0] <= cutoff) {
        timestamps.shift();
      }
      if (timestamps.length >= maxEvents) {
        return false;
      }
      timestamps.push(nowMs);
      return true;
    },
    reset(): void {
      timestamps.length = 0;
    },
  };
}

export function normalizePartyPin(raw: string): string {
  const clean = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 12);
  return clean.length >= 8 ? clean : "";
}

const PIN_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 chars sem ambiguidade (I/O/0/1)

/**
 * Gera PIN criptográfico aleatório (mínimo 8 caracteres ≈ 40 bits de entropia).
 * Jamais retorna fallbacks previsíveis ("COSMOS", "MARS-74").
 */
export function generatePartyPin(length = 8): string {
  const safeLen = Math.max(8, Math.min(12, Math.round(length)));
  const bytes = new Uint8Array(safeLen);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    throw new Error(
      "crypto.getRandomValues indisponível para gerar PIN seguro."
    );
  }

  let out = "";
  for (let i = 0; i < safeLen; i += 1) {
    out += PIN_ALPHABET[bytes[i] % PIN_ALPHABET.length];
  }
  return out;
}

const DEFAULT_NICK_COLORS = [
  "Azul",
  "Dourado",
  "Coral",
  "Verde",
  "Celeste",
  "Prata",
] as const;

/**
 * Gera apelido padrão seguro e amigável (ex.: "Astronauta Azul 42") sem expor e-mail ou ID completo.
 */
export function generateDefaultNickname(seed?: string): string {
  let num = 0;
  if (seed) {
    for (let i = 0; i < seed.length; i += 1) {
      num = (num * 31 + seed.charCodeAt(i)) >>> 0;
    }
  } else if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    num = buf[0] ?? 0;
  } else {
    num = Math.floor(Math.random() * 1000);
  }
  const color = DEFAULT_NICK_COLORS[num % DEFAULT_NICK_COLORS.length];
  const digits = String(Math.floor(num / 7) % 100).padStart(2, "0");
  return `Astronauta ${color} ${digits}`;
}
