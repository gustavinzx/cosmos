import { connection, type NextRequest } from "next/server";
import {
  createErrorResponse,
  createSuccessResponse,
  formatUtcDate,
  isValidIsoDate,
  NasaApiError,
} from "@/lib/nasa/client";
import { getApod, REVALIDATE_SECONDS } from "@/lib/nasa/services";

export async function GET(request: NextRequest) {
  await connection();

  try {
    const requestedDate =
      request.nextUrl.searchParams.get("date")?.trim() || undefined;

    if (requestedDate && !isValidIsoDate(requestedDate)) {
      throw new NasaApiError({
        code: "INVALID_PARAMS",
        status: 400,
        userMessage: "A data informada para o APOD é inválida.",
        hint: "Use o formato AAAA-MM-DD (exemplo: 2026-12-01).",
      });
    }

    const cacheDayKey = requestedDate ?? formatUtcDate(new Date());
    const data = await getApod(cacheDayKey, requestedDate);

    return createSuccessResponse(data, {
      source: "NASA APOD (Astronomy Picture of the Day)",
      revalidateSeconds: REVALIDATE_SECONDS.apod,
    });
  } catch (error) {
    return createErrorResponse(
      error,
      "Não foi possível carregar a Imagem Astronômica do Dia no momento."
    );
  }
}
