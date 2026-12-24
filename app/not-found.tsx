import { NotFoundSignalCard } from "@/components/layout/NotFoundSignalCard";
import { Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container as="section" className="py-20 sm:py-28">
      <NotFoundSignalCard />
    </Container>
  );
}
