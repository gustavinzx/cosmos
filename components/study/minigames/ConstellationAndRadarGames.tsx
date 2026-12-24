"use client";

import { useMemo, useState } from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import type { MinigameControllerProps } from "@/lib/study/minigame-contract";
import {
  ASTEROID_RADAR_ROUNDS,
  buildConstellationPuzzles,
  evaluateAsteroidRadarPick,
  evaluateConstellationEdges,
  normalizeEdgeKey,
} from "@/lib/study/minigames-kit";

export function ConstellationConnectGame({
  onFinish,
}: MinigameControllerProps) {
  const puzzles = useMemo(() => buildConstellationPuzzles(), []);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [drawnEdges, setDrawnEdges] = useState<string[]>([]);
  const [hitsTotal, setHitsTotal] = useState(0);
  const [reqTotal, setReqTotal] = useState(0);

  const puzzle = puzzles[puzzleIdx];
  const evaluation = evaluateConstellationEdges(
    drawnEdges,
    puzzle.requiredEdges
  );

  const handleStarClick = (starIdx: number) => {
    if (selectedStar === null) {
      setSelectedStar(starIdx);
      return;
    }
    if (selectedStar === starIdx) {
      setSelectedStar(null);
      return;
    }
    const key = normalizeEdgeKey(selectedStar, starIdx);
    setDrawnEdges((prev) =>
      prev.includes(key) ? prev.filter((e) => e !== key) : [...prev, key]
    );
    setSelectedStar(null);
  };

  const handleNextOrFinish = () => {
    const nextHits = hitsTotal + evaluation.matched;
    const nextReq = reqTotal + puzzle.requiredEdges.length;
    if (puzzleIdx + 1 < puzzles.length) {
      setHitsTotal(nextHits);
      setReqTotal(nextReq);
      setPuzzleIdx((i) => i + 1);
      setDrawnEdges([]);
      setSelectedStar(null);
      return;
    }
    onFinish({
      gameId: "ligar-constelacoes",
      pontos: Math.round((nextHits / Math.max(1, nextReq)) * 800),
      acertos: nextHits,
      total: nextReq,
      won: nextHits >= Math.ceil(nextReq * 0.6),
      durationSec: 25,
      aprendizado:
        "As constelações oficiais da IAU usam coordenadas J2000 (ascensão reta e declinação) para padronizar o céu observado da Terra.",
      sourceLabel: "IAU — The Constellations / Hipparcos",
      xpSuggested: nextHits >= Math.ceil(nextReq * 0.6) ? 45 : 15,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-display font-bold text-cosmos-gold">
          Constelação {puzzleIdx + 1}/{puzzles.length}: {puzzle.namePt} (
          {puzzle.latinName})
        </p>
        <span className="font-mono text-[11px] text-cosmos-cold">
          Linhas certas: {evaluation.matched}/{puzzle.requiredEdges.length}
          {evaluation.wrong > 0 ? ` · extras: ${evaluation.wrong}` : ""}
        </span>
      </div>

      <svg
        viewBox="0 0 100 100"
        className="h-64 w-full rounded-xl border-2 border-cosmos-line bg-cosmos-ink"
        aria-label={`Estrelas da constelação ${puzzle.namePt}`}
      >
        {drawnEdges.map((edge) => {
          const [a, b] = edge.split("-").map(Number);
          const sa = puzzle.stars[a];
          const sb = puzzle.stars[b];
          if (!sa || !sb) return null;
          const isValid = puzzle.requiredEdges.includes(edge);
          return (
            <line
              key={edge}
              x1={sa.x}
              y1={sa.y}
              x2={sb.x}
              y2={sb.y}
              stroke={isValid ? COSMOS_COLORS.success : COSMOS_COLORS.alert}
              strokeWidth={1.6}
            />
          );
        })}

        {puzzle.stars.map((star) => {
          const active = selectedStar === star.index;
          return (
            <g
              key={star.id}
              role="button"
              tabIndex={0}
              aria-label={`Estrela ${star.name}`}
              onClick={() => handleStarClick(star.index)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleStarClick(star.index);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <circle
                cx={star.x}
                cy={star.y}
                r={active ? 4.4 : 3.2}
                fill={active ? COSMOS_COLORS.sunGold : COSMOS_COLORS.coldData}
                stroke={COSMOS_COLORS.ink}
                strokeWidth={0.8}
              />
              <text
                x={star.x}
                y={star.y - 5}
                textAnchor="middle"
                fill={COSMOS_COLORS.cream}
                fontSize={3.6}
              >
                {star.name.split(" (")[0]}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setDrawnEdges([]);
            setSelectedStar(null);
          }}
          className="cosmos-btn-secondary px-3 py-2 text-xs"
        >
          Limpar linhas
        </button>
        <button
          type="button"
          onClick={handleNextOrFinish}
          className="cosmos-btn-primary flex-1 px-4 py-2 text-xs"
        >
          {puzzleIdx + 1 < puzzles.length
            ? "Próxima constelação →"
            : "Concluir desafio"}
        </button>
      </div>
    </div>
  );
}

export function AsteroidRadarGame({ onFinish }: MinigameControllerProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [hits, setHits] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const round = ASTEROID_RADAR_ROUNDS[roundIdx];

  const handlePick = (targetId: string) => {
    if (feedback) return;
    const res = evaluateAsteroidRadarPick(round.id, targetId);
    const nextHits = hits + (res.correct ? 1 : 0);
    setHits(nextHits);
    setFeedback(
      res.correct
        ? `Acerto! ${res.closestLabel} está a apenas ${res.closestLd} LD.`
        : `O mais próximo era ${res.closestLabel} (${res.closestLd} LD).`
    );

    window.setTimeout(() => {
      if (roundIdx + 1 < ASTEROID_RADAR_ROUNDS.length) {
        setRoundIdx((r) => r + 1);
        setFeedback(null);
      } else {
        onFinish({
          gameId: "radar-asteroides",
          pontos: Math.round((nextHits / ASTEROID_RADAR_ROUNDS.length) * 800),
          acertos: nextHits,
          total: ASTEROID_RADAR_ROUNDS.length,
          won: nextHits >= 2,
          durationSec: 18,
          aprendizado:
            "A NASA mede aproximações de asteroides em distâncias lunares (1 LD ≈ 384.400 km) para facilitar a comparação com a órbita da Lua.",
          sourceLabel: "NASA CNEOS / NeoWs",
          xpSuggested: nextHits >= 2 ? 40 : 15,
        });
      }
    }, 900);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-display font-bold text-cosmos-gold">{round.title}</p>
        <span className="font-mono text-[11px] text-cosmos-cold">
          Qual objeto tem menor distância lunar (LD)?
        </span>
      </div>

      <svg
        viewBox="0 0 240 240"
        className="mx-auto block h-60 w-60 rounded-full border-2 border-cosmos-line-strong bg-cosmos-ink"
        aria-label="Radar 2D de asteroides próximos da Terra"
      >
        {[35, 70, 105].map((r) => (
          <circle
            key={r}
            cx={120}
            cy={120}
            r={r}
            fill="none"
            stroke={COSMOS_COLORS.line}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        ))}
        <circle cx={120} cy={120} r={8} fill={COSMOS_COLORS.coldData} />
        <text
          x={120}
          y={138}
          textAnchor="middle"
          fill={COSMOS_COLORS.coldData}
          fontSize={8}
        >
          Terra
        </text>
        {round.targets.map((t) => {
          const rad = (t.angleDeg * Math.PI) / 180;
          const distPx = 22 + (t.distanceLd / 6.8) * 86;
          const cx = 120 + Math.cos(rad) * distPx;
          const cy = 120 + Math.sin(rad) * distPx;
          return (
            <g
              key={t.id}
              role="button"
              tabIndex={0}
              aria-label={`Asteroide ${t.label}, ${t.distanceLd} LD`}
              onClick={() => handlePick(t.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handlePick(t.id);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <circle
                cx={cx}
                cy={cy}
                r={Math.max(5, Math.min(9, t.diameterM / 12))}
                fill={COSMOS_COLORS.ignition}
                stroke={COSMOS_COLORS.sunGold}
                strokeWidth={1.2}
              />
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fill={COSMOS_COLORS.cream}
                fontSize={8}
              >
                {t.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="grid gap-2 sm:grid-cols-2">
        {round.targets.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={Boolean(feedback)}
            onClick={() => handlePick(t.id)}
            className="cosmos-toon-btn flex items-center justify-between bg-cosmos-surface px-3 py-2 text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
          >
            <span>{t.label}</span>
            <span className="font-mono text-[11px] text-cosmos-cold">
              ~{t.diameterM} m · {t.distanceLd} LD
            </span>
          </button>
        ))}
      </div>

      {feedback && (
        <p className="rounded-xl border border-cosmos-line bg-cosmos-surface p-2.5 font-mono text-xs font-bold text-cosmos-gold">
          {feedback}
        </p>
      )}
    </div>
  );
}
