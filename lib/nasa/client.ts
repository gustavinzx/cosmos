import { NextResponse } from "next/server";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/nasa";

export type NasaErrorCode = ApiErrorResponse["error"]["code"];

const SERIALIZED_ERROR_PREFIX = "__COSMOS_NASA_ERROR__:";

interface SerializedNasaErrorPayload {
  code: NasaErrorCode;
  status: number;
  userMessage: string;
  hint?: string;
}

export class NasaApiError extends Error {
  public readonly code: NasaErrorCode;
  public readonly status: number;
  public readonly userMessage: string;
  public readonly hint?: string;

  constructor(params: {
    code: NasaErrorCode;
    status: number;
    userMessage: string;
    hint?: string;
    cause?: unknown;
  }) {
    const payload: SerializedNasaErrorPayload = {
      code: params.code,
      status: params.status,
      userMessage: params.userMessage,
      ...(params.hint ? { hint: params.hint } : {}),
    };
    // Preserva os metadados mesmo quando o erro atravessa a fronteira de "use cache"
    super(`${SERIALIZED_ERROR_PREFIX}${JSON.stringify(payload)}`, {
      cause: params.cause,
    });
    this.name = "NasaApiError";
    this.code = params.code;
    this.status = params.status;
    this.userMessage = params.userMessage;
    this.hint = params.hint;
  }
}

function extractSerializedNasaError(
  error: unknown
): SerializedNasaErrorPayload | null {
  if (error instanceof NasaApiError) {
    return {
      code: error.code,
      status: error.status,
      userMessage: error.userMessage,
      ...(error.hint ? { hint: error.hint } : {}),
    };
  }

  if (
    error instanceof Error &&
    error.message.includes(SERIALIZED_ERROR_PREFIX)
  ) {
    const startIdx = error.message.indexOf(SERIALIZED_ERROR_PREFIX);
    const jsonPart = error.message
      .slice(startIdx + SERIALIZED_ERROR_PREFIX.length)
      .trim();
    try {
      const parsed = JSON.parse(jsonPart) as SerializedNasaErrorPayload;
      if (parsed && parsed.code && parsed.userMessage && parsed.status) {
        return parsed;
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function getNasaApiKey(): string {
  const key = process.env.NASA_API_KEY?.trim();

  if (!key) {
    throw new NasaApiError({
      code: "MISSING_API_KEY",
      status: 503,
      userMessage:
        "A chave da API da NASA ainda não foi configurada no servidor.",
      hint: "Defina NASA_API_KEY no arquivo .env.local (nunca exponha no cliente) e reinicie o servidor.",
    });
  }

  return key;
}

export function formatUtcDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addUtcDays(dateStr: string, offsetDays: number): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offsetDays));
  return formatUtcDate(date);
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return status === 502 || status === 503 || status === 504;
}

interface FetchNasaJsonOptions {
  timeoutMs?: number;
  allowEmptyBody?: boolean;
  retries?: number;
  serviceLabel: string;
}

export async function fetchNasaJson<T>(
  url: string,
  options: FetchNasaJsonOptions
): Promise<T> {
  const {
    timeoutMs = 15_000,
    allowEmptyBody = false,
    retries = 2,
    serviceLabel,
  } = options;

  let response: Response | null = null;
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (res.ok || !isRetryableStatus(res.status) || attempt === retries) {
        response = res;
        break;
      }

      await sleep(600 * (attempt + 1));
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await sleep(600 * (attempt + 1));
        continue;
      }
    }
  }

  if (!response) {
    const isTimeout =
      lastError instanceof Error &&
      (lastError.name === "TimeoutError" || lastError.name === "AbortError");

    throw new NasaApiError({
      code: isTimeout ? "NASA_TIMEOUT" : "NASA_UPSTREAM_ERROR",
      status: isTimeout ? 504 : 502,
      userMessage: isTimeout
        ? `O serviço ${serviceLabel} da NASA demorou mais do que o esperado para responder.`
        : `Não foi possível conectar ao serviço ${serviceLabel} da NASA no momento.`,
      hint: "Tente novamente em alguns instantes.",
      cause: lastError,
    });
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new NasaApiError({
        code: "NASA_RATE_LIMIT",
        status: 429,
        userMessage: `O limite temporário de requisições da NASA (${serviceLabel}) foi atingido.`,
        hint: "Aguarde alguns minutos ou verifique se sua NASA_API_KEY pessoal está configurada no .env.local.",
      });
    }

    if (response.status === 401 || response.status === 403) {
      throw new NasaApiError({
        code: "MISSING_API_KEY",
        status: 502,
        userMessage: `A chave da API da NASA foi recusada pelo serviço ${serviceLabel}.`,
        hint: "Verifique se a variável NASA_API_KEY no .env.local está correta.",
      });
    }

    if (response.status === 404) {
      throw new NasaApiError({
        code: "NASA_UPSTREAM_ERROR",
        status: 404,
        userMessage: `Nenhum dado encontrado no serviço ${serviceLabel} da NASA para os parâmetros informados.`,
      });
    }

    throw new NasaApiError({
      code: "NASA_UPSTREAM_ERROR",
      status: 502,
      userMessage: `O serviço ${serviceLabel} da NASA retornou uma falha temporária (HTTP ${response.status}).`,
      hint: "Os servidores da NASA podem estar instáveis no momento. Tente novamente em breve.",
    });
  }

  const rawText = await response.text();
  if (!rawText.trim()) {
    if (allowEmptyBody) {
      return [] as unknown as T;
    }

    throw new NasaApiError({
      code: "INVALID_RESPONSE",
      status: 502,
      userMessage: `O serviço ${serviceLabel} da NASA retornou uma resposta vazia.`,
    });
  }

  try {
    return JSON.parse(rawText) as T;
  } catch (error) {
    throw new NasaApiError({
      code: "INVALID_RESPONSE",
      status: 502,
      userMessage: `A resposta do serviço ${serviceLabel} da NASA não pôde ser interpretada.`,
      cause: error,
    });
  }
}

export function createSuccessResponse<T>(
  data: T,
  meta: {
    source: string;
    revalidateSeconds: number;
  }
): NextResponse<ApiSuccessResponse<T>> {
  const swrSeconds = Math.min(meta.revalidateSeconds, 3600);

  return NextResponse.json<ApiSuccessResponse<T>>(
    {
      ok: true,
      data,
      meta: {
        source: meta.source,
        fetchedAt: new Date().toISOString(),
        revalidateSeconds: meta.revalidateSeconds,
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": `public, s-maxage=${meta.revalidateSeconds}, stale-while-revalidate=${swrSeconds}`,
      },
    }
  );
}

export function createErrorResponse(
  error: unknown,
  fallbackMessage = "Ocorreu um erro inesperado ao consultar os dados da NASA."
): NextResponse<ApiErrorResponse> {
  const serialized = extractSerializedNasaError(error);

  if (serialized) {
    return NextResponse.json<ApiErrorResponse>(
      {
        ok: false,
        error: {
          code: serialized.code,
          message: serialized.userMessage,
          ...(serialized.hint ? { hint: serialized.hint } : {}),
        },
      },
      {
        status: serialized.status,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return NextResponse.json<ApiErrorResponse>(
    {
      ok: false,
      error: {
        code: "NASA_UPSTREAM_ERROR",
        message: fallbackMessage,
        hint: "Os servidores da NASA podem estar temporariamente instáveis. Tente novamente em alguns instantes.",
      },
    },
    {
      status: 502,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
