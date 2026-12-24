"use client";

import { ArrowDown, ArrowUp, CheckCircle2, Gamepad2 } from "lucide-react";
import { useState } from "react";
import { ACADEMY_MIXED_EXERCISES } from "@/lib/study/minigames-kit";
import type { S3MinigameId } from "@/lib/study/minigame-contract";

interface AcademyMixedExercisesProps {
  onGainXp: (amount: number) => void;
  onOpenMinigame: (gameId: S3MinigameId) => void;
}

const INNER_PLANETS_CORRECT = ["Mercúrio", "Vênus", "Terra", "Marte"];
const PAIR_LEFT = ["Apollo 11", "Voyager 1", "James Webb"] as const;
const PAIR_RIGHT = [
  "1º pouso humano na Lua (1969)",
  "Espaço interestelar (2012)",
  "Infravermelho no ponto L2 (2021)",
] as const;

export function AcademyMixedExercises({
  onGainXp,
  onOpenMinigame,
}: AcademyMixedExercisesProps) {
  const [doneTypes, setDoneTypes] = useState<Set<string>>(() => new Set());
  const [mcPicked, setMcPicked] = useState<number | null>(null);
  const [innerOrder, setInnerOrder] = useState<string[]>([
    "Terra",
    "Mercúrio",
    "Marte",
    "Vênus",
  ]);
  const [pairPicked, setPairPicked] = useState<Record<string, number>>({
    "Apollo 11": 0,
    "Voyager 1": 1,
    "James Webb": 2,
  });
  const [fillValue, setFillValue] = useState("");
  const [fillChecked, setFillChecked] = useState<boolean | null>(null);

  const markDone = (typeId: string, xp = 15) => {
    setDoneTypes((prev) => {
      if (prev.has(typeId)) return prev;
      const next = new Set(prev);
      next.add(typeId);
      onGainXp(xp);
      return next;
    });
  };

  const moveInner = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= innerOrder.length) return;
    setInnerOrder((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const orderOk = innerOrder.every((p, i) => p === INNER_PLANETS_CORRECT[i]);
  const pairsOk =
    pairPicked["Apollo 11"] === 0 &&
    pairPicked["Voyager 1"] === 1 &&
    pairPicked["James Webb"] === 2;

  return (
    <div className="space-y-3 rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
            Prática Interativa · 5 formatos
          </p>
          <h3 className="font-display text-lg font-bold text-cosmos-text">
            Exercícios mistos da Academia
          </h3>
        </div>
        <span className="cosmos-toon-chip bg-cosmos-elevated px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-gold">
          {doneTypes.size}/{ACADEMY_MIXED_EXERCISES.length} concluídos
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {/* 1. Múltipla escolha */}
        <article className="rounded-xl border border-cosmos-line bg-cosmos-surface/90 p-3.5">
          <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
            1. {ACADEMY_MIXED_EXERCISES[0].typeLabel}
            {doneTypes.has("mc") && (
              <CheckCircle2 className="ml-1 inline h-3.5 w-3.5 text-cosmos-success" />
            )}
          </p>
          <p className="mt-1 text-xs font-bold text-cosmos-text">
            {ACADEMY_MIXED_EXERCISES[0].prompt}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["Hubble", "James Webb", "Sputnik 1"].map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setMcPicked(idx);
                  if (idx === 1) markDone("mc");
                }}
                className={`cosmos-toon-btn px-2.5 py-1 text-xs font-bold ${
                  mcPicked === idx
                    ? idx === 1
                      ? "bg-cosmos-success text-cosmos-ink"
                      : "bg-cosmos-ignition text-cosmos-ink"
                    : "bg-cosmos-bg text-cosmos-text"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </article>

        {/* 2. Ordenar */}
        <article className="rounded-xl border border-cosmos-line bg-cosmos-surface/90 p-3.5">
          <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
            2. {ACADEMY_MIXED_EXERCISES[1].typeLabel}
            {doneTypes.has("ord") && (
              <CheckCircle2 className="ml-1 inline h-3.5 w-3.5 text-cosmos-success" />
            )}
          </p>
          <p className="mt-1 text-xs font-bold text-cosmos-text">
            {ACADEMY_MIXED_EXERCISES[1].prompt}
          </p>
          <ul className="mt-2 space-y-1">
            {innerOrder.map((p, idx) => (
              <li
                key={p}
                className="flex items-center justify-between rounded-lg border border-cosmos-line bg-cosmos-bg px-2 py-1 text-xs"
              >
                <span>
                  {idx + 1}. {p}
                </span>
                <span className="inline-flex gap-1">
                  <button
                    type="button"
                    aria-label={`Subir ${p}`}
                    onClick={() => moveInner(idx, -1)}
                    className="rounded border border-cosmos-line px-1 py-0.5 text-cosmos-text hover:bg-cosmos-elevated"
                  >
                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Descer ${p}`}
                    onClick={() => moveInner(idx, 1)}
                    className="rounded border border-cosmos-line px-1 py-0.5 text-cosmos-text hover:bg-cosmos-elevated"
                  >
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              if (orderOk) markDone("ord");
            }}
            className="cosmos-toon-btn mt-2 bg-cosmos-cold px-3 py-1 font-mono text-[10px] font-bold text-cosmos-ink"
          >
            {orderOk ? "Ordem correta! Registrar" : "Conferir ordem"}
          </button>
        </article>

        {/* 3. Ligar pares */}
        <article className="rounded-xl border border-cosmos-line bg-cosmos-surface/90 p-3.5">
          <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
            3. {ACADEMY_MIXED_EXERCISES[2].typeLabel}
            {doneTypes.has("par") && (
              <CheckCircle2 className="ml-1 inline h-3.5 w-3.5 text-cosmos-success" />
            )}
          </p>
          <p className="mt-1 text-xs font-bold text-cosmos-text">
            {ACADEMY_MIXED_EXERCISES[2].prompt}
          </p>
          <div className="mt-2 space-y-1.5">
            {PAIR_LEFT.map((mission) => (
              <label
                key={mission}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-bold text-cosmos-text">{mission}</span>
                <select
                  aria-label={`Marco de ${mission}`}
                  value={pairPicked[mission]}
                  onChange={(e) =>
                    setPairPicked((prev) => ({
                      ...prev,
                      [mission]: Number(e.target.value),
                    }))
                  }
                  className="max-w-[60%] rounded-lg border border-cosmos-line bg-cosmos-bg px-2 py-1 font-mono text-[10px] text-cosmos-text"
                >
                  {PAIR_RIGHT.map((r, rIdx) => (
                    <option key={r} value={rIdx}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (pairsOk) markDone("par");
            }}
            className="cosmos-toon-btn mt-2 bg-cosmos-cold px-3 py-1 font-mono text-[10px] font-bold text-cosmos-ink"
          >
            {pairsOk ? "Confirmar pares" : "Conferir pares"}
          </button>
        </article>

        {/* 4. Completar + 5. Mini-jogo */}
        <article className="flex flex-col justify-between gap-3 rounded-xl border border-cosmos-line bg-cosmos-surface/90 p-3.5">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
              4. {ACADEMY_MIXED_EXERCISES[3].typeLabel}
              {doneTypes.has("comp") && (
                <CheckCircle2 className="ml-1 inline h-3.5 w-3.5 text-cosmos-success" />
              )}
            </p>
            <p className="mt-1 text-xs font-bold text-cosmos-text">
              {ACADEMY_MIXED_EXERCISES[3].prompt}
            </p>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={fillValue}
                onChange={(e) => setFillValue(e.target.value)}
                placeholder="Ex: Sol"
                aria-label="Completar palavra da frase"
                className="min-w-0 flex-1 rounded-lg border border-cosmos-line bg-cosmos-bg px-2.5 py-1 text-xs text-cosmos-text"
              />
              <button
                type="button"
                onClick={() => {
                  const ok = fillValue.trim().toLowerCase() === "sol";
                  setFillChecked(ok);
                  if (ok) markDone("comp");
                }}
                className="cosmos-toon-btn bg-cosmos-gold px-3 py-1 font-mono text-[10px] font-bold text-cosmos-ink"
              >
                Checar
              </button>
            </div>
            {fillChecked !== null && (
              <p className="mt-1 font-mono text-[10px] text-cosmos-cold">
                {fillChecked
                  ? "Exato! 1 UA ≈ 149,6 milhões de km (Terra–Sol)."
                  : "Dica: nossa estrela central."}
              </p>
            )}
          </div>

          <div className="border-t border-cosmos-line pt-2.5">
            <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
              5. {ACADEMY_MIXED_EXERCISES[4].typeLabel}
            </p>
            <p className="mt-0.5 text-xs text-cosmos-text-muted">
              {ACADEMY_MIXED_EXERCISES[4].prompt}
            </p>
            <button
              type="button"
              onClick={() => onOpenMinigame("pouso-lunar")}
              className="cosmos-btn-primary mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Abrir Pouso Lunar 2D</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
