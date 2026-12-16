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
        <div className="cosmos-toon-chip rounded-control bg-cosmos-surface/95 px-4 py-2 font-mono text-xs font-semibold text-cosmos-text backdrop-blur-md">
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
      <div className="cosmos-toon-panel w-full max-w-[560px] p-6 sm:p-8">
        <div className="flex items-center justify-between border-b-2 border-cosmos-ink pb-4">
          <CosmosLogo showSubtitle />
          <span className="cosmos-toon-chip bg-cosmos-gold px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-ink">
            CONVÉS 00 · EMBARQUE
          </span>
        </div>

        <h1 className="mt-5 font-display text-2xl text-cosmos-text sm:text-3xl">
          Embarque na Nave Ilustrada Cosmos
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
          Caminhe em primeira pessoa por um observatório espacial ilustrado com{" "}
          <strong className="text-cosmos-text">
            12 modelos 3D oficiais da NASA
          </strong>{" "}
          (James Webb, Hubble, ISS, Saturn V, Voyager, TESS, Bennu, Cassini,
          Juno, Apollo LM e Supernova G292) até a{" "}
          <strong className="text-cosmos-text">Cúpula · Sistema Solar</strong>.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5 font-mono text-[11px] text-cosmos-text-muted">
          <div className="cosmos-toon-chip rounded-control bg-cosmos-bg/85 p-2.5">
            <p className="font-semibold text-cosmos-text">
              WASD / Setas · D-pad
            </p>
            <p className="mt-0.5">Caminhar e olhar em volta</p>
          </div>
          <div className="cosmos-toon-chip rounded-control bg-cosmos-bg/85 p-2.5">
            <p className="font-semibold text-cosmos-text">
              Mapa · Teclas E / Esc
            </p>
            <p className="mt-0.5">Caminhada automática até salas</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={dismissFirstVisit}
            className="cosmos-btn-glow rounded-control px-5 py-2.5 font-display text-sm"
          >
            Entrar na Ponte de Comando →
          </button>
          <button
            type="button"
            onClick={dismissFirstVisit}
            className="cosmos-toon-btn rounded-control bg-cosmos-elevated px-3.5 py-2 font-mono text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
          >
            Pular abertura [Esc]
          </button>
        </div>
      </div>
    </div>
  );
}
