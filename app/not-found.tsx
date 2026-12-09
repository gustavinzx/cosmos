import { ButtonLink, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container as="section" className="py-20 sm:py-28">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4 lg:pt-2">
          <p className="font-mono text-xs text-cosmos-accent">ERRO 404</p>
        </div>
        <div className="lg:col-span-8">
          <h1 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-cosmos-text sm:text-5xl">
            Página não encontrada
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-cosmos-text-muted">
            O endereço ou exoplaneta solicitado não existe no catálogo atual do
            Cosmos.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/" variant="primary" size="md">
              Voltar ao início
            </ButtonLink>
            <ButtonLink href="/exoplanetas" variant="secondary" size="md">
              Explorar exoplanetas
            </ButtonLink>
          </div>
        </div>
      </div>
    </Container>
  );
}
