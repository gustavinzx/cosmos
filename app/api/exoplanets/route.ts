import { connection, type NextRequest } from "next/server";
import {
  createErrorResponse,
  createSuccessResponse,
  NasaApiError,
} from "@/lib/nasa/client";
import {
  filterAndPaginateExoplanets,
  getExoplanetsCatalog,
  REVALIDATE_SECONDS,
} from "@/lib/nasa/services";
import type {
  ExoplanetSizeCategory,
  ExoplanetSortKey,
  ExoplanetTemperatureBand,
} from "@/types/nasa";

const VALID_SIZES = new Set<ExoplanetSizeCategory>([
  "terrestre",
  "super-terra",
  "netuniano",
  "gigante-gasoso",
]);

const VALID_TEMPS = new Set<ExoplanetTemperatureBand>([
  "frio",
  "temperado",
  "quente",
]);

const VALID_SORTS = new Set<ExoplanetSortKey>([
  "year",
  "name",
  "radius",
  "temp",
  "distance",
]);

function parseOptionalNumber(
  raw: string | null,
  fieldName: string
): number | undefined {
  if (!raw || !raw.trim()) return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new NasaApiError({
      code: "INVALID_PARAMS",
      status: 400,
      userMessage: `O parâmetro "${fieldName}" deve ser um número positivo válido.`,
    });
  }
  return parsed;
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const sp = request.nextUrl.searchParams;
    const search = sp.get("q")?.trim() || undefined;
    const slug = sp.get("slug")?.trim() || undefined;

    const rawSize = sp.get("size")?.trim() || undefined;
    if (rawSize && !VALID_SIZES.has(rawSize as ExoplanetSizeCategory)) {
      throw new NasaApiError({
        code: "INVALID_PARAMS",
        status: 400,
        userMessage: `Valor inválido para o filtro "size": ${rawSize}.`,
        hint: "Use: terrestre, super-terra, netuniano ou gigante-gasoso.",
      });
    }

    const rawTemp = sp.get("temp")?.trim() || undefined;
    if (rawTemp && !VALID_TEMPS.has(rawTemp as ExoplanetTemperatureBand)) {
      throw new NasaApiError({
        code: "INVALID_PARAMS",
        status: 400,
        userMessage: `Valor inválido para o filtro "temp": ${rawTemp}.`,
        hint: "Use: frio, temperado ou quente.",
      });
    }

    const maxDistanceLy = parseOptionalNumber(sp.get("maxDist"), "maxDist");
    const year = parseOptionalNumber(sp.get("year"), "year");
    const page = parseOptionalNumber(sp.get("page"), "page");
    const limit = parseOptionalNumber(sp.get("limit"), "limit");

    const rawSort = sp.get("sort")?.trim() || undefined;
    if (rawSort && !VALID_SORTS.has(rawSort as ExoplanetSortKey)) {
      throw new NasaApiError({
        code: "INVALID_PARAMS",
        status: 400,
        userMessage: `Valor inválido para "sort": ${rawSort}.`,
        hint: "Use: year, name, radius, temp ou distance.",
      });
    }

    const rawDir = sp.get("dir")?.trim() || undefined;
    const dir = rawDir === "asc" || rawDir === "desc" ? rawDir : undefined;

    const catalog = await getExoplanetsCatalog();
    const data = filterAndPaginateExoplanets(catalog, {
      search,
      slug,
      size: rawSize as ExoplanetSizeCategory | undefined,
      temperature: rawTemp as ExoplanetTemperatureBand | undefined,
      maxDistanceLy,
      year,
      sort: rawSort as ExoplanetSortKey | undefined,
      dir,
      page: page ? Math.floor(page) : undefined,
      limit: limit ? Math.floor(limit) : undefined,
    });

    return createSuccessResponse(data, {
      source: "NASA Exoplanet Archive (TAP — tabela pscomppars)",
      revalidateSeconds: REVALIDATE_SECONDS.exoplanets,
    });
  } catch (error) {
    return createErrorResponse(
      error,
      "Não foi possível carregar o catálogo de exoplanetas no momento."
    );
  }
}
