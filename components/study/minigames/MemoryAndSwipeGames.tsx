"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { MinigameControllerProps } from "@/lib/study/minigame-contract";
import {
  buildSwipeFactDeck,
  createMemoryDeck,
  evaluateMemoryMatch,
  evaluateSwipeVerdict,
  MEMORY_COSMIC_PAIRS,
} from "@/lib/study/minigames-kit";

export function MemoryCosmicGame({ onFinish }: MinigameControllerProps) {
  const deck = useMemo(() => createMemoryDeck(), []);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);

  const handleCardClick = (idx: number) => {
    const card = deck[idx];
    if (!card || matchedPairs.includes(card.pairId) || flipped.includes(idx)) {
      return;
    }
    if (flipped.length === 2) return;

    const next = [...flipped, idx];
    setFlipped(next);

    if (next.length === 2) {
      setAttempts((a) => a + 1);
      const isMatch = evaluateMemoryMatch(deck, next[0], next[1]);
      if (isMatch) {
        const nextMatched = [...matchedPairs, card.pairId];
        setMatchedPairs(nextMatched);
        setFlipped([]);
        if (nextMatched.length === MEMORY_COSMIC_PAIRS.length) {
          onFinish({
            gameId: "memoria-cosmica",
            pontos: Math.max(400, 900 - attempts * 25),
            acertos: nextMatched.length,
            total: MEMORY_COSMIC_PAIRS.length,
            won: true,
            durationSec: 25,
            aprendizado:
              "Associar cada astro ao seu traço físico (como o efeito estufa de Vênus ou a gravidade lunar) ajuda a fixar dados científicos reais.",
            sourceLabel: "NASA Science / EHT",
            xpSuggested: 40,
          });
        }
      } else {
        window.setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-cosmos-cold">
        <span>
          Pares: {matchedPairs.length}/{MEMORY_COSMIC_PAIRS.length}
        </span>
        <span>Tentativas: {attempts}</span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {deck.map((card, idx) => {
          const isMatched = matchedPairs.includes(card.pairId);
          const isOpen = isMatched || flipped.includes(idx);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(idx)}
              aria-label={isOpen ? card.label : `Virar carta ${idx + 1}`}
              className={`cosmos-toon-btn flex min-h-[76px] items-center justify-center p-2 text-center text-xs font-bold leading-snug ${
                isMatched
                  ? "bg-cosmos-success text-cosmos-ink"
                  : isOpen
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-surface text-cosmos-text-muted hover:bg-cosmos-elevated"
              }`}
            >
              {isOpen ? card.label : "?"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SwipeFactOrFakeGame({
  lifecycle,
  noAnimation,
  onFinish,
}: MinigameControllerProps) {
  const deck = useMemo(() => buildSwipeFactDeck(8), []);
  const [idx, setIdx] = useState(0);
  const [hits, setHits] = useState(0);
  const [dragDx, setDragDx] = useState(0);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    text: string;
    source: string;
  } | null>(null);
  const startXRef = useRef<number | null>(null);

  const card = deck[idx];

  const submitVerdict = useCallback(
    (verdict: "fato" | "fake") => {
      if (!card || feedback) return;
      const correct = evaluateSwipeVerdict(card, verdict);
      const nextHits = hits + (correct ? 1 : 0);
      setHits(nextHits);
      setDragDx(0);
      setFeedback({
        correct,
        text: `${card.verdictLabel}: ${card.evidence}`,
        source: card.sourceLabel,
      });

      window.setTimeout(() => {
        if (idx + 1 < deck.length) {
          setIdx((i) => i + 1);
          setFeedback(null);
        } else {
          onFinish({
            gameId: "fato-ou-fake",
            pontos: Math.round((nextHits / deck.length) * 800),
            acertos: nextHits,
            total: deck.length,
            won: nextHits >= 5,
            durationSec: 20,
            aprendizado:
              "Conferir a fonte primária (NASA, ESA, IAU) é a melhor defesa contra boatos e imagens fora de contexto sobre o espaço.",
            sourceLabel: "Arquivos Classificados Cosmos (NASA/ESA/IAU)",
            xpSuggested: nextHits >= 5 ? 45 : 15,
          });
        }
      }, 950);
    },
    [card, deck.length, feedback, hits, idx, onFinish]
  );

  useEffect(() => {
    if (lifecycle !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        submitVerdict("fake");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        submitVerdict("fato");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lifecycle, submitVerdict]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (feedback) return;
    startXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    setDragDx(Math.max(-140, Math.min(140, e.clientX - startXRef.current)));
  };

  const handlePointerUp = () => {
    if (startXRef.current === null) return;
    startXRef.current = null;
    if (dragDx >= 70) submitVerdict("fato");
    else if (dragDx <= -70) submitVerdict("fake");
    else setDragDx(0);
  };

  if (!card) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-cosmos-cold">
        <span>
          Carta {idx + 1}/{deck.length}
        </span>
        <span>Acertos: {hits}</span>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={
          noAnimation || dragDx === 0
            ? undefined
            : {
                transform: `translateX(${dragDx}px) rotate(${dragDx * 0.04}deg)`,
              }
        }
        className="cursor-grab touch-none select-none rounded-2xl border-2 border-cosmos-ink bg-cosmos-surface p-5 shadow-ink-sm active:cursor-grabbing"
      >
        <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
          {card.title}
        </p>
        <p className="mt-2 font-display text-base font-bold leading-snug text-cosmos-text sm:text-lg">
          &ldquo;{card.claim}&rdquo;
        </p>
        <p className="mt-3 font-mono text-[10px] text-cosmos-text-muted">
          Deslize ← FAKE | FATO → (ou use as setas/botões)
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={Boolean(feedback)}
          onClick={() => submitVerdict("fake")}
          className="cosmos-toon-btn inline-flex items-center justify-center gap-2 bg-cosmos-ignition py-3 font-display text-sm font-bold text-cosmos-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>FAKE / Mito</span>
        </button>
        <button
          type="button"
          disabled={Boolean(feedback)}
          onClick={() => submitVerdict("fato")}
          className="cosmos-toon-btn inline-flex items-center justify-center gap-2 bg-cosmos-success py-3 font-display text-sm font-bold text-cosmos-ink"
        >
          <span>FATO / Ciência</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-cosmos-line bg-cosmos-bg p-3 text-xs">
          <p className="font-bold text-cosmos-gold">
            {feedback.correct ? "Checagem correta!" : "Atenção ao veredito:"}
          </p>
          <p className="mt-1 text-cosmos-text-muted">{feedback.text}</p>
          <p className="mt-1 font-mono text-[10px] text-cosmos-cold">
            Fonte: {feedback.source}
          </p>
        </div>
      )}
    </div>
  );
}
