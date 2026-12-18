"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Gamepad2,
  Rocket,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect } from "react";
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
  /** Posição para onde o Astronauta 3D caminha / salta durante esta fala! */
  astroPos: [number, number, number];
  astroYaw: number;
  astroCelebrate: boolean;
  astroJump: boolean;
  /** Posição cinematográfica da câmera 3D olhando para o Astronauta e a nave */
  camPos: [number, number, number];
  camLookAt: [number, number, number];
}

export const GUIDED_TOUR_STOPS: readonly GuidedTourStop[] = [
  {
    step: 0,
    badge: "BOAS-VINDAS 3D · 01/05",
    title: "Oi! Eu sou o Comandante Astro — bem-vindo ao COSMOS!",
    speech:
      "Esta é a nossa Nave-Observatório em 3D! Tudo aqui foi feito para você explorar o espaço real, aprender brincando e interagir com dados ao vivo da NASA, ESA e NOAA.",
    tip: "Dica: ative a Trilha Sonora Espacial ali ao lado para ouvir música cósmica e efeitos durante o passeio!",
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
    badge: "EXPERIMENTOS & GRAVIDADE · 02/05",
    title: "Caminhe em gravidade espacial e teste 12 experimentos!",
    speech:
      "Aqui na Praça Central e nas 4 Alas você pula em gravidade espacial leve, usa o Jetpack [Espaço], ativa Zero-G [G], coleta 10 Estrelas Douradas e interage com experimentos reais — como o Mini-Foguete, a Balança Planetária e o Buraco Negro!",
    tip: "Olha eu saltando com o Jetpack! Basta chegar perto de qualquer pedestal e apertar [E].",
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
    badge: "HANGAR NASA 3D · 03/05",
    title: "Veja de perto telescópios e naves oficiais da NASA!",
    speech:
      "Na Ala Oeste fica o Hangar NASA 3D com modelos oficiais reais: o telescópio James Webb, a Estação Espacial Internacional, o Módulo Lunar Apollo, o foguete Saturn V e o Hubble!",
    tip: "As portas abrem automaticamente quando você se aproxima de cada ala da nave.",
    wing: "oeste",
    astroPos: [-16.5, 0, 0.5],
    astroYaw: Math.PI / 2,
    astroCelebrate: false,
    astroJump: false,
    camPos: [-11.5, 2.6, 4.2],
    camLookAt: [-22.5, 1.7, 0],
  },
  {
    step: 3,
    badge: "PORTAL DE DOBRA · 04/05",
    title: "Pilote o Ônibus Espacial e pouse nos planetas!",
    speech:
      "Atravesse este Portal Dourado na Ala Norte para pilotar o Space Shuttle da NASA pelo Sistema Solar, Exoplanetas e Outras Galáxias! Você pode pousar na Terra, em Marte ou em TRAPPIST-1 e e clicar no solo para ver todos os detalhes!",
    tip: "No espaço: WASD voa, Shift dá turbo, P pousa no planeta e L decola de volta!",
    wing: "norte",
    astroPos: [0, 0, -19.2],
    astroYaw: Math.PI,
    astroCelebrate: true,
    astroJump: false,
    camPos: [3.8, 2.8, -14.8],
    camLookAt: [0, 2.2, -23.4],
  },
  {
    step: 4,
    badge: "PRONTO PARA JOGAR! · 05/05",
    title: "Cultura, Filmes, Livros, Aliens & Enigmas direto na Nave!",
    speech:
      "Sem sair da nave, você também abre o Console de Cultura & Enigmas para decodificar sinais alienígenas, comparar filmes com a ciência real, ler livros e notícias espaciais ao vivo! Agora o controle é todo seu!",
    tip: "Clique em 'Começar a Jogar!' para assumir o Comandante Astro agora mesmo!",
    wing: "central",
    astroPos: [0, 0, 2.8],
    astroYaw: Math.PI,
    astroCelebrate: true,
    astroJump: true,
    camPos: [0, 2.3, 6.6],
    camLookAt: [0, 1.3, 1.8],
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
 * Barra de diálogo 3D viva (estilo RPG / Nintendo) exibida na base da tela
 * enquanto o Astronauta 3D se movimenta, acena e guia você ao vivo pela Nave!
 */
export function CosmosWelcomeIntro({
  step,
  soundOn,
  onToggleSound,
  onStepChange,
  onFinish,
  onJumpToSpace,
  onOpenCultureInShip,
}: CosmosGuidedTourBarProps) {
  const current = GUIDED_TOUR_STOPS[step] ?? GUIDED_TOUR_STOPS[0];
  const isLast = step === GUIDED_TOUR_STOPS.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        onFinish();
      } else if (
        e.code === "Enter" ||
        e.code === "Space" ||
        e.code === "ArrowRight"
      ) {
        e.preventDefault();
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
      aria-label="Tour 3D guiado pelo Comandante Astro"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-3 pb-4 sm:px-6 sm:pb-6"
    >
      {/* Badge superior discreto com a Logo Cosmos durante o tour */}
      <div className="pointer-events-auto fixed left-4 top-4 z-40 hidden items-center gap-2 sm:flex">
        <div className="cosmos-toon-panel px-3 py-1.5">
          <CosmosLogo size={26} showSubtitle />
        </div>
      </div>

      {/* Caixa de Diálogo 3D RPG (deixa 75% do mundo 3D livre e animado acima!) */}
      <div className="cosmos-toon-panel pointer-events-auto w-full max-w-[820px] bg-cosmos-surface/95 p-4 backdrop-blur-md sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-cosmos-ink pb-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="cosmos-toon-chip inline-flex items-center gap-1.5 bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Comandante Astro · {current.badge}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-2.5 py-1 font-display text-[11px] font-bold ${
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
              <span>{soundOn ? "Trilha Ligada" : "Ligar Trilha & Voz"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                cosmosSound.playUiClick();
                onFinish();
              }}
              className="cosmos-toon-btn bg-cosmos-elevated px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
            >
              Pular [Esc]
            </button>
          </div>
        </div>

        <h2 className="mt-2.5 font-display text-lg font-bold text-cosmos-text sm:text-xl">
          {current.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-cosmos-text sm:text-sm">
          &ldquo;{current.speech}&rdquo;
        </p>
        <p className="mt-2 font-mono text-[11px] font-bold text-cosmos-cold">
          {current.tip}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-cosmos-ink pt-3">
          <div className="flex items-center gap-1.5">
            {GUIDED_TOUR_STOPS.map((s) => (
              <button
                key={s.step}
                type="button"
                aria-label={`Etapa ${s.step + 1} do tour`}
                onClick={() => {
                  cosmosSound.playAstroVoiceBlip(s.step);
                  onStepChange(s.step);
                }}
                className={`h-2.5 rounded-full border-2 border-cosmos-ink transition-all ${
                  s.step === step
                    ? "w-7 bg-cosmos-gold"
                    : s.step < step
                      ? "w-2.5 bg-cosmos-success"
                      : "w-2.5 bg-cosmos-elevated"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playAstroVoiceBlip(step - 1);
                  onStepChange(step - 1);
                }}
                className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-elevated px-3 py-1.5 font-display text-xs font-bold text-cosmos-text"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Voltar</span>
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playAstroVoiceBlip(step + 1);
                  onStepChange(step + 1);
                }}
                className="cosmos-btn-glow inline-flex items-center gap-1.5 px-4 py-1.5 text-xs sm:text-sm"
              >
                <span>Próximo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenCultureInShip}
                  className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-cold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cultura & Enigmas</span>
                </button>
                <button
                  type="button"
                  onClick={onJumpToSpace}
                  className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-gold px-3 py-1.5 font-display text-xs font-bold text-cosmos-ink"
                >
                  <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Voar no Espaço 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cosmosSound.playStarCollect();
                    onFinish();
                  }}
                  className="cosmos-btn-glow inline-flex items-center gap-1.5 px-4 py-1.5 text-xs sm:text-sm"
                >
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  <span>Começar a Jogar!</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
