import { Container, Skeleton } from "@/components/ui";

export function ApodSectionSkeleton() {
  return (
    <Container
      as="section"
      aria-busy="true"
      className="border-t border-cosmos-border py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-4">
          <Skeleton className="w-24" label="Carregando Imagem do Dia..." />
          <Skeleton className="h-8 w-56" />
          <Skeleton className="mt-2 h-10 w-44" />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-8">
          <Skeleton variant="block" className="aspect-[16/10] h-auto w-full" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="w-full" />
          <Skeleton className="w-5/6" />
        </div>
      </div>
    </Container>
  );
}

export function AsteroidsSectionSkeleton() {
  return (
    <Container
      as="section"
      aria-busy="true"
      className="border-t border-cosmos-border py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-4">
          <Skeleton
            className="w-24"
            label="Carregando asteroides próximos..."
          />
          <Skeleton className="h-8 w-52" />
          <Skeleton className="w-full" />
          <Skeleton className="w-4/5" />
        </div>
        <div className="flex flex-col gap-6 lg:col-span-8">
          <div className="grid grid-cols-2 gap-4 border-y border-cosmos-border py-4 sm:grid-cols-4">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
          <Skeleton variant="block" className="h-52 w-full" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    </Container>
  );
}

export function SpaceWeatherSectionSkeleton() {
  return (
    <Container
      as="section"
      aria-busy="true"
      className="border-t border-cosmos-border py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-4">
          <Skeleton className="w-24" label="Carregando clima espacial..." />
          <Skeleton className="h-8 w-44" />
          <Skeleton className="w-full" />
          <Skeleton className="w-5/6" />
        </div>
        <div className="flex flex-col gap-5 lg:col-span-8">
          <div className="grid grid-cols-2 gap-4 border-y border-cosmos-border py-4 sm:grid-cols-4">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    </Container>
  );
}
