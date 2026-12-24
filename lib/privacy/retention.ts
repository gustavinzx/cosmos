/**
 * Política de retenção de dados do Cosmos (Bloqueador 3).
 *
 * Mantém em um único módulo os prazos usados pela documentação
 * (`/privacidade`, `/responsaveis`, `docs/CONFORMIDADE.md`) e pelo
 * expurgo SQL agendado em `supabase/migrations/005_privacy_retention.sql`.
 */
export interface RetentionRule {
  id: string;
  table: string;
  label: string;
  maxAgeLabel: string;
  maxAgeMs: number;
  mechanism: string;
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const RETENTION_RULES: readonly RetentionRule[] = [
  {
    id: "rooms",
    table: "public.rooms (+ room_members, room_answers, room_blocks)",
    label: "Salas temporárias multiplayer (Kahoot e Esquadrão)",
    maxAgeLabel: "30 min de atividade + 2 h de tolerância antes do expurgo",
    maxAgeMs: 2 * HOUR_MS,
    mechanism: "private.purge_expired_data() via pg_cron (a cada hora)",
  },
  {
    id: "api_rate_limits",
    table: "public.api_rate_limits",
    label: "Contadores de limite de taxa (anti-abuso)",
    maxAgeLabel: "24 horas",
    maxAgeMs: DAY_MS,
    mechanism: "private.purge_expired_data() via pg_cron (a cada hora)",
  },
  {
    id: "reports",
    table: "public.reports",
    label: "Denúncias de conduta em salas (sem texto livre)",
    maxAgeLabel: "90 dias",
    maxAgeMs: 90 * DAY_MS,
    mechanism: "private.purge_expired_data() via pg_cron (a cada hora)",
  },
  {
    id: "quiz_attempts",
    table: "public.quiz_attempts",
    label: "Histórico individual de rodadas do quiz",
    maxAgeLabel: "180 dias",
    maxAgeMs: 180 * DAY_MS,
    mechanism: "private.purge_expired_data() via pg_cron (a cada hora)",
  },
  {
    id: "telemetry_error_events",
    table: "public.telemetry_error_events",
    label: "Registros técnicos de erro (sem PII)",
    maxAgeLabel: "30 dias",
    maxAgeMs: 30 * DAY_MS,
    mechanism: "private.purge_expired_data() via pg_cron (a cada hora)",
  },
  {
    id: "telemetry_daily_counts",
    table: "public.telemetry_daily_counts",
    label: "Contadores diários agregados de telemetria (sem PII)",
    maxAgeLabel: "90 dias",
    maxAgeMs: 90 * DAY_MS,
    mechanism: "private.purge_expired_data() via pg_cron (a cada hora)",
  },
  {
    id: "profile_progress",
    table: "public.profiles e public.user_progress",
    label: "Apelido, preferência de ranking (opt-in) e progresso acumulado",
    maxAgeLabel:
      "Enquanto a conta existir ou até clicar em 'Apagar meus dados'",
    maxAgeMs: Number.POSITIVE_INFINITY,
    mechanism: "DELETE /api/account/data (ação imediata do titular)",
  },
] as const;

export const LOCAL_STORAGE_ITEMS: ReadonlyArray<{
  key: string;
  purpose: string;
  expires: string;
}> = [
  {
    key: "cosmos-a11y-prefs",
    purpose: "Preferências de acessibilidade (fonte para dislexia, contraste).",
    expires: "Até limpar o navegador ou clicar em 'Apagar meus dados'.",
  },
  {
    key: "cosmos-lite-mode",
    purpose: "Preferência de Modo Leve 3D para melhorar FPS.",
    expires: "Até limpar o navegador.",
  },
  {
    key: "cosmos-academy-progress",
    purpose: "Progresso local da Academia (XP, sequência e trilhas offline).",
    expires: "Até limpar o navegador ou clicar em 'Apagar meus dados'.",
  },
  {
    key: "cosmos-audio-mixer",
    purpose: "Volumes independentes de trilha, rádio e efeitos sonoros.",
    expires: "Até limpar o navegador.",
  },
  {
    key: "cosmos-quiz-guest-pending",
    purpose:
      "Resultado temporário de visitante para validar após login opcional.",
    expires: "Removido após envio ou limpeza dos dados.",
  },
  {
    key: "cosmos-expeditions-progress",
    purpose:
      "Progresso local das Expedições 2.0 (trecho atual, decisões e diário de bordo).",
    expires: "Até reiniciar progresso ou clicar em 'Apagar meus dados'.",
  },
];

export function isExpiredForRetention(
  timestampIso: string,
  maxAgeMs: number,
  nowMs: number = Date.now()
): boolean {
  if (!Number.isFinite(maxAgeMs)) return false;
  const parsed = Date.parse(timestampIso);
  if (Number.isNaN(parsed)) return false;
  return nowMs - parsed > maxAgeMs;
}
