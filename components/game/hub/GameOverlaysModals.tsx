"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { CosmicCultureHub } from "@/components/culture/CosmicCultureHub";
import { AccessibleDialog } from "@/components/game/hub/AccessibleDialog";
import type { SquadStatus } from "@/components/game/hub/useCosmosSquad";
import { CosmosAcademyHub } from "@/components/study/CosmosAcademyHub";
import { CosmosLogo } from "@/components/ui/CosmosLogo";
import type { CosmicDestinationSpec } from "@/lib/game/universe-destinations";
import type {
  SquadChatMessage,
  SquadPeerSummary,
} from "@/lib/multiplayer/cosmos-room";
import { SIMPLE_MODE_LINKS } from "@/lib/nave/ship-graph";
import type {
  AlienEasterEggMission,
  CosmosAcademyProgress,
  PlanetFieldChallenge,
  StudyTrackId,
} from "@/lib/study/cosmos-academy";

export function WebglFallbackView() {
  return (
    <section className="mx-auto flex min-h-screen w-full max-w-[960px] flex-col justify-center px-6 py-12">
      <div className="mb-6 flex items-center justify-between border-b-2 border-cosmos-ink pb-4">
        <CosmosLogo showSubtitle />
        <span className="cosmos-toon-chip bg-cosmos-gold px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-ink">
          Modo acessível ativo
        </span>
      </div>
      <h1 className="font-display text-3xl text-cosmos-text sm:text-4xl">
        Cosmos em modo clássico
      </h1>
      <p className="mt-3 max-w-[62ch] text-base text-cosmos-text-muted">
        O contexto WebGL não pôde ser iniciado neste dispositivo. Todas as
        experiências com dados da NASA continuam acessíveis diretamente:
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {SIMPLE_MODE_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="cosmos-toon-panel p-4 transition-transform hover:-translate-y-0.5"
          >
            <p className="font-display text-lg font-bold text-cosmos-text">
              {item.label}
            </p>
            <p className="mt-1 text-sm text-cosmos-text-muted">
              {item.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function SquadPanel(props: {
  squadName: string;
  squadCodeInput: string;
  squadStatus: SquadStatus;
  squadPeers: readonly SquadPeerSummary[];
  squadChat: readonly SquadChatMessage[];
  squadChatInput: string;
  onNameChange: (v: string) => void;
  onCodeChange: (v: string) => void;
  onChatInputChange: (v: string) => void;
  onJoin: () => void;
  onLeave: () => void;
  onSendChat: (text: string) => void;
  onClose: () => void;
}) {
  return (
    <aside
      aria-label="Esquadrão Cosmos — multiplayer"
      className="cosmos-toon-panel fixed right-3 top-28 z-40 w-[calc(100%-1.5rem)] max-w-[320px] p-4 sm:right-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-cosmos-text">
          Esquadrão Cosmos
        </h3>
        <button
          type="button"
          onClick={props.onClose}
          aria-label="Fechar painel do esquadrão"
          className="cosmos-toon-btn inline-flex h-6 w-6 items-center justify-center bg-cosmos-elevated text-cosmos-text"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1 text-[11px] leading-snug text-cosmos-text-muted">
        Entre com o mesmo código que seus amigos: vocês se veem na nave, nos
        planetas e voando pelo espaço.
      </p>
      {props.squadStatus === "off" ? (
        <div className="mt-3 space-y-2">
          <input
            value={props.squadName}
            onChange={(e) => props.onNameChange(e.target.value)}
            aria-label="Seu nome"
            placeholder="Seu nome"
            className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 text-xs text-cosmos-text"
          />
          <input
            value={props.squadCodeInput}
            onChange={(e) => props.onCodeChange(e.target.value)}
            aria-label="Código da sala"
            placeholder="Código (ex: MARS-74)"
            className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 font-mono text-xs text-cosmos-text"
          />
          <button
            type="button"
            onClick={props.onJoin}
            className="cosmos-btn-glow w-full px-3 py-2 text-xs"
          >
            Entrar no esquadrão
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <p className="font-mono text-[11px] font-bold text-cosmos-cold">
            {props.squadStatus === "connected"
              ? "Online · tempo real"
              : props.squadStatus === "connecting"
                ? "Conectando..."
                : "Modo local (mesmo navegador)"}{" "}
            · {props.squadPeers.length + 1} no esquadrão
          </p>
          <div className="max-h-28 space-y-1 overflow-y-auto rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-2 text-[11px]">
            {props.squadChat.length === 0 && (
              <p className="text-cosmos-text-muted">Nenhuma mensagem ainda.</p>
            )}
            {props.squadChat.map((m) => (
              <p key={m.id} className="text-cosmos-text">
                <strong style={{ color: m.colorHex }}>{m.senderName}:</strong>{" "}
                {m.text}
              </p>
            ))}
          </div>
          <form
            className="flex gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              props.onSendChat(props.squadChatInput);
              props.onChatInputChange("");
            }}
          >
            <input
              value={props.squadChatInput}
              onChange={(e) => props.onChatInputChange(e.target.value)}
              aria-label="Mensagem"
              placeholder="Mensagem"
              className="min-w-0 flex-1 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-2.5 py-1 text-xs text-cosmos-text"
            />
            <button
              type="submit"
              className="cosmos-toon-btn bg-cosmos-gold px-3 text-xs font-bold text-cosmos-ink"
            >
              Enviar
            </button>
          </form>
          <button
            type="button"
            onClick={props.onLeave}
            className="cosmos-toon-btn w-full bg-cosmos-elevated py-1.5 text-xs font-bold text-cosmos-text"
          >
            Sair do esquadrão
          </button>
        </div>
      )}
    </aside>
  );
}

export function GameOverlaysModals(p: {
  academyOpen: boolean;
  academyProgress: CosmosAcademyProgress;
  onGainXp: (amount: number, trackId?: StudyTrackId) => void;
  onCloseAcademy: () => void;
  onJumpToSpace: () => void;
  onSummonAlien: () => void;
  alienModalOpen: boolean;
  activeAlienMission: AlienEasterEggMission;
  alienPickedOption: number | null;
  onAnswerAlien: (idx: number) => void;
  onNextAlienMission: () => void;
  onCloseAlien: () => void;
  planetChallengeOpen: boolean;
  surfaceDestination: CosmicDestinationSpec | null;
  activePlanetChallenge: PlanetFieldChallenge | null;
  collectedSurfaceSamplesSize: number;
  planetChallengePicked: number | null;
  onAnswerPlanetChallenge: (idx: number) => void;
  onClosePlanetChallenge: () => void;
  cultureOpen: boolean;
  onCloseCulture: () => void;
  simpleModeOpen: boolean;
  onCloseSimpleMode: () => void;
}) {
  const alienAnswered = p.alienPickedOption !== null;
  const alienWon = p.alienPickedOption === p.activeAlienMission.correctIndex;
  const pcAnswered = p.planetChallengePicked !== null;
  const pcWon =
    p.activePlanetChallenge !== null &&
    p.planetChallengePicked === p.activePlanetChallenge.correctIndex;

  return (
    <>
      {p.academyOpen && (
        <AccessibleDialog
          ariaLabel="Academia Cosmos: Trilhas de Estudo e Sala com Amigos estilo Kahoot"
          maxWidthClass="max-w-[1040px]"
          panelClassName="p-4 sm:p-7"
          backdropClassName="bg-cosmos-ink/82"
          onClose={p.onCloseAcademy}
        >
          <CosmosAcademyHub
            progress={p.academyProgress}
            onGainXp={p.onGainXp}
            onClose={p.onCloseAcademy}
            onJumpToSpace={p.onJumpToSpace}
            onSummonAlien={p.onSummonAlien}
          />
        </AccessibleDialog>
      )}

      {p.alienModalOpen && (
        <AccessibleDialog
          ariaLabel={`Missão secreta de ${p.activeAlienMission.alienName}`}
          maxWidthClass="max-w-[560px]"
          onClose={p.onCloseAlien}
        >
          <div className="flex items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-3">
            <div>
              <span className="cosmos-toon-chip bg-cosmos-success px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-ink">
                Easter Egg Alienígena · +{p.activeAlienMission.xpReward} XP
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-cosmos-text">
                {p.activeAlienMission.alienName}
              </h2>
            </div>
            <button
              type="button"
              onClick={p.onCloseAlien}
              className="cosmos-toon-btn min-h-[36px] bg-cosmos-elevated px-2.5 py-1 font-mono text-xs font-bold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              Esc
            </button>
          </div>
          <p className="mt-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3 text-xs italic text-cosmos-cold">
            &ldquo;{p.activeAlienMission.greeting}&rdquo;
          </p>
          <p className="mt-3 font-display text-base font-bold text-cosmos-text">
            {p.activeAlienMission.riddle}
          </p>
          <div className="mt-3 space-y-2">
            {p.activeAlienMission.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={alienAnswered}
                onClick={() => p.onAnswerAlien(idx)}
                className={`cosmos-toon-btn w-full px-3.5 py-2.5 text-left text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
                  !alienAnswered
                    ? "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                    : idx === p.activeAlienMission.correctIndex
                      ? "bg-cosmos-success font-extrabold text-cosmos-ink"
                      : idx === p.alienPickedOption
                        ? "bg-cosmos-ignition text-cosmos-ink"
                        : "bg-cosmos-bg/60 text-cosmos-text-muted"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {alienAnswered && (
            <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3.5">
              <p className="font-mono text-xs font-extrabold uppercase text-cosmos-gold">
                {alienWon
                  ? `Transmissão decodificada! +${p.activeAlienMission.xpReward} XP!`
                  : "Zorg mostrou a resposta correta:"}
              </p>
              <p className="mt-1 text-xs text-cosmos-text">
                {p.activeAlienMission.rewardText}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={p.onNextAlienMission}
                  className="cosmos-toon-btn bg-cosmos-gold px-4 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink"
                >
                  Próximo Enigma do Zorg
                </button>
                <button
                  type="button"
                  onClick={p.onCloseAlien}
                  className="cosmos-toon-btn bg-cosmos-surface px-4 py-1.5 font-mono text-xs font-bold text-cosmos-text"
                >
                  Voltar à Nave
                </button>
              </div>
            </div>
          )}
        </AccessibleDialog>
      )}

      {p.planetChallengeOpen &&
        p.surfaceDestination &&
        p.activePlanetChallenge && (
          <AccessibleDialog
            ariaLabel={`Desafio de conquista de ${p.surfaceDestination.namePt}`}
            maxWidthClass="max-w-[540px]"
            onClose={p.onClosePlanetChallenge}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-3">
              <div>
                <span className="cosmos-toon-chip bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-ink">
                  Conquista de Campo · {p.surfaceDestination.namePt} (+100 XP)
                </span>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-cosmos-text">
                  Amostras coletadas: {p.collectedSurfaceSamplesSize}/3
                </h2>
              </div>
              <button
                type="button"
                onClick={p.onClosePlanetChallenge}
                className="cosmos-toon-btn min-h-[36px] bg-cosmos-elevated px-2.5 py-1 font-mono text-xs font-bold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
              >
                Esc
              </button>
            </div>
            <p className="mt-3 font-display text-base font-bold text-cosmos-text">
              {p.activePlanetChallenge.question}
            </p>
            <div className="mt-3 space-y-2">
              {p.activePlanetChallenge.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={pcAnswered}
                  onClick={() => p.onAnswerPlanetChallenge(idx)}
                  className={`cosmos-toon-btn w-full px-3.5 py-2.5 text-left text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
                    !pcAnswered
                      ? "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                      : idx === p.activePlanetChallenge!.correctIndex
                        ? "bg-cosmos-success font-extrabold text-cosmos-ink"
                        : idx === p.planetChallengePicked
                          ? "bg-cosmos-ignition text-cosmos-ink"
                          : "bg-cosmos-bg/60 text-cosmos-text-muted"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {pcAnswered && (
              <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3.5">
                <p className="font-mono text-xs font-extrabold uppercase text-cosmos-success">
                  {pcWon
                    ? `${p.surfaceDestination.namePt} conquistado! +100 XP!`
                    : "Quase lá — tente novamente."}
                </p>
                <p className="mt-1 text-xs text-cosmos-text">
                  {p.activePlanetChallenge.factReward}
                </p>
                <button
                  type="button"
                  onClick={p.onClosePlanetChallenge}
                  className="cosmos-toon-btn mt-3 bg-cosmos-gold px-4 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink"
                >
                  Continuar Exploração
                </button>
              </div>
            )}
          </AccessibleDialog>
        )}

      {p.cultureOpen && (
        <AccessibleDialog
          ariaLabel="Console da Biblioteca Cósmica, Teorias e Enigmas"
          maxWidthClass="max-w-[1040px]"
          panelClassName="p-4 sm:p-7"
          backdropClassName="bg-cosmos-ink/82"
          onClose={p.onCloseCulture}
        >
          <CosmicCultureHub
            embedded
            onCloseEmbedded={p.onCloseCulture}
            onJumpToSpace={p.onJumpToSpace}
          />
        </AccessibleDialog>
      )}

      {p.simpleModeOpen && (
        <AccessibleDialog
          ariaLabelledBy="cosmos-pages-title"
          maxWidthClass="max-w-[680px]"
          panelClassName="p-5 sm:p-6"
          onClose={p.onCloseSimpleMode}
        >
          <div className="flex items-center justify-between gap-3 border-b-2 border-cosmos-ink pb-4">
            <h2
              id="cosmos-pages-title"
              className="font-display text-2xl font-bold text-cosmos-text"
            >
              Todas as páginas do Cosmos
            </h2>
            <button
              type="button"
              onClick={p.onCloseSimpleMode}
              className="cosmos-toon-btn min-h-[38px] shrink-0 bg-cosmos-elevated px-3 py-1.5 font-mono text-xs font-bold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              Fechar [Esc]
            </button>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {SIMPLE_MODE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={p.onCloseSimpleMode}
                className="cosmos-toon-btn bg-cosmos-elevated/90 p-4 hover:bg-cosmos-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
              >
                <p className="font-display text-base font-bold text-cosmos-text">
                  {item.label}
                </p>
                <p className="mt-1 text-xs text-cosmos-text-muted">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </AccessibleDialog>
      )}
    </>
  );
}
