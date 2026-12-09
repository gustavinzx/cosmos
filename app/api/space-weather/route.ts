import { connection } from "next/server";
import {
  addUtcDays,
  createErrorResponse,
  createSuccessResponse,
  formatUtcDate,
} from "@/lib/nasa/client";
import { getSpaceWeather, REVALIDATE_SECONDS } from "@/lib/nasa/services";

export async function GET() {
  await connection();

  try {
    const endDate = formatUtcDate(new Date());
    const startDate = addUtcDays(endDate, -30);

    const data = await getSpaceWeather(startDate, endDate);

    return createSuccessResponse(data, {
      source: "NASA DONKI (FLR & CME — últimos 30 dias)",
      revalidateSeconds: REVALIDATE_SECONDS.spaceWeather,
    });
  } catch (error) {
    return createErrorResponse(
      error,
      "Não foi possível carregar os dados de clima espacial no momento."
    );
  }
}
