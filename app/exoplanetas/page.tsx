import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ExoplanetsCatalog,
  type ExoplanetFilterState,
} from "@/components/exoplanets/ExoplanetsCatalog";
import { Container, Skeleton } from "@/components/ui";
import {
  filterAndPaginateExoplanets,
  getExoplanetsCatalog,
} from "@/lib/nasa/services";
import type {
  Exoplanet,
  ExoplanetSizeCategory,
  ExoplanetSortKey,
  ExoplanetTemperatureBand,
} from "@/types/nasa";

export const metadata: Metadata = {
  title: "Exoplanetas — Descubra mundos além do nosso sistema",
  description:
    "Catálogo pesquisável de exoplanetas confirmados da NASA com filtros por tamanho, temperatura, distância e visualizações procedurais em 3D.",
};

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

interface PageSearchParams {
  q?: string | string[];
  size?: string | string[];
  temp?: string | string[];
  maxDist?: string | string[];
  year?: string | string[];
  sort?: string | string[];
  dir?: string | string[];
  page?: string | string[];
}

function readSingle(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
}

function CatalogSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <Skeleton
        variant="block"
        className="h-24 w-full"
        label="Carregando catálogo de exoplanetas..."
      />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Skeleton variant="block" className="h-72 w-full" />
        <Skeleton variant="block" className="h-72 w-full" />
        <Skeleton variant="block" className="h-72 w-full" />
      </div>
    </div>
  );
}

async function ExoplanetsCatalogServer({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<PageSearchParams>;
}) {
  const sp = await searchParamsPromise;

  const q = readSingle(sp.q);
  const rawSize = readSingle(sp.size);
  const size = VALID_SIZES.has(rawSize as ExoplanetSizeCategory)
    ? (rawSize as ExoplanetSizeCategory)
    : "";

  const rawTemp = readSingle(sp.temp);
  const temp = VALID_TEMPS.has(rawTemp as ExoplanetTemperatureBand)
    ? (rawTemp as ExoplanetTemperatureBand)
    : "";

  const maxDist = readSingle(sp.maxDist);
  const year = readSingle(sp.year);

  const rawSort = readSingle(sp.sort);
  const sort: ExoplanetSortKey = VALID_SORTS.has(rawSort as ExoplanetSortKey)
    ? (rawSort as ExoplanetSortKey)
    : "distance";

  const rawDir = readSingle(sp.dir);
  const dir: "asc" | "desc" =
    rawDir === "asc" || rawDir === "desc"
      ? rawDir
      : sort === "distance"
        ? "asc"
        : "desc";

  const parsedPage = Number.parseInt(readSingle(sp.page), 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  let catalog: Exoplanet[] | null = null;
  let errorMessage: string | null = null;

  try {
    catalog = await getExoplanetsCatalog();
  } catch {
    errorMessage =
      "Não foi possível consultar o NASA Exoplanet Archive no momento. Tente recarregar a página em alguns instantes.";
  }

  if (errorMessage || !catalog) {
    return (
      <div role="alert" className="border-l-2 border-cosmos-danger py-2 pl-4">
        <p className="font-mono text-xs text-cosmos-danger">
          CATÁLOGO INDISPONÍVEL
        </p>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-cosmos-text-muted">
          {errorMessage}
        </p>
      </div>
    );
  }

  const yearsSet = new Set<number>();
  for (const planet of catalog) {
    if (planet.discoveryYear !== null) {
      yearsSet.add(planet.discoveryYear);
    }
  }
  const availableYears = Array.from(yearsSet).sort((a, b) => b - a);

  const parsedMaxDist = maxDist ? Number(maxDist) : undefined;
  const parsedYear = year ? Number(year) : undefined;

  const data = filterAndPaginateExoplanets(catalog, {
    search: q || undefined,
    size: size || undefined,
    temperature: temp || undefined,
    maxDistanceLy:
      parsedMaxDist && Number.isFinite(parsedMaxDist)
        ? parsedMaxDist
        : undefined,
    year: parsedYear && Number.isFinite(parsedYear) ? parsedYear : undefined,
    sort,
    dir,
    page,
    limit: 24,
  });

  const filters: ExoplanetFilterState = {
    q,
    size,
    temp,
    maxDist,
    year,
    sort,
    dir,
    page: data.page,
  };

  return (
    <ExoplanetsCatalog
      data={data}
      filters={filters}
      availableYears={availableYears}
    />
  );
}

export default function ExoplanetasPage({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>;
}) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden pb-20">
      {/* Planeta atmosférico decorativo no canto superior direito (idêntico à Tela 8 da referência) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 z-0 hidden h-[360px] w-[360px] overflow-hidden rounded-full border border-cosmos-accent/25 opacity-65 shadow-[0_0_90px_rgba(37,132,255,0.25)] md:block lg:h-[440px] lg:w-[440px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images-assets.nasa.gov/image/PIA19825/PIA19825~medium.jpg"
          alt=""
          className="h-full w-full scale-125 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-cosmos-bg via-cosmos-bg/45 to-transparent" />
      </div>

      <Container as="section" className="relative z-10 pt-8 pb-6 sm:pt-12">
        <header className="max-w-xl space-y-2">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
            Exoplanetas
          </h1>
          <p className="text-sm text-cosmos-text-muted sm:text-base">
            Descubra mundos além do nosso sistema
          </p>
        </header>
      </Container>

      <Container as="section" className="relative z-10">
        <Suspense fallback={<CatalogSkeleton />}>
          <ExoplanetsCatalogServer searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
