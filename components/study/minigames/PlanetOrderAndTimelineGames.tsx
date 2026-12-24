"use client";

import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { useState } from "react";
import type { MinigameControllerProps } from "@/lib/study/minigame-contract";
import {
  evaluatePlanetOrder,
  evaluateTimelineOrder,
  PLANET_ORDER_CORRECT,
  PLANET_ORDER_INITIAL_SHUFFLE,
  TIMELINE_EVENTS_CORRECT,
  TIMELINE_INITIAL_SHUFFLE,
} from "@/lib/study/minigames-kit";

function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function PlanetOrderGame({ onFinish }: MinigameControllerProps) {
  const [order, setOrder] = useState<string[]>([
    ...PLANET_ORDER_INITIAL_SHUFFLE,
  ]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const byId = new Map(PLANET_ORDER_CORRECT.map((p) => [p.id, p]));

  return (
    <div className="space-y-3">
      <p className="text-xs text-cosmos-text-muted">
        Do mais próximo (1º) ao mais distante do Sol (8º):
      </p>
      <ol className="space-y-2">
        {order.map((id, idx) => {
          const item = byId.get(id);
          if (!item) return null;
          return (
            <li
              key={id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) {
                  setOrder((prev) => moveItem(prev, dragIdx, idx));
                  setDragIdx(null);
                }
              }}
              className="flex items-center justify-between gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-2"
            >
              <div className="flex items-center gap-2.5">
                <GripVertical
                  className="h-4 w-4 cursor-grab text-cosmos-text-muted"
                  aria-hidden="true"
                />
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-cosmos-ink bg-cosmos-bg font-mono text-xs font-bold text-cosmos-gold">
                  {idx + 1}
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-cosmos-text">
                    {item.namePt}
                  </p>
                  <p className="font-mono text-[10px] text-cosmos-text-muted">
                    {item.clue}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  aria-label={`Mover ${item.namePt} para cima`}
                  onClick={() =>
                    setOrder((prev) => moveItem(prev, idx, idx - 1))
                  }
                  className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-elevated text-cosmos-text disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === order.length - 1}
                  aria-label={`Mover ${item.namePt} para baixo`}
                  onClick={() =>
                    setOrder((prev) => moveItem(prev, idx, idx + 1))
                  }
                  className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-elevated text-cosmos-text disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={() => {
          const evalRes = evaluatePlanetOrder(order);
          onFinish({
            gameId: "ordenar-planetas",
            pontos: evalRes.pontos,
            acertos: evalRes.acertos,
            total: evalRes.total,
            won: evalRes.won,
            durationSec: 15,
            aprendizado: evalRes.aprendizado,
            sourceLabel: evalRes.sourceLabel,
            xpSuggested: evalRes.won ? 40 : 15,
          });
        }}
        className="cosmos-btn-primary w-full py-2.5 text-sm"
      >
        Verificar ordem planetária
      </button>
    </div>
  );
}

export function TimelineOrderGame({ onFinish }: MinigameControllerProps) {
  const [order, setOrder] = useState<string[]>([...TIMELINE_INITIAL_SHUFFLE]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const byId = new Map(TIMELINE_EVENTS_CORRECT.map((e) => [e.id, e]));

  return (
    <div className="space-y-3">
      <p className="text-xs text-cosmos-text-muted">
        Do marco espacial mais antigo (1º) ao mais recente (6º):
      </p>
      <ol className="space-y-2">
        {order.map((id, idx) => {
          const ev = byId.get(id);
          if (!ev) return null;
          return (
            <li
              key={id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) {
                  setOrder((prev) => moveItem(prev, dragIdx, idx));
                  setDragIdx(null);
                }
              }}
              className="flex items-center justify-between gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-2"
            >
              <div className="flex items-center gap-2.5">
                <GripVertical
                  className="h-4 w-4 cursor-grab text-cosmos-text-muted"
                  aria-hidden="true"
                />
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-cosmos-ink bg-cosmos-bg font-mono text-xs font-bold text-cosmos-cold">
                  {idx + 1}
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-cosmos-text">
                    {ev.title}
                  </p>
                  <p className="font-mono text-[10px] text-cosmos-text-muted">
                    Agência: {ev.agency}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  aria-label={`Mover ${ev.title} para cima`}
                  onClick={() =>
                    setOrder((prev) => moveItem(prev, idx, idx - 1))
                  }
                  className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-elevated text-cosmos-text disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === order.length - 1}
                  aria-label={`Mover ${ev.title} para baixo`}
                  onClick={() =>
                    setOrder((prev) => moveItem(prev, idx, idx + 1))
                  }
                  className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-elevated text-cosmos-text disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={() => {
          const res = evaluateTimelineOrder(order);
          onFinish({
            gameId: "linha-do-tempo",
            pontos: res.pontos,
            acertos: res.acertos,
            total: res.total,
            won: res.won,
            durationSec: 18,
            aprendizado: res.aprendizado,
            sourceLabel: res.sourceLabel,
            xpSuggested: res.won ? 40 : 15,
          });
        }}
        className="cosmos-btn-primary w-full py-2.5 text-sm"
      >
        Conferir linha do tempo
      </button>
    </div>
  );
}
