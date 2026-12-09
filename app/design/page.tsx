import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignShowcase } from "@/components/ui/DesignShowcase";
import { resolveCustomLogoSrc } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Design System (Dev)",
  description:
    "Vitrine de componentes, tokens e estados do Design System do Cosmos (disponível apenas em desenvolvimento).",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const customLogoSrc = resolveCustomLogoSrc();
  return <DesignShowcase customLogoSrc={customLogoSrc} />;
}
