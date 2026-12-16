"use client";

import { useEffect, useState } from "react";
import { CosmosLogo } from "@/components/ui/CosmosLogo";

const BOARDING_STORAGE_KEY = "cosmos:boarded-v4";

/**
 * Estágio N5 — Abertura "Embarque":
 * Briefing rápido sobre a Ponte na primeira visita, totalmente pulável (`Esc` ou botão),
 * curto na visita seguinte e desabilitado com `prefers-reduced-motion`.
 */
export function NaveOpeningOverlay({
  effectsReduced,
  onEnterBridge,
}: {
  effectsReduced: boolean;
  onEnterBridge: () => void;
}) {
  const [phase, setPhase] = useState<
    "hidden" | "first-visit" | "welcome-toast"
  >("hidden");

  useEffect(() => {
    if (effectsReduced) return;
    let firstVisit = true;
    try {
      firstVisit = window.localStorage.getItem(BOARDING_STORAGE_KEY) !== "1";
    } catch {
      firstVisit = true;
    }

    const rafId = requestAnimationFrame(() => {
      if (firstVisit) {
        setPhase("first-visit");
      } else {
        setPhase("welcome-toast");
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [effectsReduced]);

  useEffect(() => {
    if (phase !== "welcome-toast") return;
    const timer = window.setTimeout(() => setPhase("hidden"), 1800);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const dismissFirstVisit = () => {
    try {
      window.localStorage.setItem(BOARDING_STORAGE_KEY, "1");
    } catch {
      // ignora storage bloqueado
    }
    setPhase("hidden");
    onEnterBridge();
  };

  useEffect(() => {
    if (phase !== "first-visit") return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        try {
          window.localStorage.setItem(BOARDING_STORAGE_KEY, "1");
        } catch {
          // ignora storage bloqueado
        }
        setPhase("hidden");
        onEnterBridge();
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [phase, onEnterBridge]);

  if (phase === "hidden") return null;

  if (phase === "welcome-toast") {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-16 z-40 flex justify-center px-4">
        <div className="rounded-control border border-cosmos-border-strong bg-cosmos-surface/90 px-4 py-2 font-mono text-xs text-cosmos-text backdrop-blur-md">
          Embarque concluído · Convés 00 pronto
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Embarque na Nave Cosmos"
      className="fixed inset-0 z-50 flex items-center justify-center bg-cosmos-bg/85 px-4 backdrop-blur-md"
    >
      <div className="w-full max-w-[540px] rounded-panel border border-cosmos-border-strong bg-cosmos-surface/95 p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-cosmos-border pb-4">
          <CosmosLogo />
          <span className="rounded-tag border border-cosmos-border px-2 py-0.5 font-mono text-[10px] text-cosmos-cold">
            CONVÉS 00 · EMBARQUE
          </span>
        </div>

        <h1 className="mt-5 font-display text-2xl text-cosmos-text sm:text-3xl">
          Embarque autorizado na Nave Cosmos
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
          Caminhe em primeira pessoa pelas 9 estações científicas do corredor —
          conectadas ao vivo às APIs da NASA e modelos GLB oficiais — até
          atravessar a comporta da{" "}
          <strong className="text-cosmos-text">Cúpula · Sistema Solar</strong>.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 font-mono text-[11px] text-cosmos-text-muted">
          <div className="rounded-control border border-cosmos-border bg-cosmos-bg/75 p-2.5">
            <p className="text-cosmos-text">WASD / Setas · D-pad</p>
            <p className="mt-0.5">Caminhar e olhar em volta</p>
          </div>
          <div className="rounded-control border border-cosmos-border bg-cosmos-bg/75 p-2.5">
            <p className="text-cosmos-text">Mapa · Teclas E / Esc</p>
            <p className="mt-0.5">Caminhada automática até salas</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={dismissFirstVisit}
            className="rounded-control bg-cosmos-accent px-5 py-2.5 font-mono text-xs font-semibold text-cosmos-ink transition-opacity hover:opacity-90"
          >
            Entrar na Ponte de Comando →
          </button>
          <button
            type="button"
            onClick={dismissFirstVisit}
            className="rounded-control border border-cosmos-border px-3.5 py-2 font-mono text-xs text-cosmos-text-muted hover:text-cosmos-text"
          >
            Pular abertura [Esc]
          </button>
        </div>
      </div>
    </div>
  );
}
