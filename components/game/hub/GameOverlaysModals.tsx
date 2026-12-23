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
  SquadEmoteEvent,
  SquadPeerSummary,
} from "@/lib/multiplayer/cosmos-room";
import {
  CREW_VOTE_DESTINATIONS,
  SQUAD_PRESET_EMOTES,
  type CrewVoteResult,
} from "@/lib/multiplayer/moderation";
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
  squadEmotes: readonly SquadEmoteEvent[];
  crewVoteSummary: CrewVoteResult;
  myVoteDestId: string | null;
  onNameChange: (v: string) => void;
  onCodeChange: (v: string) => void;
  onJoin: () => void;
  onLeave: () => void;
  onSendEmote: (emoteId: string) => void;
  onVoteDestination: (destId: string) => void;
  onLaunchCrewDestination: (destId: string) => void;
  onClose: () => void;
}) {
  const winnerMeta = props.crewVoteSummary.winnerId
    ? CREW_VOTE_DESTINATIONS.find(
        (d) => d.id === props.crewVoteSummary.winnerId
      )
    : null;

  return (
    <aside
      aria-label="Esquadrão Cosmos — multiplayer"
      className="cosmos-toon-panel fixed right-3 top-20 z-40 max-h-[calc(100vh-6rem)] w-[calc(100%-1.5rem)] max-w-[344px] overflow-y-auto p-4 sm:right-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold text-cosmos-text">
          Esquadrão Cosmos
        </h3>
        <button
          type="button"
          onClick={props.onClose}
          aria-label="Fechar painel do esquadrão"
          className="cosmos-toon-btn inline-flex h-7 w-7 items-center justify-center bg-cosmos-elevated text-cosmos-text"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1 text-[11px] leading-snug text-cosmos-text-muted">
        Entre com o mesmo código que seus amigos: vocês se veem na nave, mandam
        sinais seguros e votam no próximo destino.
      </p>

      {props.squadStatus === "off" ? (
        <div className="mt-3 space-y-2">
          <input
            value={props.squadName}
            onChange={(e) => props.onNameChange(e.target.value)}
            maxLength={16}
            aria-label="Seu apelido (máximo 16 caracteres)"
            placeholder="Apelido (ex: Estela)"
            className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 text-xs text-cosmos-text focus:border-cosmos-gold focus:outline-none"
          />
          <input
            value={props.squadCodeInput}
            onChange={(e) => props.onCodeChange(e.target.value)}
            maxLength={12}
            aria-label="Código da sala (mínimo 8 caracteres)"
            placeholder="Código 8+ chars (ex: K7M4QX9P)"
            className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 font-mono text-xs text-cosmos-text focus:border-cosmos-gold focus:outline-none"
          />
          <button
            type="button"
            onClick={props.onJoin}
            className="cosmos-btn-primary w-full px-3 py-2 text-xs"
          >
            Entrar no esquadrão
          </button>
          <p className="font-mono text-[10px] leading-snug text-cosmos-text-muted">
            Sem chat livre · Salas online privadas exigem login e expiram
            automaticamente.{" "}
            <Link href="/privacidade" className="underline text-cosmos-cold">
              Privacidade
            </Link>{" "}
            ·{" "}
            <Link href="/termos" className="underline text-cosmos-cold">
              Termos
            </Link>{" "}
            ·{" "}
            <Link href="/responsaveis" className="underline text-cosmos-cold">
              Responsáveis
            </Link>
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg px-2.5 py-1.5">
            <span className="font-mono text-[10px] font-bold text-cosmos-cold">
              {props.squadStatus === "connected"
                ? "Online · Supabase Realtime"
                : props.squadStatus === "connecting"
                  ? "Conectando..."
                  : "Modo local · Abas do navegador"}
            </span>
            <span className="font-mono text-[10px] font-extrabold text-cosmos-gold">
              {props.squadPeers.length + 1} tripulante
              {props.squadPeers.length === 0 ? "" : "s"}
            </span>
          </div>

          {/* Emotes seguros (sem chat livre) */}
          <div>
            <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-cosmos-text-muted">
              Sinais da tripulação (emotes)
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {SQUAD_PRESET_EMOTES.map((emote) => (
                <button
                  key={emote.id}
                  type="button"
                  onClick={() => props.onSendEmote(emote.id)}
                  className="cosmos-toon-btn flex items-center gap-1.5 bg-cosmos-surface px-2 py-1.5 text-left text-[11px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
                >
                  <span
                    className="font-mono text-cosmos-gold"
                    aria-hidden="true"
                  >
                    {emote.symbol}
                  </span>
                  <span className="truncate">{emote.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 max-h-24 space-y-1 overflow-y-auto rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-2 text-[11px]">
              {props.squadEmotes.length === 0 ? (
                <p className="text-cosmos-text-muted">
                  Toque em um sinal acima para avisar a equipe.
                </p>
              ) : (
                props.squadEmotes.map((ev) => (
                  <p key={ev.id} className="text-cosmos-text">
                    <strong style={{ color: ev.colorHex }}>
                      {ev.senderName}:
                    </strong>{" "}
                    <span className="font-mono text-cosmos-gold">
                      {ev.symbol}
                    </span>{" "}
                    {ev.text}
                  </p>
                ))
              )}
            </div>
          </div>

          {/* Votação de destino da tripulação */}
          <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-cosmos-text-muted">
                Votação de destino
              </p>
              <span className="font-mono text-[10px] font-bold text-cosmos-cold">
                {props.crewVoteSummary.totalVotes} voto
                {props.crewVoteSummary.totalVotes === 1 ? "" : "s"}
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {CREW_VOTE_DESTINATIONS.map((dest) => {
                const votes = props.crewVoteSummary.counts[dest.id] ?? 0;
                const isMine = props.myVoteDestId === dest.id;
                const isWinner = props.crewVoteSummary.winnerId === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => props.onVoteDestination(dest.id)}
                    className={`rounded-lg border-2 px-2 py-1.5 text-left transition ${
                      isMine
                        ? "border-cosmos-ink bg-cosmos-gold text-cosmos-ink"
                        : isWinner
                          ? "border-cosmos-cold bg-cosmos-bg text-cosmos-text"
                          : "border-cosmos-ink bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-display text-[11px] font-bold">
                        {dest.label}
                      </span>
                      <span className="font-mono text-[10px] font-black">
                        {votes}
                      </span>
                    </div>
                    <p
                      className={`font-mono text-[9px] ${
                        isMine ? "text-cosmos-ink/80" : "text-cosmos-text-muted"
                      }`}
                    >
                      {dest.simulated ? "Viagem simulada" : dest.sectorLabel}
                    </p>
                  </button>
                );
              })}
            </div>
            {winnerMeta && (
              <button
                type="button"
                onClick={() => props.onLaunchCrewDestination(winnerMeta.id)}
                className="cosmos-btn-primary mt-2 w-full px-3 py-1.5 font-mono text-[11px]"
              >
                Decolar para {winnerMeta.label} →
              </button>
            )}
          </div>

          <p className="font-mono text-[9px] leading-snug text-cosmos-text-muted">
            Proteção infantil: sem chat livre.{" "}
            <Link href="/privacidade" className="underline text-cosmos-cold">
              Privacidade
            </Link>{" "}
            ·{" "}
            <Link href="/termos" className="underline text-cosmos-cold">
              Termos
            </Link>{" "}
            ·{" "}
            <Link href="/responsaveis" className="underline text-cosmos-cold">
              Responsáveis
            </Link>
          </p>

          <button
            type="button"
            onClick={props.onLeave}
            className="cosmos-btn-secondary w-full py-1.5 text-xs font-bold"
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
