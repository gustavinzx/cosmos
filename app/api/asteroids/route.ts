import { connection, type NextRequest } from "next/server";
import {
  addUtcDays,
  createErrorResponse,
  createSuccessResponse,
  formatUtcDate,
  isValidIsoDate,
  NasaApiError,
} from "@/lib/nasa/client";
import { getAsteroids, REVALIDATE_SECONDS } from "@/lib/nasa/services";

export async function GET(request: NextRequest) {
  await connection();

  try {
    const startParam = request.nextUrl.searchParams.get("start_date")?.trim();

    if (startParam && !isValidIsoDate(startParam)) {
      throw new NasaApiError({
        code: "INVALID_PARAMS",
        status: 400,
        userMessage: "A data inicial informada para os asteroides é inválida.",
        hint: "Use o formato AAAA-MM-DD (exemplo: 2026-12-07).",
      });
    }

    // A API NeoWs permite no máximo 7 dias inclusivos (dia inicial + 6 dias)
    const startDate = startParam ?? formatUtcDate(new Date());
    const endDate = addUtcDays(startDate, 6);

    const data = await getAsteroids(startDate, endDate);

    return createSuccessResponse(data, {
      source: "NASA NeoWs (Near Earth Object Web Service)",
      revalidateSeconds: REVALIDATE_SECONDS.asteroids,
    });
  } catch (error) {
    return createErrorResponse(
      error,
      "Não foi possível carregar a lista de asteroides próximos no momento."
    );
  }
}
