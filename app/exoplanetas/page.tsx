import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ExoplanetsCatalog,
  type ExoplanetFilterState,
} from "@/components/exoplanets/ExoplanetsCatalog";
import { Container, SectionTitle, Skeleton } from "@/components/ui";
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
  title: "Exoplanetas",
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
        className="h-28 w-full"
        label="Carregando catálogo de exoplanetas..."
      />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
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
    : "year";

  const rawDir = readSingle(sp.dir);
  const dir: "asc" | "desc" =
    rawDir === "asc" || rawDir === "desc" ? rawDir : "desc";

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
    limit: 25,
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
    <div className="flex flex-1 flex-col pb-16">
      <Container as="section" className="py-10 sm:py-16">
        <SectionTitle
          as="h1"
          layout="split"
          meta="NASA Exoplanet Archive · pscomppars"
          title="Exoplanetas"
          description="Planetas confirmados fora do Sistema Solar com raio e temperatura de equilíbrio medidos. Selecione qualquer planeta para abrir sua ficha completa e representação 3D procedural."
        />
      </Container>

      <Container as="section">
        <Suspense fallback={<CatalogSkeleton />}>
          <ExoplanetsCatalogServer searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
