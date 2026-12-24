import crypto from "node:crypto";

export type CronAuthResult =
  { ok: true } | { ok: false; status: 401 | 503; error: string };

/**
 * Valida o cabeçalho `Authorization: Bearer <CRON_SECRET>` em tempo constante.
 */
export function verifyCronBearerToken(
  authHeader: string | null,
  expectedSecret: string | undefined
): CronAuthResult {
  const secret = expectedSecret?.trim();
  if (!secret) {
    return {
      ok: false,
      status: 503,
      error: "CRON_SECRET não configurado no servidor.",
    };
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      ok: false,
      status: 401,
      error: "Autorização Bearer ausente ou malformada.",
    };
  }

  const provided = authHeader.slice("Bearer ".length).trim();
  const providedBuf = Buffer.from(provided, "utf8");
  const expectedBuf = Buffer.from(secret, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return {
      ok: false,
      status: 401,
      error: "Token de cron inválido.",
    };
  }

  return { ok: true };
}
