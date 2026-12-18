"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Gamepad2,
  Rocket,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CosmosLogo } from "@/components/ui/CosmosLogo";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import { cosmosSound } from "@/lib/game/sound-fx";

interface WelcomeSlide {
  badge: string;
  title: string;
  speech: string;
  tip: string;
}

const WELCOME_SLIDES: readonly WelcomeSlide[] = [
  {
    badge: "BOAS-VINDAS · 01/05",
    title: "Olá, explorador! Eu sou o Comandante Astro!",
    speech:
      "Bem-vindo ao COSMOS — um observatório espacial interativo feito para você aprender sobre o universo brincando, com dados reais da NASA, ESA, NOAA e modelos 3D oficiais!",
    tip: "Clique em 'Próximo' (ou aperte Espaço / Enter) para conhecer tudo o que você pode fazer aqui.",
  },
  {
    badge: "NAVE-OBSERVATÓRIO · 02/05",
    title: "Caminhe e flutue em gravidade espacial!",
    speech:
      "Dentro da nossa Nave-Observatório você se move em gravidade espacial suave, usa o Jetpack para alcançar 10 Estrelas Douradas e testa 12 experimentos reais — de rocha lunar Apollo a buraco negro!",
    tip: "Use WASD (ou o joystick no celular), Espaço para pular/Jetpack, G para Gravidade Zero e E para interagir.",
  },
  {
    badge: "UNIVERSO 3D · 03/05",
    title: "Pilote o Ônibus Espacial e pouse nos planetas!",
    speech:
      "Atravesse o Portal Norte (ou clique em 'Voar no Universo 3D') para pilotar o Space Shuttle da NASA pelo Sistema Solar, Exoplanetas e Outras Galáxias! Chegue perto de qualquer planeta e aperte P para pousar!",
    tip: "Na superfície da Terra, Marte ou TRAPPIST-1 e, você anda com a gravidade real do planeta e clica no solo para abrir os detalhes.",
  },
  {
    badge: "CULTURA & MISTÉRIOS · 04/05",
    title: "Livros, Filmes, Teorias & Enigmas Alienígenas!",
    speech:
      "Quer ir além? Na nova área Cultura & Enigmas você compara filmes como Interestelar e Perdido em Marte com a ciência real, explora livros de Carl Sagan e Hawking, lê notícias ao vivo e decodifica 5 sinais alienígenas!",
    tip: "Acesse pelo menu 'Cultura & Enigmas' (/cultura) ou direto pelo Mapa da Nave.",
  },
  {
    badge: "PRONTO PARA DECOLAR · 05/05",
    title: "Tudo pronto, comandante? A galáxia espera por você!",
    speech:
      "Nosso sistema ajusta automaticamente a qualidade gráfica para rodar lisinho no seu PC ou celular. Agora é só clicar abaixo e começar sua jornada pelo Cosmos!",
    tip: "Você pode rever este guia a qualquer momento clicando no botão 'Guia' no topo da tela.",
  },
];

function AstroMascotPortrait({ step }: { step: number }) {
  const waveAngle = step % 2 === 0 ? -12 : 10;
  return (
    <div className="relative flex items-center justify-center">
      <div className="cosmos-toon-panel flex h-36 w-36 items-center justify-center rounded-full bg-cosmos-elevated p-3 sm:h-44 sm:w-44">
        <svg viewBox="0 0 140 140" className="h-full w-full" aria-hidden="true">
          {/* Halo estelar */}
          <circle
            cx="70"
            cy="70"
            r="60"
            fill={COSMOS_COLORS.night}
            stroke={COSMOS_COLORS.sunGold}
            strokeWidth="3"
          />
          <circle cx="28" cy="34" r="3" fill={COSMOS_COLORS.sunGold} />
          <circle cx="112" cy="30" r="2.5" fill={COSMOS_COLORS.coldData} />
          <circle cx="116" cy="96" r="3" fill={COSMOS_COLORS.ignition} />

          {/* Antena dourada */}
          <line
            x1="88"
            y1="30"
            x2="96"
            y2="16"
            stroke={COSMOS_COLORS.text}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle
            cx="97"
            cy="14"
            r="6"
            fill={COSMOS_COLORS.sunGold}
            stroke={COSMOS_COLORS.ink}
            strokeWidth="2.5"
          />

          {/* Corpo / traje */}
          <rect
            x="44"
            y="84"
            width="52"
            height="36"
            rx="16"
            fill={COSMOS_COLORS.cream}
            stroke={COSMOS_COLORS.ink}
            strokeWidth="3.5"
          />
          {/* Painel do peito */}
          <rect
            x="56"
            y="95"
            width="28"
            height="14"
            rx="4"
            fill={COSMOS_COLORS.surface}
            stroke={COSMOS_COLORS.ink}
            strokeWidth="2.5"
          />
          <circle cx="63" cy="102" r="2.5" fill={COSMOS_COLORS.ignition} />
          <circle cx="70" cy="102" r="2.5" fill={COSMOS_COLORS.sunGold} />
          <circle cx="77" cy="102" r="2.5" fill={COSMOS_COLORS.success} />

          {/* Braço acenando */}
          <g transform={`rotate(${waveAngle}, 100, 96)`}>
            <rect
              x="94"
              y="74"
              width="14"
              height="28"
              rx="7"
              fill={COSMOS_COLORS.cream}
              stroke={COSMOS_COLORS.ink}
              strokeWidth="3"
            />
            <circle
              cx="101"
              cy="72"
              r="8"
              fill={COSMOS_COLORS.ignition}
              stroke={COSMOS_COLORS.ink}
              strokeWidth="2.5"
            />
          </g>

          {/* Capacete */}
          <circle
            cx="70"
            cy="58"
            r="32"
            fill={COSMOS_COLORS.cream}
            stroke={COSMOS_COLORS.ink}
            strokeWidth="3.5"
          />
          {/* Protetores coral */}
          <rect
            x="33"
            y="49"
            width="8"
            height="18"
            rx="4"
            fill={COSMOS_COLORS.ignition}
            stroke={COSMOS_COLORS.ink}
            strokeWidth="2.5"
          />
          <rect
            x="99"
            y="49"
            width="8"
            height="18"
            rx="4"
            fill={COSMOS_COLORS.ignition}
            stroke={COSMOS_COLORS.ink}
            strokeWidth="2.5"
          />

          {/* Visor turquesa */}
          <rect
            x="46"
            y="41"
            width="48"
            height="33"
            rx="16"
            fill={COSMOS_COLORS.coldData}
            stroke={COSMOS_COLORS.ink}
            strokeWidth="3"
          />
          {/* Reflexo no visor */}
          <ellipse
            cx="57"
            cy="49"
            rx="6"
            ry="3"
            transform="rotate(-22, 57, 49)"
            fill={COSMOS_COLORS.cream}
            opacity="0.85"
          />
          {/* Olhinhos simpáticos + bochechas */}
          <ellipse cx="60" cy="59" rx="3.4" ry="5.2" fill={COSMOS_COLORS.ink} />
          <ellipse cx="80" cy="59" rx="3.4" ry="5.2" fill={COSMOS_COLORS.ink} />
          <circle cx="58.8" cy="57" r="1.4" fill={COSMOS_COLORS.cream} />
          <circle cx="78.8" cy="57" r="1.4" fill={COSMOS_COLORS.cream} />
          <circle
            cx="52"
            cy="64"
            r="3.2"
            fill={COSMOS_COLORS.ignition}
            opacity="0.65"
          />
          <circle
            cx="88"
            cy="64"
            r="3.2"
            fill={COSMOS_COLORS.ignition}
            opacity="0.65"
          />
          {/* Sorrisinho */}
          <path
            d="M 65 65 Q 70 70 75 65"
            fill="none"
            stroke={COSMOS_COLORS.ink}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span className="cosmos-toon-chip absolute -bottom-2 bg-cosmos-gold px-3 py-0.5 font-display text-xs font-bold text-cosmos-ink">
        Comandante Astro
      </span>
    </div>
  );
}

interface CosmosWelcomeIntroProps {
  onComplete: () => void;
  onJumpToSpace: () => void;
}

export function CosmosWelcomeIntro({
  onComplete,
  onJumpToSpace,
}: CosmosWelcomeIntroProps) {
  const [step, setStep] = useState(0);
  const current = WELCOME_SLIDES[step];
  const isLast = step === WELCOME_SLIDES.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        onComplete();
      } else if (
        e.code === "Enter" ||
        e.code === "Space" ||
        e.code === "ArrowRight"
      ) {
        e.preventDefault();
        cosmosSound.playUiClick();
        if (step < WELCOME_SLIDES.length - 1) {
          setStep((s) => s + 1);
        } else {
          onComplete();
        }
      } else if (e.code === "ArrowLeft" && step > 0) {
        cosmosSound.playUiClick();
        setStep((s) => s - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, onComplete]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Apresentação de boas-vindas do Cosmos"
      className="fixed inset-0 z-50 flex items-center justify-center bg-cosmos-ink/85 p-4 backdrop-blur-md"
    >
      <div className="cosmos-toon-panel relative w-full max-w-[720px] p-6 sm:p-8">
        {/* Topo: Logo Cosmos + Pular */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-cosmos-ink pb-4">
          <CosmosLogo size={34} showSubtitle />
          <button
            type="button"
            onClick={() => {
              cosmosSound.playUiClick();
              onComplete();
            }}
            className="cosmos-toon-btn bg-cosmos-elevated px-3 py-1.5 font-mono text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
          >
            Pular apresentação [Esc]
          </button>
        </div>

        {/* Mascote Astronauta + Balão de Fala */}
        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <AstroMascotPortrait step={step} />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <span className="cosmos-toon-chip inline-flex items-center gap-1.5 bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{current.badge}</span>
            </span>

            <h2 className="mt-2.5 font-display text-2xl font-bold leading-tight text-cosmos-text sm:text-3xl">
              {current.title}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-cosmos-text sm:text-base">
              &ldquo;{current.speech}&rdquo;
            </p>

            <p className="cosmos-toon-chip mt-3.5 bg-cosmos-elevated/90 px-3 py-2 font-mono text-[11px] font-bold text-cosmos-cold">
              {current.tip}
            </p>
          </div>
        </div>

        {/* Barra de progresso e botões de navegação */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t-2 border-cosmos-ink pt-5">
          {/* Bolinhas clicáveis de etapa */}
          <div className="flex items-center gap-2">
            {WELCOME_SLIDES.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                aria-label={`Ir para apresentação ${idx + 1}`}
                onClick={() => {
                  cosmosSound.playUiClick();
                  setStep(idx);
                }}
                className={`h-3 rounded-full border-2 border-cosmos-ink transition-all ${
                  idx === step
                    ? "w-8 bg-cosmos-gold"
                    : idx < step
                      ? "w-3 bg-cosmos-success"
                      : "w-3 bg-cosmos-elevated"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setStep((s) => s - 1);
                }}
                className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-elevated px-3.5 py-2 font-display text-xs font-bold text-cosmos-text sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Voltar</span>
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setStep((s) => s + 1);
                }}
                className="cosmos-btn-glow inline-flex items-center gap-2 px-5 py-2 text-sm"
              >
                <span>Próximo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <>
                <Link
                  href="/cultura"
                  onClick={onComplete}
                  className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-cold px-3.5 py-2 font-display text-xs font-bold text-cosmos-ink sm:text-sm"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Cultura & Enigmas</span>
                </Link>
                <button
                  type="button"
                  onClick={onJumpToSpace}
                  className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-gold px-3.5 py-2 font-display text-xs font-bold text-cosmos-ink sm:text-sm"
                >
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  <span>Voar no Universo 3D</span>
                </button>
                <button
                  type="button"
                  onClick={onComplete}
                  className="cosmos-btn-glow inline-flex items-center gap-2 px-5 py-2 text-sm"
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
