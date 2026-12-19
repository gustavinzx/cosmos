"use client";

import {
  ArrowLeft,
  ArrowRight,
  Gamepad2,
  Rocket,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { CosmosLogo } from "@/components/ui/CosmosLogo";
import { cosmosSound } from "@/lib/game/sound-fx";
import type { GameWingId } from "@/lib/game/world-layout";

export interface GuidedTourStop {
  step: number;
  badge: string;
  title: string;
  speech: string;
  tip: string;
  wing: GameWingId;
  /** Posição para onde o Astronauta 3D caminha / salta durante esta fala */
  astroPos: [number, number, number];
  astroYaw: number;
  astroCelebrate: boolean;
  astroJump: boolean;
  /** Posição cinematográfica da câmera 3D olhando para o Astronauta e a nave */
  camPos: [number, number, number];
  camLookAt: [number, number, number];
}

/**
 * Tutorial curto de primeiro acesso (3 passos, ≤ 30 s de leitura, sempre pulável).
 */
export const GUIDED_TOUR_STOPS: readonly GuidedTourStop[] = [
  {
    step: 0,
    badge: "01/03 · TELEMETRIA INICIAL",
    title: "Comandante Astro na escuta.",
    speech:
      "Nave Cosmos operacional. Desloque-se com WASD (ou joystick no toque) e arraste para orientar a câmera. A gravidade interna é desligável.",
    tip: "Encerre o briefing quando quiser com [Esc].",
    wing: "central",
    astroPos: [0, 0, 3.3],
    astroYaw: Math.PI,
    astroCelebrate: true,
    astroJump: false,
    camPos: [0.3, 1.9, 6.2],
    camLookAt: [0, 1.3, 2.2],
  },
  {
    step: 1,
    badge: "02/03 · CONSOLES E DADOS",
    title: "Cada ala lê fontes reais.",
    speech:
      "Aproxime-se de um console e pressione [E] para consultar dados públicos da NASA, JPL e NOAA. Zero chutes; cada número traz origem.",
    tip: "Câmera, áudio, Zero-G, Esquadrão e Modo Leve ficam em Config.",
    wing: "central",
    astroPos: [3.8, 0, -2.8],
    astroYaw: 0.7,
    astroCelebrate: false,
    astroJump: true,
    camPos: [0.5, 2.8, 2.2],
    camLookAt: [4.6, 1.4, -3.8],
  },
  {
    step: 2,
    badge: "03/03 · SETOR EXTERNO",
    title: "Sistema Solar e além.",
    speech:
      "Cruze o Portal Norte (ou acione Voar 3D) para pilotar até planetas, exoplanetas e 12 galáxias — viagens intergalácticas são simuladas e rotuladas.",
    tip: "Propulsores prontos. Autorização de decolagem concedida.",
    wing: "norte",
    astroPos: [0, 0, -19.2],
    astroYaw: Math.PI,
    astroCelebrate: true,
    astroJump: false,
    camPos: [3.8, 2.8, -14.8],
    camLookAt: [0, 2.2, -23.4],
  },
];

interface CosmosGuidedTourBarProps {
  step: number;
  soundOn: boolean;
  onToggleSound: () => void;
  onStepChange: (nextStep: number) => void;
  onFinish: () => void;
  onJumpToSpace: () => void;
  onOpenCultureInShip: () => void;
}

/**
 * Caixa compacta de tutorial guiado em 3D (deixa a maior parte da tela livre).
 */
export function CosmosWelcomeIntro({
  step,
  soundOn,
  onToggleSound,
  onStepChange,
  onFinish,
  onJumpToSpace,
}: CosmosGuidedTourBarProps) {
  const current = GUIDED_TOUR_STOPS[step] ?? GUIDED_TOUR_STOPS[0];
  const isLast = step === GUIDED_TOUR_STOPS.length - 1;
  const primaryBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      primaryBtnRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        e.preventDefault();
        onFinish();
      } else if (e.code === "ArrowRight") {
        if (step < GUIDED_TOUR_STOPS.length - 1) {
          cosmosSound.playAstroVoiceBlip(step + 1);
          onStepChange(step + 1);
        } else {
          cosmosSound.playStarCollect();
          onFinish();
        }
      } else if (e.code === "ArrowLeft" && step > 0) {
        cosmosSound.playAstroVoiceBlip(step - 1);
        onStepChange(step - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, onStepChange, onFinish]);

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cosmos-tour-title"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-5"
    >
      <div className="pointer-events-auto fixed left-4 top-4 z-40 hidden items-center gap-2 sm:flex">
        <div className="cosmos-toon-panel px-3 py-1.5">
          <CosmosLogo size={24} showSubtitle={false} />
        </div>
      </div>

      <div className="cosmos-toon-panel pointer-events-auto max-h-[36dvh] w-full max-w-[660px] overflow-y-auto bg-cosmos-surface/95 p-3 backdrop-blur-md sm:p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-cosmos-ink pb-2">
          <span className="cosmos-toon-chip inline-flex items-center gap-1.5 bg-cosmos-gold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>{current.badge}</span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundOn ? "Silenciar trilha" : "Ativar trilha"}
              aria-pressed={soundOn}
              className={`cosmos-toon-btn inline-flex min-h-[34px] items-center gap-1 px-2 py-1 font-mono text-[10px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
                soundOn
                  ? "bg-cosmos-success text-cosmos-ink"
                  : "bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
              }`}
            >
              {soundOn ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {soundOn ? "Som ligado" : "Som"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                cosmosSound.playUiClick();
                onFinish();
              }}
              className="cosmos-toon-btn min-h-[34px] bg-cosmos-elevated px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              Pular [Esc]
            </button>
          </div>
        </div>

        <h2
          id="cosmos-tour-title"
          className="mt-2 font-display text-base font-bold text-cosmos-text sm:text-lg"
        >
          {current.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-cosmos-text sm:text-sm">
          {current.speech}
        </p>
        <p className="mt-1 font-mono text-[11px] font-bold text-cosmos-cold">
          {current.tip}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-cosmos-ink pt-2.5">
          <div
            className="flex items-center gap-1.5"
            aria-label="Etapas do tour"
          >
            {GUIDED_TOUR_STOPS.map((s) => (
              <button
                key={s.step}
                type="button"
                aria-label={`Etapa ${s.step + 1} de ${GUIDED_TOUR_STOPS.length}`}
                aria-current={s.step === step ? "step" : undefined}
                onClick={() => {
                  cosmosSound.playAstroVoiceBlip(s.step);
                  onStepChange(s.step);
                }}
                className={`h-2.5 rounded-full border-2 border-cosmos-ink transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
                  s.step === step
                    ? "w-7 bg-cosmos-gold"
                    : s.step < step
                      ? "w-2.5 bg-cosmos-success"
                      : "w-2.5 bg-cosmos-elevated"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playAstroVoiceBlip(step - 1);
                  onStepChange(step - 1);
                }}
                className="cosmos-toon-btn inline-flex min-h-[36px] items-center gap-1 bg-cosmos-elevated px-3 py-1.5 font-display text-xs font-bold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Voltar</span>
              </button>
            )}

            {!isLast ? (
              <button
                ref={primaryBtnRef}
                type="button"
                onClick={() => {
                  cosmosSound.playAstroVoiceBlip(step + 1);
                  onStepChange(step + 1);
                }}
                className="cosmos-btn-glow inline-flex min-h-[36px] items-center gap-1.5 px-4 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cream sm:text-sm"
              >
                <span>Próximo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onJumpToSpace}
                  className="cosmos-toon-btn inline-flex min-h-[36px] items-center gap-1 bg-cosmos-gold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cream"
                >
                  <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Voar 3D</span>
                </button>
                <button
                  ref={primaryBtnRef}
                  type="button"
                  onClick={() => {
                    cosmosSound.playStarCollect();
                    onFinish();
                  }}
                  className="cosmos-btn-glow inline-flex min-h-[36px] items-center gap-1.5 px-3.5 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-cream sm:text-sm"
                >
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  <span>Começar!</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
