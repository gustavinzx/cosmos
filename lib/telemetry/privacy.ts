/**
 * Telemetria agregada privada e remoção de dados pessoais (PII) para erros no Cosmos.
 * Não armazena IP, cookies, User-Agent, tokens, e-mails ou caminhos locais de usuários.
 */

export type TelemetryEventKind =
  "runtime_error" | "api_fallback" | "feature_used";

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const PHONE_RE = /(?:\+?\d[\s\-().]*){8,}/g;
const IPV4_RE = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
const IPV6_RE = /\b(?:[0-9a-f]{0,4}:){2,7}[0-9a-f]{0,4}\b/gi;
const JWT_RE = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;
const BEARER_RE = /bearer\s+[A-Za-z0-9._~+/-]+=*/gi;
const QUERY_SECRET_RE =
  /([?&](?:api_key|apikey|key|token|access_token|secret|code)=)[^&\s]+/gi;
const WIN_USER_PATH_RE = /[A-Za-z]:\\Users\\[^\\\s]+/gi;
const POSIX_USER_PATH_RE = /\/(?:Users|home)\/[^/\s]+/gi;
const UUID_SEGMENT_RE =
  /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?=\/|$)/gi;

export function scrubPersonalData(input: string, maxLen = 220): string {
  const cleaned = input
    .replace(JWT_RE, "[redacted]")
    .replace(BEARER_RE, "Bearer [redacted]")
    .replace(QUERY_SECRET_RE, "$1[redacted]")
    .replace(EMAIL_RE, "[redacted]")
    .replace(IPV4_RE, "[redacted]")
    .replace(IPV6_RE, "[redacted]")
    .replace(WIN_USER_PATH_RE, "C:\\Users\\[redacted]")
    .replace(POSIX_USER_PATH_RE, "/users/[redacted]")
    .replace(PHONE_RE, "[redacted]")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen).trim();
}

export function sanitizeRoutePath(rawPath: string): string {
  const base = rawPath.split(/[?#]/)[0] ?? "/";
  const cleaned = base
    .replace(UUID_SEGMENT_RE, "/:id")
    .replace(/[^a-zA-Z0-9/_:-]/g, "")
    .replace(/\/{2,}/g, "/")
    .slice(0, 80);

  if (!cleaned || !cleaned.startsWith("/")) return "/";
  return cleaned;
}

const MAX_TELEMETRY_KEYS = 100;
const aggregatedCounters = new Map<string, number>();

export function recordAggregatedEvent(
  kind: TelemetryEventKind,
  rawRoute: string
): void {
  const safeRoute = sanitizeRoutePath(rawRoute);
  const key = `${kind}:${safeRoute}`;
  if (
    !aggregatedCounters.has(key) &&
    aggregatedCounters.size >= MAX_TELEMETRY_KEYS
  ) {
    const oldest = aggregatedCounters.keys().next().value;
    if (oldest !== undefined) aggregatedCounters.delete(oldest);
  }
  aggregatedCounters.set(key, (aggregatedCounters.get(key) ?? 0) + 1);
}

export function getAggregatedTelemetrySnapshot(): Record<string, number> {
  return Object.fromEntries(aggregatedCounters.entries());
}

export function resetAggregatedTelemetry(): void {
  aggregatedCounters.clear();
}

export function reportAnonymousError(input: {
  route: string;
  message: string;
  digest?: string;
}): void {
  if (typeof window === "undefined" || typeof fetch !== "function") return;
  try {
    const payload = {
      kind: "runtime_error" as const,
      route: sanitizeRoutePath(input.route),
      message: scrubPersonalData(input.message, 220),
      digest: input.digest ? scrubPersonalData(input.digest, 48) : undefined,
    };
    void fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Silencioso: telemetria nunca pode quebrar a experiência do usuário.
    });
  } catch {
    // Silencioso
  }
}
