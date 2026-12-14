"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ObservationReticle } from "@/components/signature/ObservationReticle";

/**
 * Em "/" e "/sistema-solar", o usuário já está dentro da experiência imersiva da Nave Cosmos
 * com seu próprio HUD compacto; nas demais rotas clássicas preservamos Navbar, main com pt-[68px] e Footer.
 */
export function NaveAwareChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isNaveFullscreenRoute =
    pathname === "/" || pathname === "/sistema-solar";

  if (isNaveFullscreenRoute) {
    return (
      <main
        id="conteudo-principal"
        className="relative z-10 flex flex-1 flex-col"
      >
        {children}
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <main
        id="conteudo-principal"
        className="relative z-10 flex flex-1 flex-col pt-[68px]"
      >
        {children}
      </main>
      <Footer />
      <ObservationReticle />
    </>
  );
}
