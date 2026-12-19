"use client";

import { Radio, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui";
import { discoverEasterEgg } from "@/lib/game/easter-eggs";

export function NotFoundSignalCard() {
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const res = discoverEasterEgg("page-404-apollo-13");
      if (res.egg) {
        setRegistered(true);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-4 lg:pt-2">
        <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cosmos-ignition">
          <Radio className="h-4 w-4" aria-hidden="true" />
          ERRO 404 · TELEMETRIA INTERROMPIDA
        </p>
        {registered && (
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 border-cosmos-ink bg-cosmos-gold px-3 py-1 font-mono text-[10px] font-extrabold text-cosmos-ink">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Easter Egg #6 registrado no Códice</span>
          </div>
        )}
      </div>

      <div className="lg:col-span-8">
        <h1 className="font-display text-3xl font-black leading-[1.08] tracking-[-0.03em] text-cosmos-text sm:text-5xl">
          Sinal perdido
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-cosmos-text-muted">
          O endereço ou setor solicitado não respondeu no mapa estelar do
          Cosmos.
        </p>

        <blockquote className="mt-6 max-w-xl rounded-2xl border-2 border-cosmos-ink bg-cosmos-surface p-4">
          <p className="font-display text-lg font-bold text-cosmos-gold">
            &ldquo;Houston, we&apos;ve had a problem.&rdquo;
          </p>
          <footer className="mt-1.5 font-mono text-xs text-cosmos-text-muted">
            Jack Swigert &amp; Jim Lovell — Apollo 13, 13 abr. 1970 (NASA)
          </footer>
        </blockquote>

        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/" variant="primary" size="md">
            Voltar à Nave
          </ButtonLink>
          <ButtonLink href="/universo" variant="secondary" size="md">
            Enciclopédia do Universo
          </ButtonLink>
          <ButtonLink href="/exoplanetas" variant="secondary" size="md">
            Explorar exoplanetas
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
