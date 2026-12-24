"use client";

import { ExternalLink } from "lucide-react";
import { useState } from "react";
import type { MinigameControllerProps } from "@/lib/study/minigame-contract";
import {
  evaluateGalaxyClassification,
  evaluateSizeComparison,
  GALAXY_CLASSIFICATION_DECK,
  SIZE_COMPARISON_PAIRS,
  type HubbleMorphologyClass,
} from "@/lib/study/minigames-kit";

const MORPH_OPTIONS: ReadonlyArray<{
  id: HubbleMorphologyClass;
  label: string;
}> = [
  { id: "espiral", label: "Espiral" },
  { id: "eliptica", label: "Elíptica" },
  { id: "irregular", label: "Irregular" },
];

export function GalaxyClassifyGame({ onFinish }: MinigameControllerProps) {
  const [idx, setIdx] = useState(0);
  const [hits, setHits] = useState(0);
  const [picked, setPicked] = useState<HubbleMorphologyClass | null>(null);

  const item = GALAXY_CLASSIFICATION_DECK[idx];
  const lastEval = picked
    ? evaluateGalaxyClassification(item.id, picked)
    : null;

  const handleNext = () => {
    const nextHits = hits + (lastEval?.correct ? 1 : 0);
    if (idx + 1 < GALAXY_CLASSIFICATION_DECK.length) {
      setHits(nextHits);
      setIdx((i) => i + 1);
      setPicked(null);
      return;
    }
    onFinish({
      gameId: "classificar-galaxia",
      pontos: Math.round((nextHits / GALAXY_CLASSIFICATION_DECK.length) * 800),
      acertos: nextHits,
      total: GALAXY_CLASSIFICATION_DECK.length,
      won: nextHits >= 4,
      durationSec: 22,
      aprendizado:
        "O diagrama de Hubble agrupa galáxias pela aparência visual: espirais (disco e braços), elípticas (mais antigas e esferoidais) e irregulares.",
      sourceLabel: "NASA/ESA Hubble Archive",
      xpSuggested: nextHits >= 4 ? 45 : 15,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-cosmos-cold">
        <span>
          Galáxia {idx + 1}/{GALAXY_CLASSIFICATION_DECK.length}
        </span>
        <span>Acertos: {hits}</span>
      </div>

      <figure className="overflow-hidden rounded-xl border-2 border-cosmos-ink bg-cosmos-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl}
          alt={`Fotografia astronômica real de ${item.namePt}`}
          className="h-48 w-full object-cover sm:h-56"
        />
        <figcaption className="flex flex-wrap items-center justify-between gap-2 p-2.5 font-mono text-[10px] text-cosmos-text-muted">
          <span>
            Crédito: {item.credit} · {item.license}
          </span>
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-cosmos-cold underline"
          >
            Fonte <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </figcaption>
      </figure>

      <p className="font-display text-base font-bold text-cosmos-text">
        Qual é a classe de{" "}
        <span className="text-cosmos-gold">{item.namePt}</span>?
      </p>

      <div className="grid gap-2 sm:grid-cols-3">
        {MORPH_OPTIONS.map((opt) => {
          const isPicked = picked === opt.id;
          const isRight = opt.id === item.expectedClass;
          let cls =
            "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated";
          if (picked) {
            if (isRight) cls = "bg-cosmos-success text-cosmos-ink";
            else if (isPicked) cls = "bg-cosmos-ignition text-cosmos-ink";
            else cls = "bg-cosmos-surface/50 text-cosmos-text-muted";
          }
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(picked)}
              onClick={() => setPicked(opt.id)}
              className={`cosmos-toon-btn py-2.5 text-sm font-bold ${cls}`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {lastEval && (
        <div className="space-y-2 rounded-xl border border-cosmos-line bg-cosmos-surface p-3 text-xs">
          <p className="font-bold text-cosmos-gold">
            {lastEval.correct
              ? "Classificação correta!"
              : "Veja a classificação:"}{" "}
            <span className="text-cosmos-text">{lastEval.explanationPt}</span>
          </p>
          <button
            type="button"
            onClick={handleNext}
            className="cosmos-btn-primary px-4 py-1.5 text-xs"
          >
            {idx + 1 < GALAXY_CLASSIFICATION_DECK.length
              ? "Próxima galáxia →"
              : "Ver resultado"}
          </button>
        </div>
      )}
    </div>
  );
}

export function SizeCompareGame({ onFinish }: MinigameControllerProps) {
  const [idx, setIdx] = useState(0);
  const [hits, setHits] = useState(0);
  const [picked, setPicked] = useState<"left" | "right" | null>(null);

  const pair = SIZE_COMPARISON_PAIRS[idx];
  const evalRes = picked ? evaluateSizeComparison(pair.id, picked) : null;
  const maxVal = Math.max(pair.left.diameterValue, pair.right.diameterValue);

  const handleNext = () => {
    const nextHits = hits + (evalRes?.correct ? 1 : 0);
    if (idx + 1 < SIZE_COMPARISON_PAIRS.length) {
      setHits(nextHits);
      setIdx((i) => i + 1);
      setPicked(null);
      return;
    }
    onFinish({
      gameId: "qual-e-maior",
      pontos: Math.round((nextHits / SIZE_COMPARISON_PAIRS.length) * 800),
      acertos: nextHits,
      total: SIZE_COMPARISON_PAIRS.length,
      won: nextHits >= 4,
      durationSec: 14,
      aprendizado:
        "Comparar diâmetros reais quebra intuições comuns — como descobrir que Titã é maior que Mercúrio e que Andrômeda supera a Via Láctea.",
      sourceLabel: "NASA NSSDC / Messier Catalog",
      xpSuggested: nextHits >= 4 ? 35 : 15,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-cosmos-cold">
        <span>
          Dupla {idx + 1}/{SIZE_COMPARISON_PAIRS.length}
        </span>
        <span>Acertos: {hits}</span>
      </div>

      <p className="font-display text-base font-bold text-cosmos-text">
        Qual tem maior diâmetro real?
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {(["left", "right"] as const).map((side) => {
          const body = pair[side];
          const pct = Math.max(
            8,
            Math.round((body.diameterValue / maxVal) * 100)
          );
          const isWinner = evalRes?.winner === side;
          return (
            <button
              key={side}
              type="button"
              data-testid={`size-choice-${side}`}
              disabled={Boolean(picked)}
              onClick={() => setPicked(side)}
              className={`cosmos-toon-btn flex flex-col items-start gap-2 p-4 text-left ${
                !picked
                  ? "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                  : isWinner
                    ? "bg-cosmos-success text-cosmos-ink"
                    : "bg-cosmos-surface/60 text-cosmos-text-muted"
              }`}
            >
              <span className="font-display text-lg font-bold">
                {body.name}
              </span>
              {picked && (
                <>
                  <span className="font-mono text-xs font-bold">
                    {body.formatted}
                  </span>
                  <span
                    className="h-2 rounded-full bg-cosmos-ink/40"
                    style={{ width: `${pct}%` }}
                  />
                </>
              )}
            </button>
          );
        })}
      </div>

      {evalRes && (
        <div className="space-y-2 rounded-xl border border-cosmos-line bg-cosmos-surface p-3 text-xs">
          <p className="font-bold text-cosmos-gold">
            {evalRes.correct ? "Acertou!" : "Quase lá!"}{" "}
            <span className="text-cosmos-text">{pair.factPt}</span>
          </p>
          <button
            type="button"
            data-testid="size-next-btn"
            onClick={handleNext}
            className="cosmos-btn-primary px-4 py-1.5 text-xs"
          >
            {idx + 1 < SIZE_COMPARISON_PAIRS.length
              ? "Próxima dupla →"
              : "Concluir"}
          </button>
        </div>
      )}
    </div>
  );
}
